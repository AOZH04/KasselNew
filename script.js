/* ─── HEADER SCROLL ────────────────────────────────────── */
(function () {
  const header = document.getElementById('header');
  function onScroll() {
    header.classList.toggle('scrolled', window.scrollY > 60);
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();
})();

/* ─── MOBILE MENU ──────────────────────────────────────── */
(function () {
  const burger = document.getElementById('burger');
  const menu   = document.getElementById('mobileMenu');
  burger.addEventListener('click', () => {
    burger.classList.toggle('open');
    menu.classList.toggle('open');
  });
  menu.querySelectorAll('a').forEach(link => {
    link.addEventListener('click', () => {
      burger.classList.remove('open');
      menu.classList.remove('open');
    });
  });
})();

/* ─── SMOOTH ANCHOR SCROLL ─────────────────────────────── */
document.querySelectorAll('a[href^="#"]').forEach(a => {
  a.addEventListener('click', e => {
    const target = document.querySelector(a.getAttribute('href'));
    if (!target) return;
    e.preventDefault();
    const offset = 72;
    const top = target.getBoundingClientRect().top + window.scrollY - offset;
    window.scrollTo({ top, behavior: 'smooth' });
  });
});

/* ─── HERO SLIDER ──────────────────────────────────────── */
(function () {
  const slides = document.querySelectorAll('.hero__slide');
  const dots   = document.querySelectorAll('.hero__dot');
  let current  = 0;
  let timer;

  function goTo(idx) {
    slides[current].classList.remove('active');
    dots[current].classList.remove('active');
    current = (idx + slides.length) % slides.length;
    slides[current].classList.add('active');
    dots[current].classList.add('active');
  }

  function next() { goTo(current + 1); }

  function startAuto() {
    timer = setInterval(next, 5000);
  }

  dots.forEach(dot => {
    dot.addEventListener('click', () => {
      clearInterval(timer);
      goTo(Number(dot.dataset.idx));
      startAuto();
    });
  });

  startAuto();
})();

/* ─── ROOM CARD GALLERY ─────────────────────────────────── */
(function () {
  document.querySelectorAll('.room-card__gallery').forEach(gallery => {
    const track  = gallery.querySelector('.room-card__track');
    if (!track) return;
    const imgs   = track.querySelectorAll('img');
    const total  = imgs.length;
    const curEl  = gallery.querySelector('.cur');
    let idx = 0;

    function render() {
      track.style.transform = `translateX(-${idx * 100}%)`;
      if (curEl) curEl.textContent = idx + 1;
    }

    gallery.querySelector('.gallery-prev').addEventListener('click', e => {
      e.stopPropagation();
      idx = (idx - 1 + total) % total;
      render();
    });
    gallery.querySelector('.gallery-next').addEventListener('click', e => {
      e.stopPropagation();
      idx = (idx + 1) % total;
      render();
    });

    /* Touch swipe */
    let startX = 0;
    track.addEventListener('touchstart', e => { startX = e.touches[0].clientX; }, { passive: true });
    track.addEventListener('touchend', e => {
      const dx = e.changedTouches[0].clientX - startX;
      if (Math.abs(dx) < 40) return;
      idx = dx < 0 ? (idx + 1) % total : (idx - 1 + total) % total;
      render();
    });
  });
})();

/* ─── ROOM FILTER TABS ──────────────────────────────────── */
(function () {
  const tabs  = document.querySelectorAll('.tab');
  const cards = document.querySelectorAll('.room-card');

  tabs.forEach(tab => {
    tab.addEventListener('click', () => {
      tabs.forEach(t => t.classList.remove('active'));
      tab.classList.add('active');
      const filter = tab.dataset.filter;

      cards.forEach(card => {
        const show = filter === 'all' || card.dataset.cat === filter;
        card.style.display = show ? '' : 'none';
      });
    });
  });
})();

/* ─── LIGHTBOX ──────────────────────────────────────────── */
(function () {
  const lb      = document.getElementById('lightbox');
  const lbImg   = document.getElementById('lightboxImg');
  const lbInfo  = document.getElementById('lightboxInfo');
  const lbClose = document.getElementById('lightboxClose');
  const lbPrev  = document.getElementById('lightboxPrev');
  const lbNext  = document.getElementById('lightboxNext');

  const roomImages = {
    r1: Array.from({ length: 14 }, (_, i) => `img/r1_${i + 1}.jpg`),
    r2: Array.from({ length: 14 }, (_, i) => `img/r2_${i + 1}.jpg`),
    r3: ['img/r1_3.jpg', 'img/r1_4.jpg', 'img/r1_5.jpg', 'img/r1_6.jpg'],
    r4: ['img/r2_3.jpg', 'img/r2_4.jpg', 'img/r2_5.jpg', 'img/r2_6.jpg'],
    r5: ['img/r1_9.jpg', 'img/r1_10.jpg', 'img/r1_11.jpg', 'img/r1_12.jpg'],
    r6: ['img/r2_9.jpg', 'img/r2_10.jpg', 'img/r2_11.jpg', 'img/r2_12.jpg'],
  };

  let images = [];
  let current = 0;

  function open(roomKey, startIdx) {
    images  = roomImages[roomKey] || [];
    current = startIdx || 0;
    lb.classList.add('open');
    document.body.style.overflow = 'hidden';
    render();
  }

  function close() {
    lb.classList.remove('open');
    document.body.style.overflow = '';
  }

  function render() {
    lbImg.src = images[current];
    lbInfo.textContent = `${current + 1} / ${images.length}`;
  }

  function prev() { current = (current - 1 + images.length) % images.length; render(); }
  function next() { current = (current + 1) % images.length; render(); }

  document.querySelectorAll('.room-card__expand').forEach(btn => {
    btn.addEventListener('click', e => {
      e.stopPropagation();
      const roomKey  = btn.dataset.room;
      const gallery  = btn.closest('.room-card__gallery');
      const track    = gallery?.querySelector('.room-card__track');
      const imgs     = track ? track.querySelectorAll('img') : [];
      /* find which slide is currently visible */
      const transform = track ? track.style.transform : '';
      const match     = transform.match(/-?[\d.]+/);
      const visIdx    = match ? Math.round(Math.abs(Number(match[0])) / 100) : 0;
      open(roomKey, visIdx);
    });
  });

  lbClose.addEventListener('click', close);
  lbPrev.addEventListener('click', prev);
  lbNext.addEventListener('click', next);

  lb.addEventListener('click', e => { if (e.target === lb) close(); });

  document.addEventListener('keydown', e => {
    if (!lb.classList.contains('open')) return;
    if (e.key === 'ArrowLeft')  prev();
    if (e.key === 'ArrowRight') next();
    if (e.key === 'Escape')     close();
  });

  /* Touch swipe in lightbox */
  let startX = 0;
  lb.addEventListener('touchstart', e => { startX = e.touches[0].clientX; }, { passive: true });
  lb.addEventListener('touchend', e => {
    const dx = e.changedTouches[0].clientX - startX;
    if (Math.abs(dx) < 50) return;
    dx < 0 ? next() : prev();
  });
})();

/* ─── FAQ ACCORDION ─────────────────────────────────────── */
(function () {
  document.querySelectorAll('.faq__item').forEach(item => {
    item.querySelector('.faq__q').addEventListener('click', () => {
      const isOpen = item.classList.contains('open');
      document.querySelectorAll('.faq__item.open').forEach(i => i.classList.remove('open'));
      if (!isOpen) item.classList.add('open');
    });
  });
})();

/* ─── SCROLL REVEAL ─────────────────────────────────────── */
(function () {
  const observer = new IntersectionObserver(
    entries => {
      entries.forEach((entry, i) => {
        if (entry.isIntersecting) {
          /* stagger siblings */
          const siblings = entry.target.closest('.rooms__grid, .reviews__grid, .breakfast__menus, .timeline, .faq__list, .groups__list');
          if (siblings) {
            const all = siblings.querySelectorAll('.reveal');
            if (all.length > 0) {
              all.forEach((el, idx) => {
                setTimeout(() => el.classList.add('visible'), idx * 80);
              });
            } else {
              entry.target.classList.add('visible');
            }
          } else {
            entry.target.classList.add('visible');
          }
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }
  );

  document.querySelectorAll('.reveal').forEach(el => observer.observe(el));
})();

/* ─── ACTIVE NAV HIGHLIGHT ──────────────────────────────── */
(function () {
  const sections = document.querySelectorAll('section[id]');
  const links    = document.querySelectorAll('.nav__link');

  const io = new IntersectionObserver(
    entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          const id = entry.target.id;
          links.forEach(link => {
            link.style.borderBottomColor = link.getAttribute('href') === `#${id}` ? '' : 'transparent';
          });
        }
      });
    },
    { rootMargin: '-40% 0px -55% 0px' }
  );

  sections.forEach(s => io.observe(s));
})();
