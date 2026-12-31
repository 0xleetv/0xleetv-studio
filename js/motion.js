(function () {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches || !window.IntersectionObserver) return;
  const all = s => [...document.querySelectorAll(s)];

  // Staggered reveals as things enter the screen
  const cards = all('#capabilities h3.card_title').map(h => h.closest('div[class*="card"]'));
  const items = [...new Set([...all('.hero_copy > *, .hero_shot, .section_header, .live_systems_band, .pick, .pricing_card, .about_content_grid p, .about_main_title, .form_row, .work_card, .reel_clip_card'), ...cards])].filter(Boolean);
  const io = new IntersectionObserver(es => es.filter(e => e.isIntersecting).forEach((e, i) => {
    e.target.style.transitionDelay = i * 90 + 'ms';
    e.target.classList.add('in');
    io.unobserve(e.target);
    setTimeout(() => e.target.style.transitionDelay = '', 900 + i * 90);
  }), { threshold: .08 });
  items.forEach(el => { el.classList.add('rv'); io.observe(el); });

  // Scroll progress bar and parallax
  const bar = document.body.appendChild(Object.assign(document.createElement('div'), { className: 'scroll_bar' }));
  const layers = all('.hero_shot img, .pick img');
  let queued = false;
  function update() {
    queued = false;
    const max = document.documentElement.scrollHeight - innerHeight;
    bar.style.scale = `${max > 0 ? scrollY / max : 0} 1`;
    layers.forEach(img => {
      const r = img.parentElement.getBoundingClientRect();
      const d = Math.max(-1, Math.min(1, (r.top + r.height / 2 - innerHeight / 2) / innerHeight));
      img.style.translate = `0 ${d * -18}px`;
    });
  }
  addEventListener('scroll', () => { if (!queued) { queued = true; requestAnimationFrame(update); } }, { passive: true });
  update();

  // Magnetic buttons
  if (matchMedia('(pointer: fine)').matches) all('.hero_actions > *, .choose_tier_btn, .nav_action_btn').forEach(b => {
    b.addEventListener('pointermove', e => {
      const r = b.getBoundingClientRect();
      b.style.translate = `${(e.clientX - r.left - r.width / 2) * .18}px ${(e.clientY - r.top - r.height / 2) * .3}px`;
    });
    b.addEventListener('pointerleave', () => b.style.translate = '');
  });
})();
