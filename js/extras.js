(function () {
  const make = (tag, cls, text) => Object.assign(document.createElement(tag), { className: cls, textContent: text || '' });
  document.querySelectorAll('.pricing_card .tier_price_box').forEach((box, i) => {
    if (SITE.prices[i]) box.prepend(make('strong', 'tier_price', SITE.prices[i]));
  });
  const target = document.getElementById('consultation');
  if (target && SITE.testimonials.length) {
    const sec = make('section', 'section_container');
    sec.append(make('h2', 'section_title', 'What clients say'));
    SITE.testimonials.forEach(t => {
      const q = make('blockquote', '', t.quote);
      q.style.margin = '1.5rem 0';
      q.append(make('footer', '', t.name + (t.role ? ', ' + t.role : '')));
      sec.append(q);
    });
    target.before(sec);
  }
  if (SITE.goatcounter) {
    const s = document.createElement('script');
    s.async = true; s.src = 'https://gc.zgo.at/count.js';
    s.dataset.goatcounter = 'https://' + SITE.goatcounter + '.goatcounter.com/count';
    document.body.append(s);
  }
})();
