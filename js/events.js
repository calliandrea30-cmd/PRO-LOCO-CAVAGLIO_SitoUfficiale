/**
 * Gestione Eventi e Locandine (2025–2027)
 * Pro Loco Cavaglio d'Agogna APS
 */

(function () {
  'use strict';

  function isDraftEvent(ev) {
    return Boolean(ev && (ev.isDraft || ev.status === 'draft'));
  }

  function isEventConcluded(ev) {
    if (!ev) return false;
    if (isDraftEvent(ev)) return false;
    if (ev.status === 'past') return true;
    if (!ev.isoDate) return false;
    const evEnd = new Date(ev.isoDate);
    evEnd.setHours(23, 59, 59, 999);
    return evEnd.getTime() < Date.now();
  }

  function getEffectiveEvent(ev) {
    if (!ev) return ev;
    if (isEventConcluded(ev)) {
      return {
        ...ev,
        status: 'past',
        badge: (ev.badge && ev.badge.includes('Concluso')) ? ev.badge : `Concluso • ${ev.year}`,
        entry: 'Evento Concluso',
        dateTime: 'Concluso'
      };
    }
    return ev;
  }

  function getUpcomingEvents(includeDrafts = false) {
    if (typeof EVENTI_DATA === 'undefined') return [];
    return EVENTI_DATA
      .filter(e => !isEventConcluded(e) && (includeDrafts || !isDraftEvent(e)))
      .sort((a, b) => new Date(a.isoDate || 0) - new Date(b.isoDate || 0));
  }

  function getHomeEvents() {
    const confirmedUpcoming = getUpcomingEvents(false);
    if (confirmedUpcoming.length >= 3) {
      return confirmedUpcoming.slice(0, 3);
    }
    const concluded = EVENTI_DATA
      .filter(e => isEventConcluded(e))
      .sort((a, b) => new Date(b.isoDate || 0) - new Date(a.isoDate || 0));
    if (confirmedUpcoming.length > 0) {
      return [...confirmedUpcoming, ...concluded].slice(0, 3);
    }
    const upcomingWithDrafts = getUpcomingEvents(true);
    if (upcomingWithDrafts.length >= 3) {
      return upcomingWithDrafts.slice(0, 3);
    }
    return [...upcomingWithDrafts, ...concluded].slice(0, 3);
  }

  function createDraftEventCard(ev, idx = 0) {
    return `
      <article data-reveal style="--rd:${idx * 75}ms" class="ticket-scallop flex flex-col justify-between">
        <div class="p-3 pb-0">
          <div class="h-32 rounded-2xl bg-gradient-to-br ${ev.gradient} p-4 flex flex-col justify-between text-white relative overflow-hidden">
            <div class="flex items-center justify-between gap-2 relative z-10">
              <span class="sticker-badge -rotate-2 px-3 py-1 rounded-full text-[10px] font-extrabold uppercase tracking-wider tabular-nums ${ev.stickerBg}">
                ${ev.stickerText}
              </span>
              <button type="button" onclick="event.stopPropagation(); window.shareEvent('${ev.id}')" class="btn-press liquid-glass liquid-glass--dark p-2 rounded-full text-white hover:bg-black/75 transition cursor-pointer" title="Condividi evento" aria-label="Condividi ${ev.title}">
                <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8.684 13.342C8.886 12.938 9 12.482 9 12c0-.482-.114-.938-.316-1.342m0 2.684a3 3 0 110-2.684m0 2.684l6.632 3.316m-6.632-6l6.632-3.316m0 0a3 3 0 105.367-2.684 3 3 0 00-5.367 2.684zm0 9.316a3 3 0 105.368 2.684 3 3 0 00-5.368-2.684z"/></svg>
              </button>
            </div>
            <div class="relative z-10 flex items-center justify-between gap-2">
              <span class="font-mono-label text-[10px] text-white/95 drop-shadow">${ev.badge}</span>
            </div>
          </div>
        </div>

        <div class="p-5 sm:p-6 flex-grow flex flex-col justify-between">
          <div>
            <h3 class="font-display text-2xl uppercase text-ink tracking-wide leading-tight mb-4">
              ${ev.title}
            </h3>
            <div class="space-y-2 text-xs border-y border-dashed border-ink/20 py-3.5 tabular-nums">
              <div class="flex items-center justify-between gap-2">
                <span class="font-mono-label text-[10px] text-ink/45">DATA</span>
                <span class="font-bold text-cobalt bg-cobalt-light px-2.5 py-0.5 rounded-full text-right">${ev.dateDay}</span>
              </div>
            </div>
          </div>

          <div class="pt-4 space-y-3">
            <div class="ticket-watermark text-center text-3xl uppercase leading-none py-1">
              PRO LOCO CAVAGLIO
            </div>
            <div class="w-full min-h-[44px] bg-sun-light text-ink font-extrabold text-xs uppercase tracking-wider py-3 px-4 rounded-full border border-sun flex items-center justify-center text-center">
              Dettagli e programma in arrivo
            </div>
          </div>
        </div>
      </article>
    `;
  }

  function createEventCard(evRaw, idx = 0) {
    if (isDraftEvent(evRaw)) {
      return createDraftEventCard(evRaw, idx);
    }
    const ev = getEffectiveEvent(evRaw);
    const isSoldOut = ev.status === 'soldout';
    const isFree = ev.status === 'free';
    const isPast = ev.status === 'past';
    const isBookable = ev.status === 'bookable' || ev.status === 'prenotabile';
    const hasCover = Boolean(ev.coverImage);

    let primaryBtn = '';
    if (isSoldOut) {
      primaryBtn = `
        <button disabled class="w-full min-h-[44px] bg-[#DC2626] text-white font-extrabold text-xs sm:text-sm uppercase tracking-wider py-3 px-4 rounded-full shadow-sm cursor-not-allowed flex items-center justify-center gap-2">
          SOLD OUT – Posti Terminati
        </button>`;
    } else if (isFree) {
      primaryBtn = `
        <div class="w-full min-h-[44px] bg-hill-light text-hill-dark font-extrabold text-xs sm:text-sm uppercase tracking-wider py-3 px-4 rounded-full border border-hill/30 flex items-center justify-center text-center">
          Ingresso Libero • Nessuna Prenotazione
        </div>`;
    } else if (isBookable) {
      primaryBtn = `
        <a href="https://wa.me/393480816395?text=${encodeURIComponent('Buongiorno, vorrei informazioni / prenotare per l\'evento: ' + ev.title)}" target="_blank" rel="noopener" class="btn-press btn-physical w-full min-h-[44px] bg-[#25D366] hover:bg-[#1EBE5D] text-ink font-extrabold text-xs sm:text-sm uppercase tracking-wider py-3 px-4 rounded-full flex items-center justify-center gap-2">
          Prenota su WhatsApp
        </a>`;
    } else {
      primaryBtn = `
        <button disabled class="w-full min-h-[44px] bg-paper text-ink/40 font-extrabold text-xs sm:text-sm uppercase tracking-wider py-3 px-4 rounded-full border border-ink/10 cursor-not-allowed flex items-center justify-center gap-2">
          Evento Concluso
        </button>`;
    }

    let bottomActionsHtml = '';
    if (!isPast) {
      bottomActionsHtml = `
        <div class="grid ${ev.hasPoster ? 'grid-cols-2' : 'grid-cols-1'} gap-2">
          <button onclick="window.openEventDetail('${ev.id}')" class="btn-press min-h-[44px] bg-paper hover:bg-sun text-ink font-extrabold text-[11px] uppercase py-2.5 px-3 rounded-full flex items-center justify-center text-center">
            Programma & Dettagli
          </button>
          ${ev.hasPoster ? `
            <button onclick="window.downloadPoster('${ev.id}')" class="btn-press min-h-[44px] bg-hill-light hover:bg-hill hover:text-white text-hill-dark font-extrabold text-[11px] uppercase py-2.5 px-3 rounded-full inline-flex items-center justify-center gap-1">
              <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.2" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"/></svg>
              Locandina
            </button>` : ''}
        </div>`;
    } else {
      const leftAction = hasCover
        ? `<button onclick="window.openEventDetail('${ev.id}')" class="btn-press min-h-[44px] bg-paper hover:bg-sun text-ink font-extrabold text-[11px] uppercase py-2.5 px-3 rounded-full flex items-center justify-center text-center">
            Locandina
          </button>`
        : `<span class="min-h-[44px] bg-paper/80 text-ink/50 font-extrabold text-[11px] uppercase py-2.5 px-3 rounded-full flex items-center justify-center text-center select-none tabular-nums">
            Archivio ${ev.year}
          </span>`;

      bottomActionsHtml = `
        <div class="grid ${ev.albumUrl ? 'grid-cols-2' : 'grid-cols-1'} gap-2">
          ${leftAction}
          ${ev.albumUrl ? `
            <a href="${ev.albumUrl}" target="_blank" rel="noopener" class="btn-press min-h-[44px] bg-sun hover:bg-sun-dark text-ink font-extrabold text-[11px] uppercase py-2.5 px-3 rounded-full inline-flex items-center justify-center gap-1">
              Foto Evento ↗
            </a>` : ''}
        </div>`;
    }

    const coverMediaHtml = hasCover ? `
      <img
        src="${ev.coverImage}=w900"
        alt="Locandina ${ev.title}"
        loading="lazy"
        decoding="async"
        onerror="if(!this.dataset.fb){this.dataset.fb='1';this.src='${ev.coverImageFallback || ev.coverImage}';}else{this.style.display='none';}"
        class="absolute inset-0 w-full h-full object-cover object-top"
      />
      <div class="absolute inset-0 bg-gradient-to-t from-black/82 via-black/22 to-black/32 pointer-events-none"></div>
    ` : '';

    return `
      <article data-reveal style="--rd:${idx * 75}ms" class="ticket-scallop flex flex-col justify-between">
        <div class="p-3 pb-0">
          <div ${hasCover ? `onclick="window.openEventDetail('${ev.id}')"` : ''} class="group media-card-zoom ${hasCover ? 'h-48 cursor-pointer' : 'h-32'} rounded-2xl bg-gradient-to-br ${ev.gradient} p-4 flex flex-col justify-between text-white relative overflow-hidden">
            ${coverMediaHtml}
            <div class="flex items-center justify-between gap-2 relative z-10">
              <span class="sticker-badge -rotate-2 px-3 py-1 rounded-full text-[10px] font-extrabold uppercase tracking-wider tabular-nums ${ev.stickerBg}">
                ${ev.stickerText}
              </span>
              <button type="button" onclick="event.stopPropagation(); window.shareEvent('${ev.id}')" class="btn-press liquid-glass liquid-glass--dark p-2 rounded-full text-white hover:bg-black/75 transition cursor-pointer" title="Condividi evento" aria-label="Condividi ${ev.title}">
                <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8.684 13.342C8.886 12.938 9 12.482 9 12c0-.482-.114-.938-.316-1.342m0 2.684a3 3 0 110-2.684m0 2.684l6.632 3.316m-6.632-6l6.632-3.316m0 0a3 3 0 105.367-2.684 3 3 0 00-5.367 2.684zm0 9.316a3 3 0 105.368 2.684 3 3 0 00-5.368-2.684z"/></svg>
              </button>
            </div>
            <div class="relative z-10 flex items-center justify-between gap-2">
              <span class="font-mono-label text-[10px] text-white/95 drop-shadow">${ev.badge}</span>
              ${hasCover ? `<span class="text-[10px] font-extrabold uppercase bg-white/95 text-ink px-2.5 py-0.5 rounded-full shadow">Vedi locandina ↗</span>` : ''}
            </div>
          </div>
        </div>

        <div class="p-5 sm:p-6 flex-grow flex flex-col justify-between">
          <div>
            <h3 class="font-display text-2xl uppercase text-ink tracking-wide leading-tight mb-4">
              ${ev.title}
            </h3>
            <div class="space-y-2 text-xs border-y border-dashed border-ink/20 py-3.5 tabular-nums">
              <div class="flex items-center justify-between gap-2">
                <span class="font-mono-label text-[10px] text-ink/45">DATA</span>
                <span class="font-bold text-cobalt bg-cobalt-light px-2.5 py-0.5 rounded-full text-right">${ev.dateDay}</span>
              </div>
              <div class="flex items-center justify-between gap-2">
                <span class="font-mono-label text-[10px] text-ink/45">ORARIO</span>
                <span class="font-bold text-ink text-right">${ev.dateTime}</span>
              </div>
              <div class="flex items-center justify-between gap-2">
                <span class="font-mono-label text-[10px] text-ink/45">LUOGO</span>
                <span class="font-bold text-ink text-right">${ev.location}</span>
              </div>
              <div class="flex items-center justify-between gap-2">
                <span class="font-mono-label text-[10px] text-ink/45">STATO</span>
                <span class="font-bold ${isSoldOut ? 'text-[#DC2626]' : isFree ? 'text-hill-dark' : 'text-ink/55'} text-right">${ev.entry}</span>
              </div>
            </div>
          </div>

          <div class="pt-4 space-y-3">
            <div class="ticket-watermark text-center text-3xl uppercase leading-none py-1">
              PRO LOCO CAVAGLIO
            </div>
            ${primaryBtn}
            ${bottomActionsHtml}
          </div>
        </div>
      </article>
    `;
  }

  window.openEventDetail = function (eventId) {
    if (typeof EVENTI_DATA === 'undefined') return;
    const rawEv = EVENTI_DATA.find(e => e.id === eventId);
    if (!rawEv || isDraftEvent(rawEv)) return;
    const ev = getEffectiveEvent(rawEv);

    const modal = document.getElementById('detail-modal');
    if (!modal) return;

    document.getElementById('det-badge').textContent = ev.badge;
    document.getElementById('det-title').textContent = ev.title;
    document.getElementById('det-meta').textContent = `${ev.dateDay} • ${ev.location}`;

    let bodyHtml = '';
    if (ev.coverImage) {
      bodyHtml += `
        <div class="rounded-2xl overflow-hidden border border-ink/10 bg-paper">
          <img
            src="${ev.coverImage}=w900"
            alt="Locandina ${ev.title}"
            onerror="if(!this.dataset.fb){this.dataset.fb='1';this.src='${ev.coverImageFallback || ev.coverImage}';}else{this.parentElement.style.display='none';}"
            class="w-full max-h-[30rem] object-contain mx-auto bg-ink/5"
          />
        </div>`;
    }

    if (ev.summary) {
      bodyHtml += `<p class="leading-relaxed text-sm">${ev.summary}</p>`;
    }

    if (ev.program && ev.program.length > 0) {
      bodyHtml += `
        <div class="bg-paper rounded-2xl p-4 border border-ink/10">
          <h4 class="font-extrabold uppercase text-xs tracking-wider text-cobalt mb-2 flex items-center gap-2">
            <span class="w-2 h-2 rounded-full bg-cobalt"></span> Programma ufficiale
          </h4>
          <ul class="space-y-1.5 text-xs sm:text-sm text-ink/85">
            ${ev.program.map(item => `<li>• ${item}</li>`).join('')}
          </ul>
        </div>`;
    }

    if (ev.menu && ev.menu.length > 0) {
      bodyHtml += `
        <div class="bg-sun-light rounded-2xl p-4 border border-sun">
          <h4 class="font-extrabold uppercase text-xs tracking-wider text-ink mb-2 flex items-center gap-2">
            <span class="w-2 h-2 rounded-full bg-coral"></span> Menù & Quote di partecipazione
          </h4>
          <ul class="space-y-1.5 text-xs sm:text-sm text-ink/90">
            ${ev.menu.map(item => `<li class="flex items-start gap-1.5"><span class="text-coral font-extrabold">✓</span><span>${item}</span></li>`).join('')}
          </ul>
        </div>`;
    }

    if (ev.contacts) {
      bodyHtml += `
        <div class="bg-paper rounded-2xl p-3.5 border border-ink/10 text-xs">
          <span class="font-mono-label text-[10px] text-ink/55 block mb-1.5">Riferimenti prenotazione in locandina</span>
          <div class="flex flex-wrap items-center gap-3.5">
            <a href="tel:+393480816395" class="font-bold text-cobalt underline inline-flex items-center gap-1.5">
              <svg class="w-3.5 h-3.5 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.2" d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z"/></svg>
              <span>${ev.contacts}</span>
            </a>
            <a href="https://wa.me/393480816395?text=${encodeURIComponent('Buongiorno, contatto per l\'evento: ' + ev.title)}" target="_blank" rel="noopener" class="font-extrabold text-[#16A34A] hover:underline inline-flex items-center gap-1">
              <span>WhatsApp ↗</span>
            </a>
          </div>
        </div>`;
    }

    document.getElementById('det-body').innerHTML = bodyHtml;

    const extraActions = document.getElementById('det-extra-actions');
    if (extraActions) {
      extraActions.innerHTML = `
        ${ev.hasPoster ? `
          <button onclick="window.downloadPoster('${ev.id}')" class="btn-press min-h-[44px] inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-hill-light hover:bg-hill hover:text-white text-hill-dark font-extrabold uppercase text-xs">
            <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"/></svg>
            Scarica Locandina
          </button>` : ''}
        ${ev.posterViewUrl ? `
          <a href="${ev.posterViewUrl}" target="_blank" rel="noopener" class="btn-press min-h-[44px] inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-cobalt-light hover:bg-cobalt hover:text-white text-cobalt font-extrabold uppercase text-xs">
            Apri Locandina ↗
          </a>` : ''}
        ${ev.albumUrl ? `
          <a href="${ev.albumUrl}" target="_blank" rel="noopener" class="btn-press min-h-[44px] inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-sun hover:bg-sun-dark text-ink font-extrabold uppercase text-xs">
            Foto Evento ↗
          </a>` : ''}
        <button onclick="window.shareEvent('${ev.id}')" class="btn-press min-h-[44px] inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-paper hover:bg-sun text-ink font-extrabold uppercase text-xs">
          Condividi
        </button>
      `;
    }

    const bookBtn = document.getElementById('det-book-btn');
    if (bookBtn) {
      if (ev.status === 'soldout') {
        bookBtn.disabled = true;
        bookBtn.className = 'min-h-[44px] px-5 py-2.5 rounded-full bg-[#DC2626] text-white font-extrabold text-xs uppercase cursor-not-allowed';
        bookBtn.textContent = 'SOLD OUT – Posti Terminati';
        bookBtn.onclick = null;
      } else if (ev.status === 'free') {
        bookBtn.disabled = true;
        bookBtn.className = 'min-h-[44px] px-5 py-2.5 rounded-full bg-hill-light text-hill-dark font-extrabold text-xs uppercase cursor-default';
        bookBtn.textContent = 'Ingresso Libero';
        bookBtn.onclick = null;
      } else if (ev.status === 'bookable' || ev.status === 'prenotabile') {
        bookBtn.disabled = false;
        bookBtn.className = 'btn-press btn-physical min-h-[44px] px-5 py-2.5 rounded-full bg-[#25D366] hover:bg-[#1EBE5D] text-ink font-extrabold text-xs uppercase';
        bookBtn.textContent = 'Prenota su WhatsApp';
        bookBtn.onclick = function () {
          window.open(`https://wa.me/393480816395?text=${encodeURIComponent('Buongiorno, desidero prenotare per: ' + ev.title)}`, '_blank', 'noopener');
        };
      } else {
        bookBtn.disabled = true;
        bookBtn.className = 'min-h-[44px] px-5 py-2.5 rounded-full bg-paper text-ink/40 font-extrabold text-xs uppercase cursor-not-allowed';
        bookBtn.textContent = 'Evento Concluso';
        bookBtn.onclick = null;
      }
    }

    modal.classList.remove('hidden');
  };

  window.downloadPoster = function (eventId) {
    if (typeof EVENTI_DATA === 'undefined') return;
    const ev = EVENTI_DATA.find(e => e.id === eventId);
    if (!ev || !ev.hasPoster) return;
    if (ev.posterDriveUrl) {
      window.open(ev.posterDriveUrl, '_blank', 'noopener');
      if (window.showToast) {
        window.showToast(`Download avviato per la locandina: "${ev.title}"`);
      }
    }
  };

  window.shareEvent = function (eventId) {
    if (typeof EVENTI_DATA === 'undefined') return;
    const ev = EVENTI_DATA.find(e => e.id === eventId);
    if (!ev) return;
    const targetPath = isDraftEvent(ev) ? 'eventi.html?filtro=2027' : `eventi.html#${ev.id}`;
    const directUrl = new URL(targetPath, window.location.href).href;
    if (window.sharePage) {
      window.sharePage(ev.title, directUrl);
    }
  };

  function renderHeroUpcomingEvent() {
    const heroCard = document.getElementById('hero-event-card');
    if (!heroCard || typeof EVENTI_DATA === 'undefined') return;

    const confirmedUpcoming = getUpcomingEvents(false);
    let heroEv = confirmedUpcoming[0];
    if (!heroEv) {
      const draftUpcoming = getUpcomingEvents(true);
      heroEv = draftUpcoming[0];
    }
    if (!heroEv) {
      const allSorted = [...EVENTI_DATA].sort((a, b) => new Date(b.isoDate || 0) - new Date(a.isoDate || 0));
      heroEv = allSorted[0];
    }
    if (!heroEv) return;

    const ev = getEffectiveEvent(heroEv);
    const isDraft = isDraftEvent(ev);
    const isSoldOut = ev.status === 'soldout';
    const isFree = ev.status === 'free';
    const isBookable = ev.status === 'bookable' || ev.status === 'prenotabile';
    const isPast = ev.status === 'past';

    let primaryBtn = '';
    if (isDraft) {
      primaryBtn = `
        <a href="eventi.html?filtro=2027" class="group btn-press btn-physical flex-1 sm:flex-none min-h-[46px] inline-flex items-center justify-center gap-2.5 bg-sun hover:bg-sun-dark text-ink font-extrabold text-xs sm:text-sm uppercase tracking-wide pl-5 pr-2.5 py-2 rounded-full">
          <span>Scopri il Programma 2027</span>
          <span class="btn-arrow-chip bg-ink text-sun" aria-hidden="true">
            <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M5 12h14M13 5l7 7-7 7"/></svg>
          </span>
        </a>`;
    } else if (isSoldOut) {
      primaryBtn = `
        <button disabled class="flex-1 sm:flex-none min-h-[46px] inline-flex items-center justify-center gap-2 bg-[#DC2626] text-white font-extrabold text-xs sm:text-sm uppercase tracking-wide px-5 py-3 rounded-full shadow-lg cursor-not-allowed opacity-95">
          SOLD OUT – Posti Terminati
        </button>`;
    } else if (isBookable) {
      primaryBtn = `
        <a href="https://wa.me/393480816395?text=${encodeURIComponent('Buongiorno, vorrei informazioni / prenotare per l\'evento: ' + ev.title)}" target="_blank" rel="noopener" class="btn-press btn-physical flex-1 sm:flex-none min-h-[46px] inline-flex items-center justify-center gap-2 bg-[#25D366] hover:bg-[#1EBE5D] text-ink font-extrabold text-xs sm:text-sm uppercase tracking-wide px-6 py-3 rounded-full">
          Prenota su WhatsApp
        </a>`;
    } else if (isFree) {
      primaryBtn = `
        <div class="flex-1 sm:flex-none min-h-[46px] inline-flex items-center justify-center gap-2 bg-hill text-white font-extrabold text-xs sm:text-sm uppercase tracking-wide px-5 py-3 rounded-full shadow-md">
          Ingresso Libero
        </div>`;
    } else {
      primaryBtn = `
        <button disabled class="flex-1 sm:flex-none min-h-[46px] inline-flex items-center justify-center gap-2 bg-paper text-ink/40 font-extrabold text-xs sm:text-sm uppercase tracking-wide px-5 py-3 rounded-full shadow-sm cursor-not-allowed">
          Evento Concluso
        </button>`;
    }

    let countdownElHtml = '';
    if (!isPast && heroEv.isoDate) {
      countdownElHtml = `
        <div id="hero-countdown" class="liquid-glass liquid-glass--dark px-3.5 py-1.5 rounded-full font-mono text-[11px] font-bold text-sun tabular-nums">
          Mancano --g --h --m --s
        </div>`;
    } else {
      countdownElHtml = `
        <div class="liquid-glass liquid-glass--dark px-3.5 py-1.5 rounded-full font-mono-label text-[10px] text-white/85">
          Prossimi Eventi in Arrivo
        </div>`;
    }

    heroCard.innerHTML = `
      <div class="relative z-10 flex flex-wrap items-center justify-between gap-2">
        <span class="${ev.stickerBg || 'bg-[#DC2626] text-white'} sticker-badge -rotate-1 text-xs font-extrabold uppercase px-3.5 py-1.5 rounded-full tracking-wider">
          ${ev.badge}
        </span>
        ${countdownElHtml}
      </div>

      <div class="relative z-10 my-6 liquid-glass rounded-3xl p-5 sm:p-7 space-y-3.5">
        <div class="flex flex-wrap items-center gap-2 font-mono-label text-[11px] text-sun tabular-nums">
          <span>${ev.dateDay}</span>
          ${!isDraft && ev.dateTime ? `<span class="opacity-50">/</span><span>${ev.dateTime}</span>` : ''}
        </div>
        <h2 class="font-display text-3xl sm:text-5xl uppercase tracking-wide text-white leading-[0.98]">
          ${ev.title}
        </h2>
        ${!isDraft ? `
          <p class="text-sm text-white/90 leading-relaxed max-w-md">
            ${ev.summary || 'Unisciti a noi per vivere insieme le feste e le iniziative di Cavaglio d\'Agogna!'}
          </p>
          <div class="flex flex-wrap gap-2 pt-1 tabular-nums">
            <span class="bg-white/12 border border-white/15 px-3 py-1 rounded-full text-xs font-bold">${ev.location}</span>
            <span class="bg-white/12 border border-white/15 px-3 py-1 rounded-full text-xs font-bold">${ev.entry}</span>
          </div>` : `
          <p class="text-sm text-white/88 leading-relaxed max-w-md">
            Appuntamento inserito nella bozza del programma 2027. Dettagli e orari verranno resi noti prossimamente.
          </p>`}
      </div>

      <div class="relative z-10 flex flex-wrap items-center gap-2.5">
        ${primaryBtn}
        ${!isDraft ? `
          <button onclick="window.openEventDetail('${ev.id}')" class="btn-press btn-physical min-h-[46px] inline-flex items-center justify-center bg-white hover:bg-sun text-ink font-extrabold text-xs sm:text-sm uppercase tracking-wide px-5 py-3 rounded-full">
            Programma & Menù
          </button>` : ''}
        ${ev.hasPoster ? `
          <button onclick="window.downloadPoster('${ev.id}')" class="btn-press btn-physical min-h-[46px] inline-flex items-center justify-center gap-1.5 bg-sun hover:bg-sun-dark text-ink font-extrabold text-xs uppercase tracking-wide px-4 py-3 rounded-full" title="Scarica Locandina Ufficiale">
            <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.2" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"/></svg>
            Locandina
          </button>` : ''}
        <button onclick="window.shareEvent('${ev.id}')" class="btn-press liquid-glass min-w-[46px] min-h-[46px] inline-flex items-center justify-center p-3 rounded-full text-white hover:bg-white/25" title="Condividi evento" aria-label="Condividi ${ev.title}">
          <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.2" d="M8.684 13.342C8.886 12.938 9 12.482 9 12c0-.482-.114-.938-.316-1.342m0 2.684a3 3 0 110-2.684m0 2.684l6.632 3.316m-6.632-6l6.632-3.316m0 0a3 3 0 105.367-2.684 3 3 0 00-5.367 2.684zm0 9.316a3 3 0 105.368 2.684 3 3 0 00-5.368-2.684z"/></svg>
        </button>
      </div>
    `;

    if (!isPast && heroEv.isoDate && window.initHeroCountdown) {
      window.initHeroCountdown(heroEv.isoDate);
    }
  }

  function renderHomePhotoAlbums() {
    const container = document.getElementById('home-photo-albums-grid');
    if (!container) return;

    const sortedAlbums = (typeof window.getSortedAlbums === 'function')
      ? window.getSortedAlbums()
      : (typeof FOTO_DATABASE !== 'undefined' ? Object.keys(FOTO_DATABASE).map(k => FOTO_DATABASE[k]) : []);

    const top3 = sortedAlbums.slice(0, 3);
    let html = '';
    top3.forEach((album, idx) => {
      const rotClass = idx % 2 === 0 ? 'rotate-2' : '-rotate-2';
      const count = album.totale || (album.foto ? album.foto.length : 0);
      const coverThumb = album.copertinaId ? `https://lh3.googleusercontent.com/d/${album.copertinaId}=w700` : '';
      const fallbackThumb = album.copertinaId ? `https://drive.google.com/thumbnail?id=${album.copertinaId}&sz=w700` : '';
      html += `
        <a href="foto.html?album=${album.id}" data-reveal style="--rd:${idx * 85}ms" class="group media-card-zoom btn-press relative overflow-hidden text-left rounded-[1.75rem] p-6 bg-gradient-to-br ${album.gradient || 'from-[#6B2A14] to-coral'} text-white flex flex-col justify-between min-h-[220px] shadow-md hover:shadow-xl hover:-translate-y-1 transition-all duration-300">
          ${coverThumb ? `
            <img src="${coverThumb}" alt="" loading="lazy" decoding="async"
              onerror="if(!this.dataset.fb){this.dataset.fb='1';this.src='${fallbackThumb}';}else{this.style.display='none';}"
              class="absolute inset-0 w-full h-full object-cover object-center opacity-35 pointer-events-none" />
            <div class="absolute inset-0 bg-gradient-to-t from-black/82 via-black/30 to-black/20 pointer-events-none"></div>
          ` : ''}
          <div class="relative z-10 flex items-center justify-between gap-2">
            <span class="sticker-badge ${rotClass} bg-sun text-ink text-[10px] font-extrabold uppercase px-3 py-1 rounded-full tabular-nums">
              ${count} Fotografie
            </span>
            <span class="btn-arrow-chip liquid-glass text-white w-8 h-8" aria-hidden="true">
              <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.4" d="M5 12h14M13 5l7 7-7 7"/></svg>
            </span>
          </div>
          <div class="relative z-10 pt-8">
            <span class="font-mono-label text-[10px] text-white/75 block mb-1">${album.badgeText || album.data || ''}</span>
            <h3 class="font-display text-2xl sm:text-3xl uppercase tabular-nums leading-none drop-shadow">${album.titolo}</h3>
            <p class="text-xs text-white/90 font-bold mt-2 inline-flex items-center gap-1">
              <span>Guarda le foto</span>
              <span class="arrow-nudge">→</span>
            </p>
          </div>
        </a>
      `;
    });

    container.innerHTML = html;
    if (window.observeReveals) window.observeReveals(container);
  }

  function renderFilterBanner(filterKey) {
    const bannerEl = document.getElementById('events-filter-banner');
    if (!bannerEl) return;

    if (filterKey === 'upcoming') {
      bannerEl.classList.remove('hidden');
      bannerEl.innerHTML = `
        <div class="proloco-card rounded-3xl p-5 sm:p-6 border-2 border-sun flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-7">
          <div class="space-y-1.5">
            <span class="inline-block bg-sun text-ink font-mono-label text-[10px] px-3 py-1 rounded-full">
              Novità • Bozza 2027
            </span>
            <h2 class="font-display text-2xl sm:text-3xl uppercase text-ink leading-none">
              Calendario Eventi 2027
            </h2>
            <p class="text-xs sm:text-sm text-ink/75 leading-relaxed max-w-2xl">
              È uscita la prima bozza del programma 2027 con le date degli appuntamenti. <strong>Potrebbero aggiungersi altri eventi</strong>; dettagli, orari e programmi verranno resi noti prossimamente.
            </p>
          </div>
          <button onclick="window.filterEvents('2027')" class="group btn-press btn-physical min-h-[44px] inline-flex items-center justify-center gap-2.5 bg-cobalt hover:bg-cobalt-dark text-white font-extrabold text-xs sm:text-sm uppercase tracking-wider pl-5 pr-2.5 py-2.5 rounded-full shrink-0 self-start sm:self-center">
            <span>Scopri il Programma 2027</span>
            <span class="btn-arrow-chip bg-white text-cobalt" aria-hidden="true">
              <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.4" d="M5 12h14M13 5l7 7-7 7"/></svg>
            </span>
          </button>
        </div>
      `;
    } else if (filterKey === '2027') {
      bannerEl.classList.remove('hidden');
      bannerEl.innerHTML = `
        <div class="bg-sun-light rounded-3xl p-5 sm:p-6 border-2 border-sun shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-7">
          <div class="space-y-1.5">
            <span class="inline-block bg-ink text-sun font-mono-label text-[10px] px-3 py-1 rounded-full">
              Bozza Programma • Stagione 2027
            </span>
            <h2 class="font-display text-2xl sm:text-3xl uppercase text-ink leading-none">
              Prime Date in Calendario 2027
            </h2>
            <p class="text-xs sm:text-sm text-ink/85 leading-relaxed max-w-2xl">
              *Calendario provvisorio: <strong>potrebbero aggiungersi altri eventi</strong> (tra cui la corsa podistica, con data ancora da definire). Al momento sono riportati solo titolo e data: descrizioni, orari e programmi verranno resi noti prossimamente.
            </p>
          </div>
          <button onclick="window.filterEvents('upcoming')" class="btn-press min-h-[44px] inline-flex items-center justify-center gap-2 bg-white hover:bg-ink hover:text-white text-ink font-extrabold text-xs uppercase tracking-wider px-4 py-3 rounded-full border border-ink/15 shadow-sm shrink-0 self-start sm:self-center">
            ← Prossimi Appuntamenti
          </button>
        </div>
      `;
    } else {
      bannerEl.classList.add('hidden');
      bannerEl.innerHTML = '';
    }
  }

  window.filterEvents = function (filterKey) {
    if (typeof EVENTI_DATA === 'undefined') return;

    document.querySelectorAll('.filter-btn').forEach(btn => {
      if (btn.dataset.filter === filterKey) {
        btn.classList.remove('bg-white', 'text-ink', 'border', 'border-ink/15');
        btn.classList.add('bg-ink', 'text-white', 'shadow-sm');
      } else {
        btn.classList.add('bg-white', 'text-ink', 'border', 'border-ink/15');
        btn.classList.remove('bg-ink', 'text-white', 'shadow-sm');
      }
    });

    renderFilterBanner(filterKey);

    let filtered = EVENTI_DATA;
    if (filterKey === 'upcoming') {
      const confirmed = getUpcomingEvents(false);
      filtered = confirmed.length > 0 ? confirmed : getUpcomingEvents(true);
    } else if (filterKey === '2027') {
      filtered = EVENTI_DATA
        .filter(e => e.year === '2027')
        .sort((a, b) => new Date(a.isoDate || 0) - new Date(b.isoDate || 0));
    } else if (filterKey === '2026') {
      filtered = EVENTI_DATA.filter(e => e.year === '2026');
    } else if (filterKey === '2025') {
      filtered = EVENTI_DATA.filter(e => e.year === '2025');
    } else if (filterKey === 'tutti') {
      const upcomingAll = EVENTI_DATA
        .filter(e => !isEventConcluded(e))
        .sort((a, b) => new Date(a.isoDate || 0) - new Date(b.isoDate || 0));
      const concludedAll = EVENTI_DATA
        .filter(e => isEventConcluded(e))
        .sort((a, b) => new Date(b.isoDate || 0) - new Date(a.isoDate || 0));
      filtered = [...upcomingAll, ...concludedAll];
    }

    const allGrid = document.getElementById('all-events-grid');
    if (allGrid) {
      allGrid.innerHTML = filtered.map((ev, i) => createEventCard(ev, i % 6)).join('');
      if (window.observeReveals) window.observeReveals(allGrid);
    }
  };

  document.addEventListener('DOMContentLoaded', function () {
    if (typeof EVENTI_DATA === 'undefined') return;

    renderHeroUpcomingEvent();

    const homeGrid = document.getElementById('home-events-grid');
    if (homeGrid) {
      homeGrid.innerHTML = getHomeEvents().map((ev, i) => createEventCard(ev, i)).join('');
      if (window.observeReveals) window.observeReveals(homeGrid);
    }

    renderHomePhotoAlbums();

    const allGrid = document.getElementById('all-events-grid');
    const urlParams = new URLSearchParams(window.location.search);
    const paramFilter = urlParams.get('filtro');
    const hash = window.location.hash.replace('#', '');
    const validFilters = ['upcoming', '2027', '2026', '2025', 'tutti'];

    if (allGrid) {
      let initialFilter = 'upcoming';
      if (paramFilter && validFilters.includes(paramFilter)) {
        initialFilter = paramFilter;
      } else if (hash === '2027' || hash === 'programma-2027') {
        initialFilter = '2027';
      }
      window.filterEvents(initialFilter);
    }

    if (hash && EVENTI_DATA.some(e => e.id === hash && !isDraftEvent(e))) {
      setTimeout(() => window.openEventDetail(hash), 150);
    }
  });
})();
