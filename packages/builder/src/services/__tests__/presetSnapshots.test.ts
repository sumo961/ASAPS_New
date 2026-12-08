/**
 * "Start as if…" presets for a story with snapshots (2026-12-08): a preset
 * carries what a saveSnapshot kept on the way and which beats happened but
 * are no longer remembered, and the Preview's context loads both, so a
 * Restore Snapshot ahead finds what it would find in play.
 */
import { describe, it, expect, vi } from 'vitest';
import { generatePathPresets } from '../PathBasedPresetGenerator';
import { Story, StoryContext, BeatTypeRegistry } from '@asaps/core';

const beat = (id: string, type: string, parameters: Record<string, any>, connections: any[] = []) =>
  BeatTypeRegistry.getInstance().createBeat(type, { id, name: id, type, parameters, connections });
const info = (id: string, to: string, effects?: any[]) =>
  beat(id, 'infoText', { text: id }, [{ targetId: to, ...(effects ? { effects } : {}) }]);

function loopStory(): Story {
  const s = new Story({ title: 'T', author: 'T', firstBeatId: 'start' });
  s.addBeat(info('start', 'act', [{ type: 'setVariable', target: 'door', value: 'closed' }, { type: 'saveSnapshot', target: 'top' }]));
  s.addBeat(info('act', 'rewind', [{ type: 'setVariable', target: 'door', value: 'open' }]));
  s.addBeat(info('rewind', 'target', [{ type: 'restoreSnapshot', target: 'top', parts: ['experience'] }]));
  s.addBeat(info('target', 'later', []));
  s.addBeat(info('later', 'end', [{ type: 'restoreSnapshot', target: 'top', parts: ['variables'] }]));
  s.addBeat(beat('end', 'endScreen', { message: 'e', showRestart: false }));
  return s;
}

describe('presets with snapshots', () => {
  it('carry the saved state and the forgotten beats', () => {
    const { presets } = generatePathPresets(loopStory(), 'target');
    expect(presets).toHaveLength(1);
    const state = presets[0].preset.state;
    expect(state.variables.door).toBe('open');
    expect(state.snapshots?.top.variables.door).toBe('closed');
    // Remembered: what the snapshot remembered, and the beat started on.
    expect([...state.visitedBeats].sort()).toEqual(['start', 'target']);
    expect([...(state.forgottenBeats ?? [])].sort()).toEqual(['act', 'rewind']);
  });

  it('a story without snapshots gets neither field', () => {
    const s = new Story({ title: 'T', author: 'T', firstBeatId: 'a' });
    s.addBeat(info('a', 'b'));
    s.addBeat(info('b', 'c'));
    s.addBeat(beat('c', 'endScreen', { message: 'e', showRestart: false }));
    const state = generatePathPresets(s, 'b').presets[0].preset.state;
    expect(state.snapshots).toBeUndefined();
    expect(state.forgottenBeats).toBeUndefined();
    expect(state.visitedBeats).toEqual(['a', 'b']);
  });

  it('loaded into a context, a restore ahead works and forgotten beats read as forgotten', () => {
    const story = loopStory();
    const state = generatePathPresets(story, 'target').presets[0].preset.state;
    const ctx = new StoryContext(undefined, story);
    // As the Preview applies a preset.
    Object.entries(state.variables).forEach(([k, v]) => ctx.setVariable(k, v));
    state.visitedBeats.forEach((id) => ctx.markBeatVisited(id));
    ctx.loadPresetSnapshots(state.snapshots, state.forgottenBeats);

    expect(ctx.checkCondition({ type: 'visitedBeat', beatId: 'act' } as any)).toBe(false);
    expect(ctx.checkCondition({ type: 'visitedBeat', beatId: 'act', memory: 'forgotten' } as any)).toBe(true);
    expect(ctx.checkCondition({ type: 'visitedBeat', beatId: 'start', memory: 'forgotten' } as any)).toBe(false);

    expect(ctx.getVariable('door')).toBe('open');
    ctx.applyEffect({ type: 'restoreSnapshot', target: 'top', parts: ['variables'] });
    expect(ctx.getVariable('door')).toBe('closed');
  });

  it('a restore of everything from a preset snapshot leaves a running timer alone', () => {
    const story = loopStory();
    const state = generatePathPresets(story, 'target').presets[0].preset.state;
    const ctx = new StoryContext(undefined, story);
    ctx.loadPresetSnapshots(state.snapshots, state.forgottenBeats);
    ctx.setTimer('bomb', 60, 'end');
    const stop = vi.spyOn(ctx.getTimerManager(), 'stopTimer');
    ctx.applyEffect({ type: 'restoreSnapshot', target: 'top' });
    expect(stop).not.toHaveBeenCalledWith('bomb');
    stop.mockRestore();
    ctx.clearTimer('bomb');
  });
});
