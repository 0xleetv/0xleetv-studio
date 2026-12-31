
    // On-Demand Portfolio Reel Player: 60fps default, 120fps on toggle, zero preload-all-six, auto-retry once, poster + retry fallback
    (function() {
      window.__REEL_FPS__ = 60;

      function clearCardTimers(card) {
        if (card.__reelTimer) {
          clearTimeout(card.__reelTimer);
          card.__reelTimer = null;
        }
      }

      function failToPoster(card, video) {
        clearCardTimers(card);
        try { video.pause(); } catch (e) {}
        video.removeAttribute('src');
        try { video.load(); } catch (e) {}
        card.setAttribute('data-state', 'error');
      }

      function loadAndPlayCard(card, attempt) {
        var video = card.querySelector('video');
        if (!video) return;
        var base = video.getAttribute('data-clip-base');
        if (!base) return;

        // Pause any other playing card so bandwidth focuses 100% on clicked clip
        document.querySelectorAll('.reel_clip_card').forEach(function(other) {
          if (other !== card && other.getAttribute('data-state') === 'playing') {
            clearCardTimers(other);
            var ov = other.querySelector('video');
            if (ov) { try { ov.pause(); } catch (e) {} }
            other.setAttribute('data-state', 'idle');
          }
        });

        clearCardTimers(card);
        var fps = window.__REEL_FPS__ || 60;
        var txt = card.querySelector('.reel_loading_txt');
        if (txt) txt.textContent = attempt > 1 ? 'Retrying ' + fps + ' FPS…' : 'Loading ' + fps + ' FPS…';
        card.setAttribute('data-state', 'loading');

        var targetSrc = base + '-' + fps + 'fps.mp4' + (attempt > 1 ? '?retry=' + attempt : '');
        var settled = false;

        function cleanupListeners() {
          video.removeEventListener('playing', onPlaying);
          video.removeEventListener('error', onError);
        }

        function onPlaying() {
          if (settled) return;
          settled = true;
          cleanupListeners();
          clearCardTimers(card);
          card.setAttribute('data-state', 'playing');
        }

        function onError() {
          if (settled) return;
          settled = true;
          cleanupListeners();
          clearCardTimers(card);
          if (attempt === 1) {
            setTimeout(function() { loadAndPlayCard(card, 2); }, 350);
          } else {
            failToPoster(card, video);
          }
        }

        video.addEventListener('playing', onPlaying);
        video.addEventListener('error', onError);

        // Buffer watchdog (8s per attempt)
        card.__reelTimer = setTimeout(function() {
          if (!settled && card.getAttribute('data-state') === 'loading') {
            onError();
          }
        }, 8000);

        if (video.getAttribute('src') !== targetSrc) {
          video.setAttribute('src', targetSrc);
          video.load();
        }

        var p = video.play();
        if (p && typeof p.catch === 'function') {
          p.catch(function() {
            if (!settled) onError();
          });
        }
      }

      window.togglePortfolioReelClip = function(card, ev) {
        if (ev && ev.target && ev.target.closest('.reel_retry_btn')) return;
        var state = card.getAttribute('data-state') || 'idle';
        var video = card.querySelector('video');
        if (state === 'playing' && video) {
          clearCardTimers(card);
          video.pause();
          card.setAttribute('data-state', 'idle');
          return;
        }
        if (state === 'loading') return;
        loadAndPlayCard(card, 1);
      };

      window.retryPortfolioReelClip = function(btn, ev) {
        if (ev) ev.stopPropagation();
        var card = btn.closest('.reel_clip_card');
        if (card) loadAndPlayCard(card, 1);
      };

      window.setPortfolioReelFps = function(fps) {
        window.__REEL_FPS__ = fps === 120 ? 120 : 60;
        document.querySelectorAll('.reel_fps_btn').forEach(function(btn) {
          btn.classList.toggle('active', Number(btn.getAttribute('data-reel-fps')) === window.__REEL_FPS__);
        });
        document.querySelectorAll('.reel_fps_badge').forEach(function(b) {
          b.textContent = window.__REEL_FPS__ + ' FPS';
        });
        // Only switch an actively playing clip — never preload all six!
        var activeCard = document.querySelector('.reel_clip_card[data-state="playing"]');
        if (activeCard) {
          loadAndPlayCard(activeCard, 1);
        }
      };
    })();

    // Walking Mascot State Machine (IDLE -> SIGNAL -> APEX tied to sections)
    (function() {
      var vessel = document.getElementById('mascot_vessel_mini');
      var eyeL = document.getElementById('mascot_eye_l');
      var eyeR = document.getElementById('mascot_eye_r');
      var label = document.getElementById('mascot_state_label');
      if (!vessel || !label) return;

      var states = {
        IDLE:   { radius: '11px', eyeY: 1,    tilt: '0deg',  shadow: '0 0 14px rgba(37, 99, 235, 0.35)' },
        SIGNAL: { radius: '7px',  eyeY: 0.35, tilt: '-6deg', shadow: '0 0 22px rgba(59, 130, 246, 0.72)' },
        APEX:   { radius: '17px', eyeY: 1.15, tilt: '4deg',  shadow: '0 0 26px rgba(56, 189, 248, 0.85)' }
      };

      var currentMascotState = '';
      var worksView = document.getElementById('view_selected_works');
      var capEl = document.getElementById('capabilities');
      var pkgEl = document.getElementById('packages');
      var capTop = 900, pkgTop = 2200;

      function cacheSectionOffsets() {
        capTop = capEl ? capEl.offsetTop - 260 : 900;
        pkgTop = pkgEl ? pkgEl.offsetTop - 260 : 2200;
      }

      function applyMascot(name) {
        if (name === currentMascotState) return;
        currentMascotState = name;
        var st = states[name] || states.IDLE;
        vessel.style.borderRadius = st.radius;
        vessel.style.transform = 'rotate(' + st.tilt + ')';
        vessel.style.boxShadow = st.shadow;
        eyeL.style.transform = 'scaleY(' + st.eyeY + ')';
        eyeR.style.transform = 'scaleY(' + st.eyeY + ')';
        label.textContent = name;
      }

      var scrollTicking = false;
      function updateOnScroll() {
        scrollTicking = false;
        if (document.hidden) return;
        if (worksView && worksView.style.display !== 'none') {
          applyMascot('SIGNAL');
          return;
        }
        var y = window.scrollY || 0;
        if (y >= pkgTop) applyMascot('APEX');
        else if (y >= capTop) applyMascot('SIGNAL');
        else applyMascot('IDLE');
      }

      window.addEventListener('resize', cacheSectionOffsets, { passive: true });
      window.addEventListener('load', cacheSectionOffsets, { passive: true });
      window.addEventListener('scroll', function() {
        if (!scrollTicking) {
          scrollTicking = true;
          requestAnimationFrame(updateOnScroll);
        }
      }, { passive: true });
      cacheSectionOffsets();
      updateOnScroll();

      // Click mascot dock to cycle IDLE -> SIGNAL -> APEX live
      var dock = document.getElementById('studio_mascot_dock');
      var order = ['IDLE', 'SIGNAL', 'APEX'];
      var manualIdx = 0;
      if (dock) {
        dock.addEventListener('click', function() {
          manualIdx = (manualIdx + 1) % order.length;
          applyMascot(order[manualIdx]);
        });
      }

      // Package stagger reveal on scroll into #packages
      var pkgCards = document.querySelectorAll('#packages .pricing_card');
      if ('IntersectionObserver' in window && pkgCards.length) {
        // Removed: GSAP ScrollTrigger owns package stagger
        var obs = new IntersectionObserver(function(entries) {
          entries.forEach(function(entry) {
            if (entry.isIntersecting) {
              pkgCards.forEach(function(c, i) {
                setTimeout(function() { c.classList.remove('pkg_stagger_hidden'); }, i * 60);
              });
              obs.disconnect();
            }
          });
        }, { threshold: 0.06 });
        obs.observe(pkgCards[0]);
      }
    })();
  