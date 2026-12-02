import { describe, it, expect } from 'vitest';
import { checkoutCancelPath, currentReturnTo } from './checkoutReturn';

describe('checkoutCancelPath', () => {
  it('keeps Studio pages and /pricing, with or without a locale prefix', () => {
    expect(checkoutCancelPath('/app', 'en')).toBe('/app');
    expect(checkoutCancelPath('/app/radar', 'en')).toBe('/app/radar');
    expect(checkoutCancelPath('/app/plan/ideas', 'en')).toBe('/app/plan/ideas');
    expect(checkoutCancelPath('/es/app/today', 'es')).toBe('/es/app/today');
    expect(checkoutCancelPath('/pt/pricing', 'pt')).toBe('/pt/pricing');
  });

  it('falls back to the localized /pricing for anything else', () => {
    for (const bad of [undefined, 42, '', 'https://evil.example', '//evil.example/app', '/app/../admin', '/app?x=1', '/results', '/fr/app', '/app/a/b/c', '/\\evil.example']) {
      expect(checkoutCancelPath(bad, 'en')).toBe('/pricing');
    }
    expect(checkoutCancelPath('https://evil.example', 'es')).toBe('/es/pricing');
  });
});

describe('currentReturnTo', () => {
  it('sends results visitors to Studio, where their saved export is', () => {
    expect(currentReturnTo('/results', 'en')).toBe('/app');
    expect(currentReturnTo('/pt/results', 'pt')).toBe('/pt/app');
  });

  it('keeps the Studio page they were on', () => {
    expect(currentReturnTo('/app/results', 'en')).toBe('/app/results');
    expect(currentReturnTo('/es/app/you', 'es')).toBe('/es/app/you');
  });

  it('sends nothing from other pages (the server then uses /pricing)', () => {
    expect(currentReturnTo('/', 'en')).toBeUndefined();
    expect(currentReturnTo('/diff', 'en')).toBeUndefined();
  });
});
