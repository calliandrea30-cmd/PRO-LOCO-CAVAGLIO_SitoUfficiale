/**
 * Gestione Eventi, Calendario 2027 & Archivio Storico (2025–2027)
 * Pro Loco Cavaglio d'Agogna APS
 */

(function () {
  'use strict';

  const MONTH_NAMES_IT = [
    'Gennaio', 'Febbraio', 'Marzo', 'Aprile', 'Maggio', 'Giugno',
    'Luglio', 'Agosto', 'Settembre', 'Ottobre', 'Novembre', 'Dicembre'
  ];
  const MONTH_SHORT_IT = ['GEN', 'FEB', 'MAR', 'APR', 'MAG', 'GIU', 'LUG', 'AGO', 'SET', 'OTT', 'NOV', 'DIC'];
  const WEEKDAYS_IT = ['L', 'M', 'M', 'G', 'V', 'S', 'D'];

  // Stato vista Calendario 2027
  let calendar2027Mode = 'calendar'; // 'calendar' | 'cards'
  let calendar2027OnlyEvents = false; // false = tutti i 12 mesi, true = solo mesi con eventi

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

  // Restituisce i 3 prossimi eventi futuri per la Home (stagione 2027)
  function getHomeEvents() {
    const upcomingAll = getUpcomingEvents(true);
    if (upcomingAll.length >= 3) {
      return upcomingAll.slice(0, 3);
    }
    const concluded = EVENTI_DATA
      .filter(e => isEventConcluded(e))
      .sort((a, b) => new Date(b.isoDate || 0) - new Date(a.isoDate || 0));
    return [...upcomingAll, ...concluded].slice(0, 3);
  }

  function createDraftEventCard(ev) {
    return `
      <article class="ticket-scallop shadow-xl flex flex-col justify-between transition-transform duration-200 hover:-translate-y-1">
        <div class="p-3 pb-0">
          <div class="h-32 rounded-2xl bg-gradient-to-br ${ev.gradient} p-4 flex flex-col justify-between text-white relative overflow-hidden">
            <div class="flex items-center justify-between gap-2 relative z-10">
              <span class="sticker-badge -rotate-2 px-3 py-1 rounded-full text-[10px] font-extrabold uppercase tracking-wider tabular-nums ${ev.stickerBg}">
                ${ev.stickerText}
              </span>
              <button type="button" onclick="event.stopPropagation(); window.shareEvent('${ev.id}')" class="btn-press p-2 rounded-full bg-black/45 hover:bg-black/70 backdrop-blur-sm text-white transition cursor-pointer" title="Condividi evento" aria-label="Condividi ${ev.title}">
                <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8.684 13.342C8.886 12.938 9 12.482 9 12c0-.482-.114-.938-.316-1.342m0 2.684a3 3 0 110-2.684m0 2.684l6.632 3.316m-6.632-6l6.632-3.316m0 0a3 3 0 105.367-2.684 3 3 0 00-5.367 2.684zm0 9.316a3 3 0 105.368 2.684 3 3 0 00-5.368-2.684z"/></svg>
              </button>
            </div>
            <div class="relative z-10 flex items-center justify-between gap-2">
              <span class="text-[11px] font-extrabold uppercase tracking-widest text-white drop-shadow">${ev.badge}</span>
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
                <span class="uppercase font-extrabold text-ink/45 tracking-wider">DATA</span>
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

  function createEventCard(evRaw) {
    if (isDraftEvent(evRaw)) {
      return createDraftEventCard(evRaw);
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
        <a href="https://wa.me/393480816395?text=${encodeURIComponent('Buongiorno, vorrei informazioni / prenotare per l\'evento: ' + ev.title)}" target="_blank" rel="noopener" class="btn-press w-full min-h-[44px] bg-[#25D366] hover:bg-[#1EBE5D] text-ink font-extrabold text-xs sm:text-sm uppercase tracking-wider py-3 px-4 rounded-full shadow-md flex items-center justify-center gap-2 transition">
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
          <button onclick="window.openEventDetail('${ev.id}')" class="btn-press min-h-[44px] bg-paper hover:bg-sun text-ink font-extrabold text-[11px] uppercase py-2.5 px-3 rounded-full transition flex items-center justify-center text-center">
            Programma & Dettagli
          </button>
          ${ev.hasPoster ? `
            <button onclick="window.downloadPoster('${ev.id}')" class="btn-press min-h-[44px] bg-hill-light hover:bg-hill hover:text-white text-hill-dark font-extrabold text-[11px] uppercase py-2.5 px-3 rounded-full transition inline-flex items-center justify-center gap-1">
              <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.2" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"/></svg>
              Locandina
            </button>` : ''}
        </div>`;
    } else {
      const leftAction = hasCover
        ? `<button onclick="window.openEventDetail('${ev.id}')" class="btn-press min-h-[44px] bg-paper hover:bg-sun text-ink font-extrabold text-[11px] uppercase py-2.5 px-3 rounded-full transition flex items-center justify-center text-center">
            Locandina
          </button>`
        : `<span class="min-h-[44px] bg-paper/80 text-ink/50 font-extrabold text-[11px] uppercase py-2.5 px-3 rounded-full flex items-center justify-center text-center select-none tabular-nums">
            Archivio ${ev.year}
          </span>`;

      bottomActionsHtml = `
        <div class="grid ${ev.albumUrl ? 'grid-cols-2' : 'grid-cols-1'} gap-2">
          ${leftAction}
          ${ev.albumUrl ? `
            <a href="${ev.albumUrl}" target="_blank" rel="noopener" class="btn-press min-h-[44px] bg-sun hover:bg-sun-dark text-ink font-extrabold text-[11px] uppercase py-2.5 px-3 rounded-full transition inline-flex items-center justify-center gap-1">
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
        class="absolute inset-0 w-full h-full object-cover object-top transition-transform duration-300 group-hover:scale-105"
      />
      <div class="absolute inset-0 bg-gradient-to-t from-black/80 via-black/25 to-black/35 pointer-events-none"></div>
    ` : '';

    return `
      <article class="ticket-scallop shadow-xl flex flex-col justify-between transition-transform duration-200 hover:-translate-y-1">
        <div class="p-3 pb-0">
          <div ${hasCover ? `onclick="window.openEventDetail('${ev.id}')"` : ''} class="group ${hasCover ? 'h-48 cursor-pointer' : 'h-32'} rounded-2xl bg-gradient-to-br ${ev.gradient} p-4 flex flex-col justify-between text-white relative overflow-hidden">
            ${coverMediaHtml}
            <div class="flex items-center justify-between gap-2 relative z-10">
              <span class="sticker-badge -rotate-2 px-3 py-1 rounded-full text-[10px] font-extrabold uppercase tracking-wider tabular-nums ${ev.stickerBg}">
                ${ev.stickerText}
              </span>
              <button type="button" onclick="event.stopPropagation(); window.shareEvent('${ev.id}')" class="btn-press p-2 rounded-full bg-black/45 hover:bg-black/70 backdrop-blur-sm text-white transition cursor-pointer" title="Condividi evento" aria-label="Condividi ${ev.title}">
                <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8.684 13.342C8.886 12.938 9 12.482 9 12c0-.482-.114-.938-.316-1.342m0 2.684a3 3 0 110-2.684m0 2.684l6.632 3.316m-6.632-6l6.632-3.316m0 0a3 3 0 105.367-2.684 3 3 0 00-5.367 2.684zm0 9.316a3 3 0 105.368 2.684 3 3 0 00-5.368-2.684z"/></svg>
              </button>
            </div>
            <div class="relative z-10 flex items-center justify-between gap-2">
              <span class="text-[11px] font-extrabold uppercase tracking-widest text-white drop-shadow">${ev.badge}</span>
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
                <span class="uppercase font-extrabold text-ink/45 tracking-wider">DATA</span>
                <span class="font-bold text-cobalt bg-cobalt-light px-2.5 py-0.5 rounded-full text-right">${ev.dateDay}</span>
              </div>
              <div class="flex items-center justify-between gap-2">
                <span class="uppercase font-extrabold text-ink/45 tracking-wider">ORARIO</span>
                <span class="font-bold text-ink text-right">${ev.dateTime}</span>
              </div>
              <div class="flex items-center justify-between gap-2">
                <span class="uppercase font-extrabold text-ink/45 tracking-wider">LUOGO</span>
                <span class="font-bold text-ink text-right">${ev.location}</span>
              </div>
              <div class="flex items-center justify-between gap-2">
                <span class="uppercase font-extrabold text-ink/45 tracking-wider">STATO</span>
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

  // =========================================================
  // RENDERING VERO CALENDARIO ANNUALE 2027 (STILE PRO LOCO)
  // =========================================================
  function getEventMonthAndDays(ev) {
    if (!ev || !ev.isoDate) return { month: -1, days: [], isTbd: false };
    const d = new Date(ev.isoDate);
    const month = d.getMonth();
    if (ev.calendarTbd) {
      return { month, days: [], isTbd: true };
    }
    if (Array.isArray(ev.calendarDays) && ev.calendarDays.length > 0) {
      return { month, days: ev.calendarDays, isTbd: false };
    }
    return { month, days: [d.getDate()], isTbd: false };
  }

  function getMonthHeaderTheme(monthIdx, hasEvents) {
    if (!hasEvents) {
      return {
        headerBg: 'bg-paper-dark text-ink',
        pillBg: 'bg-white/90 text-ink/60',
        ringClass: 'border-ink/10'
      };
    }
    const themes = {
      1: { headerBg: 'bg-cobalt text-white', pillBg: 'bg-sun text-ink', ringClass: 'border-cobalt/25' },
      4: { headerBg: 'bg-coral text-white', pillBg: 'bg-sun text-ink', ringClass: 'border-coral/25' },
      5: { headerBg: 'bg-coral text-white', pillBg: 'bg-sun text-ink', ringClass: 'border-coral/25' },
      6: { headerBg: 'bg-cobalt text-white', pillBg: 'bg-sun text-ink', ringClass: 'border-cobalt/25' },
      8: { headerBg: 'bg-hill text-white', pillBg: 'bg-ink text-sun', ringClass: 'border-hill/30' },
      9: { headerBg: 'bg-sun text-ink', pillBg: 'bg-ink text-sun', ringClass: 'border-sun' },
      10: { headerBg: 'bg-coral text-white', pillBg: 'bg-sun text-ink', ringClass: 'border-coral/25' }
    };
    return themes[monthIdx] || {
      headerBg: 'bg-cobalt text-white',
      pillBg: 'bg-sun text-ink',
      ringClass: 'border-cobalt/25'
    };
  }

  function renderCalendar2027View(events2027) {
    const calendarContainer = document.getElementById('calendar-2027-view');
    if (!calendarContainer) return;

    // Organizza gli eventi 2027 per mese (0..11)
    const byMonth = Array.from({ length: 12 }, () => []);
    events2027.forEach(ev => {
      const info = getEventMonthAndDays(ev);
      if (info.month >= 0 && info.month <= 11) {
        byMonth[info.month].push({ ev, ...info });
      }
    });

    // Barra salto rapido ai 12 mesi
    const jumpBarHtml = `
      <div class="bg-white rounded-3xl p-4 sm:p-5 border border-ink/10 shadow-sm space-y-4">
        <div class="flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div class="flex flex-wrap items-center gap-3 text-[11px] font-extrabold uppercase tracking-wider">
            <span class="inline-flex items-center gap-1.5 text-ink">
              <span class="w-3 h-3 rounded-full bg-hill ring-2 ring-sun"></span> Confermato (clicca per dettagli)
            </span>
            <span class="inline-flex items-center gap-1.5 text-ink">
              <span class="w-3 h-3 rounded-full bg-cobalt ring-2 ring-sun"></span> In Programma (bozza)
            </span>
            <span class="inline-flex items-center gap-1.5 text-ink">
              <span class="w-3 h-3 rounded-full bg-coral"></span> Data del mese da definire
            </span>
          </div>

          <div class="flex flex-wrap items-center gap-2 shrink-0">
            <button type="button" onclick="window.toggleCalendar2027OnlyEvents()" class="btn-press min-h-[40px] px-3.5 py-2 rounded-full text-[11px] font-extrabold uppercase tracking-wider border transition ${calendar2027OnlyEvents ? 'bg-cobalt text-white border-cobalt shadow-sm' : 'bg-paper text-ink border-ink/15 hover:bg-sun/50'}">
              ${calendar2027OnlyEvents ? '✓ Solo Mesi con Eventi' : 'Mostra Solo Mesi con Eventi'}
            </button>
            <button type="button" onclick="window.setCalendar2027Mode('cards')" class="btn-press min-h-[40px] px-3.5 py-2 rounded-full text-[11px] font-extrabold uppercase tracking-wider bg-paper hover:bg-ink hover:text-white text-ink border border-ink/15 transition">
              Vista Biglietti →
            </button>
          </div>
        </div>

        <!-- Mesi cliccabili GEN..DIC -->
        <div class="grid grid-cols-6 sm:grid-cols-12 gap-1.5 pt-2 border-t border-ink/10 tabular-nums">
          ${MONTH_SHORT_IT.map((abbr, mIdx) => {
            const count = byMonth[mIdx].length;
            const hasEv = count > 0;
            const hasConfirmed = byMonth[mIdx].some(item => !isDraftEvent(item.ev));
            const dotColor = hasConfirmed ? 'bg-hill' : 'bg-sun';
            const disabledMonth = calendar2027OnlyEvents && !hasEv;
            return `
              <button
                type="button"
                ${disabledMonth ? 'disabled' : `onclick="window.jumpToCalendarMonth(${mIdx})"`}
                class="btn-press min-h-[42px] rounded-xl px-1.5 py-2 flex flex-col items-center justify-center gap-1 text-[11px] font-extrabold uppercase transition ${
                  hasEv
                    ? 'bg-cobalt text-white hover:bg-cobalt-dark shadow-sm'
                    : disabledMonth
                      ? 'bg-paper/60 text-ink/30 cursor-not-allowed'
                      : 'bg-paper text-ink/60 hover:bg-paper-dark hover:text-ink'
                }"
                title="${MONTH_NAMES_IT[mIdx]} 2027${hasEv ? ` (${count} ${count === 1 ? 'evento' : 'eventi'})` : ''}"
              >
                <span>${abbr}</span>
                <span class="w-1.5 h-1.5 rounded-full ${hasEv ? dotColor : 'bg-transparent'}"></span>
              </button>
            `;
          }).join('')}
        </div>
      </div>
    `;

    // Costruzione dei 12 fogli mensili (anno 2027)
    const monthsHtml = [];
    for (let m = 0; m < 12; m++) {
      const monthItems = byMonth[m];
      const hasEvents = monthItems.length > 0;
      if (calendar2027OnlyEvents && !hasEvents) continue;

      const theme = getMonthHeaderTheme(m, hasEvents);
      const firstDay = new Date(2027, m, 1);
      const daysInMonth = new Date(2027, m + 1, 0).getDate();
      // Settimana italiana: Lunedì = 0 ... Domenica = 6
      const startOffset = (firstDay.getDay() + 6) % 7;

      // Mappa giorno -> evento/i
      const dayMap = {};
      const tbdEvents = [];
      monthItems.forEach(item => {
        if (item.isTbd) {
          tbdEvents.push(item.ev);
        } else {
          item.days.forEach(dayNum => {
            if (!dayMap[dayNum]) dayMap[dayNum] = [];
            dayMap[dayNum].push(item.ev);
          });
        }
      });

      // Celle vuote iniziali + giorni 1..daysInMonth
      let cellsHtml = '';
      for (let pad = 0; pad < startOffset; pad++) {
        cellsHtml += `<div class="h-9 sm:h-10" aria-hidden="true"></div>`;
      }

      for (let d = 1; d <= daysInMonth; d++) {
        const dow = (startOffset + d - 1) % 7; // 6 = Domenica
        const evsOnDay = dayMap[d] || [];

        if (evsOnDay.length > 0) {
          const primaryEv = evsOnDay[0];
          const isConfirmed = !isDraftEvent(primaryEv);
          const titleTip = evsOnDay.map(e => e.title).join(' • ');
          const cellClass = isConfirmed
            ? 'bg-hill text-white ring-2 ring-sun shadow-md hover:scale-110 cursor-pointer'
            : 'bg-cobalt text-white ring-2 ring-sun shadow-sm hover:scale-105 cursor-pointer';
          const clickAttr = isConfirmed
            ? `onclick="window.openEventDetail('${primaryEv.id}')"`
            : `onclick="window.showToast('${primaryEv.title.replace(/'/g, "\\'")} — ${primaryEv.dateDay}: programma in arrivo!')"`;

          cellsHtml += `
            <button
              type="button"
              ${clickAttr}
              title="${titleTip}"
              aria-label="${d} ${MONTH_NAMES_IT[m]} 2027: ${titleTip}"
              class="cal-day-hit h-9 sm:h-10 w-full rounded-xl font-extrabold text-xs sm:text-sm tabular-nums flex flex-col items-center justify-center transition ${cellClass}"
            >
              <span class="leading-none">${d}</span>
              <span class="w-1 h-1 rounded-full bg-sun mt-0.5"></span>
            </button>
          `;
        } else {
          cellsHtml += `
            <div class="h-9 sm:h-10 w-full rounded-xl text-xs sm:text-sm font-semibold tabular-nums flex items-center justify-center ${dow === 6 ? 'text-coral/75' : 'text-ink/75'}">
              ${d}
            </div>
          `;
        }
      }

      // Lista appuntamenti del mese in fondo al foglio
      let footerEventsHtml = '';
      if (hasEvents) {
        footerEventsHtml = `
          <div class="pt-4 mt-4 border-t border-dashed border-ink/15 space-y-2.5">
            ${monthItems.map(({ ev, isTbd }) => {
              const isConfirmed = !isDraftEvent(ev);
              return `
                <div class="rounded-2xl p-3.5 border ${isConfirmed ? 'bg-hill-light/70 border-hill/30' : isTbd ? 'bg-coral-light/60 border-coral/30' : 'bg-paper border-ink/10'} space-y-2">
                  <div class="flex items-start justify-between gap-2">
                    <div class="min-w-0">
                      <span class="inline-block text-[10px] font-extrabold uppercase tracking-wider px-2.5 py-0.5 rounded-full tabular-nums mb-1 ${
                        isConfirmed ? 'bg-hill text-white' : isTbd ? 'bg-coral text-white' : 'bg-sun text-ink'
                      }">
                        ${ev.stickerText}
                      </span>
                      <h4 class="font-display text-lg sm:text-xl uppercase text-ink leading-tight">
                        ${ev.title}
                      </h4>
                      <p class="text-[11px] font-semibold text-ink/70 mt-0.5 tabular-nums">${ev.dateDay}</p>
                    </div>
                    <button type="button" onclick="window.shareEvent('${ev.id}')" class="btn-press p-2 rounded-full bg-white hover:bg-sun text-ink border border-ink/10 shrink-0 transition" title="Condividi ${ev.title}" aria-label="Condividi ${ev.title}">
                      <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.2" d="M8.684 13.342C8.886 12.938 9 12.482 9 12c0-.482-.114-.938-.316-1.342m0 2.684a3 3 0 110-2.684m0 2.684l6.632 3.316m-6.632-6l6.632-3.316m0 0a3 3 0 105.367-2.684 3 3 0 00-5.367 2.684zm0 9.316a3 3 0 105.368 2.684 3 3 0 00-5.368-2.684z"/></svg>
                    </button>
                  </div>
                  ${isConfirmed ? `
                    <div class="flex flex-wrap items-center gap-2 pt-1">
                      <button type="button" onclick="window.openEventDetail('${ev.id}')" class="btn-press flex-1 min-h-[38px] bg-cobalt hover:bg-cobalt-dark text-white font-extrabold text-[11px] uppercase tracking-wider px-3.5 py-2 rounded-full transition">
                        Programma & Locandina →
                      </button>
                      ${ev.hasPoster ? `
                        <button type="button" onclick="window.downloadPoster('${ev.id}')" class="btn-press min-h-[38px] bg-white hover:bg-sun text-ink font-extrabold text-[11px] uppercase px-3 py-2 rounded-full border border-ink/15 transition" title="Scarica locandina">
                          ↓ Locandina
                        </button>` : ''}
                    </div>
                  ` : `
                    <div class="text-[11px] font-bold text-ink/60 flex items-center gap-1.5">
                      <span class="w-1.5 h-1.5 rounded-full ${isTbd ? 'bg-coral' : 'bg-sun-dark'}"></span>
                      ${isTbd ? 'Data esatta da definire • Programma in arrivo' : 'Bozza 2027 • Orari e programma in arrivo'}
                    </div>
                  `}
                </div>
              `;
            }).join('')}
          </div>
        `;
      } else {
        footerEventsHtml = `
          <div class="pt-3 mt-3 border-t border-dashed border-ink/10 text-center">
            <span class="text-[11px] font-semibold text-ink/45">Nessun evento ancora in programma</span>
          </div>
        `;
      }

      const monthBadgeText = hasEvents
        ? `${monthItems.length} ${monthItems.length === 1 ? 'Appuntamento' : 'Appuntamenti'}`
        : '2027';

      monthsHtml.push(`
        <article id="cal-month-2027-${m}" class="cal-month-sheet scroll-mt-24 bg-white rounded-3xl border-2 ${theme.ringClass} shadow-md overflow-hidden flex flex-col justify-between transition-transform duration-200 ${hasEvents ? 'hover:-translate-y-1' : 'opacity-90'}">
          <div>
            <!-- Testata foglio calendario con fori spirale -->
            <div class="${theme.headerBg} px-5 pt-3.5 pb-4">
              <div class="flex items-center justify-between mb-2">
                <div class="flex items-center gap-1.5" aria-hidden="true">
                  <span class="w-2.5 h-2.5 rounded-full bg-paper/90 border border-black/15"></span>
                  <span class="w-2.5 h-2.5 rounded-full bg-paper/90 border border-black/15"></span>
                </div>
                <span class="${theme.pillBg} text-[10px] font-extrabold uppercase tracking-wider px-2.5 py-0.5 rounded-full tabular-nums">
                  ${monthBadgeText}
                </span>
              </div>
              <div class="flex items-baseline justify-between gap-2">
                <h3 class="font-display text-3xl uppercase tracking-wide leading-none">${MONTH_NAMES_IT[m]}</h3>
                <span class="font-mono text-xs font-bold opacity-75 tabular-nums">2027</span>
              </div>
            </div>

            <!-- Griglia giorni reale 2027 -->
            <div class="p-4 sm:p-5">
              <div class="grid grid-cols-7 gap-1 text-center mb-2 pb-2 border-b border-ink/10">
                ${WEEKDAYS_IT.map((wd, idx) => `
                  <span class="text-[10px] font-extrabold uppercase tracking-wider ${idx === 6 ? 'text-coral' : 'text-ink/45'}">${wd}</span>
                `).join('')}
              </div>
              <div class="grid grid-cols-7 gap-1">
                ${cellsHtml}
              </div>

              ${footerEventsHtml}
            </div>
          </div>
        </article>
      `);
    }

    calendarContainer.innerHTML = `
      <div class="space-y-6">
        ${jumpBarHtml}
        <div class="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6 items-start">
          ${monthsHtml.join('')}
        </div>
      </div>
    `;
  }

  window.setCalendar2027Mode = function (mode) {
    calendar2027Mode = mode === 'cards' ? 'cards' : 'calendar';
    window.filterEvents('2027');
  };

  window.toggleCalendar2027OnlyEvents = function () {
    calendar2027OnlyEvents = !calendar2027OnlyEvents;
    window.filterEvents('2027');
  };

  window.jumpToCalendarMonth = function (monthIndex) {
    const el = document.getElementById(`cal-month-2027-${monthIndex}`);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'center' });
      el.classList.add('ring-4', 'ring-sun');
      setTimeout(() => el.classList.remove('ring-4', 'ring-sun'), 1400);
    }
  };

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
      const contactTel = ev.contactPhone || '393480816395';
      bodyHtml += `
        <div class="bg-paper rounded-2xl p-3.5 border border-ink/10 text-xs">
          <span class="text-[10px] font-extrabold uppercase tracking-wider text-ink/60 block mb-1">Riferimenti in locandina:</span>
          <div class="flex flex-wrap items-center gap-3">
            <a href="tel:+${contactTel}" class="font-bold text-cobalt underline flex items-center gap-1">
              📞 ${ev.contacts}
            </a>
            <a href="https://wa.me/${contactTel}?text=${encodeURIComponent('Buongiorno, contatto per l\'evento: ' + ev.title)}" target="_blank" rel="noopener" class="font-extrabold text-[#25D366] hover:underline flex items-center gap-1">
              💬 WhatsApp
            </a>
          </div>
        </div>`;
    }

    document.getElementById('det-body').innerHTML = bodyHtml;

    const extraActions = document.getElementById('det-extra-actions');
    if (extraActions) {
      extraActions.innerHTML = `
        ${ev.hasPoster ? `
          <button onclick="window.downloadPoster('${ev.id}')" class="btn-press min-h-[44px] inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-hill-light hover:bg-hill hover:text-white text-hill-dark font-extrabold uppercase text-xs transition">
            <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"/></svg>
            Scarica Locandina
          </button>` : ''}
        ${ev.posterViewUrl ? `
          <a href="${ev.posterViewUrl}" target="_blank" rel="noopener" class="btn-press min-h-[44px] inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-cobalt-light hover:bg-cobalt hover:text-white text-cobalt font-extrabold uppercase text-xs transition">
            Apri Locandina ↗
          </a>` : ''}
        ${ev.albumUrl ? `
          <a href="${ev.albumUrl}" target="_blank" rel="noopener" class="btn-press min-h-[44px] inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-sun hover:bg-sun-dark text-ink font-extrabold uppercase text-xs transition">
            Foto Evento ↗
          </a>` : ''}
        <button onclick="window.shareEvent('${ev.id}')" class="btn-press min-h-[44px] inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-paper hover:bg-sun text-ink font-extrabold uppercase text-xs transition">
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
        bookBtn.className = 'btn-press min-h-[44px] px-5 py-2.5 rounded-full bg-[#25D366] hover:bg-[#1EBE5D] text-ink font-extrabold text-xs uppercase shadow transition';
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

  // Rendering dinamico evento in primo piano nella Hero (colonna destra Home)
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
        <a href="eventi.html?filtro=2027" class="btn-press flex-1 sm:flex-none min-h-[44px] inline-flex items-center justify-center gap-2 bg-sun hover:bg-sun-dark text-ink font-extrabold text-xs sm:text-sm uppercase tracking-wide px-5 py-3 rounded-full shadow-md transition">
          Scopri il Programma 2027 →
        </a>`;
    } else if (isSoldOut) {
      primaryBtn = `
        <button disabled class="flex-1 sm:flex-none min-h-[44px] inline-flex items-center justify-center gap-2 bg-[#DC2626] text-white font-extrabold text-xs sm:text-sm uppercase tracking-wide px-5 py-3 rounded-full shadow-lg cursor-not-allowed opacity-95">
          SOLD OUT – Posti Terminati
        </button>`;
    } else if (isBookable) {
      primaryBtn = `
        <a href="https://wa.me/393480816395?text=${encodeURIComponent('Buongiorno, vorrei informazioni / prenotare per l\'evento: ' + ev.title)}" target="_blank" rel="noopener" class="btn-press flex-1 sm:flex-none min-h-[44px] inline-flex items-center justify-center gap-2 bg-[#25D366] hover:bg-[#1EBE5D] text-ink font-extrabold text-xs sm:text-sm uppercase tracking-wide px-6 py-3 rounded-full shadow-lg transition">
          Prenota su WhatsApp
        </a>`;
    } else if (isFree) {
      primaryBtn = `
        <div class="flex-1 sm:flex-none min-h-[44px] inline-flex items-center justify-center gap-2 bg-hill text-white font-extrabold text-xs sm:text-sm uppercase tracking-wide px-5 py-3 rounded-full shadow-md">
          Ingresso Libero
        </div>`;
    } else {
      primaryBtn = `
        <button disabled class="flex-1 sm:flex-none min-h-[44px] inline-flex items-center justify-center gap-2 bg-paper text-ink/40 font-extrabold text-xs sm:text-sm uppercase tracking-wide px-5 py-3 rounded-full shadow-sm cursor-not-allowed">
          Evento Concluso
        </button>`;
    }

    let countdownElHtml = '';
    if (!isPast && heroEv.isoDate) {
      countdownElHtml = `
        <div id="hero-countdown" class="bg-ink/75 backdrop-blur-md border border-white/20 px-3.5 py-1.5 rounded-full text-xs font-extrabold text-sun tabular-nums shadow">
          Tra --g --h --m --s
        </div>`;
    } else {
      countdownElHtml = `
        <div class="bg-ink/75 backdrop-blur-md border border-white/20 px-3.5 py-1.5 rounded-full text-xs font-extrabold text-white/80">
          Prossimi Eventi in Arrivo
        </div>`;
    }

    const hasHeroCover = !isDraft && Boolean(ev.coverImage);
    const heroCoverThumbHtml = hasHeroCover ? `
      <button type="button" onclick="window.openEventDetail('${ev.id}')" class="group relative shrink-0 w-28 sm:w-36 aspect-[4/5] rounded-2xl overflow-hidden border-2 border-white/30 shadow-xl bg-black/30 hover:scale-[1.03] transition-transform cursor-pointer self-center sm:self-stretch" title="Apri locandina completa">
        <img
          src="${ev.coverImage}=w600"
          alt="Locandina ${ev.title}"
          onerror="if(!this.dataset.fb){this.dataset.fb='1';this.src='${ev.coverImageFallback || ev.coverImage}';}else{this.parentElement.style.display='none';}"
          class="w-full h-full object-cover object-top"
        />
        <span class="absolute inset-x-1.5 bottom-1.5 bg-black/75 text-white text-[9px] font-extrabold uppercase tracking-wider px-2 py-1 rounded-full text-center">
          Locandina ↗
        </span>
      </button>` : '';

    heroCard.innerHTML = `
      <div class="relative z-10 flex flex-wrap items-center justify-between gap-2">
        <span class="${ev.stickerBg || 'bg-sun text-ink'} text-xs font-extrabold uppercase px-3.5 py-1.5 rounded-full tracking-wider shadow">
          ${ev.badge}
        </span>
        ${countdownElHtml}
      </div>

      <div class="relative z-10 my-6 bg-white/10 backdrop-blur-md border border-white/20 rounded-3xl p-5 sm:p-6 flex flex-col sm:flex-row items-start sm:items-center gap-5">
        <div class="flex-1 min-w-0 space-y-3">
          <div class="flex flex-wrap items-center gap-2 text-xs font-bold uppercase tracking-wider text-sun tabular-nums">
            <span>${ev.dateDay}</span>
            ${!isDraft && ev.dateTime ? `<span>•</span><span>${ev.dateTime}</span>` : ''}
          </div>
          <h2 class="font-display text-3xl sm:text-5xl uppercase tracking-wide text-white leading-none">
            ${ev.title}
          </h2>
          ${!isDraft ? `
            <p class="text-sm text-white/90 leading-relaxed">
              ${ev.summary || 'Unisciti a noi per vivere insieme le feste e le iniziative di Cavaglio d\'Agogna!'}
            </p>
            <div class="flex flex-wrap gap-2 pt-1 tabular-nums">
              <span class="bg-white/15 px-3 py-1 rounded-full text-xs font-bold">${ev.location}</span>
              <span class="bg-white/15 px-3 py-1 rounded-full text-xs font-bold">${ev.entry}</span>
            </div>` : `
            <p class="text-sm text-white/90 leading-relaxed">
              Appuntamento inserito nella bozza del programma 2027. Dettagli e orari verranno resi noti prossimamente.
            </p>`}
        </div>
        ${heroCoverThumbHtml}
      </div>

      <div class="relative z-10 flex flex-wrap items-center gap-2.5">
        ${primaryBtn}
        ${!isDraft ? `
          <button onclick="window.openEventDetail('${ev.id}')" class="btn-press min-h-[44px] inline-flex items-center justify-center bg-white hover:bg-sun text-ink font-extrabold text-xs sm:text-sm uppercase tracking-wide px-5 py-3 rounded-full transition">
            Programma & Dettagli
          </button>` : ''}
        ${ev.hasPoster ? `
          <button onclick="window.downloadPoster('${ev.id}')" class="btn-press min-h-[44px] inline-flex items-center justify-center gap-1.5 bg-sun hover:bg-sun-dark text-ink font-extrabold text-xs uppercase tracking-wide px-4 py-3 rounded-full transition" title="Scarica Locandina Ufficiale">
            <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.2" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"/></svg>
            Locandina
          </button>` : ''}
        <button onclick="window.shareEvent('${ev.id}')" class="btn-press min-w-[44px] min-h-[44px] inline-flex items-center justify-center p-3 rounded-full bg-white/15 hover:bg-white/25 text-white border border-white/20 transition" title="Condividi evento" aria-label="Condividi ${ev.title}">
          <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.2" d="M8.684 13.342C8.886 12.938 9 12.482 9 12c0-.482-.114-.938-.316-1.342m0 2.684a3 3 0 110-2.684m0 2.684l6.632 3.316m-6.632-6l6.632-3.316m0 0a3 3 0 105.367-2.684 3 3 0 00-5.367 2.684zm0 9.316a3 3 0 105.368 2.684 3 3 0 00-5.368-2.684z"/></svg>
        </button>
      </div>
    `;

    if (!isPast && heroEv.isoDate && window.initHeroCountdown) {
      window.initHeroCountdown(heroEv.isoDate);
    }
  }

  // Rendering dei 3 album fotografici più recenti nella Home page (con anteprima foto + gradienti vivaci)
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
      const coverThumb = album.copertinaId
        ? `https://lh3.googleusercontent.com/d/${album.copertinaId}=w800`
        : '';
      const fallbackThumb = album.copertinaId
        ? `https://drive.google.com/thumbnail?id=${album.copertinaId}&sz=w800`
        : '';

      html += `
        <a href="foto.html?album=${album.id}" class="btn-press group relative overflow-hidden text-left rounded-3xl p-6 bg-gradient-to-br ${album.gradient || 'from-[#6B2A14] to-coral'} text-white flex flex-col justify-between min-h-[215px] shadow-md hover:-translate-y-1 transition">
          ${coverThumb ? `
            <img
              src="${coverThumb}"
              alt="${album.titolo}"
              loading="lazy"
              decoding="async"
              onerror="if(!this.dataset.fb){this.dataset.fb='1';this.src='${fallbackThumb}';}else{this.style.display='none';}"
              class="absolute inset-0 w-full h-full object-cover object-center opacity-50 group-hover:scale-105 group-hover:opacity-65 transition duration-500"
            />
            <div class="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-black/15 pointer-events-none"></div>
          ` : ''}
          <span class="relative z-10 sticker-badge ${rotClass} self-start bg-sun text-ink text-[10px] font-extrabold uppercase px-3 py-1 rounded-full tabular-nums">
            ${count} Fotografie
          </span>
          <div class="relative z-10">
            <h3 class="font-display text-2xl sm:text-3xl uppercase tabular-nums drop-shadow">${album.titolo}</h3>
            <p class="text-xs text-white/95 font-bold mt-1">Guarda le foto →</p>
          </div>
        </a>
      `;
    });

    container.innerHTML = html;
  }

  function renderFilterBanner(filterKey) {
    const bannerEl = document.getElementById('events-filter-banner');
    if (!bannerEl) return;

    if (filterKey === 'upcoming') {
      bannerEl.classList.remove('hidden');
      bannerEl.innerHTML = `
        <div class="bg-white rounded-3xl p-5 sm:p-6 border-2 border-sun shadow-md flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-7">
          <div class="space-y-1.5">
            <span class="inline-block bg-sun text-ink text-[11px] font-extrabold uppercase tracking-wider px-3 py-1 rounded-full">
              Novità • Calendario 2027
            </span>
            <h2 class="font-display text-2xl sm:text-3xl uppercase text-ink leading-none">
              Sfoglia il Calendario Annuale 2027
            </h2>
            <p class="text-xs sm:text-sm text-ink/75 leading-relaxed max-w-2xl">
              Consulta mese per mese tutte le date già fissate per il 2027. <strong>Potrebbero aggiungersi altri eventi</strong>; dettagli, orari e programmi verranno aggiornati man mano.
            </p>
          </div>
          <button onclick="window.filterEvents('2027')" class="btn-press min-h-[44px] inline-flex items-center justify-center gap-2 bg-cobalt hover:bg-cobalt-dark text-white font-extrabold text-xs sm:text-sm uppercase tracking-wider px-5 py-3.5 rounded-full shadow transition shrink-0 self-start sm:self-center">
            Apri Calendario 2027 →
          </button>
        </div>
      `;
    } else if (filterKey === '2027') {
      bannerEl.classList.remove('hidden');
      bannerEl.innerHTML = `
        <div class="bg-sun-light rounded-3xl p-5 sm:p-6 border-2 border-sun shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-7">
          <div class="space-y-1.5">
            <span class="inline-block bg-ink text-sun text-[11px] font-extrabold uppercase tracking-wider px-3 py-1 rounded-full">
              Calendario Ufficiale • Bozza 2027
            </span>
            <h2 class="font-display text-2xl sm:text-3xl uppercase text-ink leading-none">
              Calendario Eventi 2027 (Mese per Mese)
            </h2>
            <p class="text-xs sm:text-sm text-ink/85 leading-relaxed max-w-2xl">
              *Calendario provvisorio: <strong>potrebbero aggiungersi altri eventi</strong> (tra cui la corsa podistica, con data ancora da definire). Clicca sui giorni evidenziati o sugli eventi confermati per vedere locandine e programmi.
            </p>
          </div>
          <div class="flex flex-wrap items-center gap-2 shrink-0 self-start sm:self-center">
            ${calendar2027Mode === 'cards' ? `
              <button onclick="window.setCalendar2027Mode('calendar')" class="btn-press min-h-[44px] inline-flex items-center justify-center gap-2 bg-cobalt hover:bg-cobalt-dark text-white font-extrabold text-xs uppercase tracking-wider px-4 py-3 rounded-full shadow-sm transition">
                📅 Torna al Calendario
              </button>
            ` : ''}
            <button onclick="window.filterEvents('upcoming')" class="btn-press min-h-[44px] inline-flex items-center justify-center gap-2 bg-white hover:bg-ink hover:text-white text-ink font-extrabold text-xs uppercase tracking-wider px-4 py-3 rounded-full border border-ink/15 shadow-sm transition">
              ← Prossimi Appuntamenti
            </button>
          </div>
        </div>
      `;
    } else if (filterKey === '2026') {
      bannerEl.classList.remove('hidden');
      bannerEl.innerHTML = `
        <div class="bg-white rounded-3xl p-5 sm:p-6 border border-ink/15 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-7">
          <div class="space-y-1.5">
            <span class="inline-block bg-ink text-white text-[11px] font-extrabold uppercase tracking-wider px-3 py-1 rounded-full">
              Memoria Storica • Stagione Conclusa
            </span>
            <h2 class="font-display text-2xl sm:text-3xl uppercase text-ink leading-none">
              Archivio Eventi 2026
            </h2>
            <p class="text-xs sm:text-sm text-ink/75 leading-relaxed max-w-2xl">
              Tutte le manifestazioni, sagre e gite vissute insieme nel 2026: apri le locandine d'archivio o sfoglia le fotografie delle serate.
            </p>
          </div>
          <a href="foto.html" class="btn-press min-h-[44px] inline-flex items-center justify-center gap-2 bg-coral hover:bg-coral-dark text-white font-extrabold text-xs uppercase tracking-wider px-5 py-3 rounded-full shadow-sm transition shrink-0 self-start sm:self-center">
            Sfoglia le Foto 2026 →
          </a>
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
        btn.classList.add('bg-ink', 'text-white');
      } else {
        btn.classList.add('bg-white', 'text-ink', 'border', 'border-ink/15');
        btn.classList.remove('bg-ink', 'text-white');
      }
    });

    renderFilterBanner(filterKey);

    const cardsWrapper = document.getElementById('events-cards-wrapper');
    const calendarView = document.getElementById('calendar-2027-view');
    const allGrid = document.getElementById('all-events-grid');

    let filtered = EVENTI_DATA;
    if (filterKey === 'upcoming') {
      const confirmed = getUpcomingEvents(false);
      filtered = confirmed.length > 0 ? confirmed : getUpcomingEvents(true);
    } else if (filterKey === '2027') {
      filtered = EVENTI_DATA
        .filter(e => e.year === '2027')
        .sort((a, b) => new Date(a.isoDate || 0) - new Date(b.isoDate || 0));
    } else if (filterKey === '2026') {
      filtered = EVENTI_DATA
        .filter(e => e.year === '2026')
        .sort((a, b) => new Date(b.isoDate || 0) - new Date(a.isoDate || 0));
    } else if (filterKey === '2025') {
      filtered = EVENTI_DATA
        .filter(e => e.year === '2025')
        .sort((a, b) => new Date(b.isoDate || 0) - new Date(a.isoDate || 0));
    } else if (filterKey === 'tutti') {
      const upcomingAll = EVENTI_DATA
        .filter(e => !isEventConcluded(e))
        .sort((a, b) => new Date(a.isoDate || 0) - new Date(b.isoDate || 0));
      const concludedAll = EVENTI_DATA
        .filter(e => isEventConcluded(e))
        .sort((a, b) => new Date(b.isoDate || 0) - new Date(a.isoDate || 0));
      filtered = [...upcomingAll, ...concludedAll];
    }

    // Se siamo su Calendario 2027 in modalità calendario, mostra il vero calendario 12 mesi
    if (filterKey === '2027' && calendar2027Mode === 'calendar' && calendarView) {
      if (cardsWrapper) cardsWrapper.classList.add('hidden');
      calendarView.classList.remove('hidden');
      renderCalendar2027View(filtered);
      return;
    }

    if (calendarView) calendarView.classList.add('hidden');
    if (cardsWrapper) cardsWrapper.classList.remove('hidden');
    if (allGrid) {
      allGrid.innerHTML = filtered.map(ev => createEventCard(ev)).join('');
    }
  };

  document.addEventListener('DOMContentLoaded', function () {
    if (typeof EVENTI_DATA === 'undefined') return;

    renderHeroUpcomingEvent();

    const homeGrid = document.getElementById('home-events-grid');
    if (homeGrid) {
      homeGrid.innerHTML = getHomeEvents().map(ev => createEventCard(ev)).join('');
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
