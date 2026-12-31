
    // UPGRADE PASS 3: Live D3 Motion Pro behaviors matching all 6 reel scenes
    (function() {
      // Scene 01 Opening: Elastic Lead (620/36) + Trail (190/19) beam + hero spring entrance
      var beam = document.getElementById('hero_signal_beam');
      var wash = document.querySelector('.hero_opening_wash');
      var heroEls = document.querySelectorAll('#hero_opening .hero_eyebrow, #hero_opening .hero_title, #hero_opening .hero_subtitle, #hero_opening .hero_actions');
      var startT = performance.now();

      function evalSpring(t, k, c) {
        if (t <= 0) return 0;
        var w0 = Math.sqrt(k);
        var zeta = c / (2 * w0);
        if (zeta < 1) {
          var wd = w0 * Math.sqrt(1 - zeta * zeta);
          var decay = Math.exp(-zeta * w0 * t);
          return 1 - decay * (Math.cos(wd * t) + ((zeta * w0) / wd) * Math.sin(wd * t));
        }
        return 1 - Math.exp(-w0 * t) * (1 + w0 * t);
      }

      function animateOpening(now) {
        var t = (now - startT) / 1000;
        if (beam) {
          var lead = evalSpring(Math.max(0, t - 0.12), 620, 36);
          var trail = evalSpring(Math.max(0, t - 0.28), 190, 19);
          var w = Math.max(0, Math.min(1.2, lead - trail * 0.22)) * 320;
          beam.style.width = w + 'px';
          beam.style.opacity = Math.min(1, t / 0.45);
        }
        if (wash) {
          var dx = Math.sin(t * 1.1) * 18;
          var dy = Math.cos(t * 0.85) * 12;
          wash.style.transform = 'translate(calc(-50% + ' + dx + 'px), calc(-50% + ' + dy + 'px))';
        }
        heroEls.forEach(function(el, idx) {
          var delay = 0.04 + idx * 0.055;
          var p = evalSpring(Math.max(0, t - delay), 340, 24);
          el.style.transform = 'translate3d(0,' + ((1 - p) * 24) + 'px,0)';
          el.style.opacity = Math.min(1, Math.max(0, (t - delay) / 0.2));
        });
        if (t < 1.45) {
          // Removed: GSAP owns opening motion
        } else {
          heroEls.forEach(function(el) { el.style.transform = ''; el.style.opacity = '1'; });
          // Keep gentle deterministic glow drift
          (function driftLoop(ts) {
            if (wash) {
              var dt = (ts - startT) / 1000;
              wash.style.transform = 'translate(calc(-50% + ' + (Math.sin(dt * 1.1) * 18) + 'px), calc(-50% + ' + (Math.cos(dt * 0.85) * 12) + 'px))';
            }
            requestAnimationFrame(driftLoop);
          })(now);
        }
      }
      // Removed: GSAP owns opening motion

      // Scene 02 panel tilt consolidated into single batched rAF pointer pipeline

      // Scene 03: Double Concentric Capability Ripple on hover/tap + gentle showcase cadence
      var capCards = Array.from(document.querySelectorAll('.showcase_card'));
      capCards.forEach(function(card) {
        var r1 = document.createElement('span'); r1.className = 'cap_ripple_ring inner';
        var r2 = document.createElement('span'); r2.className = 'cap_ripple_ring outer';
        card.appendChild(r1);
        card.appendChild(r2);
        function triggerRipple() {
          card.classList.remove('rippling');
          void card.offsetWidth;
          card.classList.add('rippling');
        }
        card.addEventListener('mouseenter', triggerRipple);
        card.addEventListener('click', triggerRipple);
      });
    })();
  