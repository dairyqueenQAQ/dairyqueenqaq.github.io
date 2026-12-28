// Short silent loops on project pages: each one starts from its first frame when it scrolls into view
// and stops when it leaves. Click or press Enter/Space to pause. With reduced motion, nothing autoplays.
(() => {
  const clips = document.querySelectorAll('video[data-clip]');
  if (!clips.length) return;
  if (matchMedia('(prefers-reduced-motion: reduce)').matches || !('IntersectionObserver' in window)) {
    clips.forEach(clip => { clip.controls = true; });
    return;
  }
  const toggle = clip => {
    if (clip.paused) { delete clip.dataset.held; clip.play().catch(() => {}); }
    else { clip.dataset.held = ''; clip.pause(); }
  };
  const observer = new IntersectionObserver(entries => entries.forEach(({ target, isIntersecting }) => {
    if ('held' in target.dataset) return;
    if (isIntersecting) { target.currentTime = 0; target.play().catch(() => { target.controls = true; }); }
    else target.pause();
  }), { threshold: .35 });
  clips.forEach(clip => {
    clip.tabIndex = 0;
    clip.title = document.documentElement.lang.startsWith('zh') ? '点击暂停或播放' : 'Click to pause or play';
    clip.addEventListener('click', () => { if (!clip.controls) toggle(clip); });
    clip.addEventListener('keydown', event => {
      if (clip.controls || (event.key !== 'Enter' && event.key !== ' ')) return;
      event.preventDefault();
      toggle(clip);
    });
    observer.observe(clip);
  });
})();
