// Uses the existing jsdom/Angular test setup; the policy itself has no DOM dependency.
import { describe, expect, it } from 'vitest';
import { COMMERCIAL, PRO_FEATURES, permitted, quota, view, price, effectivePlan, authorize, offer, migrationView } from './commercial-policy.mjs';

const now = 1000;
const grant = { verified: true, owner: 'owner-a', policyVersion: COMMERCIAL.version, plan: 'pro', state: 'active', validUntil: 2000 };
const usage = { ...COMMERCIAL.free };
describe('T30 commercial domain reference (not runtime integration)', () => {
  it('preserves immutable catalog and exact prices', () => {
    expect(Object.isFrozen(COMMERCIAL)).toBe(true);
    expect(Object.isFrozen(COMMERCIAL.free)).toBe(true);
    expect(Object.isFrozen(COMMERCIAL.pro)).toBe(true);
    expect(Object.isFrozen(PRO_FEATURES)).toBe(true);
    expect(price().savings).toBe(8890);
    expect(price().equivalent).toBeCloseTo(749.1667);
    expect(price().discount).toBeCloseTo(0.4972);
    expect(offer('monthly', 1490, 'BRL')).toBe(true);
    expect(offer('annual', 8990, 'BRL')).toBe(true);
    for (const args of [['monthly', 990, 'BRL'], ['annual', 7490, 'BRL'], ['annual', 8990, 'USD'], ['other', 0, 'BRL'], ['annual', 8990.5, 'BRL']]) {
      expect(offer(...args)).toBe(false);
    }
  });
  it('fails closed for invalid or expired entitlement', () => {
    for (const state of ['active', 'canceled_until_expiry', 'grace']) {
      expect(effectivePlan('owner-a', { ...grant, state }, now)).toBe('pro');
    }
    for (const snapshot of [null, {}, { ...grant, verified: false }, { ...grant, owner: 'owner-b' }, { ...grant, policyVersion: 'old' }, { ...grant, plan: 'free' }, { ...grant, validUntil: now }, { ...grant, validUntil: NaN }, ...['pending', 'on_hold', 'revoked', 'refunded', 'paused', 'expired'].map(state => ({ ...grant, state }))]) {
      expect(effectivePlan('owner-a', snapshot, now)).toBe('free');
    }
    for (const owner of [null, '']) expect(effectivePlan(owner, grant, now)).toBe('free');
    for (const invalidNow of [-1, NaN, 1.5]) expect(effectivePlan('owner-a', grant, invalidNow)).toBe('free');
  });
  it('requires ownership and feature readiness', () => {
    expect(authorize()).toBe(false);
    expect(authorize({ owner: '', snapshot: grant, now, feature: 'list', ready: true })).toBe(false);
    expect(authorize({ owner: 'owner-b', snapshot: grant, now, feature: 'list', ready: true })).toBe(false);
    expect(authorize({ owner: 'owner-a', snapshot: null, now, feature: 'list', ready: true })).toBe(false);
    expect(authorize({ owner: 'owner-a', snapshot: grant, now, feature: 'kanban', ready: true })).toBe(true);
    expect(authorize({ owner: 'owner-a', snapshot: grant, now, feature: 'assistant', ready: false })).toBe(false);
    expect(permitted('list', 'free', true)).toBe(true);
    expect(permitted('dark', 'free', true)).toBe(false);
    expect(permitted('list', 'unknown', true)).toBe(false);
    expect(permitted('list', 'pro', true)).toBe(true);
    expect(permitted('unknown', 'pro', true)).toBe(false);
  });
  it('preserves wanted layout without granting unlicensed themes', () => {
    expect(view('free', { theme: 'dark', layout: 'kanban' }, true)).toEqual({ theme: 'light', layout: 'list' });
    expect(view('pro', { theme: 'dark', layout: 'kanban' })).toEqual({ theme: 'dark', layout: 'kanban' });
    expect(view('pro', { theme: 'system' }, true).theme).toBe('dark');
    expect(view('pro', { theme: 'system' }, false).theme).toBe('light');
    expect(view('pro')).toEqual({ theme: 'light', layout: 'list' });
  });
  it('allows no-growth downgrade and rejects invalid or growing usage', () => {
    const over = { ...usage, tasks: 200, notes: 100 };
    expect(quota('free', over, over)).toBe(true);
    expect(quota('free', over, { ...over, tasks: 199 })).toBe(true);
    expect(quota('free', over, { ...over, notes: 101 })).toBe(false);
    expect(quota('free', usage, { ...usage, tasks: 26 })).toBe(false);
    expect(quota('free', { ...usage, tasks: 24 }, usage)).toBe(true);
    expect(quota('free', null, usage)).toBe(false);
    expect(quota('free', usage, null)).toBe(false);
    expect(quota('unknown', usage, usage)).toBe(false);
    expect(quota('free', { ...usage, tasks: -1 }, usage)).toBe(false);
    expect(quota('free', { ...usage, tasks: 1.5 }, usage)).toBe(false);
    expect(quota('free', usage, { ...usage, tasks: -1 })).toBe(false);
    expect(quota('free', usage, { ...usage, tasks: NaN })).toBe(false);
    const projection = migrationView({ owner: 'owner-a', snapshot: { ...grant, state: 'expired' }, now, wanted: { theme: 'dark', layout: 'kanban' }, usage: over });
    expect(projection).toMatchObject({ ok: true, plan: 'free', desired: { theme: 'dark', layout: 'kanban' }, effective: { theme: 'light', layout: 'list' }, usage: over, excess: ['tasks', 'notes'] });
    expect(over.tasks).toBe(200);
    for (const invalidUsage of [null, { ...usage, tasks: -1 }, { ...usage, tasks: 1.5 }]) {
      expect(migrationView({ owner: 'owner-a', snapshot: grant, now, usage: invalidUsage })).toEqual({ ok: false, code: 'USAGE_INVALID' });
    }
  });
});
