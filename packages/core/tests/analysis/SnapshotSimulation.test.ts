/**
 * Path analysis follows saveSnapshot / restoreSnapshot as the engine plays
 * them (2026-12-08). A restore breaks what the tools took for granted: a
 * counter can go down, a flag can go back to unset, a visited beat can be
 * forgotten. Each case is a way a tool would have called a playable beat
 * unreachable.
 */
import { describe, it, expect } from 'vitest';
import { StateSimulationAnalyzer, hashState } from '../../src/analysis/StateSimulationAnalyzer';
import { Story } from '../../src/engine/Story';
import { createTestBeat } from '../test-utils';

function story(beats: any[], settings?: Record<string, any>): Story {
  const s = new Story({ title: 'T', author: 'T', firstBeatId: beats[0].id });
  for (const b of beats) s.addBeat(createTestBeat({ name: b.id, ...b } as any));
  if (settings) s.setSettings(settings as any);
  return s;
}

const end = (id: string) => ({ id, type: 'endScreen', parameters: { message: id, showRestart: false } });
const info = (id: string, to: string, effects?: any[]) =>
  ({ id, type: 'infoText', parameters: { text: id }, connections: [{ targetId: to, ...(effects ? { effects } : {}) }] });
const cond = (id: string, condition: Record<string, any>, yes: string, no: string) =>
  ({ id, type: 'conditionBeat', parameters: { conditionType: condition.type, condition, trueTarget: yes, falseTarget: no } });

const save = { type: 'saveSnapshot', target: 's' };
const restore = (parts?: string[]) => ({ type: 'restoreSnapshot', target: 's', ...(parts ? { parts } : {}) });
const setFlag = { type: 'setVariable', target: 'flag', value: true };
const flagIsSet = { type: 'variable', variableName: 'flag', operator: '==', value: true };

function endings(s: Story): string[] {
  const r = new StateSimulationAnalyzer(s).analyze();
  return [...new Set(r.outcomes.filter((o: any) => o.endType === 'ending').map((o: any) => o.endingBeatId))].sort();
}
const played = (s: Story) => new StateSimulationAnalyzer(s).exploreSituations().perBeat;

describe('a restore plays as in the engine', () => {
  const rewind = (restoreEffect: any, settings?: Record<string, any>) => story([
    info('start', 'act', [save]),
    info('act', 'back', [setFlag, { type: 'incrementCounter', target: 'n', value: 1 }]),
    info('back', 'check', [restoreEffect]),
    cond('check', flagIsSet, 'yes', 'no'),
    end('yes'), end('no'),
  ], settings);

  it('a variable set after the save is unset again', () => {
    expect(endings(rewind(restore()))).toEqual(['no']);
  });

  it('only the parts asked for come back', () => {
    expect(endings(rewind(restore(['counters'])))).toEqual(['yes']);
  });

  it('a variable marked keepOnRestore survives', () => {
    expect(endings(rewind(restore(), { variables: [{ name: 'flag', type: 'boolean', keepOnRestore: true }] }))).toEqual(['yes']);
  });

  it('a restore of a name never saved does nothing', () => {
    expect(endings(rewind({ type: 'restoreSnapshot', target: 'other' }))).toEqual(['yes']);
  });
});

describe('two arrivals alike now, with different saved states', () => {
  // Both ways reach 'mid' with x = 'z'. What they saved differs, and the
  // restore after 'mid' brings that back.
  const s = () => story([
    { id: 'hub', type: 'multiChoice', parameters: { question: 'q', choices: [
      { id: 'a', text: 'A', target: 'saved', effects: [{ type: 'setVariable', target: 'x', value: 'a' }] },
      { id: 'b', text: 'B', target: 'saved', effects: [{ type: 'setVariable', target: 'x', value: 'b' }] },
    ] } },
    info('saved', 'mid', [save, { type: 'setVariable', target: 'x', value: 'z' }]),
    info('mid', 'isA', [restore()]),
    cond('isA', { type: 'variable', variableName: 'x', operator: '==', value: 'a' }, 'wasA', 'wasB'),
    end('wasA'), end('wasB'),
  ]);

  it('are not merged: both outcomes of the restore are played', () => {
    const beats = played(s());
    expect(beats.has('wasA')).toBe(true);
    expect(beats.has('wasB')).toBe(true);
    expect(endings(s())).toEqual(['wasA', 'wasB']);
  });

  it('the state hash tells them apart, and is unchanged without snapshots', () => {
    const plain = { variables: new Map([['x', 'z']]), counters: new Map(), inventory: new Map(), visitedBeats: new Set<string>() } as any;
    const snap = (x: string) => ({ variables: new Map([['x', x]]), counters: new Map(), inventory: new Map(), visitedBeats: new Set<string>() });
    const withA = { ...plain, snapshots: new Map([['s', snap('a')]]) };
    const withB = { ...plain, snapshots: new Map([['s', snap('b')]]) };
    expect(hashState(withA)).not.toBe(hashState(withB));
    expect(hashState(plain)).toBe('v:x=z');
  });
});

describe('happened but forgotten', () => {
  // The second lap is the first one again, except that 'rewind' happened
  // and is no longer remembered.
  const loop = () => story([
    info('start', 'room', [save]),
    info('room', 'gate'),
    cond('gate', { type: 'visitedBeat', beatId: 'rewind', memory: 'forgotten' }, 'dejavu', 'rewind'),
    info('rewind', 'room', [restore(['experience'])]),
    end('dejavu'),
  ]);

  it('the lap after the restore is played, and reaches what only it can', () => {
    expect(played(loop()).has('dejavu')).toBe(true);
    expect(endings(loop())).toEqual(['dejavu']);
  });

  it('the ranges do not rule it out', () => {
    expect(new StateSimulationAnalyzer(loop()).counterRanges()!.reached.has('dejavu')).toBe(true);
  });

  it("'actual' is true for a forgotten beat, the plain check is not", () => {
    const s = (memory?: string) => story([
      info('start', 'attic', [save]),
      info('attic', 'gate', [restore(['experience'])]),
      cond('gate', { type: 'visitedBeat', beatId: 'attic', ...(memory ? { memory } : {}) }, 'yes', 'no'),
      end('yes'), end('no'),
    ]);
    expect(endings(s())).toEqual(['no']);
    expect(endings(s('actual'))).toEqual(['yes']);
    expect(endings(s('forgotten'))).toEqual(['yes']);
  });
});

describe('a counter a restore puts back', () => {
  // n only ever goes up by its own changes; the restore takes it back to 0.
  const s = () => story([
    info('start', 'work', [save]),
    info('work', 'enough', [{ type: 'incrementCounter', target: 'n', value: 1 }]),
    cond('enough', { type: 'counter', variableName: 'n', operator: '>=', value: 3 }, 'rewind', 'work'),
    info('rewind', 'low', [restore(['counters'])]),
    cond('low', { type: 'counter', variableName: 'n', operator: '<', value: 1 }, 'backToZero', 'stillHigh'),
    end('backToZero'), end('stillHigh'),
  ]);

  it('is played with its restored value', () => {
    const beats = played(s());
    expect(beats.has('backToZero')).toBe(true);
    expect(beats.has('stillHigh')).toBe(false);
  });

  it('the ranges do not call the low branch unreachable', () => {
    expect(new StateSimulationAnalyzer(s()).counterRanges()!.reached.has('backToZero')).toBe(true);
  });
});

describe('a time loop', () => {
  // Every lap restores everything but the lap count, which is kept.
  const loop = (kept: boolean) => story([
    info('start', 'lap', [save]),
    info('lap', 'out?', [{ type: 'incrementCounter', target: 'laps', value: 1 }, setFlag]),
    cond('out?', { type: 'counter', variableName: 'laps', operator: '>=', value: 3 }, 'free', 'again'),
    info('again', 'lap', [restore()]),
    end('free'),
  ], kept ? { counters: [{ name: 'laps', keepOnRestore: true }] } : undefined);

  it('with the lap counter kept, the way out is found', () => {
    expect(played(loop(true)).has('free')).toBe(true);
    expect(endings(loop(true))).toEqual(['free']);
  });

  it('without it, the loop never ends, and the analysis still does', () => {
    const analyzer = new StateSimulationAnalyzer(loop(false));
    expect(analyzer.exploreSituations().perBeat.has('free')).toBe(false);
    expect(endings(loop(false))).toEqual([]);
  });
});

describe('story warnings about snapshots', () => {
  const warningsOf = async (s: Story) => {
    const { detectStoryWarnings } = await import('../../src/analysis/StoryWarnings');
    return detectStoryWarnings({ story: s, paths: new StateSimulationAnalyzer(s).analyzeRaw() });
  };

  it('names a restore of a snapshot no beat saves', async () => {
    const s = story([
      info('start', 'back', [{ type: 'saveSnapshot', target: 'loopStart' }]),
      info('back', 'e', [{ type: 'restoreSnapshot', target: 'loopstart' }]),
      end('e'),
    ]);
    const w = (await warningsOf(s)).filter((x) => x.code === 'snapshot-never-saved');
    expect(w).toHaveLength(1);
    expect(w[0].beatId).toBe('back');
    expect(w[0].message).toContain('"loopstart"');
    expect(w[0].message).toContain('"loopStart"');
  });

  it('says nothing when the name is saved', async () => {
    const s = story([info('start', 'back', [save]), info('back', 'e', [restore()]), end('e')]);
    expect((await warningsOf(s)).some((x) => x.code === 'snapshot-never-saved')).toBe(false);
  });

  it('notes a forgotten-visit check in a story that never forgets', async () => {
    const gate = cond('gate', { type: 'visitedBeat', beatId: 'start', memory: 'forgotten' }, 'y', 'n');
    const never = story([info('start', 'gate'), gate, end('y'), end('n')]);
    expect((await warningsOf(never)).filter((x) => x.code === 'memory-never-differs')).toHaveLength(1);
    const forgets = story([info('start', 'mid', [save]), info('mid', 'gate', [restore(['experience'])]), gate, end('y'), end('n')]);
    expect((await warningsOf(forgets)).some((x) => x.code === 'memory-never-differs')).toBe(false);
  });

  it("a snapshot's name is not taken for a variable a condition reads", async () => {
    // 'flag' is read and never set; a snapshot called 'flag' must not count as setting it.
    const s = story([
      info('start', 'check', [{ type: 'saveSnapshot', target: 'flag' }, { type: 'restoreSnapshot', target: 'flag' }]),
      cond('check', flagIsSet, 'yes', 'no'), end('yes'), end('no'),
    ]);
    expect(endings(s)).toEqual(['no']);
  });
});

describe('what a restoring step shows in the path tree', () => {
  it('is marked as a restore, and a variable that went away reads "unset"', async () => {
    const { buildPathTree, RESTORED_STATE_EFFECT } = await import('../../src/analysis/PathTree');
    const s = story([
      info('start', 'act', [save]),
      info('act', 'back', [setFlag]),
      { id: 'back', type: 'multiChoice', parameters: { question: 'q', choices: [
        { id: 'r', text: 'Rewind', target: 'e1', effects: [restore()] },
        { id: 'k', text: 'Keep going', target: 'e2' },
      ] } },
      end('e1'), end('e2'),
    ]);
    const tree: any = buildPathTree(new StateSimulationAnalyzer(s).analyzeRaw(), s);
    const all: string[] = [];
    const seen = new Set<any>();
    const walk = (o: any) => {
      if (!o || typeof o !== 'object' || seen.has(o)) return;
      seen.add(o);
      if (Array.isArray(o.stateEffects)) all.push(...o.stateEffects);
      for (const v of Array.isArray(o) ? o : Object.values(o)) walk(v);
    };
    walk(tree.root);
    expect(all).toContain(RESTORED_STATE_EFFECT);
    expect(all).toContain('flag unset');
  });
});
