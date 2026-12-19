import assert from 'node:assert/strict';
import test from 'node:test';

import { syncNavbarOnScroll } from '../navbar-scroll.mjs';

function fakeNavbar() {
  const classes = new Set();
  return {
    classes,
    classList: {
      toggle(name, force) {
        if (force) classes.add(name);
        else classes.delete(name);
      },
    },
  };
}

function fakeWindow(scrollY) {
  const listeners = [];
  return {
    scrollY,
    listeners,
    addEventListener(type, handler, options) { listeners.push({ type, handler, options }); },
    scrollTo(y) {
      this.scrollY = y;
      listeners.filter(l => l.type === 'scroll').forEach(l => l.handler());
    },
  };
}

test('marks the navbar as scrolled when the page loads already scrolled down', () => {
  const navbar = fakeNavbar();
  syncNavbarOnScroll({ navbar, windowRef: fakeWindow(900) });
  assert.equal(navbar.classes.has('scrolled'), true);
});

test('leaves the navbar transparent when the page loads at the top', () => {
  const navbar = fakeNavbar();
  syncNavbarOnScroll({ navbar, windowRef: fakeWindow(0) });
  assert.equal(navbar.classes.has('scrolled'), false);
});

test('toggles the scrolled state as the user scrolls past the threshold', () => {
  const navbar = fakeNavbar();
  const win = fakeWindow(0);
  syncNavbarOnScroll({ navbar, windowRef: win });

  win.scrollTo(61);
  assert.equal(navbar.classes.has('scrolled'), true);
  win.scrollTo(60);
  assert.equal(navbar.classes.has('scrolled'), false);
});

test('listens for scroll passively', () => {
  const win = fakeWindow(0);
  syncNavbarOnScroll({ navbar: fakeNavbar(), windowRef: win });
  assert.deepEqual(win.listeners.map(l => [l.type, l.options]), [['scroll', { passive: true }]]);
});

test('does nothing without a navbar element', () => {
  assert.equal(syncNavbarOnScroll({ navbar: null, windowRef: fakeWindow(500) }), null);
});
