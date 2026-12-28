/**
 * Widget Meteo Live Open-Meteo & Countdown
 * Pro Loco Cavaglio d'Agogna APS
 */

(function () {
  'use strict';

  function getWeatherSvg(kind, sizeClass = 'w-10 h-10') {
    const svgs = {
      sun: `<svg class="${sizeClass} text-[#F59E0B]" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="4.5" fill="currentColor" fill-opacity="0.22"/><path d="M12 2.5v2M12 19.5v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2.5 12h2M19.5 12h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41"/></svg>`,
      partly: `<svg class="${sizeClass} text-cobalt" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3v1.5M5.6 5.6l1.1 1.1M18.4 5.6l-1.1 1.1" stroke="#F59E0B"/><circle cx="12" cy="9.5" r="3" stroke="#F59E0B" fill="#FFD426" fill-opacity="0.35"/><path d="M7.5 19h9.5a3.5 3.5 0 0 0 .4-6.98A4.8 4.8 0 0 0 8 11.4a3.6 3.6 0 0 0-.5 7.6Z" fill="#FFFFFF"/></svg>`,
      cloud: `<svg class="${sizeClass} text-ink/70" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 18.5h10.2a3.8 3.8 0 0 0 .5-7.56A5.2 5.2 0 0 0 7.6 10a4.2 4.2 0 0 0-.6 8.5Z" fill="currentColor" fill-opacity="0.1"/></svg>`,
      fog: `<svg class="${sizeClass} text-ink/60" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" aria-hidden="true"><path d="M4 10h16M6 14h12M4 18h14"/></svg>`,
      rain: `<svg class="${sizeClass} text-cobalt" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6.5 14.5h11a3.5 3.5 0 0 0 .4-6.98A4.8 4.8 0 0 0 8.5 7a3.6 3.6 0 0 0-2 7.5Z" fill="currentColor" fill-opacity="0.12"/><path d="M9 17.5l-1 2.5M13 17.5l-1 2.5M17 17.5l-1 2.5"/></svg>`,
      snow: `<svg class="${sizeClass} text-cobalt" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3v18M4.2 7.5l15.6 9M19.8 7.5L4.2 16.5"/></svg>`,
      storm: `<svg class="${sizeClass} text-coral" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6.5 14h11a3.5 3.5 0 0 0 .4-6.98A4.8 4.8 0 0 0 8.5 6.5a3.6 3.6 0 0 0-2 7.5Z" stroke="#141518"/><path d="M13 13l-2.5 4.5h3L11.5 21" fill="currentColor"/></svg>`
    };
    return svgs[kind] || svgs.partly;
  }

  function decodeWmoWeather(code) {
    if (code === 0) return { kind: 'sun', label: 'Cielo Sereno' };
    if (code === 1) return { kind: 'sun', label: 'Prevalentemente Sereno' };
    if (code === 2) return { kind: 'partly', label: 'Parzialmente Nuvoloso' };
    if (code === 3) return { kind: 'cloud', label: 'Nuvoloso' };
    if (code === 45 || code === 48) return { kind: 'fog', label: 'Nebbia / Foschia' };
    if ([51, 53, 55, 61, 63, 65, 80, 81, 82].includes(code)) return { kind: 'rain', label: 'Pioggia' };
    if ([71, 73, 75, 77, 85, 86].includes(code)) return { kind: 'snow', label: 'Neve' };
    if ([95, 96, 99].includes(code)) return { kind: 'storm', label: 'Temporale' };
    return { kind: 'partly', label: 'Variabile' };
  }

  async function loadCavaglioWeather() {
    const lat = 45.6139;
    const lon = 8.4872;
    const url = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,relative_humidity_2m,weather_code,wind_speed_10m&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max&timezone=Europe%2FRome`;

    const iconEl = document.getElementById('weather-now-icon');
    const tempEl = document.getElementById('weather-now-temp');
    const descEl = document.getElementById('weather-now-desc');
    const extraEl = document.getElementById('weather-now-extra');
    const updatedEl = document.getElementById('weather-updated');
    const weekendGrid = document.getElementById('weather-weekend-grid');

    if (!iconEl || !tempEl) return;

    try {
      const res = await fetch(url);
      if (!res.ok) throw new Error('API non disponibile');
      const data = await res.json();

      if (data.current) {
        const w = decodeWmoWeather(data.current.weather_code);
        iconEl.innerHTML = getWeatherSvg(w.kind, 'w-11 h-11');
        tempEl.textContent = `${Math.round(data.current.temperature_2m)}°`;
        if (descEl) descEl.textContent = w.label;
        if (extraEl) {
          extraEl.textContent = `Vento ${Math.round(data.current.wind_speed_10m)} km/h • Umidità ${Math.round(data.current.relative_humidity_2m)}%`;
        }
        if (updatedEl) updatedEl.textContent = 'Live • Colline Novaresi';
      }

      if (data.daily && Array.isArray(data.daily.time) && weekendGrid) {
        const weekendCards = [];
        const dayNames = ['Domenica', 'Lunedì', 'Martedì', 'Mercoledì', 'Giovedì', 'Venerdì', 'Sabato'];

        for (let i = 0; i < data.daily.time.length; i++) {
          const dObj = new Date(data.daily.time[i] + 'T12:00:00');
          const dow = dObj.getDay();
          if (dow === 6 || dow === 0) {
            const info = decodeWmoWeather(data.daily.weather_code[i]);
            const tMax = Math.round(data.daily.temperature_2m_max[i]);
            const tMin = Math.round(data.daily.temperature_2m_min[i]);
            const rainProb = data.daily.precipitation_probability_max ? data.daily.precipitation_probability_max[i] : 0;
            const dateLabel = dObj.toLocaleDateString('it-IT', { day: '2-digit', month: 'short' });

            weekendCards.push(`
              <div class="bg-paper rounded-2xl p-3.5 border border-ink/10 flex flex-col justify-between">
                <div class="flex items-center justify-between gap-1">
                  <span class="font-mono-label text-[10px] text-cobalt">${dayNames[dow]} ${dateLabel}</span>
                  <span class="inline-flex items-center gap-0.5 text-[10px] font-bold text-ink/55 tabular-nums">
                    <svg class="w-3 h-3 text-cobalt/70" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2.69l5.66 5.66a8 8 0 1 1-11.31 0z"/></svg>
                    ${rainProb}%
                  </span>
                </div>
                <div class="flex items-center justify-between mt-2">
                  ${getWeatherSvg(info.kind, 'w-7 h-7')}
                  <span class="font-display text-2xl text-ink leading-none">${tMax}° <span class="text-ink/40 text-base">/ ${tMin}°</span></span>
                </div>
                <span class="block text-[11px] font-semibold text-ink/70 mt-1.5 truncate">${info.label}</span>
              </div>
            `);
          }
          if (weekendCards.length === 2) break;
        }

        if (weekendCards.length > 0) {
          weekendGrid.innerHTML = weekendCards.join('');
        }
      }
    } catch (err) {
      if (updatedEl) updatedEl.textContent = 'Meteo Colline Novaresi';
      if (descEl) descEl.textContent = 'Cavaglio d\'Agogna';
      if (extraEl) extraEl.textContent = '45.61° N • 8.49° E';
    }
  }

  window.initHeroCountdown = function (targetIsoDate) {
    const el = document.getElementById('hero-countdown');
    if (!el) return;

    let targetDate = targetIsoDate ? new Date(targetIsoDate).getTime() : 0;
    if (!targetDate && typeof EVENTI_DATA !== 'undefined') {
      const now = Date.now();
      const upcoming = EVENTI_DATA.filter(e => e.isoDate && new Date(e.isoDate).getTime() >= now)
        .sort((a, b) => new Date(a.isoDate) - new Date(b.isoDate));
      if (upcoming[0]) targetDate = new Date(upcoming[0].isoDate).getTime();
    }
    if (!targetDate || isNaN(targetDate)) {
      targetDate = new Date('2026-12-24T21:30:00+01:00').getTime();
    }

    function update() {
      const now = Date.now();
      const diff = Math.max(0, targetDate - now);

      if (diff === 0) {
        el.textContent = 'Evento in corso!';
        if (window._heroCountdownTimer) {
          clearInterval(window._heroCountdownTimer);
          window._heroCountdownTimer = null;
        }
        return;
      }

      const d = Math.floor(diff / (1000 * 60 * 60 * 24));
      const h = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
      const m = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
      const s = Math.floor((diff % (1000 * 60)) / 1000);
      el.textContent = `Mancano ${String(d).padStart(2, '0')}g ${String(h).padStart(2, '0')}h ${String(m).padStart(2, '0')}m ${String(s).padStart(2, '0')}s`;
    }

    update();
    if (window._heroCountdownTimer) clearInterval(window._heroCountdownTimer);
    window._heroCountdownTimer = setInterval(update, 1000);
  };

  document.addEventListener('DOMContentLoaded', function () {
    loadCavaglioWeather();
    if (window.initHeroCountdown) {
      window.initHeroCountdown();
    }
  });
})();
