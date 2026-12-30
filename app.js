/* ==========================================================================
   GIREESH RAM SEPURI — PORTFOLIO INTERACTION ENGINE
   Pure vanilla JS — zero build step, zero framework dependencies
   ========================================================================== */

(function () {
  'use strict';

  const DATA = window.PORTFOLIO_DATA;
  if (!DATA) return;

  const PAGE_SIZE = 12;
  const state = {
    activeCategory: 'featured',
    searchQuery: '',
    visibleCount: PAGE_SIZE,
    activeHeroIdx: 0,
    heroPlaying: false,
    filteredProjects: [],
    modalProjectIndex: -1,
    lastFocusedEl: null,
  };

  /* ---------- Helpers ---------- */
  const $ = (sel, ctx = document) => ctx.querySelector(sel);
  const $$ = (sel, ctx = document) => Array.from(ctx.querySelectorAll(sel));

  function escapeHtml(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function getDriveThumb(fileId) {
    return `https://drive.google.com/thumbnail?id=${encodeURIComponent(fileId)}&sz=w1000`;
  }

  function getDriveThumbFallback(fileId) {
    return `https://lh3.googleusercontent.com/d/${encodeURIComponent(fileId)}=w1000`;
  }

  function attachThumbFallbacks(scope) {
    $$('img[data-fallback-src]', scope).forEach((img) => {
      img.addEventListener('error', function onErr() {
        const fb = img.getAttribute('data-fallback-src');
        if (fb && img.src !== fb) {
          img.removeAttribute('data-fallback-src');
          img.src = fb;
        } else {
          img.style.display = 'none';
        }
      });
    });
  }

  function getDrivePreviewUrl(project) {
    if (project.driveId) {
      return `https://drive.google.com/file/d/${encodeURIComponent(project.driveId)}/preview`;
    }
    return '';
  }

  function getDriveOpenUrl(project) {
    if (project.driveId) {
      return `https://drive.google.com/file/d/${encodeURIComponent(project.driveId)}/view`;
    }
    if (project.folderId) {
      return `https://drive.google.com/drive/folders/${encodeURIComponent(project.folderId)}`;
    }
    return DATA.profile.driveFolderUrl;
  }

  let toastTimer = null;
  function showToast(msg) {
    const el = $('#toast');
    if (!el) return;
    el.textContent = msg;
    el.classList.add('is-visible');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove('is-visible'), 2600);
  }

  /* ---------- SVG Icon Library (Crisp 24px strokes, zero emojis) ---------- */
  const ICONS = {
    film: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="2" y="3" width="20" height="18" rx="2"/><line x1="7" y1="3" x2="7" y2="21"/><line x1="17" y1="3" x2="17" y2="21"/><line x1="2" y1="9" x2="7" y2="9"/><line x1="2" y1="15" x2="7" y2="15"/><line x1="17" y1="9" x2="22" y2="9"/><line x1="17" y1="15" x2="22" y2="15"/></svg>`,
    sparkles: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3l1.9 5.8L20 11l-6.1 2.2L12 19l-1.9-5.8L4 11l6.1-2.2L12 3z"/><path d="M5 3v4M3 5h4M19 17v4M17 19h4"/></svg>`,
    pen: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 19l7-7 3 3-7 7-3-3z"/><path d="M18 13l-1.5-7.5L2 2l3.5 14.5L13 18l5-5z"/><path d="M2 2l7.586 7.586"/><circle cx="11" cy="11" r="2"/></svg>`,
    trending: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="23 6 13.5 15.5 8.5 10.5 1 18"/><polyline points="17 6 23 6 23 12"/></svg>`,
    play: `<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><polygon points="6,4 20,12 6,20"/></svg>`,
    mail: `<svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/><polyline points="22,6 12,13 2,6"/></svg>`,
    phone: `<svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"/></svg>`,
    folder: `<svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z"/></svg>`,
    copy: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>`,
    external: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/><polyline points="15 3 21 3 21 9"/><line x1="10" y1="14" x2="21" y2="3"/></svg>`,
    whatsapp: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"/></svg>`,
    instagram: `<svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="2" y="2" width="20" height="20" rx="5" ry="5"/><path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"/><line x1="17.5" y1="6.5" x2="17.51" y2="6.5"/></svg>`,
    linkedin: `<svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z"/><rect x="2" y="9" width="4" height="12"/><circle cx="4" cy="4" r="2"/></svg>`,
  };

  /* ---------- Profile & Links ---------- */
  function hydrateProfile() {
    const p = DATA.profile;
    $('#hero-drive-link').href = p.driveFolderUrl;
    $('#drive-vault-btn').href = p.driveFolderUrl;
    $('#footer-drive-link').href = p.driveFolderUrl;

    const stats = [
      { value: '1,000', accent: '+', label: 'Videos Edited' },
      { value: '50', accent: '+', label: 'Brands Served' },
      { value: '100', accent: '+', label: 'Happy Clients' },
      { value: '4', accent: '+', label: 'Years Exp' },
    ];

    $('#hero-stats').innerHTML = stats
      .map(
        (s) => `
      <div>
        <div class="stat-value">${escapeHtml(s.value)}<span>${escapeHtml(s.accent)}</span></div>
        <div class="stat-label">${escapeHtml(s.label)}</div>
      </div>`
      )
      .join('');
  }

  /* ---------- Live Cinema SMPTE Timecode ---------- */
  function startTimecode() {
    const el = $('#live-timecode');
    if (!el) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      el.textContent = '01:00:24:00';
      return;
    }
    let frame = 0;
    const fps = 24;
    const pad = (n) => String(n).padStart(2, '0');
    setInterval(() => {
      frame = (frame + 1) % (fps * 3600);
      const ff = frame % fps;
      const totalSec = Math.floor(frame / fps);
      const ss = totalSec % 60;
      const mm = Math.floor(totalSec / 60) % 60;
      const hh = 1 + Math.floor(totalSec / 3600);
      el.textContent = `${pad(hh)}:${pad(mm)}:${pad(ss)}:${pad(ff)}`;
    }, 1000 / 12); // smooth 12Hz update (~2x cadence, low CPU)
  }

  /* ---------- Hero Featured Reel Monitor ---------- */
  function getHeroReels() {
    const heroIds = DATA.heroReelIds || [];
    const reels = heroIds
      .map((id) => DATA.projects.find((p) => p.id === id))
      .filter(Boolean);
    return reels.length ? reels : DATA.projects.slice(0, 4);
  }

  function renderHeroMonitor() {
    const reels = getHeroReels();
    const active = reels[state.activeHeroIdx] || reels[0];
    if (!active) return;

    const stage = $('#monitor-stage');
    const corners = `
      <span class="vf-corner vf-tl" aria-hidden="true"></span>
      <span class="vf-corner vf-tr" aria-hidden="true"></span>
      <span class="vf-corner vf-bl" aria-hidden="true"></span>
      <span class="vf-corner vf-br" aria-hidden="true"></span>
    `;

    if (state.heroPlaying && active.driveId) {
      stage.innerHTML = `
        ${corners}
        <iframe
          class="monitor-iframe"
          src="${getDrivePreviewUrl(active)}"
          title="${escapeHtml(active.title)} preview"
          allow="autoplay; fullscreen"
          allowfullscreen>
        </iframe>
      `;
    } else {
      const thumbHtml = active.driveId
        ? `<img src="${getDriveThumb(active.driveId)}" data-fallback-src="${getDriveThumbFallback(active.driveId)}" alt="${escapeHtml(active.title)}" referrerpolicy="no-referrer" />`
        : '';

      stage.innerHTML = `
        ${corners}
        <button class="monitor-poster" type="button" id="monitor-play-trigger" aria-label="Play ${escapeHtml(active.title)}">
          ${thumbHtml}
          <span class="monitor-gradient" aria-hidden="true"></span>
          <span class="monitor-play-btn" aria-hidden="true">${ICONS.play}</span>
          <span class="monitor-caption">
            <span>
              <span class="monitor-tag">${escapeHtml(active.categoryLabel)} &middot; ${escapeHtml(active.role)}</span>
              <span class="monitor-title" style="display:block">${escapeHtml(active.title)}</span>
            </span>
          </span>
        </button>
      `;

      attachThumbFallbacks(stage);

      $('#monitor-play-trigger')?.addEventListener('click', () => {
        if (active.driveId) {
          state.heroPlaying = true;
          renderHeroMonitor();
        } else {
          window.open(getDriveOpenUrl(active), '_blank', 'noopener');
        }
      });
    }

    const switcher = $('#monitor-switcher');
    switcher.innerHTML = reels
      .map(
        (r, i) => `
      <button
        type="button"
        role="tab"
        aria-selected="${i === state.activeHeroIdx}"
        class="reel-switch-btn ${i === state.activeHeroIdx ? 'is-active' : ''}"
        data-hero-idx="${i}">
        <span class="reel-switch-num">0${i + 1} &middot; ${escapeHtml(r.shortTag || r.categoryLabel)}</span>
        <span class="reel-switch-label">${escapeHtml(r.title)}</span>
      </button>`
      )
      .join('');

    $$('.reel-switch-btn', switcher).forEach((btn) => {
      btn.addEventListener('click', () => {
        state.activeHeroIdx = Number(btn.dataset.heroIdx);
        state.heroPlaying = false;
        renderHeroMonitor();
      });
    });
  }

  /* ---------- World-Class Brands & Marquee Credits Strip ---------- */
  function renderBrandsShowcase() {
    const grid = $('#brands-grid');
    if (!grid) return;
    const brands = DATA.marqueeBrands || [];
    const cards = brands
      .map(
        (b) => `
      <div class="brand-tile">
        <span class="brand-wordmark">${escapeHtml(b.name)}</span>
        <span class="brand-sector">${escapeHtml(b.sector)}</span>
      </div>`
      )
      .join('');
    const moreTile = `
      <div class="brand-tile brand-tile--more">
        <span class="brand-wordmark">+45 Brands</span>
        <span class="brand-sector">100+ Clients Worldwide</span>
      </div>`;
    grid.innerHTML = cards + moreTile;
  }

  function renderCreditsStrip() {
    const items = DATA.creditsStrip || [];
    const html = items
      .map(
        (label) =>
          `<span class="credit-item"><span class="credit-dot" aria-hidden="true"></span><span>${escapeHtml(label)}</span></span>`
      )
      .join('');
    // Duplicate once for seamless loop
    $('#credits-track').innerHTML = html + html;
  }

  /* ---------- Portfolio Filters & Grid ---------- */
  function getCategoryCounts() {
    const counts = {
      featured: DATA.projects.filter((p) => p.featured).length,
      all: DATA.projects.length,
    };
    DATA.categories.forEach((cat) => {
      if (cat.id !== 'featured' && cat.id !== 'all') {
        counts[cat.id] = DATA.projects.filter((p) => p.category === cat.id).length;
      }
    });
    return counts;
  }

  function renderFilterBar() {
    const counts = getCategoryCounts();
    const bar = $('#filter-bar');
    bar.innerHTML = DATA.categories
      .map((cat) => {
        const count = counts[cat.id] ?? 0;
        const active = state.activeCategory === cat.id;
        return `
        <button
          type="button"
          class="filter-chip"
          data-cat="${escapeHtml(cat.id)}"
          aria-pressed="${active}">
          <span>${escapeHtml(cat.label)}</span>
          <span class="filter-chip-count">${count}</span>
        </button>`;
      })
      .join('');

    $$('.filter-chip', bar).forEach((chip) => {
      chip.addEventListener('click', () => {
        state.activeCategory = chip.dataset.cat;
        state.visibleCount = PAGE_SIZE;
        renderFilterBar();
        renderProjectsGrid();
      });
    });
  }

  function computeFilteredProjects() {
    const q = state.searchQuery.trim().toLowerCase();
    return DATA.projects.filter((p) => {
      if (state.activeCategory === 'featured' && !q) {
        if (!p.featured) return false;
      } else if (state.activeCategory !== 'all' && state.activeCategory !== 'featured') {
        if (p.category !== state.activeCategory) return false;
      }
      if (q) {
        const hay = `${p.title} ${p.categoryLabel} ${p.role} ${p.tools} ${p.description} ${p.rawName || ''}`.toLowerCase();
        return hay.includes(q);
      }
      return true;
    });
  }

  function renderProjectsGrid() {
    state.filteredProjects = computeFilteredProjects();
    const total = state.filteredProjects.length;
    const shown = state.filteredProjects.slice(0, state.visibleCount);

    const countLabel = state.searchQuery.trim()
      ? `Found ${total} matching edit${total === 1 ? '' : 's'}`
      : `Showing ${shown.length} of ${total} edits`;
    $('#work-meta-count').textContent = countLabel;

    const grid = $('#projects-grid');

    if (!shown.length) {
      grid.innerHTML = `
        <div class="empty-state">
          <p style="margin:0 0 14px; font-size: 1.05rem; color: var(--text-primary);">No edits matched "${escapeHtml(state.searchQuery)}".</p>
          <button class="btn btn-secondary btn-sm" type="button" id="reset-filter-btn">Reset Filters</button>
        </div>
      `;
      $('#reset-filter-btn')?.addEventListener('click', () => {
        state.activeCategory = 'featured';
        state.searchQuery = '';
        $('#project-search').value = '';
        $('#search-clear').classList.remove('is-visible');
        renderFilterBar();
        renderProjectsGrid();
      });
      $('#load-more-wrap').innerHTML = '';
      return;
    }

    grid.innerHTML = shown
      .map((p, idx) => {
        const num = String(idx + 1).padStart(2, '0');
        const thumbUrl = p.driveId ? getDriveThumb(p.driveId) : '';
        return `
        <button
          type="button"
          class="project-card"
          data-project-idx="${idx}"
          aria-label="Play ${escapeHtml(p.title)} — ${escapeHtml(p.categoryLabel)}">
          <div class="project-thumb-wrap">
            <div class="project-thumb-fallback" aria-hidden="true">
              <span style="font-family:var(--font-mono);font-size:0.65rem;letter-spacing:0.12em;color:rgba(224,169,62,0.55);text-transform:uppercase;">16:9 // STREAMING PREVIEW</span>
              <span style="font-family:var(--font-mono);font-size:0.65rem;letter-spacing:0.1em;color:rgba(245,243,238,0.3);text-transform:uppercase;">24 FPS</span>
            </div>
            ${
              thumbUrl
                ? `<img class="project-thumb" src="${thumbUrl}" data-fallback-src="${getDriveThumbFallback(p.driveId)}" alt="${escapeHtml(p.title)}" loading="lazy" referrerpolicy="no-referrer" />`
                : ''
            }
            <span class="project-thumb-overlay" aria-hidden="true"></span>
            <div class="project-top-bar">
              <span class="project-badge ${p.featured ? 'project-badge--featured' : ''}">${escapeHtml(p.categoryLabel)}</span>
              <span class="project-index">${num}</span>
            </div>
            <span class="project-play-circle" aria-hidden="true">${ICONS.play}</span>
          </div>
          <div class="project-body">
            <h3 class="project-title">${escapeHtml(p.title)}</h3>
            <div class="project-meta">${escapeHtml(p.description || p.role)}</div>
            <div class="project-footer">
              <span>${escapeHtml(p.role)}</span>
              <span class="project-watch-cue">Screen &rarr;</span>
            </div>
          </div>
        </button>`;
      })
      .join('');

    attachThumbFallbacks(grid);

    $$('.project-card', grid).forEach((card) => {
      card.addEventListener('click', () => {
        openModal(Number(card.dataset.projectIdx));
      });
    });

    const loadMoreWrap = $('#load-more-wrap');
    if (total > state.visibleCount) {
      const remaining = total - state.visibleCount;
      loadMoreWrap.innerHTML = `
        <button type="button" class="btn btn-secondary" id="load-more-btn">
          <span>Load More Edits (${remaining} remaining)</span>
        </button>
      `;
      $('#load-more-btn').addEventListener('click', () => {
        state.visibleCount += PAGE_SIZE;
        renderProjectsGrid();
      });
    } else if (state.activeCategory === 'featured' && !state.searchQuery.trim()) {
      loadMoreWrap.innerHTML = `
        <button type="button" class="btn btn-secondary" id="view-all-vault-btn">
          <span>Explore All ${DATA.projects.length} Edits in Archive</span>
        </button>
      `;
      $('#view-all-vault-btn').addEventListener('click', () => {
        state.activeCategory = 'all';
        state.visibleCount = PAGE_SIZE;
        renderFilterBar();
        renderProjectsGrid();
      });
    } else {
      loadMoreWrap.innerHTML = '';
    }
  }

  /* ---------- Cinema Screening Room Modal ---------- */
  const modal = $('#video-modal');

  function openModal(filteredIdx) {
    const project = state.filteredProjects[filteredIdx];
    if (!project) return;
    state.modalProjectIndex = filteredIdx;
    state.lastFocusedEl = document.activeElement;

    // Pause inline hero preview if playing
    if (state.heroPlaying) {
      state.heroPlaying = false;
      renderHeroMonitor();
    }

    renderModalContent(project);
    modal.classList.add('is-open');
    modal.setAttribute('aria-hidden', 'false');
    document.body.classList.add('modal-open');
    $('#modal-close-btn').focus();
  }

  function renderModalContent(project) {
    $('#modal-eyebrow').textContent = `${project.categoryLabel} · ${project.role}`;
    $('#modal-title').textContent = project.title;
    $('#modal-details').innerHTML = `
      <strong style="color: var(--text-primary);">${escapeHtml(project.tools)}</strong>
      ${project.description ? ` — ${escapeHtml(project.description)}` : ''}
    `;
    $('#modal-drive-btn').href = getDriveOpenUrl(project);

    const wrap = $('#modal-player-wrap');
    if (project.driveId) {
      wrap.innerHTML = `
        <iframe
          src="${getDrivePreviewUrl(project)}"
          title="${escapeHtml(project.title)} video player"
          allow="autoplay; fullscreen"
          allowfullscreen>
        </iframe>
      `;
    } else {
      wrap.innerHTML = `
        <div style="display:grid;place-items:center;height:100%;padding:24px;text-align:center;color:var(--text-secondary);">
          <div>
            <p style="margin:0 0 14px;">This reel opens directly in Google Drive.</p>
            <a class="btn btn-primary btn-sm" href="${getDriveOpenUrl(project)}" target="_blank" rel="noopener noreferrer">Watch in Google Drive</a>
          </div>
        </div>
      `;
    }

    const total = state.filteredProjects.length;
    $('#modal-prev-btn').disabled = total <= 1;
    $('#modal-next-btn').disabled = total <= 1;
  }

  function closeModal() {
    if (!modal.classList.contains('is-open')) return;
    modal.classList.remove('is-open');
    modal.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('modal-open');
    $('#modal-player-wrap').innerHTML = ''; // stop playback immediately
    if (state.lastFocusedEl && typeof state.lastFocusedEl.focus === 'function') {
      state.lastFocusedEl.focus();
    }
  }

  function stepModal(delta) {
    const total = state.filteredProjects.length;
    if (total <= 1) return;
    state.modalProjectIndex = (state.modalProjectIndex + delta + total) % total;
    renderModalContent(state.filteredProjects[state.modalProjectIndex]);
  }

  function bindModalEvents() {
    $('#modal-close-btn').addEventListener('click', closeModal);
    $('#modal-prev-btn').addEventListener('click', () => stepModal(-1));
    $('#modal-next-btn').addEventListener('click', () => stepModal(1));

    modal.addEventListener('click', (e) => {
      if (e.target === modal) closeModal();
    });

    document.addEventListener('keydown', (e) => {
      if (!modal.classList.contains('is-open')) return;
      if (e.key === 'Escape') closeModal();
      if (e.key === 'ArrowLeft') stepModal(-1);
      if (e.key === 'ArrowRight') stepModal(1);
      if (e.key === 'Tab') {
        const focusables = $$('button:not([disabled]), a[href], iframe', modal);
        if (!focusables.length) return;
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    });
  }

  /* ---------- Capabilities, Stack, Experience, Education, Contact ---------- */
  function renderCapabilities() {
    $('#capabilities-grid').innerHTML = DATA.capabilities
      .map(
        (c) => `
      <article class="cap-card reveal">
        <div class="cap-header">
          <span class="cap-icon">${ICONS[c.icon] || ICONS.film}</span>
          <span class="cap-tag">${escapeHtml(c.tag)}</span>
        </div>
        <h3 class="cap-title">${escapeHtml(c.title)}</h3>
        <p class="cap-desc">${escapeHtml(c.description)}</p>
        <ul class="cap-list">
          ${c.deliverables.map((d) => `<li class="cap-pill">${escapeHtml(d)}</li>`).join('')}
        </ul>
      </article>`
      )
      .join('');

    $('#spotlight-metrics').innerHTML = DATA.marketingHighlights
      .map(
        (m) => `
      <div class="metric-box">
        <div class="metric-num">${escapeHtml(m.metric)}</div>
        <div class="metric-desc">${escapeHtml(m.label)}</div>
      </div>`
      )
      .join('');
  }

  function renderStack() {
    $('#stack-grid').innerHTML = DATA.toolGroups
      .map(
        (g) => `
      <div class="stack-card reveal">
        <h3 class="stack-heading">${escapeHtml(g.group)}</h3>
        <ul class="stack-items">
          ${g.items.map((item) => `<li class="stack-item">${escapeHtml(item)}</li>`).join('')}
        </ul>
      </div>`
      )
      .join('');
  }

  function renderExperience() {
    $('#experience-timeline').innerHTML = DATA.experience
      .map(
        (exp) => `
      <article class="role-card reveal">
        <div class="role-top">
          <h3 class="role-company">${escapeHtml(exp.company)}</h3>
          <span class="role-period">${escapeHtml(exp.period)}</span>
        </div>
        <div class="role-title">${escapeHtml(exp.role)}</div>
        <ul class="role-bullets">
          ${exp.highlights.map((h) => `<li>${escapeHtml(h)}</li>`).join('')}
        </ul>
      </article>`
      )
      .join('');

    $('#education-list').innerHTML = DATA.education
      .map(
        (ed) => `
      <li>
        <div class="cred-item-title">${escapeHtml(ed.title)}</div>
        <div class="cred-item-sub">${escapeHtml(ed.institution)}${ed.year ? ` &middot; ${escapeHtml(ed.year)}` : ''}</div>
      </li>`
      )
      .join('');
  }

  function renderContact() {
    const p = DATA.profile;
    const whatsappClean = p.phoneRaw.replace(/\D/g, '');
    const waUrl = `https://wa.me/${whatsappClean}?text=${encodeURIComponent(
      'Hi Gireesh, I saw your video editing & creative portfolio and would love to discuss a project.'
    )}`;

    const cards = [
      {
        icon: ICONS.mail,
        label: 'Direct Email',
        value: p.email,
        actions: `
          <button class="icon-btn" type="button" data-copy="${escapeHtml(p.email)}" aria-label="Copy email address" title="Copy email">${ICONS.copy}</button>
          <a class="icon-btn" href="mailto:${encodeURIComponent(p.email)}" aria-label="Send email" title="Email Gireesh">${ICONS.external}</a>
        `,
      },
      {
        icon: ICONS.phone,
        label: 'Phone & WhatsApp',
        value: p.phoneDisplay,
        actions: `
          <button class="icon-btn" type="button" data-copy="${escapeHtml(p.phoneDisplay)}" aria-label="Copy phone number" title="Copy number">${ICONS.copy}</button>
          <a class="icon-btn" href="${waUrl}" target="_blank" rel="noopener noreferrer" aria-label="Chat on WhatsApp" title="WhatsApp">${ICONS.whatsapp}</a>
        `,
      },
      {
        icon: ICONS.folder,
        label: 'Full Portfolio Drive',
        value: 'Google Drive — All 8 Work Categories',
        actions: `
          <a class="icon-btn" href="${escapeHtml(p.driveFolderUrl)}" target="_blank" rel="noopener noreferrer" aria-label="Open Google Drive portfolio" title="Open Drive">${ICONS.external}</a>
        `,
      },
    ];

    // Social links configured in data.js (auto-renders in Contact + Footer)
    const footerSocials = $('#footer-socials');
    const footerItems = [];

    (p.socials || []).forEach((s) => {
      if (!s.url) return;
      const iconSvg = ICONS[s.icon] || ICONS.external;
      cards.push({
        icon: iconSvg,
        label: s.label,
        value: s.handle || s.url,
        href: s.url,
        actions: `<a class="icon-btn" href="${escapeHtml(s.url)}" target="_blank" rel="noopener noreferrer" aria-label="Open ${escapeHtml(s.label)}" title="Open ${escapeHtml(s.label)}">${ICONS.external}</a>`,
      });
      footerItems.push(
        `<a href="${escapeHtml(s.url)}" target="_blank" rel="noopener noreferrer">${escapeHtml(s.shortLabel || s.label)}</a>`
      );
    });

    if (footerSocials && footerItems.length) {
      footerSocials.innerHTML = footerItems.join('');
    }

    const container = $('#contact-cards');
    container.innerHTML = cards
      .map(
        (c) => `
      <div class="contact-item">
        <div class="contact-item-main">
          <span class="contact-icon">${c.icon}</span>
          <div style="min-width:0">
            <div class="contact-label">${escapeHtml(c.label)}</div>
            ${
              c.href
                ? `<a class="contact-value" href="${escapeHtml(c.href)}" target="_blank" rel="noopener noreferrer">${escapeHtml(c.value)}</a>`
                : `<div class="contact-value">${escapeHtml(c.value)}</div>`
            }
          </div>
        </div>
        <div class="contact-actions-mini">${c.actions}</div>
      </div>`
      )
      .join('');

    $$('[data-copy]', container).forEach((btn) => {
      btn.addEventListener('click', async () => {
        const val = btn.dataset.copy;
        try {
          await navigator.clipboard.writeText(val);
          showToast(`Copied: ${val}`);
        } catch {
          showToast(val);
        }
      });
    });
  }

  /* ---------- Interactive Brief Builder ---------- */
  function bindBriefForm() {
    const form = $('#brief-form');
    const buildBriefText = () => {
      const name = $('#brief-name').value.trim() || 'A potential client';
      const service = $('#brief-service').value;
      const format = $('#brief-format').value;
      const timeline = $('#brief-timeline').value;
      const notes = $('#brief-notes').value.trim() || 'Looking forward to discussing scope and pricing.';
      return `Hi Gireesh,\n\nName / Brand: ${name}\nService: ${service}\nFormat: ${format}\nTimeline: ${timeline}\n\nProject Brief:\n${notes}`;
    };

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const waNum = DATA.profile.phoneRaw.replace(/\D/g, '');
      const url = `https://wa.me/${waNum}?text=${encodeURIComponent(buildBriefText())}`;
      window.open(url, '_blank', 'noopener,noreferrer');
      showToast('Opening WhatsApp with your project brief...');
    });

    $('#brief-email-btn').addEventListener('click', () => {
      const service = $('#brief-service').value;
      const subject = `Project Inquiry: ${service}`;
      const url = `mailto:${encodeURIComponent(DATA.profile.email)}?subject=${encodeURIComponent(
        subject
      )}&body=${encodeURIComponent(buildBriefText())}`;
      window.location.href = url;
      showToast('Opening email client with your project brief...');
    });
  }

  /* ---------- Navigation, Search & Reveal Animations ---------- */
  function bindNavigationAndSearch() {
    const menuBtn = $('#mobile-menu-btn');
    const drawer = $('#mobile-drawer');

    const closeDrawer = () => {
      drawer.classList.remove('is-open');
      menuBtn.setAttribute('aria-expanded', 'false');
    };

    menuBtn.addEventListener('click', () => {
      const open = drawer.classList.toggle('is-open');
      menuBtn.setAttribute('aria-expanded', String(open));
    });

    $$('a', drawer).forEach((a) => a.addEventListener('click', closeDrawer));
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && drawer.classList.contains('is-open')) closeDrawer();
    });

    // Hero primary CTA button opens active hero reel in screening room or plays inline
    $('#hero-watch-btn').addEventListener('click', () => {
      const reels = getHeroReels();
      const active = reels[state.activeHeroIdx] || reels[0];
      if (!active) return;
      // Find in current filtered list or switch to All so prev/next works smoothly
      let idx = state.filteredProjects.findIndex((p) => p.id === active.id);
      if (idx === -1) {
        state.activeCategory = 'featured';
        state.searchQuery = '';
        renderFilterBar();
        renderProjectsGrid();
        idx = state.filteredProjects.findIndex((p) => p.id === active.id);
      }
      if (idx !== -1) {
        openModal(idx);
      } else {
        state.heroPlaying = true;
        renderHeroMonitor();
      }
    });

    // Spotlight "View AI Ad Campaigns" button jumps to Work filtered by AI Videos
    $('#filter-ai-btn')?.addEventListener('click', () => {
      state.activeCategory = 'ai';
      state.searchQuery = '';
      state.visibleCount = PAGE_SIZE;
      $('#project-search').value = '';
      $('#search-clear').classList.remove('is-visible');
      renderFilterBar();
      renderProjectsGrid();
      $('#work').scrollIntoView({ behavior: 'smooth' });
    });

    // Search box
    const searchInput = $('#project-search');
    const clearBtn = $('#search-clear');
    let debounceTimer = null;

    searchInput.addEventListener('input', () => {
      clearBtn.classList.toggle('is-visible', searchInput.value.length > 0);
      clearTimeout(debounceTimer);
      debounceTimer = setTimeout(() => {
        state.searchQuery = searchInput.value;
        state.visibleCount = PAGE_SIZE;
        renderProjectsGrid();
      }, 140);
    });

    clearBtn.addEventListener('click', () => {
      searchInput.value = '';
      clearBtn.classList.remove('is-visible');
      state.searchQuery = '';
      state.visibleCount = PAGE_SIZE;
      renderProjectsGrid();
      searchInput.focus();
    });
  }

  function initScrollReveal() {
    const els = $$('.reveal');
    if (
      !('IntersectionObserver' in window) ||
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      return;
    }

    const vh = window.innerHeight || document.documentElement.clientHeight;
    const belowFold = [];
    els.forEach((el) => {
      if (el.getBoundingClientRect().top > vh) {
        el.classList.add('reveal-pending');
        belowFold.push(el);
      }
    });

    if (!belowFold.length) return;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.remove('reveal-pending');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.05, rootMargin: '40px 0px 40px 0px' }
    );

    belowFold.forEach((el) => observer.observe(el));
  }

  function initScrollSpy() {
    if (!('IntersectionObserver' in window)) return;
    const links = $$('.nav-link[href^="#"]');
    const map = new Map();
    links.forEach((link) => {
      const target = $(link.getAttribute('href'));
      if (target) map.set(target, link);
    });
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            links.forEach((l) => l.removeAttribute('aria-current'));
            const activeLink = map.get(entry.target);
            if (activeLink) activeLink.setAttribute('aria-current', 'true');
          }
        });
      },
      { rootMargin: '-35% 0px -55% 0px' }
    );
    map.forEach((_, section) => observer.observe(section));
  }

  /* ---------- Init ---------- */
  function init() {
    hydrateProfile();
    renderHeroMonitor();
    renderBrandsShowcase();
    renderCreditsStrip();
    renderFilterBar();
    renderProjectsGrid();
    renderCapabilities();
    renderStack();
    renderExperience();
    renderContact();
    bindModalEvents();
    bindBriefForm();
    bindNavigationAndSearch();
    startTimecode();
    initScrollReveal();
    initScrollSpy();

    const yearEl = $('#footer-year');
    if (yearEl) yearEl.textContent = String(new Date().getFullYear());
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
