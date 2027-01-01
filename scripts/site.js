(() => {
  const button = document.querySelector('.menu-toggle');
  const menu = document.querySelector('.mobile-nav');
  if (!button || !menu) return;

  const zh = document.documentElement.lang.startsWith('zh');
  const labels = zh ? { open: '打开菜单', close: '关闭菜单' } : { open: 'Open Menu', close: 'Close Menu' };

  function setOpen(open) {
    button.setAttribute('aria-expanded', String(open));
    button.setAttribute('aria-label', open ? labels.close : labels.open);
    menu.hidden = !open;
    document.body.classList.toggle('menu-open', open);
    if (open) menu.querySelector('a')?.focus();
    else button.focus();
  }

  button.addEventListener('click', () => setOpen(button.getAttribute('aria-expanded') !== 'true'));
  menu.addEventListener('click', event => {
    if (event.target.closest('a')) setOpen(false);
  });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && button.getAttribute('aria-expanded') === 'true') setOpen(false);
  });
  matchMedia('(min-width: 768px)').addEventListener('change', event => {
    if (event.matches && button.getAttribute('aria-expanded') === 'true') setOpen(false);
  });
})();

/* Chinese can break after any character, which leaves one or two alone on the last line.
   Keep the last three characters of each text block (two in a table cell or short label), with their punctuation, together. */
(() => {
  if (!document.documentElement.lang.startsWith('zh')) return;
  document.querySelectorAll('main :is(h1, h2, h3, h4, p, li, dd, td, figcaption)').forEach(block => {
    const walker = document.createTreeWalker(block, NodeFilter.SHOW_TEXT);
    let last = null;
    while (walker.nextNode()) if (walker.currentNode.data.trim()) last = walker.currentNode;
    const end = last && last.data.match(block.tagName !== 'TD' && block.textContent.trim().length > 6
      ? /[\u4e00-\u9fff]{3}[^\u4e00-\u9fff\w\s]*\s*$/
      : /[\u4e00-\u9fff]{2}[^\u4e00-\u9fff\w\s]*\s*$/);
    // In a grid or flex block a new element would become its own cell.
    if (!end || last.parentElement.localName === 'keep-end' || /grid|flex/.test(getComputedStyle(last.parentElement).display)) return;
    // Not a span: page styles that target span would apply to it.
    const keep = document.createElement('keep-end');
    keep.style.whiteSpace = 'nowrap';
    keep.append(last.splitText(end.index));
    last.after(keep);
  });
})();
