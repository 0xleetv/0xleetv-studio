
    // IMPACT PASS: D3 Motion Pro follow (900/50) signature cursor light + section settle observer
    (function() {
      var light = document.getElementById('signature_cursor_light');
      if (light && window.matchMedia('(pointer: fine)').matches) {
        var x = window.innerWidth * 0.5, y = window.innerHeight * 0.35;
        var vx = 0, vy = 0, tx = x, ty = y;
        var k = 900, c = 50; // D3 Motion Pro follow preset

        // Consolidated into batched rAF pointer pipeline

        var last = performance.now();
        function stepLight(now) {
          var dt = Math.min(0.032, (now - last) / 1000);
          last = now;
          var steps = 2, h = dt / steps;
          for (var i = 0; i < steps; i++) {
            vx += (-k * (x - tx) - c * vx) * h;
            x += vx * h;
            vy += (-k * (y - ty) - c * vy) * h;
            y += vy * h;
          }
          light.style.transform = 'translate3d(' + (x - 260).toFixed(1) + 'px,' + (y - 260).toFixed(1) + 'px,0)';
          // Removed: GSAP quickTo owns pointer light
        }
        // Removed: GSAP quickTo owns pointer light
      }

      // Settle entrance on every major section
      var sections = document.querySelectorAll('#about, #capabilities, #showcase, #packages, #consultation');
      if ('IntersectionObserver' in window) {
        // Removed: GSAP ScrollTrigger owns section reveals
        var secObs = new IntersectionObserver(function(entries) {
          entries.forEach(function(e) {
            if (e.isIntersecting) {
              e.target.classList.add('in_view');
              secObs.unobserve(e.target);
            }
          });
        }, { threshold: 0.04 });
        sections.forEach(function(sec) { secObs.observe(sec); });
      }
    })();
  