// Staff pass markup and ink scene adapted from https://seifrinat.com/.
function renderTeam({ T, label, url, asset, roundLink, escape }) {
  const academicCommittee = T('Akademik Komite', 'Academic Committee');
  const nameOrder = new Intl.Collator('tr');
  const teamMembers = [
    ['mete', 'Abdurrahman Mete', 'dscf2574'],
    ['rana', 'Rana Kahraman', 'dscf2303'],
    ['kubra', 'Hatice Kübra Çakır', 'dscf2594'],
    ['omer', 'Ömer Faruk Gülsarı', 'dscf2312', T('Web tasarımı', 'Web design')],
    ['ipek', 'İpek Alarçin', 'ipek-3'],
    ['ruveyda', 'Ru’veyda T.', 'dscf2484'],
    ['nour', 'Nour Hasanato', 'dscf2385'],
    ['eylul', 'Eylül Sude Can', 'dscf2319'],
    ['perihan', 'Perihan Tüfekçi', 'dscf2213'],
    ['ali', 'Ali Bera', 'dscf2191-edit'],
    ['fazilet', 'Fazilet Ceren Efendioğlu', 'dscf2175'],
    ['muhammed', 'Muhammed Selvi', 'dscf2138'],
    ['ikbal', 'Muhammed İkbal İnce', 'dscf2112-edit-edit'],
    ['yusuf', 'Yusuf El-Salihi', 'dscf2091'],
    ['azra', 'Azra Bostancı', 'dscf2061-edit'],
    ['gozde', 'Gözde Altay', 'dscf2053-edit'],
    ['cagla', 'Çağla Dede', 'dscf2038-edit'],
    ['sena', 'Sena Yıldırım', 'dscf2034'],
  ];
  teamMembers.sort(([, first], [, second]) => nameOrder.compare(first, second));
  const profiles = [
    ['nurdane', 'Nurdane Şimşek Knoll', 'dscf2541', academicCommittee],
    ['cagdas', 'Çağdaş Karataş', 'dscf2294', academicCommittee],
    ['bengisu', 'Bengisu Mete Satır', 'dscf2545', academicCommittee],
    ...teamMembers,
  ].map(([key, name, photo, role], index) => ({
    key, name, role, photo: asset(`assets/team/${photo}`),
    number: String(index + 1).padStart(4, '0'),
  }));
  const peopleByKey = new Map(profiles.map(profile => [profile.key, profile]));
  const contributions = [
    ['coordination', T('Genel Koordinasyon', 'General Coordination'), ['sena', 'azra', 'nour', 'ipek']],
    ['research', T('Akademik Araştırma', 'Academic Research'), ['ikbal', 'rana']],
    ['review', T('Akademik Değerlendirme ve Yayınlar', 'Academic Review & Publications'), ['yusuf', 'muhammed']],
    ['participants', T('Katılımcı İlişkileri', 'Participant Relations'), ['gozde', 'nour']],
    ['programme', T('Program ve Oturumlar', 'Programme & Sessions'), ['cagla', 'fazilet']],
    ['institutional', T('Kurumsal İlişkiler ve Sponsorluk', 'Institutional Relations & Sponsorship'), ['azra', 'yusuf', 'muhammed']],
    ['finance', T('Finans ve Kaynaklar', 'Finance & Resources'), ['azra', 'ali']],
    ['design', T('Görsel Kimlik ve Tasarım', 'Visual Identity & Design'), ['sena', 'omer']],
    ['media', T('Medya ve İletişim', 'Media & Communications'), ['muhammed', 'mete', 'kubra']],
    ['digital', T('Dijital Altyapı', 'Digital Infrastructure'), ['ali', 'omer']],
    ['technical', T('Teknik Operasyonlar', 'Technical Operations'), ['ali', 'muhammed']],
    ['documentation', T('Görsel Belgeleme', 'Visual Documentation'), ['gozde', 'ruveyda']],
    ['academic', academicCommittee, ['nurdane', 'bengisu', 'cagdas']],
  ];

  function contributionRow([area, title, keys], index) {
    const people = keys.map(key => peopleByKey.get(key));
    return `<li class="team-contribution">
      <span class="team-contribution__index mk" aria-hidden="true">[${String(index + 1).padStart(2, '0')}]</span>
      <h3 class="team-contribution__label"><button type="button" aria-expanded="false" aria-controls="team-people-${area}">${escape(title)}</button></h3>
      <p class="team-contribution__person">${people.map(({ name }) => escape(name)).join(', ')}</p>
      <ul class="team-members" id="team-people-${area}" role="list" hidden>
        ${people.map(({ name, photo, number }) => `<li><a class="team-member" href="#ekip-karti-${number}">
          <img src="${escape(photo)}-thumb.webp" width="46" height="57" alt="" loading="lazy" decoding="async">
          <strong>${escape(name)}</strong>
        </a></li>`).join('\n')}
      </ul>
    </li>`;
  }

  const cards = profiles.map(({ name, role, photo, number }, index) => {
    const stampPath = 'pass-stamp-' + number;
    return `<figure class="op pass" id="ekip-karti-${number}" aria-labelledby="pass-name-${number}" tabindex="-1" data-team-pass>
      <span class="pass-strap" aria-hidden="true"><svg viewBox="0 0 100 100" preserveAspectRatio="none"><line x1="48.6" y1="100" x2="34" y2="0"/><line x1="51.4" y1="100" x2="66" y2="0"/></svg></span>
      <div class="pass-card">
        <span class="pass-slot" aria-hidden="true"></span>
        <div class="pass-top mk"><span>PHILPOSIUM ’27 · ${T('EKİP KARTI', 'STAFF PASS')}</span><span>№ ${number}</span></div>
        <div class="op-v" data-label="APPROVED">
          <img class="op-photo" src="${escape(photo)}.webp" srcset="${escape(photo)}-480.webp 480w, ${escape(photo)}.webp 960w"
            sizes="(min-width: 960px) 450px, (max-width: 545px) calc(100vw - 68px), 480px"
            width="960" height="960" alt="" decoding="async"${index > 1 ? ' loading="lazy"' : ''} draggable="false">
          <canvas class="op-ht" aria-hidden="true"></canvas>
          <button class="pass-photo-control" type="button" aria-label="${T('Portre mürekkebini aç veya geri getir', 'Reveal or restore the portrait ink')}" aria-pressed="false" hidden></button>
        </div>
        <h2 class="pass-n"><span class="pn-n" id="pass-name-${number}">${escape(name)}</span>${role ? `<span class="pn-r">${escape(role)}</span>` : ''}</h2>
        <div class="pass-bottom">
          <div class="pass-hint mk" aria-hidden="true" hidden>
            <span class="ph-a">${T('◍ Portrede gezdirin', '◍ Rub the portrait')}</span>
            <span class="ph-b">${T('✳ Mühür için basılı tutun', '✳ Hold to stamp')}</span>
            <span class="ph-touch">${T('✳ Mühür için dokunun', '✳ Tap to stamp')}</span>
          </div>
          <div class="pass-bc"><svg class="bc" data-bc="PH-${number}" preserveAspectRatio="none" aria-hidden="true"></svg></div>
        </div>
        <div class="pass-stamp" aria-hidden="true"><svg viewBox="0 0 140 140"><defs><path id="${stampPath}" d="M70 70 m-53 0 a53 53 0 1 1 106 0 a53 53 0 1 1 -106 0"/></defs><g><circle cx="70" cy="70" r="67" fill="none" stroke="currentColor" stroke-width="3.2"/><circle cx="70" cy="70" r="62" fill="none" stroke="currentColor" stroke-width="1"/><circle cx="70" cy="70" r="44" fill="none" stroke="currentColor" stroke-width="1.6"/><text class="pass-ring"><textPath href="#${stampPath}" textLength="328" lengthAdjust="spacingAndGlyphs">PHILPOSIUM ’27 · MARMARA · STAFF PASS · </textPath></text><text x="70" y="68" text-anchor="middle" class="pass-seal-title">PHILPOSIUM</text><text x="70" y="85" text-anchor="middle" class="pass-seal-status">APPROVED</text></g></svg></div>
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
            ${contributions.map(contributionRow).join('\n')}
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
