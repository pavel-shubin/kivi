'use strict';

// Проверка поведения без браузерных зависимостей.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');

function element(id) {
  const classes = new Set();
  return {
    id, hidden: false, offsetTop: 0, dataset: {}, style: {}, textContent: '',
    attrs: {}, handlers: {},
    classList: {
      add: (name) => classes.add(name),
      contains: (name) => classes.has(name),
      toggle(name, force) {
        const enabled = force === undefined ? !classes.has(name) : force;
        if (enabled) classes.add(name); else classes.delete(name);
        return enabled;
      }
    },
    addEventListener(name, handler) { this.handlers[name] = handler; },
    setAttribute(name, value) { this.attrs[name] = value; },
    getAttribute(name) { return this.attrs[name]; },
    getBoundingClientRect() { return { top: this.offsetTop }; },
    focus() { this.focused = true; }
  };
}

const header = element('header');
const top = element('toTop');
const burger = element('burger');
const nav = element('nav');
const section = element('about');
section.offsetTop = 100;
const link = element('link');
link.attrs.href = '#about';
nav.querySelectorAll = () => [link];
const counter = element('counter');
counter.dataset.count = '5';
const documentHandlers = {};
const elements = { header, toTop: top, burger, nav, about: section };
const document = {
  body: { style: {} }, documentElement: element('html'),
  getElementById: (id) => elements[id],
  addEventListener: (name, fn) => { documentHandlers[name] = fn; },
  querySelectorAll(selector) {
    if (selector === 'main section[id]:not([hidden])') return [section];
    if (selector === 'a[href^="#"]') return [link];
    if (selector === '.stat__num[data-count]') return [counter];
    return [];
  }
};
const windowHandlers = {};
const window = {
  scrollY: 0, innerWidth: 400,
  matchMedia: () => ({ matches: true }),
  addEventListener: (name, fn) => { windowHandlers[name] = fn; },
  scrollTo: (options) => { window.scrolled = options; }
};
vm.runInNewContext(fs.readFileSync('js/main.js', 'utf8'), { document, window, performance, requestAnimationFrame: () => {} });
assert.equal(counter.textContent, '5');
assert.ok(link.classList.contains('is-active'));
burger.handlers.click();
assert.equal(burger.attrs['aria-expanded'], 'true');
assert.equal(document.body.style.overflow, 'hidden');
documentHandlers.keydown({ key: 'Escape' });
assert.equal(burger.attrs['aria-expanded'], 'false');
assert.equal(document.body.style.overflow, '');
assert.ok(burger.focused);
let prevented = false;
link.handlers.click({ preventDefault() { prevented = true; } });
assert.ok(prevented);
assert.equal(window.scrolled.top, 16);
assert.equal(window.scrolled.behavior, 'auto');
console.log('Проверки навигации и доступности пройдены.');
