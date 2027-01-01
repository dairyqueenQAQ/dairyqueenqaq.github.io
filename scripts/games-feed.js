/* /games/: a Video Games / Board Games switch and search.
   Video games are masonry cover cards from /games/data.js; board games are a shelf wall from /games/boardgames.js.
   The board view is also reachable as /games/#board.
   Games with a comment in /games/reviews.js show it over the cover on hover, and in full in a dialog on click. */
(() => {
  const lists = { video: window.GAMES || [], board: window.BOARDGAMES || [] };
  const $ = sel => document.querySelector(sel);
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  /* The Chinese page (/zh/games/) uses the same data: Chinese titles come first, and genres can be searched by the names in this map. */
  const zh = document.documentElement.lang.startsWith('zh');
  const genreZh = { Action: '动作', Adventure: '冒险', Casual: '休闲', Indie: '独立', 'Massively Multiplayer': '大型多人在线', RPG: '角色扮演', Simulation: '模拟', Sports: '体育', Strategy: '策略' };
  const genreName = x => (zh && genreZh[x]) || x;
  const mainTitle = g => (zh && g.titleZh) || g.title;
  const subTitle = g => (zh && g.titleZh ? g.title : g.titleZh);
  const hint = zh ? { video: '搜索游戏、类型、标签', board: '搜索桌游' } : { video: 'Search games, genres, tags', board: 'Search board games' };

  const state = { mode: location.hash === '#board' ? 'board' : 'video', q: '' };
  let games = lists[state.mode];
  let visible = [];
  let columns = 0;

  function filtered() {
    const q = state.q.trim().toLowerCase();
    const list = games.filter(g =>
      !q || [g.title, g.titleZh, g.platform, ...(g.genres || []), ...(g.genres || []).map(genreName), ...(g.tags || [])].join(' ').toLowerCase().includes(q));
    if (state.mode === 'board') return list;           // the shelf keeps list order
    const rest = list.filter(g => !g.last).reverse(); // newest first
    return [...rest, ...list.filter(g => g.last)];   // games marked last: true end the page, in list order
  }

  /* My comment on a game, as paragraphs in the page's language (empty when there is none). */
  const review = g => window.REVIEWS?.[g.slug]?.[zh ? 'zh' : 'en'] || [];
  const paragraphs = list => list.map(p => `<p>${esc(p)}</p>`).join('');

  /* For a game with a comment: a badge and the hover preview over the cover, and a button over the whole card. */
  const reviewPeek = g => !review(g).length ? '' : `
        <span class="fd-badge" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M5 5h14a1 1 0 0 1 1 1v9a1 1 0 0 1-1 1h-7l-4.5 4v-4H5a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1Z"/></svg></span>
        <div class="fd-peek" aria-hidden="true"><div class="fd-peek-text">${paragraphs(review(g))}</div><span>${zh ? '点击查看全文' : 'Click to read it all'}</span></div>`;
  const reviewButton = g => !review(g).length ? '' : `
      <button type="button" class="fd-open" data-review="${esc(g.slug)}" aria-haspopup="dialog" aria-label="${esc(zh ? `查看我对《${mainTitle(g)}》的评论` : `Read my comment on ${mainTitle(g)}`)}"></button>`;

  /* A card is the cover with the game's title underneath. */
  const card = g => `<article class="fd-card${review(g).length ? ' has-review' : ''}">
      <div class="fd-cover"><img src="${esc(g.cover)}" alt="${esc(mainTitle(g))}${zh ? ' 封面' : ' cover'}" loading="lazy" decoding="async">${reviewPeek(g)}</div>
      <div class="fd-card-body">
        <h3 title="${esc(mainTitle(g))}">${esc(mainTitle(g))}</h3>
        <p class="fd-card-sub">${esc(subTitle(g))}</p>
      </div>${reviewButton(g)}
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

  /* Board games: a wall of square shelf cubbies, one box in each, filled row by row like a bookcase.
     The last row is finished with empty cubbies so the wall stays a rectangle. */
  const box = g => `<div class="bw-cell">
      <figure class="bw-box${g.stack ? ' bw-stack' : ''}" tabindex="0" style="--ar:${g.w && g.h ? g.w / g.h : 1}">
        <img src="${esc(g.cover)}" alt="${esc(mainTitle(g))}"${g.w ? ` width="${g.w}" height="${g.h}"` : ''} loading="lazy" decoding="async">
        <figcaption><strong>${esc(mainTitle(g))}</strong>${g.titleZh ? `<span>${esc(subTitle(g))}</span>` : ''}</figcaption>
      </figure>
    </div>`;
  const BOX = 150;
  /* As many cubbies per row as fit (3 to 8), or up to two fewer when that leaves fewer empty cubbies in the last row. */
  function wallColumns(w) {
    const most = Math.max(3, Math.min(8, Math.floor(w / BOX)));
    const n = visible.length;
    if (!n) return most;
    let best = most;
    for (let c = most; c >= Math.max(3, most - 2); c--) if ((c - n % c) % c < (best - n % best) % best) best = c;
    return best;
  }
  function renderWall() {
    const wall = $('#bw-wall');
    const cols = wallColumns(wall.clientWidth);
    wall.style.setProperty('--cols', cols);
    const empty = (cols - (visible.length % cols)) % cols || (visible.length ? 0 : cols);
    wall.innerHTML = visible.map(box).join('') + '<div class="bw-cell bw-empty" aria-hidden="true"></div>'.repeat(empty);
    wall.dataset.cols = cols;
  }

  /* The full comment, in a modal dialog: Esc, the close button or a click outside closes it. */
  const dialog = document.createElement('dialog');
  dialog.className = 'fd-dialog';
  dialog.setAttribute('aria-labelledby', 'fd-dialog-title');
  document.body.append(dialog);
  dialog.addEventListener('click', e => { if (e.target === dialog || e.target.closest('[data-close]')) dialog.close(); });
  function openReview(slug) {
    const g = lists.video.find(x => x.slug === slug);
    dialog.innerHTML = `<div class="fd-dialog-box">
      <button type="button" class="fd-close" data-close aria-label="${zh ? '关闭' : 'Close'}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg></button>
      <img src="${esc(g.cover)}" alt="" width="600" height="900">
      <div class="fd-dialog-text"><h2 id="fd-dialog-title">${esc(mainTitle(g))}</h2><p class="fd-dialog-sub">${esc(subTitle(g))}</p>${paragraphs(review(g))}</div>
    </div>`;
    dialog.showModal();
  }

  function refresh() {
    visible = filtered();
    const board = state.mode === 'board';
    $('#fd-grid').hidden = board;
    $('#bw').hidden = !board;
    if (board) { columns = 0; $('#fd-grid').innerHTML = ''; renderWall(); $('#fd-empty').hidden = visible.length > 0 || !lists.board.length; }
    else layout(true);
  }

  function setMode(mode) {
    if (mode === state.mode) return;
    state.mode = mode;
    games = lists[mode];
    document.querySelectorAll('[data-mode]').forEach(b => b.setAttribute('aria-pressed', b.dataset.mode === mode));
    document.body.classList.toggle('is-board', mode === 'board');
    $('#fd-q').placeholder = hint[mode];
    history.replaceState(null, '', mode === 'board' ? '#board' : location.pathname);
    refresh();
  }

  document.addEventListener('click', e => {
    const mode = e.target.closest('[data-mode]');
    if (mode) return setMode(mode.dataset.mode);
    const open = e.target.closest('[data-review]');
    if (open) return openReview(open.dataset.review);
    if (e.target.closest('[data-reset]')) {
      state.q = '';
      $('#fd-q').value = '';
      refresh();
    }
  });

  let timer;
  $('#fd-q').addEventListener('input', e => { clearTimeout(timer); timer = setTimeout(() => { state.q = e.target.value; refresh(); }, 120); });
  new ResizeObserver(() => { if (state.mode === 'video') layout(false); }).observe($('#fd-grid'));
  new ResizeObserver(() => {
    const wall = $('#bw-wall');
    if (state.mode === 'board' && String(wallColumns(wall.clientWidth)) !== wall.dataset.cols) renderWall();
  }).observe($('#bw'));

  addEventListener('hashchange', () => setMode(location.hash === '#board' ? 'board' : 'video'));

  if (state.mode === 'board') { state.mode = 'video'; setMode('board'); }
  else refresh();
})();
