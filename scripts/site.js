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
