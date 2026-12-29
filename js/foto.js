/**
 * Archivio Fotografico con Mazzo di Carte Interattivo (Swipe / Drag / Tap)
 * Pro Loco Cavaglio d'Agogna APS
 */

(function () {
  'use strict';

  let albumsList = [];
  let currentDeckIndex = 0;
  let currentAlbumKey = 'castagnata-2026';
  let currentSubFilter = 'tutte';
  let activePhotoList = [];
  let displayedCount = 0;
  const CHUNK_SIZE = 30;

  let currentLightboxIndex = 0;

  // Stato drag / swipe del mazzo di carte
  let dragState = {
    active: false,
    pointerId: null,
    cardEl: null,
    startX: 0,
    startY: 0,
    currentX: 0,
    isHorizontal: null,
    moved: false
  };

  function getAlbumsSorted() {
    if (typeof window.getSortedAlbums === 'function') {
      return window.getSortedAlbums();
    }
    if (typeof FOTO_DATABASE !== 'undefined') {
      return Object.keys(FOTO_DATABASE).map(k => FOTO_DATABASE[k]);
    }
    return [];
  }

  // Calcola la posizione relativa di ciascuna carta nel mazzo rispetto a currentDeckIndex
  function getDeckPosition(cardIdx, activeIdx, total) {
    if (total <= 1) return 'active';
    const diff = (cardIdx - activeIdx + total) % total;
    if (diff === 0) return 'active';
    if (diff === 1) return 'next-1';
    if (diff === total - 1) return 'prev-1';
    if (diff === 2 && total >= 4) return 'next-2';
    if (diff === total - 2 && total >= 5) return 'prev-2';
    return 'hidden';
  }

  // Costruisce una volta le carte nel mazzo e le pillole rapide sottostanti
  function buildAlbumDeck() {
    const deck = document.getElementById('album-deck');
    const pills = document.getElementById('album-deck-pills');
    if (!deck) return;

    albumsList = getAlbumsSorted();
    if (!albumsList || albumsList.length === 0) return;

    const latestBadgeEl = document.getElementById('latest-album-indicator');
    if (latestBadgeEl && albumsList[0]) {
      latestBadgeEl.textContent = `★ Più recente: ${albumsList[0].titolo}`;
    }

    deck.innerHTML = albumsList.map((album, idx) => {
      const isLatest = idx === 0;
      const count = album.totale || (album.foto ? album.foto.length : 0);
      const coverThumb = album.copertinaId
        ? `https://lh3.googleusercontent.com/d/${album.copertinaId}=w800`
        : '';
      const fallbackThumb = album.copertinaId
        ? `https://drive.google.com/thumbnail?id=${album.copertinaId}&sz=w800`
        : '';

      return `
        <article
          data-album="${album.id}"
          data-deck-index="${idx}"
          data-pos="hidden"
          class="deck-card flex flex-col justify-between"
        >
          <!-- Metà superiore: Copertina fotografica vivace -->
          <div class="relative flex-1 min-h-[210px] bg-gradient-to-br ${album.gradient || 'from-[#1B4965] to-[#2A4BFF]'} p-5 text-white flex flex-col justify-between overflow-hidden">
            ${coverThumb ? `
              <img
                src="${coverThumb}"
                alt="Copertina ${album.titolo}"
                loading="lazy"
                decoding="async"
                draggable="false"
                onerror="if(!this.dataset.fb){this.dataset.fb='1';this.src='${fallbackThumb}';}else{this.style.display='none';}"
                class="absolute inset-0 w-full h-full object-cover object-center opacity-55 pointer-events-none select-none"
              />
              <div class="absolute inset-0 bg-gradient-to-t from-black/85 via-black/30 to-black/20 pointer-events-none"></div>
            ` : ''}

            <div class="relative z-10 flex items-center justify-between gap-2">
              <span class="bg-black/45 backdrop-blur-sm text-white text-[11px] font-extrabold uppercase px-3 py-1 rounded-full tabular-nums border border-white/20">
                ${album.badgeText || album.data}
              </span>
              ${isLatest ? `
                <span class="sticker-badge rotate-2 bg-sun text-ink text-[10px] font-extrabold uppercase px-3 py-1 rounded-full shadow">
                  Più Recente ★
                </span>
              ` : ''}
            </div>

            <div class="relative z-10 space-y-1">
              <span class="inline-block bg-sun text-ink text-[10px] font-extrabold uppercase px-2.5 py-0.5 rounded-full tabular-nums">
                ${count} Fotografie
              </span>
              <h3 class="font-display text-3xl sm:text-4xl uppercase tracking-wide leading-none text-white drop-shadow">
                ${album.titolo}
              </h3>
            </div>
          </div>

          <!-- Metà inferiore: Descrizione e CTA chiara -->
          <div class="bg-white p-5 sm:p-6 flex flex-col justify-between gap-4">
            <p class="text-xs sm:text-sm text-ink/75 leading-relaxed line-clamp-2">
              ${album.descrizione}
            </p>
            <div class="flex items-center justify-between gap-3 pt-3 border-t border-dashed border-ink/15">
              <span class="deck-status-label text-xs font-extrabold uppercase tracking-wider text-cobalt flex items-center gap-1.5">
                <span class="w-2 h-2 rounded-full bg-hill"></span>
                Pacchetto selezionato
              </span>
              <button
                type="button"
                onclick="event.stopPropagation(); window.openActiveAlbumPhotos('${album.id}')"
                class="btn-press bg-cobalt hover:bg-cobalt-dark text-white font-extrabold text-[11px] uppercase tracking-wider px-4 py-2.5 rounded-full shadow-sm transition shrink-0"
              >
                Vedi le Foto ↓
              </button>
            </div>
          </div>
        </article>
      `;
    }).join('');

    // Pillole rapide sotto il mazzo (per selezione diretta 1-tap su mobile & desktop)
    if (pills) {
      pills.innerHTML = albumsList.map((album, idx) => {
        const count = album.totale || (album.foto ? album.foto.length : 0);
        return `
          <button
            type="button"
            data-deck-pill="${album.id}"
            onclick="window.selectAlbum('${album.id}', 'tutte', false)"
            class="deck-pill-btn btn-press min-h-[40px] px-4 py-2 rounded-full text-xs font-extrabold uppercase tracking-wide border transition inline-flex items-center gap-2 tabular-nums"
          >
            <span>${album.titolo}</span>
            <span class="deck-pill-count text-[10px] px-2 py-0.5 rounded-full">${count}</span>
          </button>
        `;
      }).join('');
    }

    attachDeckInteractions(deck);
  }

  // Aggiorna la grafica 3D delle carte nel mazzo e le pillole attive
  function updateDeckPositions() {
    const deck = document.getElementById('album-deck');
    if (!deck || albumsList.length === 0) return;

    const total = albumsList.length;
    const cards = deck.querySelectorAll('.deck-card');
    cards.forEach((card, idx) => {
      const pos = getDeckPosition(idx, currentDeckIndex, total);
      card.setAttribute('data-pos', pos);
      card.style.transform = '';
      card.classList.remove('is-dragging');
      card.setAttribute('aria-hidden', pos === 'hidden' ? 'true' : 'false');

      const statusLabel = card.querySelector('.deck-status-label');
      if (statusLabel) {
        if (pos === 'active') {
          statusLabel.innerHTML = `<span class="w-2 h-2 rounded-full bg-hill"></span> Pacchetto attivo`;
        } else {
          statusLabel.innerHTML = `Tocca per scegliere`;
        }
      }
    });

    const counterBadge = document.getElementById('deck-counter-badge');
    if (counterBadge) {
      counterBadge.textContent = `Pacchetto ${currentDeckIndex + 1} di ${total}`;
    }

    // Aggiorna pillole rapide
    const activeAlbumId = albumsList[currentDeckIndex]?.id;
    document.querySelectorAll('.deck-pill-btn').forEach(btn => {
      const isSelected = btn.dataset.deckPill === activeAlbumId;
      const countBadge = btn.querySelector('.deck-pill-count');
      if (isSelected) {
        btn.classList.remove('bg-paper', 'text-ink', 'border-ink/15', 'hover:bg-sun/40');
        btn.classList.add('bg-ink', 'text-white', 'border-ink', 'shadow-md');
        if (countBadge) {
          countBadge.classList.remove('bg-white', 'text-ink/70');
          countBadge.classList.add('bg-sun', 'text-ink');
        }
      } else {
        btn.classList.add('bg-paper', 'text-ink', 'border-ink/15', 'hover:bg-sun/40');
        btn.classList.remove('bg-ink', 'text-white', 'border-ink', 'shadow-md');
        if (countBadge) {
          countBadge.classList.add('bg-white', 'text-ink/70');
          countBadge.classList.remove('bg-sun', 'text-ink');
        }
      }
    });
  }

  // Gestione drag / swipe touch & mouse + tap sulle carte del mazzo
  function attachDeckInteractions(deck) {
    deck.addEventListener('pointerdown', function (e) {
      if (e.target.closest('button')) return;
      const card = e.target.closest('.deck-card');
      if (!card) return;

      const pos = card.getAttribute('data-pos');
      if (pos !== 'active') {
        // Click su una carta dietro -> la porta subito davanti
        const targetAlbumId = card.dataset.album;
        if (targetAlbumId) {
          window.selectAlbum(targetAlbumId, 'tutte', false);
        }
        return;
      }

      dragState.active = true;
      dragState.pointerId = e.pointerId;
      dragState.cardEl = card;
      dragState.startX = e.clientX;
      dragState.startY = e.clientY;
      dragState.currentX = 0;
      dragState.isHorizontal = null;
      dragState.moved = false;

      try { card.setPointerCapture(e.pointerId); } catch (err) {}
    });

    deck.addEventListener('pointermove', function (e) {
      if (!dragState.active || !dragState.cardEl || e.pointerId !== dragState.pointerId) return;

      const dx = e.clientX - dragState.startX;
      const dy = e.clientY - dragState.startY;

      if (dragState.isHorizontal === null && (Math.abs(dx) > 8 || Math.abs(dy) > 8)) {
        dragState.isHorizontal = Math.abs(dx) >= Math.abs(dy);
      }

      if (!dragState.isHorizontal) return;

      dragState.moved = true;
      dragState.currentX = dx;
      dragState.cardEl.classList.add('is-dragging');
      const rotateDeg = Math.max(-14, Math.min(14, dx * 0.05));
      const liftY = Math.min(14, Math.abs(dx) * 0.05);
      dragState.cardEl.style.transform = `translate3d(${dx}px, ${liftY}px, 0) rotate(${rotateDeg}deg)`;
    });

    function finishDrag(e) {
      if (!dragState.active || !dragState.cardEl) return;
      const card = dragState.cardEl;
      const dx = dragState.currentX;
      const wasMoved = dragState.moved;
      const albumId = card.dataset.album;

      try { card.releasePointerCapture(dragState.pointerId); } catch (err) {}

      dragState.active = false;
      dragState.cardEl = null;
      dragState.pointerId = null;

      card.classList.remove('is-dragging');
      card.style.transform = '';

      if (!wasMoved) {
        // Semplice tap/click sulla carta in primo piano -> scorri alle foto
        if (albumId) {
          window.openActiveAlbumPhotos(albumId);
        }
        return;
      }

      const SWIPE_THRESHOLD = 55;
      if (dx <= -SWIPE_THRESHOLD) {
        window.stepAlbumDeck(1);
      } else if (dx >= SWIPE_THRESHOLD) {
        window.stepAlbumDeck(-1);
      } else {
        updateDeckPositions();
      }
    }

    deck.addEventListener('pointerup', finishDrag);
    deck.addEventListener('pointercancel', finishDrag);
  }

  // Avanza o arretra nel mazzo di carte (compatibile anche con eventuale vecchio nome scrollAlbumCarousel)
  window.stepAlbumDeck = function (direction) {
    if (!albumsList || albumsList.length <= 1) return;
    const total = albumsList.length;
    currentDeckIndex = (currentDeckIndex + direction + total) % total;
    const nextAlbum = albumsList[currentDeckIndex];
    if (nextAlbum) {
      window.selectAlbum(nextAlbum.id, 'tutte', false);
    }
  };

  window.scrollAlbumCarousel = window.stepAlbumDeck;

  // Porta in vista la griglia fotografica dell'album scelto
  window.openActiveAlbumPhotos = function (albumKey) {
    if (albumKey && albumKey !== currentAlbumKey) {
      window.selectAlbum(albumKey, 'tutte', true);
      return;
    }
    const activeSection = document.getElementById('active-album-section');
    if (activeSection) {
      activeSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  // Seleziona un album principale e sincronizza il mazzo di carte
  window.selectAlbum = function (albumKey, subFilterKey, shouldScroll) {
    if (typeof FOTO_DATABASE === 'undefined') return;
    const album = FOTO_DATABASE[albumKey];
    if (!album) return;

    currentAlbumKey = albumKey;
    currentSubFilter = subFilterKey || 'tutte';
    displayedCount = 0;

    // Sincronizza l'indice del mazzo di carte
    const idx = albumsList.findIndex(a => a.id === albumKey);
    if (idx !== -1) {
      currentDeckIndex = idx;
      updateDeckPositions();
    }

    // Mostra/Nascondi filtri serate per Cavaglio sotto le Stelle
    const filterContainer = document.getElementById('stelle-subfilters');
    if (filterContainer) {
      if (albumKey === 'cavaglio-stelle-2026') {
        filterContainer.classList.remove('hidden');
      } else {
        filterContainer.classList.add('hidden');
      }
    }

    // Ricava l'elenco foto in base al filtro serate
    if (albumKey === 'cavaglio-stelle-2026') {
      if (currentSubFilter === 'tutte') {
        activePhotoList = [];
        album.serate.forEach(s => {
          activePhotoList = activePhotoList.concat(s.foto);
        });
      } else {
        const found = album.serate.find(s => s.id === currentSubFilter);
        activePhotoList = found ? found.foto : [];
      }
    } else {
      activePhotoList = album.foto || [];
    }

    // Aggiorna intestazione galleria
    const titleEl = document.getElementById('active-album-title');
    const descEl = document.getElementById('active-album-desc');
    const totalEl = document.getElementById('active-album-total');
    if (titleEl) titleEl.textContent = album.titolo;
    if (descEl) descEl.textContent = album.descrizione;
    if (totalEl) totalEl.textContent = `${activePhotoList.length} fotografie`;

    // Svuota e carica il primo blocco di 30 foto
    const grid = document.getElementById('photo-grid');
    if (grid) grid.innerHTML = '';
    window.loadMorePhotos();

    // Scorrimento dolce verso la sezione delle fotografie se richiesto
    if (shouldScroll) {
      const activeSection = document.getElementById('active-album-section');
      if (activeSection) {
        activeSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    }
  };

  // Seleziona il filtro per serata (Cavaglio sotto le Stelle)
  window.filterStelleSerata = function (subId) {
    currentSubFilter = subId;

    document.querySelectorAll('.subfilter-btn').forEach(btn => {
      if (btn.dataset.sub === subId) {
        btn.classList.remove('bg-white', 'text-ink', 'border-ink/15');
        btn.classList.add('bg-ink', 'text-white');
      } else {
        btn.classList.add('bg-white', 'text-ink', 'border-ink/15');
        btn.classList.remove('bg-ink', 'text-white');
      }
    });

    window.selectAlbum('cavaglio-stelle-2026', subId, false);
  };

  // Paginazione progressiva a blocchi di 30 foto
  window.loadMorePhotos = function () {
    const grid = document.getElementById('photo-grid');
    const btnLoadMore = document.getElementById('btn-load-more');
    const counterEl = document.getElementById('photo-counter-status');
    if (!grid) return;

    const start = displayedCount;
    const end = Math.min(start + CHUNK_SIZE, activePhotoList.length);
    const activeAlbum = (typeof FOTO_DATABASE !== 'undefined' && FOTO_DATABASE[currentAlbumKey]) ? FOTO_DATABASE[currentAlbumKey] : null;
    const albumLabel = activeAlbum ? activeAlbum.titolo : 'Pro Loco Cavaglio d\'Agogna';

    for (let i = start; i < end; i++) {
      const item = activePhotoList[i];
      const thumbUrl = `https://lh3.googleusercontent.com/d/${item.id}=w500`;
      const fallbackUrl = `https://drive.google.com/thumbnail?id=${item.id}&sz=w500`;

      const card = document.createElement('div');
      card.className = "photo-thumb-container rounded-2xl border border-ink/10 shadow-sm cursor-pointer group";
      card.onclick = (function (idx) {
        return function () {
          window.openLightbox(idx);
        };
      })(i);

      card.innerHTML = `
        <img
          src="${thumbUrl}"
          alt="Foto ${albumLabel} - ${item.name}"
          loading="lazy"
          decoding="async"
          onerror="if(!this.dataset.fb){this.dataset.fb='1';this.src='${fallbackUrl}';}else{this.style.opacity='0.2';}"
          class="photo-thumb-img"
        />
        <div class="absolute inset-0 bg-ink/40 opacity-0 group-hover:opacity-100 transition-opacity duration-200 flex items-center justify-center p-2">
          <span class="bg-white/95 text-ink text-[10px] font-extrabold uppercase px-3 py-1.5 rounded-full shadow">
            Ingrandisci ↗
          </span>
        </div>
      `;
      grid.appendChild(card);
    }

    displayedCount = end;

    if (counterEl) {
      counterEl.textContent = `Visualizzate ${displayedCount} di ${activePhotoList.length} fotografie`;
    }

    if (btnLoadMore) {
      if (displayedCount >= activePhotoList.length) {
        btnLoadMore.classList.add('hidden');
      } else {
        btnLoadMore.classList.remove('hidden');
        btnLoadMore.textContent = `Carica altre foto (${activePhotoList.length - displayedCount} rimanenti)`;
      }
    }
  };

  // =========================================================
  // VISUALIZZAZIONE A SCHERMO INTERO CON TASTIERA & SWIPE
  // =========================================================
  window.openLightbox = function (index) {
    if (!activePhotoList || activePhotoList.length === 0) return;
    currentLightboxIndex = index;

    const modal = document.getElementById('lightbox-modal');
    if (!modal) return;

    modal.classList.remove('hidden');
    document.body.style.overflow = 'hidden';
    updateLightboxContent();
  };

  function updateLightboxContent() {
    if (!activePhotoList[currentLightboxIndex]) return;
    const photo = activePhotoList[currentLightboxIndex];

    const imgEl = document.getElementById('lightbox-img');
    const counterEl = document.getElementById('lightbox-counter');
    const nameEl = document.getElementById('lightbox-name');
    const downloadLink = document.getElementById('lightbox-download');

    const highResUrl = `https://lh3.googleusercontent.com/d/${photo.id}=w1600`;
    const fallbackHighRes = `https://drive.google.com/thumbnail?id=${photo.id}&sz=w1600`;

    if (imgEl) {
      imgEl.src = highResUrl;
      imgEl.dataset.fb = '';
      imgEl.onerror = function () {
        if (!this.dataset.fb) {
          this.dataset.fb = '1';
          this.src = fallbackHighRes;
        }
      };
    }

    if (counterEl) {
      counterEl.textContent = `${currentLightboxIndex + 1} / ${activePhotoList.length}`;
    }

    if (nameEl) {
      nameEl.textContent = photo.name;
    }

    if (downloadLink) {
      downloadLink.href = `https://drive.google.com/uc?export=download&id=${photo.id}`;
    }
  }

  window.closeLightbox = function () {
    const modal = document.getElementById('lightbox-modal');
    if (modal) {
      modal.classList.add('hidden');
      document.body.style.overflow = '';
    }
  };

  window.prevLightboxPhoto = function () {
    if (currentLightboxIndex > 0) {
      currentLightboxIndex--;
    } else {
      currentLightboxIndex = activePhotoList.length - 1;
    }
    updateLightboxContent();
  };

  window.nextLightboxPhoto = function () {
    if (currentLightboxIndex < activePhotoList.length - 1) {
      currentLightboxIndex++;
    } else {
      currentLightboxIndex = 0;
    }
    updateLightboxContent();
  };

  // Navigazione tastiera nel Lightbox
  document.addEventListener('keydown', function (e) {
    const modal = document.getElementById('lightbox-modal');
    if (!modal || modal.classList.contains('hidden')) return;

    if (e.key === 'ArrowLeft') {
      window.prevLightboxPhoto();
    } else if (e.key === 'ArrowRight') {
      window.nextLightboxPhoto();
    } else if (e.key === 'Escape') {
      window.closeLightbox();
    }
  });

  // Supporto Gesture Swipe Touch per Smartphone nel Lightbox
  let touchStartX = 0;
  let touchEndX = 0;

  document.addEventListener('DOMContentLoaded', function () {
    const modal = document.getElementById('lightbox-modal');
    if (modal) {
      modal.addEventListener('touchstart', function (e) {
        touchStartX = e.changedTouches[0].screenX;
      }, { passive: true });

      modal.addEventListener('touchend', function (e) {
        touchEndX = e.changedTouches[0].screenX;
        const diff = touchEndX - touchStartX;
        if (Math.abs(diff) > 45) {
          if (diff > 0) {
            window.prevLightboxPhoto();
          } else {
            window.nextLightboxPhoto();
          }
        }
      }, { passive: true });
    }

    // Inizializzazione mazzo album: default al più recente
    buildAlbumDeck();

    let initAlbum = albumsList.length > 0 ? albumsList[0].id : 'castagnata-2026';

    const params = new URLSearchParams(window.location.search);
    const paramAlbum = params.get('album');
    const hash = window.location.hash.replace('#', '');

    let hasExplicitTarget = false;
    if (paramAlbum && FOTO_DATABASE[paramAlbum]) {
      initAlbum = paramAlbum;
      hasExplicitTarget = true;
    } else if (hash && FOTO_DATABASE[hash]) {
      initAlbum = hash;
      hasExplicitTarget = true;
    }

    window.selectAlbum(initAlbum, 'tutte', hasExplicitTarget);
  });
})();
