/* Семейные классы «КИВИ» — интерактив сайта */

(function () {
  'use strict';

  /* ---------- Шапка: тень при скролле + кнопка «наверх» ---------- */
  const header = document.getElementById('header');
  const toTop = document.getElementById('toTop');

  function onScroll() {
    const y = window.scrollY;
    header.classList.toggle('is-scrolled', y > 10);
    toTop.classList.toggle('is-visible', y > 600);
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* ---------- Мобильное меню ---------- */
  const burger = document.getElementById('burger');
  const nav = document.getElementById('nav');

  function closeMenu() {
    nav.classList.remove('is-open');
    burger.classList.remove('is-open');
    burger.setAttribute('aria-expanded', 'false');
    document.body.style.overflow = '';
  }

  burger.addEventListener('click', function () {
    const open = nav.classList.toggle('is-open');
    burger.classList.toggle('is-open', open);
    burger.setAttribute('aria-expanded', String(open));
    document.body.style.overflow = open ? 'hidden' : '';
  });

  nav.querySelectorAll('a').forEach(function (link) {
    link.addEventListener('click', closeMenu);
  });

  window.addEventListener('resize', function () {
    if (window.innerWidth > 1080) closeMenu();
  });

  /* ---------- Плавный скролл с учётом фиксированной шапки ---------- */
  document.querySelectorAll('a[href^="#"]').forEach(function (anchor) {
    anchor.addEventListener('click', function (e) {
      const id = anchor.getAttribute('href');
      if (id.length < 2) return;
      const target = document.querySelector(id);
      if (!target) return;
      e.preventDefault();
      const top = target.getBoundingClientRect().top + window.scrollY - 84;
      window.scrollTo({ top: Math.max(top, 0), behavior: 'smooth' });
    });
  });

  /* ---------- Подсветка активного раздела в меню ---------- */
  const sections = Array.from(document.querySelectorAll('main section[id]'));
  const navLinks = Array.from(nav.querySelectorAll('a'));

  function highlight() {
    let current = '';
    const pos = window.scrollY + 140;
    sections.forEach(function (sec) {
      if (sec.offsetTop <= pos) current = sec.id;
    });
    navLinks.forEach(function (link) {
      link.classList.toggle('is-active', link.getAttribute('href') === '#' + current);
    });
  }
  window.addEventListener('scroll', highlight, { passive: true });
  highlight();

  /* ---------- Появление блоков при скролле ---------- */
  const revealEls = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.14, rootMargin: '0px 0px -40px 0px' });
    revealEls.forEach(function (el) { io.observe(el); });
  } else {
    revealEls.forEach(function (el) { el.classList.add('is-visible'); });
  }

  /* ---------- Счётчики статистики ---------- */
  const counters = document.querySelectorAll('.stat__num[data-count]');
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function animateCount(el) {
    const target = parseInt(el.dataset.count, 10);
    if (reduced || target <= 1) { el.textContent = target; return; }
    const duration = 1100;
    const start = performance.now();
    function tick(now) {
      const p = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - p, 3);
      el.textContent = Math.round(target * eased);
      if (p < 1) requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
  }

  if ('IntersectionObserver' in window) {
    const co = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          animateCount(entry.target);
          co.unobserve(entry.target);
        }
      });
    }, { threshold: 0.6 });
    counters.forEach(function (el) { co.observe(el); });
  } else {
    counters.forEach(function (el) { el.textContent = el.dataset.count; });
  }

  /* ---------- Валидация и отправка формы ---------- */
  const form = document.getElementById('lead-form');
  const success = document.getElementById('form-success');

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    let valid = true;

    form.querySelectorAll('.field').forEach(function (f) { f.classList.remove('is-invalid'); });

    const name = form.elements.name;
    const phone = form.elements.phone;

    if (!name.value.trim() || name.value.trim().length < 2) {
      name.closest('.field').classList.add('is-invalid');
      valid = false;
    }

    const digits = phone.value.replace(/\D/g, '');
    if (digits.length < 10) {
      phone.closest('.field').classList.add('is-invalid');
      valid = false;
    }

    if (!valid) {
      const firstBad = form.querySelector('.is-invalid input');
      if (firstBad) firstBad.focus();
      return;
    }

    /* Демо-форма: заявка не отправляется на сервер */
    success.hidden = false;
    form.reset();
    setTimeout(function () { success.hidden = true; }, 6000);
  });

  /* Маска-подсказка для телефона: необязательно, но вежливо */
  const phoneInput = form.elements.phone;
  phoneInput.addEventListener('input', function () {
    let d = phoneInput.value.replace(/\D/g, '').slice(0, 11);
    if (d.startsWith('8')) d = '7' + d.slice(1);
    if (!d.startsWith('7')) d = '7' + d;
    let out = '+7';
    if (d.length > 1) out += ' (' + d.slice(1, 4);
    if (d.length >= 4) out += ') ' + d.slice(4, 7);
    if (d.length >= 7) out += '-' + d.slice(7, 9);
    if (d.length >= 9) out += '-' + d.slice(9, 11);
    phoneInput.value = out;
  });

  phoneInput.addEventListener('focus', function () {
    if (!phoneInput.value) phoneInput.value = '+7 (';
  });
  phoneInput.addEventListener('blur', function () {
    if (phoneInput.value === '+7 (') phoneInput.value = '';
  });
})();
