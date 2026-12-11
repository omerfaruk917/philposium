'use strict';

// Staff pass, thermal ink, Code 39 and the ink map adapted from https://seifrinat.com/.
(() => {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const hover = matchMedia('(hover: hover)');
  const namespace = 'http://www.w3.org/2000/svg';
  const seg = (p, a, b) => Math.max(0, Math.min(1, (p - a) / (b - a)));
  const rnd = seed => () => {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  };
  const labelMarks = [...Array(6).fill('kiwi'), 'm-sel', 'm-ill', 'm-3d', 'approved'];
  const swings = new WeakMap();
  const nearbyPasses = new Set();

  const code39 = {
    '0':'nnnwwnwnn','1':'wnnwnnnnw','2':'nnwwnnnnw','3':'wnwwnnnnn','4':'nnnwwnnnw','5':'wnnwwnnnn','6':'nnwwwnnnn','7':'nnnwnnwnw','8':'wnnwnnwnn','9':'nnwwnnwnn',
    'A':'wnnnnwnnw','B':'nnwnnwnnw','C':'wnwnnwnnn','D':'nnnnwwnnw','E':'wnnnwwnnn','F':'nnwnwwnnn','G':'nnnnnwwnw','H':'wnnnnwwnn','I':'nnwnnwwnn','J':'nnnnwwwnn',
    'K':'wnnnnnnww','L':'nnwnnnnww','M':'wnwnnnnwn','N':'nnnnwnnww','O':'wnnnwnnwn','P':'nnwnwnnwn','Q':'nnnnnnwww','R':'wnnnnnwwn','S':'nnwnnnwwn','T':'nnnnwnwwn',
    'U':'wwnnnnnnw','V':'nwwnnnnnw','W':'wwwnnnnnn','X':'nwnnwnnnw','Y':'wwnnwnnnn','Z':'nwwnwnnnn','-':'nwnnnnwnw','.':'wwnnnnwnn',' ':'nwwnnnwnn','*':'nwnnwnwnn'
  };
  document.querySelectorAll('svg[data-bc]').forEach(svg => {
    const code = '*' + svg.dataset.bc.toUpperCase().replace(/[^0-9A-Z\-. ]/g, '-') + '*';
    let x = 0;
    let rectangles = '';
    for (const character of code) {
      const pattern = code39[character] || code39['-'];
      for (let i = 0; i < 9; i++) {
        const w = pattern[i] === 'w' ? 2.6 : 1;
        if (i % 2 === 0) rectangles += '<rect x="' + x.toFixed(1) + '" y="0" width="' + w + '" height="10"/>';
        x += w;
      }
      x += 1;
    }
    svg.setAttribute('viewBox', '0 0 ' + x.toFixed(1) + ' 10');
    svg.innerHTML = rectangles;
  });

  function swing(pass, card) {
    let tx = 0, ty = 0, rx = 0, ry = 0, vx = 0, vy = 0, run = false;
    function sw() {
      vx += (tx * 2.6 - ry) * .045;
      vy += (-ty * 1.6 - rx) * .045;
      vx *= .74;
      vy *= .74;
      ry += vx;
      rx += vy;
      card.style.setProperty('--ry', ry.toFixed(2) + 'deg');
      card.style.setProperty('--rx', rx.toFixed(2) + 'deg');
      card.style.setProperty('--rz', (-ry * .15).toFixed(2) + 'deg');
      if (Math.abs(vx) + Math.abs(vy) > .01 || Math.abs(tx * 2.6 - ry) > .03) requestAnimationFrame(sw);
      else run = false;
    }
    swings.set(pass, event => {
      const r = pass.getBoundingClientRect();
      tx = Math.max(-1, Math.min(1, (event.clientX - (r.left + r.width / 2)) / 500));
      ty = Math.max(-1, Math.min(1, (event.clientY - (r.top + r.height / 2)) / 500));
      if (!run) {
        run = true;
        requestAnimationFrame(sw);
      }
    });
  }

  async function setupPass(pass) {
    const card = pass.querySelector('.pass-card');
    const box = pass.querySelector('.op-v');
    const photo = box.querySelector('.op-photo');
    const button = box.querySelector('.pass-photo-control');
    const cv = box.querySelector('.op-ht');
    const ctx = cv.getContext('2d');
    if (!ctx) return;

    try {
      await photo.decode();
    } catch {
      return;
    }

    const print = document.createElement('canvas');
    const printContext = print.getContext('2d', { willReadFrequently: true });
    const hc = document.createElement('canvas');
    const hx = hc.getContext('2d');
    if (!printContext || !hx) return;
    const HN = 64;
    const N = hover.matches ? 420 : 240;
    const inkLifetime = 12000;
    const inkHalfLife = 2700;
    hc.width = hc.height = HN;
    let NH = N, inkUntil = 0, lastP = null, lastFrame = 0, frameId = 0;
    let fullInk = false;
    let bloom = null;
    const colors = getComputedStyle(pass);
    const rgb = property => colors.getPropertyValue(property).trim().match(/[\da-f]{2}/gi).map(pair => parseInt(pair, 16));
    const P = rgb('--pass-paper'), I = rgb('--pass-ink');
    const LR = [], LG = [], LB = [];
    for (let i = 0; i < 256; i++) {
      const l = Math.min(1, Math.max(0, (Math.pow(i / 255, .8) - .08) * 1.28));
      LR[i] = I[0] + (P[0] - I[0]) * l;
      LG[i] = I[1] + (P[1] - I[1]) * l;
      LB[i] = I[2] + (P[2] - I[2]) * l;
    }

    function draw() {
      ctx.globalCompositeOperation = 'copy';
      ctx.drawImage(print, 0, 0);
      if (!fullInk) {
        ctx.globalCompositeOperation = 'destination-in';
        ctx.drawImage(hc, 0, 0, N, NH);
      }
      ctx.globalCompositeOperation = 'source-over';
    }

    function fit() {
      if (!box.clientWidth || !box.clientHeight) return;
      const canvasHeight = Math.round(N * box.clientHeight / box.clientWidth);
      if (cv.width === N && cv.height === canvasHeight) return;
      NH = canvasHeight;
      cv.width = print.width = N;
      cv.height = print.height = NH;
      const scale = Math.min(N / photo.naturalWidth, NH / photo.naturalHeight);
      const width = photo.naturalWidth * scale;
      const height = photo.naturalHeight * scale;
      const x = (N - width) / 2;
      const y = (NH - height) / 2;
      printContext.drawImage(photo, x, y, width, height);
      try {
        const im = printContext.getImageData(0, 0, N, NH);
        const px = im.data;
        for (let k = 0; k < px.length; k += 4) {
          const g = (px[k] * 77 + px[k + 1] * 151 + px[k + 2] * 28) >> 8;
          px[k] = LR[g];
          px[k + 1] = LG[g];
          px[k + 2] = LB[g];
        }
        printContext.putImageData(im, 0, 0);
      } catch {
        // Browsers may block pixel reads when the static page is opened from disk.
        printContext.globalCompositeOperation = 'color';
        printContext.fillStyle = 'rgb(' + I.join(',') + ')';
        printContext.fillRect(x, y, width, height);
      }
      draw();
    }

    /* Ink is visible only where the moving brush or expanding touch spot reaches. */
    function blob(fx, fy, a, radius = .22) {
      const r = HN * radius;
      const g = hx.createRadialGradient(fx * HN, fy * HN, 0, fx * HN, fy * HN, r);
      g.addColorStop(0, 'rgba(0,0,0,' + a + ')');
      g.addColorStop(.55, 'rgba(0,0,0,' + (a * .55) + ')');
      g.addColorStop(1, 'rgba(0,0,0,0)');
      hx.fillStyle = g;
      hx.fillRect(fx * HN - r, fy * HN - r, r * 2, r * 2);
    }

    function fadeInk(elapsed) {
      hx.globalCompositeOperation = 'destination-out';
      hx.fillStyle = 'rgba(0,0,0,' + (1 - 2 ** (-elapsed / inkHalfLife)) + ')';
      hx.fillRect(0, 0, HN, HN);
      hx.globalCompositeOperation = 'source-over';
    }

    function frame(t) {
      const elapsed = Math.max(0, t - lastFrame);
      const interval = bloom || inkUntil - t > inkLifetime - 150 ? 24 : 80;
      if (elapsed >= interval || t >= inkUntil) {
        lastFrame = t;
        if (t >= inkUntil) {
          hx.clearRect(0, 0, HN, HN);
          bloom = null;
          lastP = null;
          draw();
          frameId = 0;
          return;
        }
        fadeInk(elapsed);
        if (bloom) {
          const progress = seg(t - bloom.start, 0, 320);
          const radius = .06 + .26 * (1 - (1 - progress) ** 2);
          blob(bloom.x, bloom.y, .32, radius);
          if (progress === 1) bloom = null;
        }
        draw();
      }
      frameId = requestAnimationFrame(frame);
    }

    function warmAt(fx, fy, spread = false) {
      const now = performance.now();
      if (spread) {
        bloom = { x: fx, y: fy, start: now };
      } else if (lastP) {
        const dx = fx - lastP[0], dy = fy - lastP[1], d = Math.hypot(dx, dy);
        const n = Math.min(12, Math.ceil(d / .025));
        for (let i = 1; i <= n; i++) blob(lastP[0] + dx * i / n, lastP[1] + dy * i / n, .3);
      } else {
        blob(fx, fy, .3);
      }
      lastP = [fx, fy];
      inkUntil = now + inkLifetime;
      if (!frameId) {
        lastFrame = now;
        frameId = requestAnimationFrame(frame);
      }
    }

    let marks = [...labelMarks];
    let firstMark = true;
    let hold = 0, aim = 0, firing = 0, burst = 0, mouseX = 0, mouseY = 0;
    let firstTouch = null;
    function at(cx, cy) {
      const r = box.getBoundingClientRect();
      return [(cx - r.left) / r.width, (cy - r.top) / r.height];
    }

    function stamp() {
      if (pass.classList.contains('ok')) return;
      pass.classList.add('ok', 'flash');
    }

    function hole(x, y) {
      const [fx, fy] = at(x, y);
      if (fx < 0 || fx > 1 || fy < 0 || fy > 1) return;
      const h = document.createElement('i');
      h.className = 'hole';
      h.setAttribute('aria-hidden', 'true');
      h.style.left = (fx * 100).toFixed(2) + '%';
      h.style.top = (fy * 100).toFixed(2) + '%';
      h.style.setProperty('--r', (Math.random() * 50 - 25).toFixed(1) + 'deg');
      if (!marks.length) marks = [...labelMarks];
      const [mark] = marks.splice(firstMark ? 0 : Math.floor(Math.random() * marks.length), 1);
      firstMark = false;
      if (mark === 'approved') {
        h.className = 'hole word mk';
        h.textContent = box.dataset.label;
      } else if (mark === 'kiwi') {
        h.classList.add('kiwi');
      } else {
        h.innerHTML = '<svg viewBox="0 0 32 32"><use href="#' + mark + '"/></svg>';
      }
      box.appendChild(h);
      const all = box.querySelectorAll('.hole');
      if (all.length > 60) all[0].remove();
      if (!reduce.matches) {
        box.classList.remove('hit');
        void box.offsetWidth;
        box.classList.add('hit');
      }
    }

    function shoot() {
      const spread = Math.min(22, 1.5 + burst * 2.2);
      const climb = Math.min(40, burst * 3.2);
      hole(mouseX + (Math.random() - .5) * 2 * spread, mouseY - climb + (Math.random() - .5) * 2 * spread);
      burst++;
    }

    function stop() {
      clearInterval(firing);
      firing = 0;
      burst = 0;
    }

    box.addEventListener('pointerenter', event => {
      if (event.pointerType !== 'mouse') return;
      clearTimeout(aim);
      aim = setTimeout(() => pass.classList.add('aim'), 1400);
    });

    box.addEventListener('pointermove', event => {
      if (event.pointerType === 'touch') return;
      mouseX = event.clientX;
      mouseY = event.clientY;
      const [fx, fy] = at(mouseX, mouseY);
      if (fx < 0 || fx > 1 || fy < 0 || fy > 1) {
        lastP = null;
        clearTimeout(hold);
        hold = 0;
        return;
      }
      warmAt(fx, fy);
      const onFace = fx > .32 && fx < .68 && fy > .12 && fy < .58;
      if (onFace && !hold) hold = setTimeout(stamp, 700);
      if (!onFace && hold) {
        clearTimeout(hold);
        hold = 0;
      }
    });

    box.addEventListener('pointerleave', () => {
      lastP = null;
      clearTimeout(hold);
      hold = 0;
      clearTimeout(aim);
      aim = setTimeout(() => pass.classList.remove('aim'), 2200);
    });

    box.addEventListener('pointerdown', event => {
      if (event.pointerType !== 'mouse' || event.button !== 0) return;
      event.preventDefault();
      box.setPointerCapture(event.pointerId);
      mouseX = event.clientX;
      mouseY = event.clientY;
      warmAt(...at(mouseX, mouseY), true);
      stop();
      shoot();
      firing = setInterval(shoot, 95);
    });

    for (const event of ['pointerup', 'pointercancel', 'lostpointercapture']) box.addEventListener(event, stop);
    window.addEventListener('blur', stop);

    box.addEventListener('touchstart', event => {
      if (event.touches.length !== 1) return;
      const touch = event.touches[0];
      firstTouch = { x: touch.clientX, y: touch.clientY, time: Date.now() };
      lastP = null;
      warmAt(...at(touch.clientX, touch.clientY), true);
    }, { passive: true });

    box.addEventListener('touchmove', event => {
      if (event.touches.length !== 1) return;
      const [fx, fy] = at(event.touches[0].clientX, event.touches[0].clientY);
      if (fx >= 0 && fx <= 1 && fy >= 0 && fy <= 1) warmAt(fx, fy);
    }, { passive: true });

    box.addEventListener('touchend', event => {
      const touch = event.changedTouches[0];
      if (firstTouch && Math.hypot(touch.clientX - firstTouch.x, touch.clientY - firstTouch.y) <= 10 && Date.now() - firstTouch.time <= 400) {
        hole(touch.clientX, touch.clientY);
        stamp();
      }
      firstTouch = null;
      lastP = null;
    }, { passive: true });

    box.addEventListener('touchcancel', () => {
      firstTouch = null;
      lastP = null;
    }, { passive: true });

    button.addEventListener('click', event => {
      if (event.detail) return;
      fullInk = !fullInk;
      inkUntil = 0;
      bloom = null;
      lastP = null;
      hx.clearRect(0, 0, HN, HN);
      draw();
      button.setAttribute('aria-pressed', String(fullInk));
      if (fullInk) stamp();
    });

    fit();
    new ResizeObserver(fit).observe(box);
    box.classList.add('is-printed');
    button.hidden = false;
    pass.querySelector('.pass-hint').hidden = false;
    pass.classList.add('pend');
    swing(pass, card);
  }

  const initialized = new WeakSet();
  const passObserver = new IntersectionObserver(entries => {
    for (const { target, isIntersecting } of entries) {
      if (!isIntersecting) {
        nearbyPasses.delete(target);
        continue;
      }
      nearbyPasses.add(target);
      if (!initialized.has(target)) {
        initialized.add(target);
        setupPass(target);
      }
    }
  }, { rootMargin: '260px 0px' });
  document.querySelectorAll('[data-team-pass]').forEach(pass => passObserver.observe(pass));
  document.addEventListener('pointermove', event => {
    if (event.pointerType !== 'mouse' || reduce.matches) return;
    for (const pass of nearbyPasses) swings.get(pass)?.(event);
  }, { passive: true });

  const strike = document.querySelector('[data-team-strike]');
  const stick = strike.querySelector('.strike-stick');
  const fill = stick.querySelector('.strike-fill');
  const head = stick.querySelector('.strike-head');
  const list = document.querySelector('[data-team-contributions]');
  const rows = [...list.querySelectorAll('.team-contribution')];
  const tag = document.querySelector('[data-team-tag]');
  const tagTitle = tag.querySelector('[data-team-tag-title]');
  const tagPeople = tag.querySelector('[data-team-tag-people]');
  let activeRow = null;
  let tx = 0, ty = 0, cx = 0, cy = 0, followFrame = 0;

  // Like the reference cursor tag, the preview follows the pointer with a short lag.
  function followTag() {
    followFrame = 0;
    const ease = reduce.matches ? 1 : .2;
    cx += (tx - cx) * ease;
    cy += (ty - cy) * ease;
    tag.style.left = cx + 'px';
    tag.style.top = cy + 'px';
    if (Math.abs(tx - cx) + Math.abs(ty - cy) > .5) followFrame = requestAnimationFrame(followTag);
  }

  function positionTag(event, immediate = false) {
    const gap = 15;
    const width = tag.offsetWidth, height = tag.offsetHeight;
    const right = event.clientX + gap;
    const below = event.clientY + gap;
    tx = right + width + gap <= innerWidth ? right : Math.max(gap, event.clientX - width - gap);
    ty = below + height + gap <= innerHeight ? below : Math.max(gap, event.clientY - height - gap);
    if (immediate) {
      cx = tx;
      cy = ty;
    }
    if (!followFrame) followTag();
  }

  function hideTag() {
    activeRow = null;
    tag.classList.remove('on');
    cancelAnimationFrame(followFrame);
    followFrame = 0;
  }

  rows.forEach(row => {
    const trigger = row.querySelector('.team-contribution__label button');
    const people = row.querySelector('.team-members');
    row.addEventListener('pointerenter', event => {
      if (event.pointerType === 'touch' || !hover.matches || !people.hidden) return;
      activeRow = row;
      tagTitle.textContent = trigger.textContent;
      tagPeople.replaceChildren(...Array.from(people.children, person => person.cloneNode(true)));
      positionTag(event, true);
      tag.classList.add('on');
    });
    row.addEventListener('pointermove', event => {
      if (activeRow === row) positionTag(event);
    });
    row.addEventListener('pointerleave', () => {
      if (activeRow === row) hideTag();
    });
    trigger.addEventListener('click', () => {
      hideTag();
      people.hidden = !people.hidden;
      trigger.setAttribute('aria-expanded', String(!people.hidden));
    });
  });
  window.addEventListener('resize', hideTag);
  window.addEventListener('scroll', hideTag, { passive: true });
  window.addEventListener('keydown', event => {
    if (event.key === 'Escape') hideTag();
  });
  const narrow = matchMedia('(max-width: 780px)');
  const language = document.documentElement.lang;
  const countName = language === 'tr' ? 'Katkı' : 'Contributions';

  function layer(top) {
    const box = document.createElement('div');
    box.className = 'imap mk' + (top ? ' on-red' : '');
    box.setAttribute('aria-hidden', 'true');
    const svg = document.createElementNS(namespace, 'svg');
    box.appendChild(svg);
    const labs = rows.map(row => {
      const label = document.createElement('span');
      label.className = 'w';
      for (const [selector, className] of [
        ['.team-contribution__index', 'n'],
        ['.team-contribution__label', 't'],
      ]) {
        const piece = document.createElement('span');
        piece.className = className;
        piece.textContent = row.querySelector(selector).textContent;
        if (className === 't') label.append(' ');
        label.append(piece);
      }
      box.appendChild(label);
      return label;
    });
    return { box, svg, labs };
  }

  const ink = layer(false), paper = layer(true);
  const layers = [ink, paper];
  const dots = [['3.4px', 34], ['1.8px', 96]].map(([radius, ahead]) => {
    const element = document.createElement('div');
    element.className = 'strike-dots';
    element.style.setProperty('--dr', radius);
    fill.after(element);
    return { element, ahead };
  });
  fill.before(ink.box);
  head.before(paper.box);
  const hud = document.createElement('div');
  hud.className = 'ink-hud mk';
  hud.setAttribute('aria-hidden', 'true');
  const printedCount = document.createElement('span');
  hud.append(countName + ' ', printedCount);
  stick.append(hud);

  let scene = null;
  let tick = 0;
  let lastProgress = -1;

  /* The original ink map draws the same strand twice, then clips the paper-coloured copy to the expanding ink. */
  function build() {
    const w = stick.clientWidth, h = stick.clientHeight;
    const mobile = narrow.matches;
    const ix = w * .52, iy = h * .47;
    const labelsPerSide = Math.ceil(ink.labs.length / 2);
    const inset = Math.max(14, w * (mobile ? .055 : .11));
    let g = mobile ? '<g>' : '<g filter="url(#team-ink)">';
    const spineX = y => ix + Math.sin(y * .021) * 3.5;
    const spineEnd = mobile ? h * .88 : iy;
    const drip = [[ix + w * .012, -4]];
    for (let yy = -2; yy < spineEnd; yy += 12) drip.push([spineX(yy), yy]);
    drip.push([mobile ? spineX(spineEnd) : ix, spineEnd]);
    const coordinates = pts => pts.map(q => q[0].toFixed(1) + ' ' + q[1].toFixed(1)).join(' L');
    g += '<path class="drop" d="M' + coordinates(drip) + '" pathLength="1" stroke-width="1.4"/>';
    ink.labs.forEach((a, i) => {
      const onLeft = i % 2 === 0;
      const aw = a.offsetWidth;
      const lx = onLeft ? inset : w - inset - aw;
      const position = mobile ? i / Math.max(1, ink.labs.length - 1) : Math.floor(i / 2) / Math.max(1, labelsPerSide - 1);
      const ey = h * (.15 + .69 * position);
      const ly = ey - a.offsetHeight / 2;
      layers.forEach(Ly => {
        Ly.labs[i].style.left = lx.toFixed(0) + 'px';
        Ly.labs[i].style.top = ly.toFixed(0) + 'px';
      });
      const gap = mobile ? 8 : 14;
      const ex = onLeft ? lx + aw + gap : lx - gap;
      const startY = mobile ? ey - Math.min(16, h * .025) : iy;
      const startX = mobile ? spineX(startY) : ix;
      const R = rnd(31 + i * 13);
      let px = -(ey - startY), py = ex - startX;
      const L = Math.hypot(px, py) || 1;
      px /= L;
      py /= L;
      const ph = R() * 6, amp = (8 + R() * 14) * (mobile ? .4 : 1), pts = [];
      for (let k = 0; k <= 48; k++) {
        const t = k / 48;
        const wv = Math.sin(t * Math.PI) * (Math.sin(t * 9 + ph) * amp * .35 + (R() - .5) * 4);
        pts.push([startX + (ex - startX) * t + px * wv, startY + (ey - startY) * t + py * wv]);
      }
      g += '<path class="s" d="M' + coordinates(pts) + '" pathLength="1" stroke-width="' + (2 - (i % 3) * .45) + '"/>';
      const twigStep = mobile ? 16 : 6;
      for (let b = twigStep; b < pts.length - 4; b += twigStep) {
        const q = pts[b], an = Math.atan2(pts[b + 1][1] - q[1], pts[b + 1][0] - q[0]) + (R() < .5 ? -1 : 1) * (.5 + R() * .45), bl = mobile ? 4 + R() * 7 : 8 + R() * 24;
        g += '<path class="b" data-i="' + i + '" data-t="' + (b / 48).toFixed(3) + '" d="M' + q[0].toFixed(1) + ' ' + q[1].toFixed(1) + ' l' + (Math.cos(an) * bl).toFixed(1) + ' ' + (Math.sin(an) * bl).toFixed(1) + '" pathLength="1" stroke-width=".8"/>';
      }
      g += '<circle class="e" cx="' + ex.toFixed(1) + '" cy="' + ey.toFixed(1) + '" r="0"/>';
    });
    g += '<circle class="impact" cx="' + ix.toFixed(1) + '" cy="' + iy.toFixed(1) + '" r="0"/></g>';
    layers.forEach(Ly => {
      Ly.svg.setAttribute('viewBox', '0 0 ' + w + ' ' + h);
      Ly.svg.innerHTML = g;
      Ly.drop = Ly.svg.querySelector('.drop');
      Ly.impact = Ly.svg.querySelector('.impact');
      Ly.strands = Ly.svg.querySelectorAll('path.s');
      Ly.branches = [...Ly.svg.querySelectorAll('path.b')].map(path => [path, Number(path.dataset.i), Number(path.dataset.t)]);
      Ly.ends = Ly.svg.querySelectorAll('circle.e');
    });

    const left = stick.getBoundingClientRect().left;
    const listTop = list.getBoundingClientRect().top;
    const moves = rows.map((row, i) => {
      const rr = row.querySelector('.team-contribution__label').getBoundingClientRect();
      const a = ink.labs[i], title = a.querySelector('.t');
      return [rr.left - left - title.offsetLeft - a.offsetLeft, rr.top - listTop - title.offsetTop - a.offsetTop];
    });
    return { ix, iy, radius: Math.hypot(Math.max(ix, w - ix), Math.max(iy, h - iy)), h, moves, mobile };
  }

  function SD(path, value) {
    const offset = (1 - value).toFixed(4);
    if (path.style.strokeDashoffset !== offset) path.style.strokeDashoffset = offset;
  }

  function paint() {
    tick = 0;
    if (strike.hidden) return;
    const r = strike.getBoundingClientRect();
    scene ??= build();
    const sp = seg(-r.top, 0, Math.max(1, r.height - scene.h));
    if (sp === lastProgress) return;
    lastProgress = sp;
    const g = seg(sp, .7, .88);
    const e = 1 - Math.pow(1 - g, 4);
    const circle = radius => 'circle(' + radius.toFixed(1) + 'px at ' + scene.ix.toFixed(1) + 'px ' + scene.iy.toFixed(1) + 'px)';
    const clip = circle(scene.radius * e);
    fill.style.clipPath = clip;
    paper.box.style.clipPath = clip;
    dots.forEach(({ element, ahead }) => {
      element.style.clipPath = circle(g > 0 && g < 1 ? scene.radius * e + ahead : 0);
    });
    head.classList.toggle('on-red', g > .55);
    hud.classList.toggle('on-red', g > .55);

    const step = .45 / Math.max(1, rows.length);
    const growth = rows.map((_, i) => seg(sp, .07 + i * step, .22 + i * step));
    const m = seg(sp, .86, .985), me = 1 - Math.pow(1 - m, 3);
    const done = sp >= .99;
    layers.forEach(Ly => {
      SD(Ly.drop, seg(sp, 0, scene.mobile ? .24 : .08) * (1 - me));
      Ly.impact.setAttribute('r', !scene.mobile && sp >= .08 ? 5 * (1 - me) : 0);
      Ly.strands.forEach((path, i) => {
        SD(path, growth[i] * (1 - me));
        Ly.ends[i].setAttribute('r', growth[i] >= 1 && me < .2 ? 3 : 0);
        Ly.labs[i].classList.toggle('on', growth[i] >= 1);
      });
      Ly.branches.forEach(([path, i, t]) => SD(path, seg((growth[i] * (1 - me) - t) * 6, 0, 1)));
      Ly.labs.forEach((lab, i) => {
        const [dx, dy] = scene.moves[i];
        lab.style.transform = m ? 'translate3d(' + (dx * me).toFixed(1) + 'px,' + (dy * me).toFixed(1) + 'px,0)' : '';
        lab.querySelector('.n').style.opacity = m ? Math.max(0, 1 - m * 2.2).toFixed(2) : '';
      });
      Ly.box.style.opacity = done ? '0' : '1';
    });
    printedCount.textContent = String(growth.filter(value => value >= 1).length).padStart(2, '0') + '/' + String(rows.length).padStart(2, '0');
    list.classList.toggle('hold', !done);
  }

  function schedule() {
    if (!tick) tick = requestAnimationFrame(paint);
  }

  function invalidate() {
    scene = null;
    lastProgress = -1;
    schedule();
  }

  function syncMotion() {
    strike.hidden = reduce.matches;
    strike.parentElement.classList.toggle('has-print-motion', !reduce.matches);
    list.classList.remove('hold');
    invalidate();
  }

  window.addEventListener('scroll', schedule, { passive: true });
  window.addEventListener('resize', invalidate, { passive: true });
  window.addEventListener('pageshow', invalidate);
  new ResizeObserver(invalidate).observe(list);
  document.fonts.ready.then(invalidate);
  reduce.addEventListener('change', syncMotion);
  syncMotion();
})();
