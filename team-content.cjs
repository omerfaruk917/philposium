// Staff pass markup and ink scene adapted from https://seifrinat.com/.
function renderTeam({ T, label, url, icon, asset, roundLink, escape, lang, portrait }) {
  const organisers = T('Düzenleme ekibi', 'Organising team');
  const designer = 'Ömer Faruk Gülsarı';
  const contributions = [
    ['programme', T('Program', 'Programme'), organisers, T('Sempozyumun oturumlarını ve sunum takvimini planlar.', 'Plans the symposium sessions and presentation schedule.')],
    ['papers', T('Bildiri süreci', 'Paper submissions'), organisers, T('Bildiri çağrısını ve başvuru sürecini yürütür, değerlendirme takvimini koordine eder.', 'Coordinates the call for papers, submissions and the review schedule.')],
    ['communications', T('Etkinlik iletişimi', 'Event communications'), organisers, T('Katılımcılarla iletişimi, etkinlik duyurularını ve bilgilendirmeleri yürütür.', 'Handles participant correspondence, announcements and event updates.')],
    ['web', T('Web tasarımı', 'Website design'), designer, T('Philposium’un web sitesini tasarladı ve geliştirdi.', 'Designed and developed the Philposium website.'), asset('credits.txt')],
  ];
  const exampleRoles = [
    ['programme', 'Program Koordinatörü', 'Programme Coordinator'],
    ['programme', 'Oturum Moderatörü', 'Session Moderator'],
    ['programme', 'Konuşmacı Sorumlusu', 'Speaker Liaison'],
    ['programme', 'Etkinlik Akışı Sorumlusu', 'Event Logistics Coordinator'],
    ['papers', 'Bildiri Koordinatörü', 'Submissions Coordinator'],
    ['papers', 'Başvuru Takip Sorumlusu', 'Applications Assistant'],
    ['papers', 'Değerlendirme İrtibatı', 'Review Liaison'],
    ['papers', 'Bildiri Editörü', 'Proceedings Editor'],
    ['communications', 'İletişim Koordinatörü', 'Communications Coordinator'],
    ['communications', 'Sosyal Medya Sorumlusu', 'Social Media Coordinator'],
    ['communications', 'Katılımcı İrtibatı', 'Participant Liaison'],
    ['communications', 'Görsel İletişim Sorumlusu', 'Visual Communications Coordinator'],
    ['web', 'Ön Yüz Geliştiricisi', 'Frontend Developer'],
    ['web', 'Web İçerik Editörü', 'Web Content Editor'],
  ];
  const profiles = [
    {
      name: organisers,
      role: T('Öğrenci ekibi', 'Student team'),
      photo: portrait,
      areas: ['programme', 'papers', 'communications'],
      facts: [
        [T('Kurum', 'Institution'), T('Marmara Üniversitesi', 'Marmara University')],
        [T('Bölüm', 'Department'), T('Felsefe', 'Philosophy')],
        [T('Görev', 'Role'), T('Program, bildiriler ve etkinlik iletişimi', 'Programme, submissions and event communications')],
      ],
    },
    {
      name: designer,
      role: T('Web tasarımı ve geliştirme', 'Website design and development'),
      photo: portrait,
      areas: ['web'],
      facts: [
        [T('Proje', 'Project'), 'Philposium ’27'],
        [T('Alan', 'Focus'), T('Felsefi mühendislik', 'Philosophical engineering')],
      ],
    },
    ...exampleRoles.map(([area, tr, en], index) => ({
      name: T('Örnek üye', 'Sample member') + ' ' + String(index + 1).padStart(2, '0'),
      role: T(tr, en),
      photo: portrait,
      areas: [area],
      facts: [[T('Katkı', 'Contribution'), contributions.find(([key]) => key === area)[1]]],
    })),
  ].map((profile, index) => ({ ...profile, number: String(index + 1).padStart(4, '0') }));

  const cards = profiles.map(({ name, role, photo, facts, number }, index) => {
    const stampPath = 'pass-stamp-' + number;
    return `<figure class="op pass" id="ekip-karti-${number}" aria-labelledby="pass-name-${number}" tabindex="-1" data-team-pass>
      <span class="pass-strap" aria-hidden="true"><svg viewBox="0 0 100 100" preserveAspectRatio="none"><line x1="48.6" y1="100" x2="34" y2="0"/><line x1="51.4" y1="100" x2="66" y2="0"/></svg></span>
      <div class="pass-card">
        <span class="pass-slot" aria-hidden="true"></span>
        <div class="pass-top mk"><span>PHILPOSIUM ’27 · ${T('EKİP KARTI', 'STAFF PASS')}</span><span>№ ${number}</span></div>
        <div class="op-v" data-label="${T('ONAYLI', 'APPROVED')}">
          <img class="op-photo" src="${asset(escape(photo.src))}" alt="${escape(photo.title[lang])}"${index ? ' loading="lazy"' : ''} draggable="false">
          <canvas class="op-ht" aria-hidden="true"></canvas>
          <button class="pass-photo-control" type="button" aria-label="${T('Portre mürekkebini aç veya geri getir', 'Reveal or restore the portrait ink')}" aria-pressed="false" hidden></button>
        </div>
        <div class="pass-f mk">
          <h2 class="pass-n"><span class="pn-n" id="pass-name-${number}">${escape(name)}</span><span class="pn-r">${escape(role)}</span></h2>
          ${facts.map(([key, value]) => `<b>${escape(key)}</b><span>${escape(value)}</span>`).join('')}
        </div>
        <div class="pass-bottom">
          <div class="pass-hint mk" aria-hidden="true" hidden>
            <span class="ph-a">${T('◍ Portrede gezdirin · Termokromik mürekkep', '◍ Rub the photo · Heat-sensitive ink')}</span>
            <span class="ph-b">${T('✳ Basılı tutun · Etiket basın', '✳ Click and hold · Print a label')}</span>
            <span class="ph-touch">${T('◍ Portreyi sürükleyin veya dokunup mühürleyin', '◍ Rub the photo or tap to stamp')}</span>
          </div>
          <div class="pass-bc"><svg class="bc" data-bc="PH-${number}" preserveAspectRatio="none" aria-hidden="true"></svg></div>
        </div>
        <div class="pass-stamp" aria-hidden="true"><svg viewBox="0 0 140 140"><defs><path id="${stampPath}" d="M70 70 m-53 0 a53 53 0 1 1 106 0 a53 53 0 1 1 -106 0"/></defs><g><circle cx="70" cy="70" r="67" fill="none" stroke="currentColor" stroke-width="3.2"/><circle cx="70" cy="70" r="62" fill="none" stroke="currentColor" stroke-width="1"/><circle cx="70" cy="70" r="44" fill="none" stroke="currentColor" stroke-width="1.6"/><text class="pass-ring"><textPath href="#${stampPath}" textLength="328" lengthAdjust="spacingAndGlyphs">PHILPOSIUM ’27 · ${T('MARMARA · EKİP KARTI', 'MARMARA · STAFF PASS')} · </textPath></text><text x="70" y="68" text-anchor="middle" class="pass-seal-title">PHILPOSIUM</text><text x="70" y="85" text-anchor="middle" class="pass-seal-status">${T('ONAYLI', 'APPROVED')}</text></g></svg></div>
      </div>
    </figure>`;
  }).join('\n');

  return `<div class="team-page">
    <svg class="symbols" aria-hidden="true" focusable="false">
      <filter id="team-ink" x="-20%" y="-20%" width="140%" height="140%" color-interpolation-filters="sRGB">
        <feTurbulence type="fractalNoise" baseFrequency="0.62" numOctaves="2" seed="11" result="n"/>
        <feDisplacementMap in="SourceGraphic" in2="n" scale="1.5" xChannelSelector="R" yChannelSelector="G" result="r"/>
        <feGaussianBlur in="r" stdDeviation="0.62" result="s"/>
        <feColorMatrix in="s" type="matrix" values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 13 -5.4"/>
      </filter>
      <filter id="team-stamp-ink" x="-5%" y="-5%" width="110%" height="110%">
        <feTurbulence type="fractalNoise" baseFrequency=".85" numOctaves="2" seed="4" result="n"/>
        <feColorMatrix in="n" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 -1.4 1.62" result="m"/>
        <feComposite in="SourceGraphic" in2="m" operator="in" result="s"/>
        <feTurbulence type="fractalNoise" baseFrequency=".035" numOctaves="1" seed="9" result="w"/>
        <feDisplacementMap in="s" in2="w" scale="2.2"/>
      </filter>
      <symbol id="m-sel" viewBox="0 0 32 32"><path d="M16 4 C16.8 11.6 20.4 15.2 28 16 C20.4 16.8 16.8 20.4 16 28 C15.2 20.4 11.6 16.8 4 16 C11.6 15.2 15.2 11.6 16 4 Z"/></symbol>
      <symbol id="m-awd" viewBox="0 0 32 32"><circle cx="16" cy="16" r="12"/><path d="M11 16.3 L14.6 19.8 L21.2 12.8"/></symbol>
      <symbol id="m-rs" viewBox="0 0 32 32"><circle cx="12" cy="16" r="8"/><circle cx="20" cy="16" r="8"/></symbol>
      <symbol id="m-typ" viewBox="0 0 32 32"><circle cx="16" cy="16" r="12"/><path d="M9.5 20.5 L13 11.5 L16.5 20.5 M10.9 17.2 H15.1"/><circle cx="20.6" cy="18.3" r="2.2"/><path d="M22.8 15.4 V20.5"/></symbol>
      <symbol id="m-brd" viewBox="0 0 32 32"><circle cx="16" cy="16" r="12"/><path d="M16 9.5 L22.5 16 L16 22.5 L9.5 16 Z"/><circle cx="16" cy="16" r="1.4" fill="currentColor" stroke="none"/></symbol>
      <symbol id="m-gen" viewBox="0 0 32 32"><path d="M11 4 H21 L28 11 V21 L21 28 H11 L4 21 V11 Z"/><path d="M10.5 20.5 L13.5 11.5 L16.5 20.5 M11.6 17.4 H15.4 M21 11.5 V20.5 M19.3 11.5 H22.7 M19.3 20.5 H22.7"/></symbol>
      <symbol id="m-3d" viewBox="0 0 32 32"><path d="M16 4 L26.4 10 V22 L16 28 L5.6 22 V10 Z M5.6 10 L16 16 L26.4 10 M16 16 V28"/></symbol>
      <symbol id="m-ill" viewBox="0 0 32 32"><path d="M16 4.2 C23.6 3.8 28.3 9.2 27.8 16.4 C27.3 23.8 22.2 28.2 15.6 27.8 C8.9 27.4 4.2 22.8 4.4 15.8 C4.6 9.2 9.2 4.6 16 4.2 Z"/><circle cx="12.2" cy="13.6" r="1.4" fill="currentColor" stroke="none"/><circle cx="19.8" cy="13.6" r="1.4" fill="currentColor" stroke="none"/><path d="M11.2 18.8 Q16 22.6 20.8 18.8"/></symbol>
    </svg>
    <h1 class="team-page__title">${label('team')}</h1>
    <a class="skip" href="#katki-listesi">${T('Katkı listesine geç', 'Skip to contributions')}</a>
    <div class="team-hero layout">
      <div class="team-passes">${cards}</div>
    </div>
    <section class="team-map" id="katkilar" aria-labelledby="katki-baslik">
      <div class="strike" data-team-strike hidden>
        <div class="strike-stick">
          <div class="strike-fill" aria-hidden="true"></div>
          <div class="strike-head layout">
            <a href="#katki-listesi">${T('Listeye geç', 'Skip to list')} <span aria-hidden="true">↓</span></a>
          </div>
        </div>
      </div>
      <div class="team-contributions" id="katki-listesi" tabindex="-1" data-team-contributions>
        <div class="layout team-contributions__inner">
          <h2 id="katki-baslik">${T('Katkılar', 'Contributions')}</h2>
          <ol class="team-contributions__list" role="list">
            ${contributions.map(([area, title, person, description, source], index) => `<li class="team-contribution">
              <span class="team-contribution__index mk" aria-hidden="true">[${String(index + 1).padStart(2, '0')}]</span>
              <h3 class="team-contribution__label"><button type="button" aria-expanded="false" aria-controls="team-people-${area}">${escape(title)}</button></h3>
              <div class="team-contribution__detail">
                <p class="team-contribution__person">${escape(person)}</p>
                <p>${escape(description)}</p>${source ? `
                <a href="${escape(source)}">${T('Site künyesi', 'Website credits')}${icon('diag')}</a>` : ''}
              </div>
              <ul class="team-members" id="team-people-${area}" role="list" hidden>
                ${profiles.filter(profile => profile.areas.includes(area)).map(({ name, role, photo, number }) => `<li><a class="team-member" href="#ekip-karti-${number}">
                  <img src="${asset(escape(photo.thumb || photo.src))}" width="46" height="57" alt="" loading="lazy">
                  <span><strong>${escape(name)}</strong><small>${escape(role)}</small></span>
                </a></li>`).join('\n')}
              </ul>
            </li>`).join('\n')}
          </ol>
        </div>
      </div>
    </section>
    <div class="team-tag" data-team-tag aria-hidden="true" inert>
      <div class="team-tag__head"><p data-team-tag-title></p><img src="${asset('design/phil-logo-kiwi.svg')}" width="25" height="19" alt=""></div>
      <ul class="team-members" data-team-tag-people></ul>
    </div>
    <section class="team-contact layout" aria-labelledby="team-contact-title">
      <h2 id="team-contact-title">${T('Ekibe ulaşın', 'Contact the team')}</h2>
      ${roundLink(url('contact'), T('İletişim formu', 'Contact form'))}
    </section>
  </div>`;
}

module.exports = { renderTeam };
