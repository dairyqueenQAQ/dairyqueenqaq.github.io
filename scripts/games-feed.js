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
    const rest = list.filter(g => !g.last).reverse(); // newest first
    return [...rest, ...list.filter(g => g.last)];   // games marked last: true end the page, in list order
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

  /* Same size as a card, but invisible: holds a slot so the last-row games line up in one row. */
  const spacer = `<div class="fd-card fd-spacer" aria-hidden="true"><div class="fd-cover"></div>
      <div class="fd-card-body"><h3>&nbsp;</h3><p class="fd-card-sub">&nbsp;</p></div></div>`;

  /* The games marked last share the bottom row. Every card is the same height, so rows are counted in cards:
     they take the open slots of the current last row if there are enough, otherwise they start a new row from
     the left, with spacers under any column that is one card short. */
  function placeLast(cols, list) {
    const count = c => c.querySelectorAll('.fd-card').length;
    const top = Math.max(...cols.map(count));
    const open = cols.filter(c => count(c) < top);
    const targets = list.length <= open.length ? open : cols;
    list.forEach((g, i) => {
      const col = targets[i % targets.length];
      if (targets === cols) while (count(col) < top) col.insertAdjacentHTML('beforeend', spacer);
      col.insertAdjacentHTML('beforeend', card(g));
    });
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
    for (const g of visible.filter(g => !g.last)) {
      const target = cols.reduce((a, b) => (b.offsetHeight < a.offsetHeight ? b : a));
      target.insertAdjacentHTML('beforeend', card(g));
    }
    placeLast(cols, visible.filter(g => g.last));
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
