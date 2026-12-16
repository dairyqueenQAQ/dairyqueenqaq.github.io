/* /games/: filter chips, search and masonry cover cards, rendered from /games/data.js. */
(() => {
  const games = window.GAMES || [];
  const $ = sel => document.querySelector(sel);
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  const state = { chip: 'All', q: '' };
  let visible = [];
  let columns = 0;

  /* Filter chips: every Steam genre in the list, the most common first. */
  const counts = new Map();
  games.forEach(g => (g.genres || []).forEach(x => counts.set(x, (counts.get(x) || 0) + 1)));
  const genres = [...counts.keys()].sort((a, b) => counts.get(b) - counts.get(a));

  function renderChips() {
    const chips = ['All', ...genres];
    $('#fd-chips').innerHTML = chips.map(c =>
      `<button type="button" class="fd-chip${c === state.chip ? ' is-active' : ''}" data-chip="${esc(c)}" aria-pressed="${c === state.chip}">${esc(c)}</button>`).join('');
  }

  function filtered() {
    const q = state.q.trim().toLowerCase();
    const list = games.filter(g =>
      (state.chip === 'All' || (g.genres || []).includes(state.chip)) &&
      (!q || [g.title, g.titleZh, g.platform, ...(g.genres || []), ...(g.tags || [])].join(' ').toLowerCase().includes(q)));
    return list.reverse(); // newest first
  }

  /* A card is the cover with the game's title underneath. */
  const card = g => `<article class="fd-card">
      <div class="fd-cover"><img src="${esc(g.cover)}" alt="${esc(g.title)} cover" loading="lazy" decoding="async"></div>
      <div class="fd-card-body">
        <h3 title="${esc(g.title)}">${esc(g.title)}</h3>
        <p class="fd-card-sub">${esc(g.titleZh)}</p>
      </div>
    </article>`;

  /* Column count: cards about 80% the size of the first layout (cards of at least 240px, at most 6 columns).
     The grid always spans the page, so the nearest whole number of columns is used. */
  const SCALE = 0.8, GAP = 16;
  function columnCount(w) {
    const base = Math.max(2, Math.min(6, Math.floor((w + GAP) / 240)));
    const baseCard = (w - (base - 1) * GAP) / base;
    return Math.max(2, Math.round((w + GAP) / (baseCard * SCALE + GAP)));
  }

  /* Masonry: each card goes to the currently shortest column, so reading order stays left-to-right. */
  function layout(force) {
    const grid = $('#fd-grid');
    const count = columnCount(grid.clientWidth);
    if (!force && count === columns) return;
    columns = count;
    grid.style.setProperty('--cols', count);
    grid.innerHTML = Array.from({ length: count }, () => '<div class="fd-col"></div>').join('');
    const cols = [...grid.children];
    for (const g of visible) {
      const target = cols.reduce((a, b) => (b.offsetHeight < a.offsetHeight ? b : a));
      target.insertAdjacentHTML('beforeend', card(g));
    }
    $('#fd-empty').hidden = visible.length > 0;
  }

  function refresh() {
    visible = filtered();
    layout(true);
  }

  document.addEventListener('click', e => {
    const chip = e.target.closest('[data-chip]');
    if (chip) { state.chip = chip.dataset.chip; renderChips(); return refresh(); }
    if (e.target.closest('[data-reset]')) {
      Object.assign(state, { chip: 'All', q: '' });
      $('#fd-q').value = '';
      renderChips();
      refresh();
    }
  });

  let timer;
  $('#fd-q').addEventListener('input', e => { clearTimeout(timer); timer = setTimeout(() => { state.q = e.target.value; refresh(); }, 120); });
  new ResizeObserver(() => layout(false)).observe($('#fd-grid'));

  renderChips();
  refresh();
})();
