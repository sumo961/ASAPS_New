/**
 * A story timer's "value" is the time it has LEFT. Three places used the
 * length it was started with instead (2026-12-08): a timer condition (which
 * also never found its timer's name), getTimer after the timer ran out, and
 * a save game, which on loading restarted every timer from the top,
 * including one that had already run out.
 */
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { StoryContext } from '../../src/engine/StoryContext';
import { ConditionBeat } from '../../src/beats/ConditionBeat';

beforeEach(() => {
  vi.useFakeTimers();
  vi.stubGlobal('window', {
    setInterval: (fn: () => void, ms: number) => setInterval(fn, ms),
    clearInterval: (id: any) => clearInterval(id),
  });
});
afterEach(() => {
  vi.unstubAllGlobals();
  vi.useRealTimers();
});

const under30 = (ctx: StoryContext, fields: Record<string, unknown>) =>
  ctx.checkCondition({ type: 'timer', operator: '<', value: 30, ...fields } as any);

describe('timer condition', () => {
  it('compares the seconds left, named by `timer` or `variableName`', () => {
    const ctx = new StoryContext();
    ctx.setTimer('bomb', 120, 'boom');
    expect(under30(ctx, { timer: 'bomb' })).toBe(false);
    vi.advanceTimersByTime(100_000); // 20 s left
    expect(under30(ctx, { timer: 'bomb' })).toBe(true);
    expect(under30(ctx, { variableName: 'bomb' })).toBe(true);
  });

  it('the condition a Condition beat builds finds its timer', () => {
    const ctx = new StoryContext();
    const beat = new ConditionBeat({
      id: 'c', name: 'Almost out?', type: 'conditionBeat', conditionType: 'timer',
      timer: 'bomb', operator: '<', value: 30, trueTarget: 'hurry', falseTarget: 'calm',
    } as any);
    ctx.setTimer('bomb', 120, 'boom');
    expect(ctx.checkCondition((beat as any).condition)).toBe(false);
    vi.advanceTimersByTime(100_000);
    expect(ctx.checkCondition((beat as any).condition)).toBe(true);
  });

  it('"Timer Expired": true once a set timer has run out, not for one never set or stopped (2026-12-09)', () => {
    const ctx = new StoryContext();
    const beat = new ConditionBeat({
      id: 'c', name: 'Too late?', type: 'conditionBeat', conditionType: 'timer',
      timer: 'bomb', operator: 'expired', trueTarget: 'boom', falseTarget: 'calm',
    } as any);
    const expired = () => ctx.checkCondition((beat as any).condition);
    expect(expired()).toBe(false);            // never set
    ctx.setTimer('bomb', 10, 'boom');
    expect(expired()).toBe(false);            // running
    vi.advanceTimersByTime(10_000);
    expect(expired()).toBe(true);             // ran out
    ctx.setTimer('fuse', 10, 'boom');
    ctx.clearTimer('fuse');
    expect(ctx.checkCondition({ type: 'timer', timer: 'fuse', operator: 'expired' } as any)).toBe(false);
  });

  it('a timer that ran out, or was never set, has 0 left', () => {
    const ctx = new StoryContext();
    ctx.setTimer('bomb', 10, 'boom');
    vi.advanceTimersByTime(10_000);
    expect(ctx.getTimer('bomb')).toBe(0);
    expect(ctx.checkCondition({ type: 'timer', timer: 'bomb', operator: '<=', value: 0 } as any)).toBe(true);
    expect(ctx.getTimer('nothing')).toBe(0);
  });
});

describe('timers in a save game', () => {
  it('a running timer is saved with the time left and resumes there', () => {
    const ctx = new StoryContext();
    ctx.setTimer('bomb', 120, 'boom');
    vi.advanceTimersByTime(50_000);
    const saved = JSON.parse(JSON.stringify(ctx.serialize()));
    expect(saved.timers.bomb).toMatchObject({ value: 70, target: 'boom', total: 120 });

    const loaded = new StoryContext();
    loaded.loadFromSerialized(saved);
    expect(loaded.getTimer('bomb')).toBe(70);
    expect(loaded.getTimerManager().getActiveTimers()[0].totalTime).toBe(120);
    vi.advanceTimersByTime(10_000);
    expect(loaded.getTimer('bomb')).toBe(60);
  });

  it('a timer that had run out is not restarted by loading', () => {
    const ctx = new StoryContext();
    ctx.setTimer('bomb', 10, 'boom');
    vi.advanceTimersByTime(10_000);
    const saved = JSON.parse(JSON.stringify(ctx.serialize()));
    expect(saved.timers.bomb.value).toBe(0);

    const loaded = new StoryContext();
    const expired = vi.fn();
    loaded.on('timerExpired', expired);
    loaded.loadFromSerialized(saved);
    vi.advanceTimersByTime(60_000);
    expect(loaded.getTimerManager().hasTimer('bomb')).toBe(false);
    expect(expired).not.toHaveBeenCalled();
    expect(loaded.getTimer('bomb')).toBe(0);
  });

  it('a save from before this (no total) still loads and runs', () => {
    const ctx = new StoryContext();
    const saved: any = JSON.parse(JSON.stringify(ctx.serialize()));
    saved.timers = { bomb: { value: 40, target: 'boom' } };
    const loaded = new StoryContext();
    loaded.loadFromSerialized(saved);
    expect(loaded.getTimer('bomb')).toBe(40);
  });

  it('setting a timer again after it ran out starts it afresh', () => {
    const ctx = new StoryContext();
    ctx.setTimer('bomb', 10, 'boom');
    vi.advanceTimersByTime(10_000);
    ctx.setTimer('bomb', 10, 'boom');
    expect(ctx.getTimer('bomb')).toBe(10);
  });
});
