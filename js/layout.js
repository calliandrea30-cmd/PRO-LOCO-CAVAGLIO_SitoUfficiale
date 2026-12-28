/**
 * Pro Loco Cavaglio d'Agogna APS - Layout Centralizzato & Motion Engine
 * Genera automaticamente Header, Live News, Footer, Modali comuni (Privacy GDPR, Trasparenza, Share, Toast),
 * grana materica, drawer mobile animato, scroll reveals e choreography fail-safe.
 */

(function () {
  'use strict';

  // Attiva classe js-motion prima del paint per reveal fail-safe
  document.documentElement.classList.add('js-motion');

  // Configurazione globale
  window.CONFIG_PRO_LOCO = window.CONFIG_PRO_LOCO || {
    nomeAssociazione: "Associazione Turistica Pro Loco Cavaglio d'Agogna APS",
    sede: "Via Cavaglietto, 28010 Cavaglio d'Agogna (NO)",
    cf: "91004540034",
    piva: "01501400038",
    email: "proloco.cavaglio@gmail.com",
    instagram: "https://www.instagram.com/proloco_cavaglio/",
    dominio: "https://calliandrea30-cmd.github.io/PRO-LOCO-CAVAGLIO_SitoUfficiale",
    meteoLat: 45.6139,
    meteoLon: 8.4872
  };

  // Pagine del sito
  const PAGINE = [
    { id: 'home', file: 'index.html', label: 'Home' },
    { id: 'eventi', file: 'eventi.html', label: 'Eventi' },
    { id: 'menu', file: 'menu.html', label: 'Menù' },
    { id: 'rubriche', file: 'rubriche.html', label: 'Rubriche' },
    { id: 'foto', file: 'foto.html', label: 'Foto & Video' },
    { id: 'utile', file: 'cavaglio-utile.html', label: 'Cavaglio Utile' },
    { id: 'soci', file: 'soci.html', label: 'Area Soci' },
    { id: 'chisiamo', file: 'chi-siamo.html', label: 'Chi Siamo & Contatti' }
  ];

  // Rileva la pagina corrente
  function getCurrentPageId() {
    const bodyPage = document.body.dataset.page;
    if (bodyPage) return bodyPage;

    const path = window.location.pathname.toLowerCase();
    const filename = path.substring(path.lastIndexOf('/') + 1) || 'index.html';

    for (const p of PAGINE) {
      if (filename === p.file || (filename === '' && p.file === 'index.html')) {
        return p.id;
      }
    }
    if (filename.includes('eventi')) return 'eventi';
    if (filename.includes('menu')) return 'menu';
    if (filename.includes('rubriche')) return 'rubriche';
    if (filename.includes('foto')) return 'foto';
    if (filename.includes('utile')) return 'utile';
    if (filename.includes('soci')) return 'soci';
    if (filename.includes('chi-siamo') || filename.includes('chisiamo')) return 'chisiamo';
    return 'home';
  }

  // Inietta layer grana carta materica (leggero, pointer-events: none)
  function injectPageGrain() {
    if (document.querySelector('.page-grain')) return;
    const grain = document.createElement('div');
    grain.className = 'page-grain';
    grain.setAttribute('aria-hidden', 'true');
    document.body.appendChild(grain);
  }

  // Genera Barra Live News (senza emoji grezze, con micro-icone SVG nitide)
  function renderLiveBar() {
    const target = document.getElementById('site-live-bar');
    if (!target) return;

    const dotSep = `<span class="w-1.5 h-1.5 rounded-full bg-sun/85 inline-block shrink-0" aria-hidden="true"></span>`;
    const itemsHtml = `
      <span class="inline-flex items-center gap-2">
        <span class="font-mono-label text-[10px] text-sun/90">2027</span>
        <span><strong>Bozza Programma 2027:</strong> Uscite le prime date in calendario! <a href="eventi.html?filtro=2027" class="underline decoration-sun/60 underline-offset-2 text-sun hover:text-white font-bold transition">Scopri il programma →</a></span>
      </span>
      ${dotSep}
      <span class="inline-flex items-center gap-2">
        <span class="font-mono-label text-[10px] text-sun/90">SOCI</span>
        <span><strong>Assemblea Soci:</strong> Martedì 15 Dicembre – 1ª convocazione ore <strong>19:45</strong> | 2ª convocazione ore <strong>21:00</strong></span>
      </span>
      ${dotSep}
      <span class="inline-flex items-center gap-2">
        <span class="font-mono-label text-[10px] text-hill">EVENTO</span>
        <span><strong>Auguri di Natale (24 Dic):</strong> Vin brulé e auguri dopo la messa della vigilia – Ingresso libero</span>
      </span>
      ${dotSep}
      <span class="inline-flex items-center gap-2">
        <span class="font-mono-label text-[10px] text-coral">RUBRICA</span>
        <span><strong>Nuova Rubrica Mensile:</strong> Scopri la ricetta della Paniscia Novarese e il vino consigliato dalla Sommelier!</span>
      </span>
      ${dotSep}
      <span class="inline-flex items-center gap-2">
        <span class="font-mono-label text-[10px] text-sun/90">FOTO</span>
        <span><strong>Foto del Mese:</strong> Invia il tuo scatto di Cavaglio via email a <strong>proloco.cavaglio@gmail.com</strong></span>
      </span>
      ${dotSep}
    `;

    target.className = "w-full bg-[#141518] text-white text-xs sm:text-[13px] py-2 px-3 sm:px-6 relative z-50 border-b border-white/10";
    target.innerHTML = `
      <div class="max-w-7xl mx-auto flex items-center justify-between gap-3">
        <div class="flex items-center gap-2 shrink-0">
          <span class="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full font-mono-label text-[10px] bg-coral text-white shadow-sm">
            <span class="w-1.5 h-1.5 rounded-full bg-sun animate-pulse"></span>
            Live News
          </span>
        </div>
        <div class="marquee-wrapper flex-1 min-w-0">
          <div class="marquee-track tabular-nums text-xs sm:text-[13px] font-medium text-white/90">
            ${itemsHtml}
            <span class="marquee-duplicate inline-flex items-center gap-9" aria-hidden="true">${itemsHtml}</span>
          </div>
        </div>
        <div class="shrink-0 hidden sm:flex items-center gap-3">
          <a href="cavaglio-utile.html" class="btn-press inline-flex items-center gap-1 text-xs font-extrabold text-sun hover:text-white transition">
            <span>Cavaglio Utile</span>
            <span class="arrow-nudge">→</span>
          </a>
        </div>
      </div>
    `;
  }

  // Genera Header, Pill Navigation e Mobile Drawer
  function renderHeader(currentId) {
    const target = document.getElementById('site-header');
    if (!target) return;

    target.className = "site-header-bar w-full sticky top-0 z-40";

    const navLinksHtml = PAGINE.map(p => {
      const isActive = p.id === currentId;
      const activeClass = isActive
        ? "tab-active"
        : "text-ink/80 hover:text-ink";
      return `<a href="${p.file}" ${isActive ? 'aria-current="page"' : ''} class="nav-link-item px-3.5 py-2 rounded-full ${activeClass}">${p.label}</a>`;
    }).join('');

    const mobileLinksHtml = PAGINE.map((p, idx) => {
      const isActive = p.id === currentId;
      const activeClass = isActive
        ? "bg-ink text-white font-extrabold shadow-sm"
        : "text-ink hover:bg-paper font-bold";
      return `
        <a href="${p.file}" style="--i:${idx}" ${isActive ? 'aria-current="page"' : ''} class="mobile-drawer-link min-h-[46px] flex items-center justify-between w-full text-left px-4 py-3 rounded-2xl text-sm uppercase tracking-wide ${activeClass}">
          <span>${p.label}</span>
          <span class="font-mono-label text-[10px] opacity-55">0${idx + 1}</span>
        </a>
      `;
    }).join('');

    target.innerHTML = `
      <div class="max-w-7xl mx-auto px-4 sm:px-6 h-[76px] flex items-center justify-between gap-2">
        <!-- Logo Ufficiale Pro Loco Cavaglio d'Agogna APS -->
        <a href="index.html" class="btn-press flex items-center text-left group focus:outline-none shrink-0" aria-label="Home Associazione Turistica Pro Loco Cavaglio d'Agogna APS">
          <div class="w-28 sm:w-36 transition-transform duration-300 ease-out group-hover:scale-[1.025]">
            <svg viewBox="0 0 360 135" class="w-full h-auto" aria-hidden="true">
              <path d="M 8 78 Q 48 34 72 22 Q 82 18 85 32 L 94 74 Q 76 42 52 46 Q 28 50 8 78 Z" fill="#141518"/>
              <path d="M 88 22 Q 96 64 102 74 Q 108 78 118 68 Q 145 40 172 18 Q 140 36 112 46 Q 98 48 88 22 Z" fill="#6EB34E"/>
              <path d="M 116 74 Q 152 34 182 14 Q 192 8 206 18 Q 275 68 352 122 Q 268 72 204 44 Q 168 30 116 74 Z" fill="#141518"/>
              <text x="48" y="96" font-family="'Plus Jakarta Sans', sans-serif" font-weight="800" font-size="33" fill="#141518" letter-spacing="-0.5">Pro Loco</text>
              <line x1="50" y1="108" x2="108" y2="108" stroke="#141518" stroke-width="1.8"/>
              <text x="116" y="112" font-family="'Plus Jakarta Sans', sans-serif" font-weight="700" font-size="12.5" fill="#141518" letter-spacing="0.4">CAVAGLIO D'AGOGNA</text>
              <text x="116" y="127" font-family="'Plus Jakarta Sans', sans-serif" font-weight="700" font-size="12.5" fill="#141518" letter-spacing="0.4">APS</text>
            </svg>
          </div>
        </a>

        <!-- Menu Desktop a Pillola -->
        <nav aria-label="Navigazione principale" class="nav-pill-shell hidden xl:flex items-center gap-0.5 p-1.5 rounded-full text-[11px] font-extrabold uppercase tracking-wide">
          ${navLinksHtml}
        </nav>

        <!-- Pulsante Contatti Rapido & Hamburger Mobile Morph -->
        <div class="flex items-center gap-2 shrink-0">
          <a href="chi-siamo.html#contatti" class="group btn-press btn-physical min-h-[42px] hidden sm:inline-flex items-center gap-2 bg-white hover:bg-ink hover:text-white text-ink border border-ink/12 font-extrabold text-xs uppercase tracking-wider pl-4 pr-2 py-1.5 rounded-full">
            <span>Contatta</span>
            <span class="btn-arrow-chip bg-paper group-hover:bg-sun text-cobalt group-hover:text-ink" aria-hidden="true">
              <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.4" d="M5 12h14M13 5l7 7-7 7"/></svg>
            </span>
          </a>
          <button id="mobile-menu-btn" type="button" onclick="window.toggleMobileMenu()" class="btn-press min-w-[44px] min-h-[44px] inline-flex items-center justify-center xl:hidden p-2.5 rounded-full bg-white border border-ink/12 text-ink hover:bg-sun shadow-sm relative z-[70]" aria-label="Apri menu di navigazione" aria-expanded="false" aria-controls="mobile-menu">
            <span class="burger-bars" aria-hidden="true">
              <span></span><span></span><span></span>
            </span>
          </button>
        </div>
      </div>
    `;

    // Inietta Drawer Mobile + Scrim nel body (così sta sempre sopra allo sticky header)
    if (!document.getElementById('mobile-menu')) {
      const drawerWrap = document.createElement('div');
      drawerWrap.id = 'mobile-drawer-wrapper';
      drawerWrap.className = 'xl:hidden';
      drawerWrap.innerHTML = `
        <div id="mobile-menu-scrim" class="mobile-drawer-scrim" onclick="window.setMobileMenu(false)" aria-hidden="true"></div>
        <aside id="mobile-menu" class="mobile-drawer-panel" aria-label="Menu mobile" aria-hidden="true">
          <div class="flex items-center justify-between border-b border-ink/10 pb-4 mb-4">
            <div>
              <span class="font-mono-label text-[10px] text-cobalt block">Navigazione</span>
              <span class="font-display text-2xl uppercase text-ink leading-none">Pro Loco Cavaglio</span>
            </div>
            <button type="button" onclick="window.setMobileMenu(false)" class="btn-press w-10 h-10 rounded-full bg-paper hover:bg-ink hover:text-white text-ink flex items-center justify-center" aria-label="Chiudi menu">
              <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.2" d="M6 18L18 6M6 6l12 12"/></svg>
            </button>
          </div>
          <nav class="space-y-1.5 flex-grow">
            ${mobileLinksHtml}
          </nav>
          <div class="pt-5 mt-5 border-t border-ink/10 space-y-2.5">
            <p class="font-mono-label text-[10px] text-ink/50">45°36'N · 8°29'E — Colline Novaresi</p>
            <a href="mailto:proloco.cavaglio@gmail.com" class="btn-press min-h-[44px] flex items-center justify-center text-center w-full bg-cobalt hover:bg-cobalt-dark text-white font-extrabold text-xs uppercase tracking-wider py-3 px-4 rounded-full shadow">
              proloco.cavaglio@gmail.com
            </a>
          </div>
        </aside>
      `;
      document.body.appendChild(drawerWrap);
    }
  }

  // Genera Footer Istituzionale Completo
  function renderFooter() {
    const target = document.getElementById('site-footer');
    if (!target) return;

    target.className = "w-full bg-[#141518] text-white pt-16 pb-10 px-4 sm:px-6 border-t border-white/10 relative";
    target.innerHTML = `
      <div class="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-12 gap-10 pb-12 border-b border-white/10">
        <!-- Colonna 1: Info Istituzionali APS -->
        <div class="md:col-span-5 space-y-4">
          <div class="inline-flex items-center gap-2.5 bg-white px-4 py-2 rounded-2xl shadow-sm">
            <span class="w-2 h-2 rounded-full bg-hill shrink-0"></span>
            <span class="font-extrabold text-ink text-sm sm:text-base tracking-tight">Associazione Turistica Pro Loco Cavaglio d'Agogna APS</span>
          </div>
          <p class="text-xs sm:text-sm text-white/70 leading-relaxed max-w-md">
            Associazione Turistica Pro Loco Cavaglio d'Agogna APS (Associazione di Promozione Sociale) impegnata nella valorizzazione del territorio, della cultura, delle tradizioni contadine ed enogastronomiche di Cavaglio d'Agogna (NO).
          </p>
          <div class="text-xs text-white/75 space-y-2 tabular-nums pt-1">
            <p class="text-sun font-bold inline-flex items-start gap-2">
              <svg class="w-4 h-4 shrink-0 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"/><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"/></svg>
              <span>Sede Legale & Operativa: Via Cavaglietto, 28010 Cavaglio d'Agogna (NO)</span>
            </p>
            <p class="font-mono text-[11px] text-white/70">
              CF <strong class="text-white select-all">91004540034</strong> <span class="text-white/30 mx-1.5">|</span> P.IVA <strong class="text-white select-all">01501400038</strong>
            </p>
          </div>
        </div>

        <!-- Colonna 2: Navigazione Rapida -->
        <div class="md:col-span-3 space-y-2 text-xs sm:text-sm">
          <h4 class="font-mono-label text-sun mb-3">Navigazione</h4>
          <ul class="space-y-0.5 text-white/80">
            <li><a href="index.html" class="min-h-[40px] flex items-center hover:text-sun transition">Home Page</a></li>
            <li><a href="eventi.html" class="min-h-[40px] flex items-center hover:text-sun transition tabular-nums">Eventi & Archivio</a></li>
            <li><a href="menu.html" class="min-h-[40px] flex items-center hover:text-sun transition">Menù & Cucina</a></li>
            <li><a href="rubriche.html" class="min-h-[40px] flex items-center hover:text-sun transition">Le Rubriche di Cavaglio</a></li>
            <li><a href="foto.html" class="min-h-[40px] flex items-center hover:text-sun transition">Archivio Foto & Video</a></li>
            <li><a href="cavaglio-utile.html" class="min-h-[40px] flex items-center hover:text-sun transition">Cavaglio Utile</a></li>
            <li><a href="soci.html" class="min-h-[40px] flex items-center hover:text-sun transition">Area Soci, Tesseramento & 5×1000</a></li>
            <li><a href="chi-siamo.html" class="min-h-[40px] flex items-center hover:text-sun transition">Chi Siamo, Sedi & Contatti</a></li>
          </ul>
        </div>

        <!-- Colonna 3: Contatti, Social & Trasparenza -->
        <div class="md:col-span-4 space-y-4">
          <h4 class="font-mono-label text-sun">Contatti & Trasparenza</h4>
          <p class="text-xs sm:text-sm text-white/75">
            Email Ufficiale:<br />
            <a href="mailto:proloco.cavaglio@gmail.com" class="inline-flex items-center min-h-[40px] underline decoration-white/30 hover:decoration-sun underline-offset-4 hover:text-sun font-bold text-white transition">proloco.cavaglio@gmail.com</a>
          </p>
          <div class="flex flex-wrap items-center gap-2.5 pt-1">
            <a href="https://www.instagram.com/proloco_cavaglio/" target="_blank" rel="noopener" class="btn-press min-h-[44px] inline-flex items-center gap-2 bg-gradient-to-r from-[#833AB4] via-[#FD1D1D] to-[#F77737] text-white font-extrabold text-xs uppercase px-4 py-2.5 rounded-full shadow transition hover:brightness-110">
              <span>Instagram @proloco_cavaglio</span>
              <span aria-hidden="true">↗</span>
            </a>
            <a href="chi-siamo.html#contatti" class="btn-press min-h-[44px] inline-flex items-center gap-1.5 bg-white/10 hover:bg-white/20 text-white border border-white/15 font-extrabold text-xs uppercase px-4 py-2.5 rounded-full transition">
              <span>Modulo Contatti</span>
              <span class="arrow-nudge">→</span>
            </a>
          </div>
          <div class="pt-2 flex flex-wrap gap-x-5 gap-y-1 text-xs">
            <button type="button" onclick="window.openPrivacyModal()" class="min-h-[40px] inline-flex items-center text-sun underline decoration-sun/40 hover:decoration-white underline-offset-4 hover:text-white font-bold transition">
              Informativa Privacy (GDPR)
            </button>
            <button type="button" onclick="window.openTransparencyDoc('statuto')" class="min-h-[40px] inline-flex items-center text-white/75 underline decoration-white/25 hover:decoration-sun underline-offset-4 hover:text-sun transition">
              Trasparenza APS (D.Lgs. 117/2017)
            </button>
          </div>
        </div>
      </div>

      <div class="max-w-7xl mx-auto pt-6 flex flex-col sm:flex-row items-center justify-between text-center sm:text-left text-xs text-white/60 gap-3 tabular-nums">
        <span>© 2026 Pro Loco Cavaglio d'Agogna APS • CF 91004540034 • P.IVA 01501400038</span>
        <div class="flex items-center gap-4">
          <span class="font-mono-label text-[10px] text-white/40 hidden md:inline">45°36'N · 8°29'E</span>
          <button type="button" onclick="window.openPrivacyModal()" class="min-h-[40px] inline-flex items-center underline decoration-white/25 hover:text-white transition">Privacy & Cookie Policy</button>
        </div>
      </div>
    `;
  }

  // Modali Comuni (Privacy, Trasparenza, Condivisione, Toast)
  function injectCommonModals() {
    if (document.getElementById('common-modals-container')) return;

    const div = document.createElement('div');
    div.id = 'common-modals-container';
    div.innerHTML = `
      <!-- MODAL PRIVACY & COOKIE POLICY (GDPR) -->
      <div id="privacy-modal" onclick="if(event.target===this) window.closeModal('privacy-modal')" class="fixed inset-0 z-50 hidden bg-ink/80 backdrop-blur-sm flex items-center justify-center p-4">
        <div class="modal-panel-animate bg-white rounded-3xl max-w-2xl w-full p-6 sm:p-8 shadow-2xl border border-ink/10 max-h-[90vh] overflow-y-auto">
          <div class="flex items-start justify-between border-b border-ink/10 pb-4 mb-5 gap-4">
            <div>
              <span class="inline-block bg-cobalt text-white text-[10px] font-extrabold uppercase px-2.5 py-0.5 rounded-full mb-1">
                Regolamento UE 2016/679 (GDPR)
              </span>
              <h3 class="font-display text-3xl uppercase text-ink leading-none">INFORMATIVA PRIVACY & COOKIE</h3>
            </div>
            <button type="button" onclick="window.closeModal('privacy-modal')" class="btn-press p-2 rounded-full bg-paper hover:bg-ink hover:text-white text-ink shrink-0 transition" aria-label="Chiudi">
              <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.2" d="M6 18L18 6M6 6l12 12"/></svg>
            </button>
          </div>
          <div class="space-y-4 text-xs sm:text-sm text-ink/85 leading-relaxed">
            <div class="bg-paper rounded-2xl p-4 border border-ink/10 tabular-nums">
              <h4 class="font-extrabold uppercase text-xs text-cobalt mb-1">1. Titolare del Trattamento</h4>
              <p>
                <strong>Pro Loco Cavaglio d'Agogna APS</strong><br>
                Sede Legale & Operativa: Via Cavaglietto – 28010 Cavaglio d'Agogna (NO)<br>
                Codice Fiscale: <strong>91004540034</strong> • Partita IVA: <strong>01501400038</strong><br>
                Email di contatto: <a href="mailto:proloco.cavaglio@gmail.com" class="underline font-bold text-cobalt">proloco.cavaglio@gmail.com</a>
              </p>
            </div>
            <div>
              <h4 class="font-extrabold uppercase text-xs text-ink mb-1">2. Tipologia di Dati Trattati e Finalità</h4>
              <ul class="space-y-1.5 list-disc pl-5">
                <li><strong>Richieste Tesseramento e Contatti:</strong> i dati conferiti volontariamente (nome, recapito email, comune) vengono impiegati unicamente per rispondere alle richieste dell'interessato o per il rilascio della tessera socio APS (art. 6, par. 1, lett. b GDPR).</li>
                <li><strong>Rubriche Partecipative ("La Foto del Mese"):</strong> fotografie inviate spontaneamente via email dai cittadini, pubblicate con citazione dell'autore e rimovibili in qualsiasi momento su semplice segnalazione scritta.</li>
                <li><strong>Menù e Codice Cassa:</strong> la composizione dell'ordine per l'Oktoberfest avviene direttamente sul dispositivo dell'utente; nessun dato personale o bancario viene memorizzato o trasmesso a terzi.</li>
                <li><strong>Archivio Fotografico Eventi:</strong> pubblicazione di immagini scattate nel corso di manifestazioni pubbliche a scopo documentale e di promozione del territorio (art. 97 L. 633/1941).</li>
              </ul>
            </div>
            <div class="bg-sun-light rounded-2xl p-4 border border-sun">
              <h4 class="font-extrabold uppercase text-xs text-ink mb-1">3. Cookie Policy & Diritti</h4>
              <p>
                Questo sito web <strong>non fa uso di cookie di profilazione o tracciamento pubblicitario</strong>. Sono impiegati unicamente strumenti tecnici strettamente necessari al corretto funzionamento del sito. L'utente può esercitare i diritti previsti dagli artt. 15-22 GDPR scrivendo a <strong>proloco.cavaglio@gmail.com</strong>.
              </p>
            </div>
          </div>
          <div class="mt-6 pt-4 border-t border-ink/10 flex justify-end">
            <button type="button" onclick="window.closeModal('privacy-modal')" class="btn-press px-6 py-2.5 rounded-full bg-ink hover:bg-cobalt text-white font-extrabold text-xs uppercase transition">
              Ho Compreso • Chiudi
            </button>
          </div>
        </div>
      </div>

      <!-- MODAL TRASPARENZA APS (D.LGS. 117/2017) -->
      <div id="transparency-modal" onclick="if(event.target===this) window.closeModal('transparency-modal')" class="fixed inset-0 z-50 hidden bg-ink/80 backdrop-blur-sm flex items-center justify-center p-4">
        <div class="modal-panel-animate bg-white rounded-3xl max-w-lg w-full p-6 sm:p-7 shadow-2xl border border-ink/10 max-h-[90vh] overflow-y-auto">
          <div class="flex items-start justify-between border-b border-ink/10 pb-3.5 mb-4 gap-3">
            <div>
              <span class="inline-block bg-hill text-white text-[10px] font-extrabold uppercase px-2.5 py-0.5 rounded-full mb-1">
                Terzo Settore • D.Lgs. 117/2017
              </span>
              <h3 id="transp-title" class="font-display text-3xl uppercase text-ink leading-none">TRASPARENZA APS</h3>
            </div>
            <button type="button" onclick="window.closeModal('transparency-modal')" class="btn-press p-2 rounded-full bg-paper hover:bg-ink hover:text-white text-ink shrink-0 transition" aria-label="Chiudi">
              <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.2" d="M6 18L18 6M6 6l12 12"/></svg>
            </button>
          </div>
          <div id="transp-body" class="space-y-3 text-xs sm:text-sm text-ink/85 leading-relaxed"></div>
          <div class="mt-5 pt-4 border-t border-ink/10 flex flex-wrap items-center justify-between gap-2">
            <a href="mailto:proloco.cavaglio@gmail.com?subject=Richiesta%20Documenti%20Trasparenza%20APS" class="btn-press px-4 py-2.5 rounded-full bg-cobalt hover:bg-cobalt-dark text-white font-extrabold text-xs uppercase transition">
              Richiedi via Email
            </a>
            <button type="button" onclick="window.closeModal('transparency-modal')" class="btn-press px-5 py-2.5 rounded-full bg-paper font-extrabold text-xs uppercase text-ink">
              Chiudi
            </button>
          </div>
        </div>
      </div>

      <!-- MODAL CONDIVISIONE LINK DIRETTO -->
      <div id="share-modal" onclick="if(event.target===this) window.closeModal('share-modal')" class="fixed inset-0 z-50 hidden bg-ink/75 backdrop-blur-sm flex items-center justify-center p-4">
        <div class="modal-panel-animate bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl border border-ink/10">
          <div class="flex items-center justify-between border-b border-ink/10 pb-3 mb-4">
            <h3 class="font-display text-2xl uppercase text-ink">Condividi</h3>
            <button type="button" onclick="window.closeModal('share-modal')" class="btn-press p-1.5 rounded-full bg-paper hover:bg-ink hover:text-white text-ink transition" aria-label="Chiudi">
              <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.2" d="M6 18L18 6M6 6l12 12"/></svg>
            </button>
          </div>
          <p class="text-xs text-ink/70 mb-3">Condividi con i tuoi contatti o sui social network:</p>
          <textarea id="share-preview-text" rows="4" readonly class="w-full p-3.5 rounded-2xl bg-paper border border-ink/15 text-xs text-ink/85 mb-4 focus:outline-none"></textarea>
          <div class="grid grid-cols-2 gap-2.5">
            <a id="share-wa-link" href="#" target="_blank" rel="noopener" class="btn-press bg-[#25D366] hover:bg-[#1EBE5D] text-ink font-extrabold text-xs uppercase py-3.5 px-4 rounded-full text-center transition flex items-center justify-center gap-1.5">
              WhatsApp
            </a>
            <button type="button" onclick="window.copyShareText()" class="btn-press bg-ink hover:bg-cobalt text-white font-extrabold text-xs uppercase py-3.5 px-4 rounded-full transition flex items-center justify-center gap-1.5">
              Copia Testo
            </button>
          </div>
        </div>
      </div>

      <!-- TOAST NOTIFICA FLUTTUANTE -->
      <div id="toast" class="fixed bottom-5 right-5 z-[80] hidden max-w-sm bg-[#141518] text-white px-5 py-4 rounded-2xl shadow-2xl border border-white/15 flex items-start gap-3">
        <div class="w-6 h-6 rounded-full bg-sun text-ink flex items-center justify-center shrink-0 font-extrabold text-xs mt-0.5">✓</div>
        <div id="toast-message" class="text-xs sm:text-sm font-medium leading-snug"></div>
      </div>
    `;
    document.body.appendChild(div);
  }

  // Gestione Scroll Reveals & Fail-Safe Entrance Choreography
  function initMotionEngine() {
    const prefersReduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    // 1. Header elevation on scroll
    const headerEl = document.getElementById('site-header');
    if (headerEl) {
      let ticking = false;
      const syncHeader = () => {
        ticking = false;
        headerEl.classList.toggle('is-scrolled', window.scrollY > 24);
      };
      window.addEventListener('scroll', () => {
        if (!ticking) {
          ticking = true;
          requestAnimationFrame(syncHeader);
        }
      }, { passive: true });
      syncHeader();
    }

    // 2. Fail-safe .appear release (frees transform for hover states)
    const appearEls = document.querySelectorAll('.appear');
    if (prefersReduced) {
      appearEls.forEach(el => el.classList.add('is-in'));
    } else if (appearEls.length > 0) {
      appearEls.forEach(el => {
        el.addEventListener('animationend', (e) => {
          if (e.target === el) el.classList.add('is-in');
        }, { once: true });
      });
      // Safety fallback: ensure nothing ever stays hidden if animations fail to start
      setTimeout(() => {
        appearEls.forEach(el => {
          const cs = window.getComputedStyle(el);
          if (parseFloat(cs.opacity) < 0.1) el.classList.add('is-in');
        });
      }, 2200);
    }

    // 3. Stagger groups & IntersectionObserver for [data-reveal]
    document.querySelectorAll('[data-stagger]').forEach(group => {
      const step = parseInt(group.dataset.stagger || '80', 10);
      const base = parseInt(group.dataset.staggerBase || '0', 10);
      group.querySelectorAll('[data-reveal]').forEach((el, i) => {
        if (!el.style.getPropertyValue('--rd')) {
          el.style.setProperty('--rd', `${base + i * step}ms`);
        }
      });
    });

    const revealEls = document.querySelectorAll('[data-reveal]');
    if (prefersReduced || !('IntersectionObserver' in window)) {
      revealEls.forEach(el => el.classList.add('is-in'));
      return;
    }

    const revealIO = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-in');
          revealIO.unobserve(entry.target);
        }
      });
    }, { threshold: 0.08, rootMargin: '0px 0px -6% 0px' });

    revealEls.forEach(el => revealIO.observe(el));

    // Expose helper for dynamically rendered cards
    window.observeReveals = function (root) {
      const scope = root || document;
      scope.querySelectorAll('[data-reveal]:not(.is-in)').forEach(el => {
        if (prefersReduced) {
          el.classList.add('is-in');
        } else {
          revealIO.observe(el);
        }
      });
    };
  }

  // Funzioni di utilità globale
  let toastTimer;
  window.showToast = function (msg) {
    const toast = document.getElementById('toast');
    const msgEl = document.getElementById('toast-message');
    if (!toast || !msgEl) return;
    msgEl.textContent = msg;
    toast.classList.remove('hidden');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toast.classList.add('hidden');
    }, 4500);
  };

  window.copyTextSafe = function (text, successMsg) {
    const fallbackCopy = () => {
      const temp = document.createElement('textarea');
      temp.value = text;
      temp.style.position = 'fixed';
      temp.style.opacity = '0';
      document.body.appendChild(temp);
      temp.select();
      try {
        document.execCommand('copy');
        if (successMsg) window.showToast(successMsg);
      } catch (e) {}
      document.body.removeChild(temp);
    };

    if (navigator.clipboard && window.isSecureContext) {
      navigator.clipboard.writeText(text)
        .then(() => { if (successMsg) window.showToast(successMsg); })
        .catch(fallbackCopy);
    } else {
      fallbackCopy();
    }
  };

  window.copyCF = function () {
    window.copyTextSafe('91004540034', 'Codice Fiscale 91004540034 copiato negli appunti!');
  };

  window.setMobileMenu = function (open) {
    const m = document.getElementById('mobile-menu');
    const btn = document.getElementById('mobile-menu-btn');
    document.body.classList.toggle('menu-open', Boolean(open));
    if (btn) {
      btn.setAttribute('aria-expanded', String(Boolean(open)));
      btn.setAttribute('aria-label', open ? 'Chiudi menu di navigazione' : 'Apri menu di navigazione');
    }
    if (m) {
      m.setAttribute('aria-hidden', String(!open));
    }
  };

  window.toggleMobileMenu = function () {
    const isOpen = document.body.classList.contains('menu-open');
    window.setMobileMenu(!isOpen);
  };

  window.closeModal = function (id) {
    const el = document.getElementById(id);
    if (el) el.classList.add('hidden');
  };

  window.openPrivacyModal = function () {
    const el = document.getElementById('privacy-modal');
    if (el) el.classList.remove('hidden');
  };

  window.openTransparencyDoc = function (docKey) {
    const map = {
      statuto: {
        title: 'STATUTO PRO LOCO APS',
        body: `
          <p>Lo <strong>Statuto della Pro Loco Cavaglio d'Agogna APS</strong> è redatto in conformità al <strong>Codice del Terzo Settore (D.Lgs. 3 luglio 2017, n. 117)</strong> e disciplina i principi associativi, la vita democratica e le finalità sociali dell'ente.</p>
          <p class="bg-paper p-3.5 rounded-2xl border border-ink/10">I soci e i cittadini possono richiederne copia in formato PDF scrivendo all'indirizzo email <strong>proloco.cavaglio@gmail.com</strong>.</p>
        `
      },
      rendiconto: {
        title: 'RENDICONTI & 5×1000',
        body: `
          <p>Ai sensi dell'<strong>art. 14 del D.Lgs. 117/2017</strong>, il Consiglio Direttivo redige e sottopone all'Assemblea dei Soci il rendiconto per cassa e la relazione sulle attività associative annuali.</p>
          <p class="bg-paper p-3.5 rounded-2xl border border-ink/10">Il bilancio approvato è consultabile dai soci e richiedibile via email a <strong>proloco.cavaglio@gmail.com</strong>.</p>
        `
      },
      contributi: {
        title: 'CONTRIBUTI PUBBLICI (L. 124/2017)',
        body: `
          <p>In adempimento agli obblighi di trasparenza previsti dalla <strong>Legge 124/2017</strong> (commi 125-129), la Pro Loco rende pubblici gli eventuali contributi erogati da pubbliche amministrazioni d'importo superiore a 10.000,00 €.</p>
          <p class="bg-paper p-3.5 rounded-2xl border border-ink/10">Per chiarimenti e attestazioni amministrative contattare <strong>proloco.cavaglio@gmail.com</strong>.</p>
        `
      }
    };

    const doc = map[docKey] || map.statuto;
    const titleEl = document.getElementById('transp-title');
    const bodyEl = document.getElementById('transp-body');
    if (titleEl && bodyEl) {
      titleEl.textContent = doc.title;
      bodyEl.innerHTML = doc.body;
      const m = document.getElementById('transparency-modal');
      if (m) m.classList.remove('hidden');
    }
  };

  window.sharePage = async function (title, customUrl) {
    const url = customUrl || window.location.href;
    const shareTitle = title || document.title;
    const shareText = `${shareTitle} – Associazione Turistica Pro Loco Cavaglio d'Agogna APS`;
    const isMobile = /Android|iPhone|iPad|iPod|webOS|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent) ||
      (navigator.maxTouchPoints > 0 && window.innerWidth < 1024);

    if (navigator.share && isMobile) {
      try {
        await navigator.share({
          title: shareTitle,
          text: shareText,
          url: url
        });
        return;
      } catch (err) {
        if (err && err.name === 'AbortError') return;
      }
    }

    const fullText = `${shareText}\n${url}`;
    if (navigator.clipboard && window.isSecureContext) {
      try {
        await navigator.clipboard.writeText(url);
        window.showToast('Link copiato negli appunti! Ora puoi condividerlo.');
        return;
      } catch (err) {}
    }

    const textarea = document.getElementById('share-preview-text');
    const waLink = document.getElementById('share-wa-link');
    if (textarea && waLink) {
      textarea.value = fullText;
      waLink.href = `https://wa.me/?text=${encodeURIComponent(fullText)}`;
      const m = document.getElementById('share-modal');
      if (m) m.classList.remove('hidden');
    } else {
      window.copyTextSafe(url, 'Link copiato negli appunti!');
    }
  };

  window.copyShareText = function () {
    const textarea = document.getElementById('share-preview-text');
    if (textarea) {
      window.copyTextSafe(textarea.value, 'Testo di invito copiato negli appunti!');
      window.closeModal('share-modal');
    }
  };

  // Chiusura dei modali e drawer con tasto ESC
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') {
      if (document.body.classList.contains('menu-open')) {
        window.setMobileMenu(false);
      }
      ['privacy-modal', 'transparency-modal', 'share-modal', 'pos-modal', 'detail-modal', 'lightbox-modal'].forEach(id => {
        window.closeModal(id);
      });
    }
  });

  // Chiudi drawer mobile al resize verso desktop
  const xlMedia = window.matchMedia('(min-width: 1280px)');
  if (xlMedia && xlMedia.addEventListener) {
    xlMedia.addEventListener('change', (e) => {
      if (e.matches && document.body.classList.contains('menu-open')) {
        window.setMobileMenu(false);
      }
    });
  }

  // Inizializzazione al caricamento del DOM
  document.addEventListener('DOMContentLoaded', function () {
    const currentId = getCurrentPageId();
    injectPageGrain();
    renderLiveBar();
    renderHeader(currentId);
    renderFooter();
    injectCommonModals();
    initMotionEngine();
  });

})();
