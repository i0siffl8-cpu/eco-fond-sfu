/* ==========================================================================
   ЭКОЛОГИЧЕСКИЙ ФОНД СФУ — Scroll Animations, Parallax, Tabs & Form
   ========================================================================== */

(function () {
  'use strict';

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* --- 1. STICKY HEADER & MOBILE MENU --- */
  function initHeader() {
    const header = document.getElementById('site-header');
    const burger = document.getElementById('burger-btn');
    const mobileMenu = document.getElementById('mobile-menu');

    function onScroll() {
      if (!header) return;
      header.classList.toggle('is-scrolled', window.scrollY > 40);
    }

    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });

    if (burger && mobileMenu) {
      const toggleMenu = (forceClose) => {
        const isOpen = forceClose === true ? false : !burger.classList.contains('is-open');
        burger.classList.toggle('is-open', isOpen);
        mobileMenu.classList.toggle('is-open', isOpen);
        burger.setAttribute('aria-expanded', String(isOpen));
        mobileMenu.setAttribute('aria-hidden', String(!isOpen));
      };

      burger.addEventListener('click', () => toggleMenu());
      mobileMenu.querySelectorAll('a').forEach((link) => {
        link.addEventListener('click', () => toggleMenu(true));
      });
    }
  }

  /* --- 2. SCROLL REVEAL (IntersectionObserver) --- */
  function initReveal() {
    const items = document.querySelectorAll('[data-reveal]');
    if (!items.length) return;

    if (prefersReducedMotion || !('IntersectionObserver' in window)) {
      items.forEach((el) => el.classList.add('is-visible'));
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: '0px 0px -48px 0px' }
    );

    items.forEach((el) => observer.observe(el));
  }

  /* --- 3. SUBTLE GPU PARALLAX ON HERO & TRANSITION BANNERS --- */
  function initParallax() {
    if (prefersReducedMotion) return;
    const elements = Array.from(document.querySelectorAll('[data-parallax]'));
    if (!elements.length) return;

    let ticking = false;

    function update() {
      ticking = false;
      const vh = window.innerHeight;
      for (let i = 0; i < elements.length; i++) {
        const el = elements[i];
        const parent = el.parentElement;
        if (!parent) continue;
        const rect = parent.getBoundingClientRect();
        if (rect.bottom < -120 || rect.top > vh + 120) continue;

        const speed = parseFloat(el.dataset.parallax) || 0.18;
        const centerOffset = rect.top + rect.height / 2 - vh / 2;
        const shift = Math.max(-72, Math.min(72, -centerOffset * speed));
        el.style.transform = `translate3d(0, ${shift.toFixed(1)}px, 0)`;
      }
    }

    function requestUpdate() {
      if (!ticking) {
        ticking = true;
        requestAnimationFrame(update);
      }
    }

    update();
    window.addEventListener('scroll', requestUpdate, { passive: true });
    window.addEventListener('resize', requestUpdate, { passive: true });
  }

  /* --- 4. RIGHT PROGRESS RAIL & ACTIVE NAV LINKS --- */
  function initScrollProgress() {
    const rail = document.getElementById('page-rail');
    const railNum = document.getElementById('rail-current');
    const railThumb = document.getElementById('rail-thumb');
    const sections = Array.from(document.querySelectorAll('[data-section]'));
    const navLinks = Array.from(document.querySelectorAll('.site-nav__link'));

    const darkSections = Array.from(document.querySelectorAll('#hero, #transition-1, #transition-2, .site-footer'));

    function update() {
      const scrollTop = window.scrollY;
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      const progress = docHeight > 0 ? Math.min(1, Math.max(0, scrollTop / docHeight)) : 0;

      if (rail) {
        const midY = window.innerHeight * 0.5;
        const onDark = darkSections.some((el) => {
          const r = el.getBoundingClientRect();
          return r.top <= midY && r.bottom >= midY;
        });
        rail.classList.toggle('is-on-dark', onDark);
      }
      if (railThumb) {
        const maxTravel = 114; // 136px track - 22px thumb
        railThumb.style.transform = `translate(-50%, ${(progress * maxTravel).toFixed(1)}px)`;
      }

      let currentSection = '01';
      let activeId = '';
      const triggerLine = window.innerHeight * 0.35;

      for (let i = 0; i < sections.length; i++) {
        const sec = sections[i];
        if (sec.getBoundingClientRect().top <= triggerLine) {
          currentSection = sec.dataset.section || currentSection;
          activeId = sec.id;
        }
      }

      if (railNum) {
        railNum.textContent = currentSection;
      }

      navLinks.forEach((link) => {
        const target = link.getAttribute('href').replace('#', '');
        const isAboutGroup = target === 'about' && ['about', 'sfu', 'leadership'].includes(activeId);
        link.classList.toggle('is-active', target === activeId || isAboutGroup);
      });
    }

    update();
    window.addEventListener('scroll', update, { passive: true });
  }

  /* --- 5. INTERACTIVE PROJECT TABS --- */
  function initProjects() {
    const data = window.ECO_DATA && window.ECO_DATA.projectGroups;
    if (!data) return;

    document.querySelectorAll('[data-project-group]').forEach((groupEl) => {
      const groupKey = groupEl.dataset.projectGroup;
      const list = data[groupKey];
      if (!list || !list.length) return;

      const tabs = groupEl.querySelectorAll('.project-tab');
      const detail = groupEl.querySelector('.project-detail');
      if (!detail) return;

      const mainImg = detail.querySelector('[data-slot="mainImage"]');
      const titleEl = detail.querySelector('[data-slot="title"]');
      const locEl = detail.querySelector('[data-slot="location"]');
      const bodyEl = detail.querySelector('[data-slot="paragraphs"]');
      const linkEl = detail.querySelector('[data-slot="link"]');
      const sub0 = detail.querySelector('[data-slot="subImage0"]');
      const sub1 = detail.querySelector('[data-slot="subImage1"]');

      tabs.forEach((tab) => {
        tab.addEventListener('click', () => {
          const idx = Number(tab.dataset.projectIdx);
          const item = list[idx];
          if (!item || tab.classList.contains('is-active')) return;

          tabs.forEach((t) => {
            t.classList.remove('is-active');
            t.setAttribute('aria-selected', 'false');
          });
          tab.classList.add('is-active');
          tab.setAttribute('aria-selected', 'true');

          detail.classList.add('is-switching');
          setTimeout(() => {
            if (mainImg) {
              mainImg.src = item.mainImage;
              mainImg.alt = item.title;
            }
            if (titleEl) titleEl.textContent = item.title;
            if (locEl) locEl.textContent = item.location;
            if (bodyEl) {
              bodyEl.innerHTML = item.paragraphs.map((p) => `<p>${p}</p>`).join('');
            }
            if (linkEl) {
              linkEl.textContent = item.linkLabel;
              linkEl.href = item.linkUrl;
              if (item.linkUrl.startsWith('#')) {
                linkEl.removeAttribute('target');
              } else {
                linkEl.setAttribute('target', '_blank');
              }
            }
            if (sub0 && item.subImages[0]) sub0.src = item.subImages[0];
            if (sub1 && item.subImages[1]) sub1.src = item.subImages[1];

            detail.classList.remove('is-switching');
          }, 210);
        });
      });
    });
  }

  /* --- 6. ANIMATED STAT COUNTERS (СФУ) --- */
  function initCounters() {
    const nums = document.querySelectorAll('[data-count]');
    if (!nums.length) return;

    function formatValue(val, fmt) {
      if (fmt === 'space') {
        return val.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
      }
      return String(val);
    }

    function animateCounter(el) {
      const target = Number(el.dataset.count);
      const fmt = el.dataset.format || '';
      if (prefersReducedMotion) {
        el.textContent = formatValue(target, fmt);
        return;
      }

      const duration = 1250;
      const start = performance.now();

      function tick(now) {
        const t = Math.min(1, (now - start) / duration);
        const eased = 1 - Math.pow(1 - t, 3);
        const current = Math.round(target * eased);
        el.textContent = formatValue(current, fmt);
        if (t < 1) requestAnimationFrame(tick);
      }

      requestAnimationFrame(tick);
    }

    if (!('IntersectionObserver' in window)) {
      nums.forEach(animateCounter);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            animateCounter(entry.target);
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.35 }
    );

    nums.forEach((el) => observer.observe(el));
  }

  /* --- 7. EXPANDABLE NEWS --- */
  function initNews() {
    const btn = document.getElementById('toggle-news-btn');
    const list = document.getElementById('news-list');
    const extra = window.ECO_DATA && window.ECO_DATA.extraNews;
    if (!btn || !list || !extra) return;

    let expanded = false;
    let addedNodes = [];

    btn.addEventListener('click', () => {
      if (!expanded) {
        extra.forEach((item) => {
          const divider = document.createElement('img');
          divider.src = 'assets/svg/news-divider.svg';
          divider.alt = '';
          divider.className = 'news-divider';

          const card = document.createElement('article');
          card.className = 'news-card is-visible';
          card.setAttribute('data-reveal', 'up');
          card.innerHTML = `
            <div class="news-card__media">
              <div class="news-card__placeholder" aria-hidden="true">
                <span class="news-card__tag">${item.tag}</span>
              </div>
            </div>
            <div class="news-card__content">
              <time class="news-card__date">${item.date}</time>
              <h3 class="news-card__title">${item.title}</h3>
              <p class="news-card__text">${item.excerpt}</p>
            </div>
          `;

          list.appendChild(divider);
          list.appendChild(card);
          addedNodes.push(divider, card);
        });
        btn.textContent = 'Свернуть новости';
        expanded = true;
      } else {
        addedNodes.forEach((n) => n.remove());
        addedNodes = [];
        btn.textContent = 'Все новости';
        expanded = false;
      }
    });
  }

  /* --- 8. CONTACT FORM VALIDATION & FEEDBACK --- */
  function initContactForm() {
    const form = document.getElementById('contact-form');
    const status = document.getElementById('form-status');
    if (!form || !status) return;

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const name = form.querySelector('#field-name').value.trim();
      const phone = form.querySelector('#field-phone').value.trim();
      const msg = form.querySelector('#field-message').value.trim();

      if (!name || !phone || !msg) {
        status.textContent = 'Пожалуйста, заполните все поля заявки.';
        status.classList.add('is-error');
        return;
      }

      status.classList.remove('is-error');
      status.textContent = `Спасибо, ${name}! Заявка принята, мы свяжемся с вами в ближайшее время.`;
      form.reset();
    });
  }

  document.addEventListener('DOMContentLoaded', () => {
    initHeader();
    initReveal();
    initParallax();
    initScrollProgress();
    initProjects();
    initCounters();
    initNews();
    initContactForm();
  });
})();
