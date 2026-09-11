import "@testing-library/jest-dom/vitest";
import * as jestAxe from "jest-axe";
import { expect } from "vitest";

// jest-axe matcher
expect.extend(jestAxe.toHaveNoViolations);

declare module "vitest" {
  interface Assertion {
    toHaveNoViolations(): void;
  }
  interface AsymmetricMatchersContaining {
    toHaveNoViolations(): void;
  }
}

// Mock localStorage to avoid Node 22+ ExperimentalWarning/undefined issue
const storageMock = (() => {
  let store: Record<string, string> = {};
  return {
    getItem: (key: string) => store[key] ?? null,
    setItem: (key: string, value: string) => {
      store[key] = value.toString();
    },
    removeItem: (key: string) => {
      delete store[key];
    },
    clear: () => {
      store = {};
    },
    get length() {
      return Object.keys(store).length;
    },
    key: (index: number) => Object.keys(store)[index] ?? null,
  };
})();

Object.defineProperty(window, "localStorage", {
  value: storageMock,
  configurable: true,
  writable: true,
});
Object.defineProperty(globalThis, "localStorage", {
  value: storageMock,
  configurable: true,
  writable: true,
});

// jsdom polyfills needed by Radix + framer-motion
Object.defineProperty(window, "matchMedia", {
  writable: true,
  value: (query: string) => ({
    matches: false,
    media: query,
    onchange: null,
    addListener: () => {},
    removeListener: () => {},
    addEventListener: () => {},
    removeEventListener: () => {},
    dispatchEvent: () => false,
  }),
});

class MockIntersectionObserver {
  observe = () => {};
  unobserve = () => {};
  disconnect = () => {};
}
// @ts-expect-error polyfill
window.IntersectionObserver = MockIntersectionObserver;
// @ts-expect-error polyfill
global.IntersectionObserver = MockIntersectionObserver;

class MockResizeObserver {
  observe = () => {};
  unobserve = () => {};
  disconnect = () => {};
}
global.ResizeObserver = MockResizeObserver;

// Radix Select/Dialog use hasPointerCapture - stub it
if (!HTMLElement.prototype.hasPointerCapture) {
  HTMLElement.prototype.hasPointerCapture = () => false;
}
if (!HTMLElement.prototype.setPointerCapture) {
  HTMLElement.prototype.setPointerCapture = () => {};
}
if (!HTMLElement.prototype.releasePointerCapture) {
  HTMLElement.prototype.releasePointerCapture = () => {};
}
if (!HTMLElement.prototype.scrollIntoView) {
  HTMLElement.prototype.scrollIntoView = () => {};
}
if (!window.scrollTo) {
  window.scrollTo = () => {};
}
