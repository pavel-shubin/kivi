/* Интерактив семейных классов «КИВИ». */
(function () {
  'use strict';

  const MOBILE_BREAKPOINT = 1080;
  const SCROLL_OFFSET = 84;
  const ACTIVE_SECTION_OFFSET = 140;
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function initHeader() {
    const header = document.getElementById('header');
    const toTop = document.getElementById('toTop');
    if (!header || !toTop) return;

    function update() {
      header.classList.toggle('is-scrolled', window.scrollY > 10);
      toTop.classList.toggle('is-visible', window.scrollY > 600);
    }
    window.addEventListener('scroll', update, { passive: true });
    update();
  }

  function initNavigation() {
    const burger = document.getElementById('burger');
    const nav = document.getElementById('nav');
    if (!burger || !nav) return;

    function setMenuOpen(open) {
      nav.classList.toggle('is-open', open);
      burger.classList.toggle('is-open', open);
      burger.setAttribute('aria-expanded', String(open));
      burger.setAttribute('aria-label', open ? 'Закрыть меню' : 'Открыть меню');
      document.body.style.overflow = open ? 'hidden' : '';
    }

    burger.addEventListener('click', function () {
      setMenuOpen(!nav.classList.contains('is-open'));
    });
    nav.querySelectorAll('a').forEach(function (link) {
      link.addEventListener('click', function () { setMenuOpen(false); });
    });
    window.addEventListener('resize', function () {
      if (window.innerWidth > MOBILE_BREAKPOINT) setMenuOpen(false);
    });
    document.addEventListener('keydown', function (event) {
      if (event.key === 'Escape' && nav.classList.contains('is-open')) {
        setMenuOpen(false);
        burger.focus();
      }
    });

    const sections = Array.from(document.querySelectorAll('main section[id]:not([hidden])'));
    const navLinks = Array.from(nav.querySelectorAll('a:not([hidden])'));
    function highlight() {
      let current = '';
      const position = window.scrollY + ACTIVE_SECTION_OFFSET;
      sections.forEach(function (section) {
        if (section.offsetTop <= position) current = section.id;
      });
      navLinks.forEach(function (link) {
        link.classList.toggle('is-active', link.getAttribute('href') === '#' + current);
      });
    }
    window.addEventListener('scroll', highlight, { passive: true });
    highlight();
  }

  function initAnchorLinks() {
    document.querySelectorAll('a[href^="#"]').forEach(function (anchor) {
      anchor.addEventListener('click', function (event) {
        const id = anchor.getAttribute('href').slice(1);
        const target = id && document.getElementById(id);
        if (!target || target.hidden) return;
        event.preventDefault();
        const top = target.getBoundingClientRect().top + window.scrollY - SCROLL_OFFSET;
        window.scrollTo({ top: Math.max(top, 0), behavior: reducedMotion ? 'auto' : 'smooth' });
      });
    });
  }

  function observeOnce(elements, options, callback) {
    if (!('IntersectionObserver' in window)) {
      elements.forEach(callback);
      return;
    }
    const observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        callback(entry.target);
        observer.unobserve(entry.target);
      });
    }, options);
    elements.forEach(function (element) { observer.observe(element); });
  }

  function initReveals() {
    const elements = document.querySelectorAll('.reveal');
    if (reducedMotion || !('IntersectionObserver' in window)) return;
    document.documentElement.classList.add('has-reveal-animation');
    observeOnce(elements, { threshold: 0.14, rootMargin: '0px 0px -40px 0px' }, function (element) {
      element.classList.add('is-visible');
    });
  }

  function initCounters() {
    const counters = document.querySelectorAll('.stat__num[data-count]');
    observeOnce(counters, { threshold: 0.6 }, function (element) {
      const target = Number(element.dataset.count);
      if (!Number.isFinite(target)) return;
      if (reducedMotion || target <= 1) {
        element.textContent = String(target);
        return;
      }
      const start = performance.now();
      function tick(now) {
        const progress = Math.min((now - start) / 1100, 1);
        element.textContent = String(Math.round(target * (1 - Math.pow(1 - progress, 3))));
        if (progress < 1) requestAnimationFrame(tick);
      }
      requestAnimationFrame(tick);
    });
  }

  initHeader();
  initNavigation();
  initAnchorLinks();
  initReveals();
  initCounters();
})();
