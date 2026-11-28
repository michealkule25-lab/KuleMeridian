/* ATELIER MERIDIAN — script.js */
(function () {
  'use strict';

  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const isTouch = window.matchMedia('(hover: none)').matches;
  const $  = function (s, c) { return (c || document).querySelector(s); };
  const $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };

  /* 1. PRELOADER — with hard timeout fallback */
  const preloader   = $('#preloader');
  const preloadFill = $('#preloaderFill');
  const preloadCnt  = $('#preloaderCount');
  let preloaderDone = false;

  function endPreload() {
    if (preloaderDone) return;
    preloaderDone = true;
    if (preloader) preloader.classList.add('done');
    document.body.classList.remove('no-scroll');
    $$('.hero .reveal, .hero-title').forEach(function (el, i) {
      setTimeout(function () {
        el.classList.add('visible');
        el.classList.add('revealed');
      }, i * 110);
    });
  }

  document.body.classList.add('no-scroll');

  if (preloader) {
    let progress = 0;
    const tick = setInterval(function () {
      progress += Math.random() * 20 + 6;
      if (progress >= 100) {
        progress = 100;
        clearInterval(tick);
        setTimeout(endPreload, 260);
      }
      if (preloadFill) preloadFill.style.width = progress + '%';
      if (preloadCnt) preloadCnt.textContent = Math.floor(progress);
    }, 110);

    setTimeout(endPreload, 2200);
    window.addEventListener('load', function () {
      setTimeout(endPreload, 500);
    });
  } else {
    endPreload();
  }

  /* 2. SMOOTH SCROLL FOR ALL ANCHOR LINKS */
  function scrollToHash(hash) {
    if (!hash || hash === '#' || hash.length < 2) return false;
    const target = document.getElementById(hash.slice(1));
    if (!target) return false;
    const navH = 76;
    const y = target.getBoundingClientRect().top + window.pageYOffset - navH + 2;
    window.scrollTo({ top: y, behavior: prefersReduced ? 'auto' : 'smooth' });
    return true;
  }

  document.addEventListener('click', function (e) {
    const link = e.target.closest && e.target.closest('a[href^="#"]');
    if (!link) return;
    const hash = link.getAttribute('href');
    if (scrollToHash(hash)) {
      e.preventDefault();
      if (navLinks && navLinks.classList.contains('open')) closeMenu();
      if (history.replaceState) history.replaceState(null, '', hash);
    }
  });

  /* 3. THEME TOGGLE */
  const themeToggle = $('#themeToggle');
  const rootEl = document.documentElement;
  try {
    const stored = localStorage.getItem('am-theme');
    if (stored) rootEl.setAttribute('data-theme', stored);
  } catch (err) { /* localStorage unavailable */ }

  if (themeToggle) {
    themeToggle.addEventListener('click', function () {
      const next = rootEl.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
      rootEl.setAttribute('data-theme', next);
      try { localStorage.setItem('am-theme', next); } catch (err) {}
    });
  }

  /* 4. SCROLL PROGRESS + NAVBAR + BACK TO TOP (throttled with requestAnimationFrame) */
  const navbar    = $('#navbar');
  const scrollBar = $('#scrollProgress');
  const backToTop = $('#backToTop');
  const bttProg   = $('#bttProgress');
  const bttCirc   = 2 * Math.PI * 20;
  const timelineFill = $('#timelineFill');

  let rafPending = false;
  function onScroll() {
    if (rafPending) return;
    rafPending = true;
    requestAnimationFrame(function () {
      rafPending = false;

      const y = window.scrollY;
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const pct = max > 0 ? y / max : 0;

      if (scrollBar) scrollBar.style.transform = 'scaleX(' + pct + ')';
      if (navbar) navbar.classList.toggle('scrolled', y > 60);
      if (backToTop) backToTop.classList.toggle('visible', y > 600);
      if (bttProg) bttProg.style.strokeDashoffset = bttCirc * (1 - pct);

      updateTimeline();
    });
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll);

  if (backToTop) {
    backToTop.addEventListener('click', function () {
      window.scrollTo({ top: 0, behavior: prefersReduced ? 'auto' : 'smooth' });
    });
  }

  /* 5. MOBILE MENU */
  const hamburger = $('#hamburger');
  const navLinks  = $('#navLinks');

  function closeMenu() {
    if (!navLinks || !hamburger) return;
    navLinks.classList.remove('open');
    hamburger.classList.remove('open');
    hamburger.setAttribute('aria-expanded', 'false');
  }

  if (hamburger && navLinks) {
    hamburger.addEventListener('click', function () {
      const open = navLinks.classList.toggle('open');
      hamburger.classList.toggle('open', open);
      hamburger.setAttribute('aria-expanded', String(open));
    });

    document.addEventListener('click', function (e) {
      if (navLinks.classList.contains('open') &&
          !navLinks.contains(e.target) &&
          !hamburger.contains(e.target)) {
        closeMenu();
      }
    });

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') closeMenu();
    });
  }

  /* 6. ACTIVE NAV LINK */
  const navAnchors = $$('.nav-link');
  const sections = $$('section[id]');
  if ('IntersectionObserver' in window && sections.length) {
    const navObs = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          const id = entry.target.id;
          navAnchors.forEach(function (a) {
            a.classList.toggle('active', a.getAttribute('href') === '#' + id);
          });
        }
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    sections.forEach(function (s) { navObs.observe(s); });
  }

  /* 7. SPLIT-TEXT HEADINGS */
  $$('[data-split="words"]').forEach(function (el) {
    const text = el.textContent.trim();
    el.textContent = '';
    text.split(/\s+/).forEach(function (word) {
      const wrap = document.createElement('span');
      wrap.className = 'word';
      const inner = document.createElement('span');
      inner.textContent = word;
      wrap.appendChild(inner);
      el.appendChild(wrap);
      el.appendChild(document.createTextNode(' '));
    });
  });

  /* 8. SCROLL REVEAL */
  const revealEls = $$('.reveal, .split-text:not(.hero-title)');
  if ('IntersectionObserver' in window && !prefersReduced) {
    const revealObs = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry, i) {
        if (entry.isIntersecting) {
          setTimeout(function () {
            entry.target.classList.add('visible');
            entry.target.classList.add('revealed');
          }, (i % 4) * 90);
          revealObs.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12 });
    revealEls.forEach(function (el) { revealObs.observe(el); });
  } else {
    revealEls.forEach(function (el) { el.classList.add('visible', 'revealed'); });
  }

  /* 9. ANIMATED COUNTERS */
  const statNums = $$('.stat-num');
  let countersDone = false;
  const statsSection = $('#stats');

  if (statsSection && 'IntersectionObserver' in window) {
    const statsObs = new IntersectionObserver(function (entries) {
      if (entries[0].isIntersecting && !countersDone) {
        countersDone = true;
        statNums.forEach(function (el) {
          const target = parseInt(el.dataset.target, 10) || 0;
          const duration = 1800;
          const start = performance.now();
          function tick(now) {
            const p = Math.min((now - start) / duration, 1);
            const eased = 1 - Math.pow(1 - p, 3);
            el.textContent = Math.round(eased * target);
            if (p < 1) requestAnimationFrame(tick);
            else el.textContent = target;
          }
          requestAnimationFrame(tick);
          const item = el.closest('.stat-item');
          if (item) item.classList.add('counted');
        });
        statsObs.disconnect();
      }
    }, { threshold: 0.4 });
    statsObs.observe(statsSection);
  }

  /* 10. CUSTOM CURSOR */
  if (!isTouch && !prefersReduced) {
    const dot   = $('#cursorDot');
    const ring  = $('#cursorRing');
    const label = $('#cursorLabel');

    if (dot && ring) {
      let mx = -100, my = -100, rx = -100, ry = -100;

      document.addEventListener('mousemove', function (e) {
        mx = e.clientX; my = e.clientY;
        dot.style.transform = 'translate(' + (mx - 3) + 'px, ' + (my - 3) + 'px)';
      }, { passive: true });

      function animateRing() {
        rx += (mx - rx) * 0.18;
        ry += (my - ry) * 0.18;
        const size = ring.offsetWidth / 2;
        ring.style.transform = 'translate(' + (rx - size) + 'px, ' + (ry - size) + 'px)';
        requestAnimationFrame(animateRing);
      }
      animateRing();

      $$('[data-cursor="hover"], a, button').forEach(function (el) {
        el.addEventListener('mouseenter', function () { ring.classList.add('hover'); });
        el.addEventListener('mouseleave', function () { ring.classList.remove('hover'); });
      });

      $$('[data-cursor="view"]').forEach(function (el) {
        el.addEventListener('mouseenter', function () {
          ring.classList.add('view');
          if (label) label.textContent = el.dataset.cursorText || 'View';
        });
        el.addEventListener('mouseleave', function () {
          ring.classList.remove('view');
          if (label) label.textContent = '';
        });
      });

      document.addEventListener('mouseleave', function () {
        dot.style.opacity = '0';
        ring.style.opacity = '0';
      });
      document.addEventListener('mouseenter', function () {
        dot.style.opacity = '1';
        ring.style.opacity = '1';
      });
    }
  }

  /* 11. MAGNETIC BUTTONS */
  if (!isTouch && !prefersReduced) {
    $$('.magnetic').forEach(function (el) {
      el.addEventListener('mousemove', function (e) {
        const r = el.getBoundingClientRect();
        const x = e.clientX - r.left - r.width / 2;
        const y = e.clientY - r.top - r.height / 2;
        el.style.transform = 'translate(' + (x * 0.18) + 'px, ' + (y * 0.28) + 'px)';
      });
      el.addEventListener('mouseleave', function () { el.style.transform = ''; });
    });
  }

  /* 12. 3D TILT ON SERVICE CARDS */
  if (!isTouch && !prefersReduced) {
    $$('[data-tilt]').forEach(function (card) {
      card.addEventListener('mousemove', function (e) {
        const r = card.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width - 0.5;
        const y = (e.clientY - r.top) / r.height - 0.5;
        card.style.transform =
          'perspective(900px) rotateY(' + (x * 6) + 'deg) rotateX(' + (-y * 6) + 'deg) translateY(-6px)';
      });
      card.addEventListener('mouseleave', function () {
        card.style.transform = '';
      });
    });
  }

  /* 13. HERO PARALLAX */
  const heroBg = $('#heroBg');
  if (heroBg && !prefersReduced) {
    window.addEventListener('scroll', function () {
      const y = window.scrollY;
      if (y < window.innerHeight * 1.2) {
        heroBg.style.transform = 'translateY(' + y * 0.35 + 'px)';
      }
    }, { passive: true });
  }

  /* 14. PROCESS TIMELINE SCROLL FILL */
  const timeline = $('#timeline');
  const timelineSteps = $$('.timeline-step');
  function updateTimeline() {
    if (!timeline || !timelineFill) return;
    const rect = timeline.getBoundingClientRect();
    const vh = window.innerHeight;
    const total = rect.height;
    const visible = Math.min(Math.max(vh * 0.75 - rect.top, 0), total);
    const pct = total > 0 ? (visible / total) * 100 : 0;
    timelineFill.style.height = Math.min(pct, 100) + '%';

    timelineSteps.forEach(function (step) {
      if (step.getBoundingClientRect().top < vh * 0.78) step.classList.add('in-view');
    });
  }
  updateTimeline();

  /* 15. PROJECT FILTERING */
  const filterBtns = $$('.filter-btn');
  const projectCards = $$('.project-card');
  const noResults = $('#noResults');

  filterBtns.forEach(function (btn) {
    btn.addEventListener('click', function () {
      filterBtns.forEach(function (b) {
        b.classList.remove('active');
        b.setAttribute('aria-pressed', 'false');
      });
      btn.classList.add('active');
      btn.setAttribute('aria-pressed', 'true');
      const filter = btn.dataset.filter;
      let shown = 0;

      projectCards.forEach(function (card) {
        const match = filter === 'all' || card.dataset.category === filter;
        if (match) {
          shown++;
          card.classList.remove('hidden-card');
          card.classList.add('flip-out');
          requestAnimationFrame(function () {
            requestAnimationFrame(function () {
              card.classList.remove('flip-out');
            });
          });
          card.classList.add('visible');
        } else {
          card.classList.add('flip-out');
          setTimeout(function () { card.classList.add('hidden-card'); }, 260);
        }
      });
      if (noResults) noResults.hidden = shown !== 0;
    });
  });

  /* 16. MODAL (with focus trap + focus restore) */
  const overlay    = $('#modalOverlay');
  const modalImg   = $('#modalImg');
  const modalTag   = $('#modalTag');
  const modalTitle = $('#modalTitle');
  const modalText  = $('#modalText');
  const modalClose = $('#modalClose');
  const modalCta   = $('#modalCta');

  const modalContent = {
    residential: { tag: 'Service', title: 'Residential Architecture',
      img: 'assets/image/other/photo-1600585154340-be6161a56a0c.webp',
      text: 'From compact urban infill to sprawling countryside estates, we design homes around the way you live. Our process starts with a lifestyle interview and site analysis, moves through iterative concept design, and ends with construction administration that protects the design intent all the way to move-in.' },
    commercial: { tag: 'Service', title: 'Commercial & Workplace',
      img: 'assets/image/other/photo-1497366216548-37526070297c.webp',
      text: 'Great workplaces are recruitment tools in their own right. We design offices, flagship retail, and hospitality environments that express brand identity while maximizing flexibility, daylight, and wellbeing.' },
    cultural: { tag: 'Service', title: 'Cultural & Civic',
      img: 'assets/image/other/photo-1518005020951-eccb494ad742.webp',
      text: 'Museums, galleries, libraries, and performance venues demand a rare balance: spaces that honor the content within while becoming civic landmarks themselves.' },
    interior: { tag: 'Service', title: 'Interior Design',
      img: 'assets/image/other/photo-1618221195710-dd6b41faaea6.webp',
      text: 'Interiors are where architecture meets daily life. Our interiors studio develops holistic material palettes, custom joinery, lighting schemes, and furniture selections that complete the architectural vision.' },
    urban: { tag: 'Service', title: 'Urban Planning',
      img: 'assets/image/other/photo-1449824913935-59a10b8d2000.webp',
      text: 'Buildings succeed or fail in the spaces between them. Our urban design practice crafts master plans, streetscapes, and public-realm strategies that prioritize walkability, ecological resilience, and human-scale detail.' },
    heritage: { tag: 'Service', title: 'Heritage Restoration',
      img: 'assets/image/other/photo-1554435493-93422e8220c8.webp',
      text: 'Historic buildings carry memory in their fabric. We approach restoration with conservators’ rigor and designers’ imagination — stabilizing structure, restoring craftsmanship, and inserting contemporary program with reversible, respectful interventions.' },
    cliffside: { tag: 'Residential · 2024', title: 'Cliffside House',
      img: 'assets/image/other/photo-1600585154340-be6161a56a0c.webp',
      text: 'Perched above the Pacific, this 420 m² residence is anchored into the granite cliff by a single concrete spine, leaving the terrain virtually untouched. The house is fully off-grid, powered by a concealed photovoltaic array and geothermal loop.' },
    pavilion: { tag: 'Cultural · 2023', title: 'Meridian Pavilion',
      img: 'assets/image/other/photo-1518005020951-eccb494ad742.webp',
      text: 'Commissioned for the Copenhagen Biennale, the Pavilion is a latticed timber shell that filters Nordic light into a continuously shifting interior. Its 1,200 interlocking glulam members were prefabricated to a tolerance of 2 mm.' },
    vertex: { tag: 'Commercial · 2022', title: 'Vertex Tower',
      img: 'assets/image/other/photo-1486406146926-c627a92ad1ab.webp',
      text: 'A 34-storey mixed-use tower organized around a spiraling sequence of sky gardens — one for every three floors. The diagrid structure reduces steel tonnage by 18%.' },
    villa: { tag: 'Residential · 2023', title: 'Courtyard Villa',
      img: 'assets/image/other/photo-1512917774080-9991f1c4c750.webp',
      text: 'In the foothills outside Marrakech, this villa turns inward around a water courtyard in the tradition of the riad, then opens north toward the Atlas Mountains.' },
    gallery: { tag: 'Cultural · 2021', title: 'Archive Gallery',
      img: 'assets/image/other/photo-1554435493-93422e8220c8.webp',
      text: 'A former 19th-century granary on Lisbon’s waterfront, transformed into a 2,400 m² contemporary art gallery. The original limestone vaults were stabilized and left deliberately raw.' },
    northlight: { tag: 'Commercial · 2024', title: 'Northlight Offices',
      img: 'assets/image/other/photo-1497366216548-37526070297c.webp',
      text: 'The adaptive reuse of a 1960s docklands warehouse into a 9,000 m² creative-industry campus. The project retained 94% of the existing structural fabric.' }
  };

  let lastFocused = null;

  function openModal(key, trigger) {
    const data = modalContent[key];
    if (!data || !overlay) return;
    lastFocused = trigger || document.activeElement;
    if (modalImg)   { modalImg.src = data.img; modalImg.alt = data.title; }
    if (modalTag)   modalTag.textContent = data.tag;
    if (modalTitle) modalTitle.textContent = data.title;
    if (modalText)  modalText.textContent = data.text;
    overlay.hidden = false;
    document.body.classList.add('no-scroll');
    requestAnimationFrame(function () { overlay.classList.add('show'); });
    setTimeout(function () { if (modalClose) modalClose.focus(); }, 60);
  }

  function closeModal() {
    if (!overlay) return;
    overlay.classList.remove('show');
    document.body.classList.remove('no-scroll');
    setTimeout(function () { overlay.hidden = true; }, 350);
    if (lastFocused && lastFocused.focus) lastFocused.focus();
  }

  $$('[data-modal]').forEach(function (btn) {
    btn.addEventListener('click', function (e) {
      e.stopPropagation();
      openModal(btn.dataset.modal, btn);
    });
  });

  $$('[data-project]').forEach(function (btn) {
    btn.addEventListener('click', function (e) {
      e.stopPropagation();
      openModal(btn.dataset.project, btn);
    });
  });

  projectCards.forEach(function (card) {
    card.addEventListener('click', function () {
      const btn = card.querySelector('[data-project]');
      if (btn) openModal(btn.dataset.project, btn);
    });
  });

  if (modalClose) modalClose.addEventListener('click', closeModal);
  if (modalCta)   modalCta.addEventListener('click', closeModal);
  if (overlay) {
    overlay.addEventListener('click', function (e) {
      if (e.target === overlay) closeModal();
    });
  }

  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && overlay && !overlay.hidden) closeModal();
  });

  /* Focus trap — keep Tab inside the dialog while open */
  document.addEventListener('keydown', function (e) {
    if (e.key !== 'Tab' || !overlay || overlay.hidden) return;

    const focusables = overlay.querySelectorAll(
      'a[href], button:not([disabled]), input, textarea, select, [tabindex]:not([tabindex="-1"])'
    );
    if (!focusables.length) return;

    const first = focusables[0];
    const last  = focusables[focusables.length - 1];

    if (e.shiftKey && document.activeElement === first) {
      e.preventDefault();
      last.focus();
    } else if (!e.shiftKey && document.activeElement === last) {
      e.preventDefault();
      first.focus();
    }
  });

  /* 17. TESTIMONIAL SLIDER */
  const track    = $('#sliderTrack');
  const slides   = track ? track.children : [];
  const dotsWrap = $('#sliderDots');
  const progressEl = $('#sliderProgress');
  const prevBtn  = $('#prevSlide');
  const nextBtn  = $('#nextSlide');
  let currentSlide = 0;
  let autoTimer = null;

  if (slides.length && dotsWrap && prevBtn && nextBtn) {
    for (let i = 0; i < slides.length; i++) {
      (function (idx) {
        const dot = document.createElement('button');
        dot.type = 'button';
        dot.className = 'dot' + (idx === 0 ? ' active' : '');
        dot.setAttribute('aria-label', 'Go to testimonial ' + (idx + 1));
        dot.addEventListener('click', function () { goToSlide(idx); restartAuto(); });
        dotsWrap.appendChild(dot);
      })(i);
    }
    const dots = dotsWrap.querySelectorAll('.dot');

    function goToSlide(i) {
      currentSlide = (i + slides.length) % slides.length;
      track.style.transform = 'translateX(-' + currentSlide * 100 + '%)';
      dots.forEach(function (d, j) { d.classList.toggle('active', j === currentSlide); });
      if (progressEl) progressEl.style.transform = 'translateX(' + currentSlide * 100 + '%)';
    }
    function startAuto() {
      autoTimer = setInterval(function () { goToSlide(currentSlide + 1); }, 6000);
    }
    function restartAuto() { clearInterval(autoTimer); startAuto(); }

    prevBtn.addEventListener('click', function () { goToSlide(currentSlide - 1); restartAuto(); });
    nextBtn.addEventListener('click', function () { goToSlide(currentSlide + 1); restartAuto(); });

    const slider = $('#slider');
    if (slider) {
      slider.addEventListener('mouseenter', function () { clearInterval(autoTimer); });
      slider.addEventListener('mouseleave', startAuto);

      let touchStartX = 0;
      slider.addEventListener('touchstart', function (e) {
        touchStartX = e.changedTouches[0].clientX;
        clearInterval(autoTimer);
      }, { passive: true });
      slider.addEventListener('touchend', function (e) {
        const dx = e.changedTouches[0].clientX - touchStartX;
        if (Math.abs(dx) > 40) goToSlide(currentSlide + (dx < 0 ? 1 : -1));
        startAuto();
      }, { passive: true });
    }

    startAuto();
  }

  /* 18. FAQ ACCORDION (with aria-expanded sync) */
  $$('.accordion-item').forEach(function (item) {
    const header = item.querySelector('.accordion-header');
    const body = item.querySelector('.accordion-body');
    if (!header || !body) return;

    header.addEventListener('click', function () {
      const isOpen = item.classList.contains('open');

      /* close every open item and reset its aria-expanded */
      $$('.accordion-item.open').forEach(function (other) {
        other.classList.remove('open');
        const oh = other.querySelector('.accordion-header');
        if (oh) oh.setAttribute('aria-expanded', 'false');
        const ob = other.querySelector('.accordion-body');
        if (ob) ob.style.maxHeight = null;
      });

      if (!isOpen) {
        item.classList.add('open');
        header.setAttribute('aria-expanded', 'true');
        body.style.maxHeight = body.scrollHeight + 'px';
      } else {
        header.setAttribute('aria-expanded', 'false');
      }
    });
  });

  /* 19. CONTACT FORM */
  const form = $('#contactForm');
  const successMsg = $('#formSuccess');

  function setError(fieldId, message) {
    const input = document.getElementById(fieldId);
    const err = document.getElementById(fieldId + 'Error');
    if (!input || !err) return !message;
    err.textContent = message;
    input.closest('.form-group').classList.toggle('invalid', !!message);
    return !message;
  }
  function validateEmail(email) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  }

  if (form) {
    ['name', 'email', 'message'].forEach(function (id) {
      const el = document.getElementById(id);
      if (el) el.addEventListener('input', function () { setError(id, ''); });
    });

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      const nameEl = document.getElementById('name');
      const emailEl = document.getElementById('email');
      const msgEl = document.getElementById('message');
      if (!nameEl || !emailEl || !msgEl) return;

      const name = nameEl.value.trim();
      const email = emailEl.value.trim();
      const message = msgEl.value.trim();

      const okName  = setError('name', name.length >= 2 ? '' : 'Please enter your full name.');
      const okEmail = setError('email', validateEmail(email) ? '' : 'Please enter a valid email address.');
      const okMsg   = setError('message', message.length >= 10 ? '' : 'Please tell us a little more (min. 10 characters).');

      if (okName && okEmail && okMsg) {
        successMsg.hidden = false;
        form.reset();
        setTimeout(function () { successMsg.hidden = true; }, 8000);
        successMsg.scrollIntoView({ behavior: prefersReduced ? 'auto' : 'smooth', block: 'nearest' });
      }
    });
  }

  /* 20. NEWSLETTER */
  const newsForm = $('#newsletterForm');
  const newsMsg  = $('#newsletterMsg');
  if (newsForm && newsMsg) {
    newsForm.addEventListener('submit', function (e) {
      e.preventDefault();
      const input = document.getElementById('newsletterEmail');
      if (!input) return;
      const val = input.value.trim();
      if (validateEmail(val)) {
        newsMsg.textContent = 'Thank you — you\'re on the list.';
        newsForm.reset();
        setTimeout(function () { newsMsg.textContent = ''; }, 5000);
      } else {
        newsMsg.textContent = 'Please enter a valid email.';
      }
    });
  }

  /* 21. FOOTER EXTRAS (social links now navigate natively — no JS interception) */
  const yearEl = $('#year');
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  /* 22. RESIZE HANDLER */
  window.addEventListener('resize', function () {
    if (window.innerWidth > 720 && navLinks && navLinks.classList.contains('open')) closeMenu();
    onScroll();
  });

  /* 23. FINAL SAFETY — force everything visible after load */
  window.addEventListener('load', function () {
    setTimeout(function () {
      document.body.classList.remove('no-scroll');
      $$('.reveal:not(.visible)').forEach(function (el) {
        const r = el.getBoundingClientRect();
        if (r.top < window.innerHeight && r.bottom > 0) el.classList.add('visible', 'revealed');
      });
    }, 300);
  });

})();