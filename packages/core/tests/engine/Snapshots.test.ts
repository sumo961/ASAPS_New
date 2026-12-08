/**
 * saveSnapshot / restoreSnapshot: the whole story state kept under a name
 * and brought back whole or in parts, for time loops and paradoxes. The
 * story keeps two records: what it REMEMBERS (rewound with the 'experience'
 * part; conditions and AI beats read it) and what really HAPPENED (never
 * rewound).
 */
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { Story } from '../../src/engine/Story';
import { StoryContext } from '../../src/engine/StoryContext';
import { SNAPSHOT_PARTS } from '../../src/types';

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

const mara = {
  id: 'char_mara', name: 'mara', displayName: 'Mara',
  initialMood: { valence: 0, arousal: 0 },
  counters: [
    { name: 'trust', value: 0 },
    { name: 'loops', value: 0, keepOnRestore: true },
  ],
  variants: [{ id: 'bitter', name: 'Bitter', initialMood: { valence: -0.5, arousal: 0.3 } }],
};
const odo = { id: 'char_odo', name: 'odo', displayName: 'Odo', initialMood: { valence: 0, arousal: 0 } };

function context() {
  const story = new Story();
  story.setSettings({
    variables: [
      { name: 'door', type: 'string', defaultValue: 'closed' },
      { name: 'knowsCode', type: 'boolean', defaultValue: false, keepOnRestore: true },
    ],
    counters: [{ name: 'jumps', keepOnRestore: true }],
    roles: [{ id: 'guide', name: 'Guide', candidates: ['char_mara', 'char_odo'], defaultHolder: 'char_mara' }],
  } as any);
  story.setCharacters([mara, odo] as any);
  return new StoryContext(undefined, story);
}

const visited = (ctx: StoryContext, beatId: string, memory?: string) =>
  ctx.checkCondition({ type: 'visitedBeat', beatId, ...(memory ? { memory } : {}) } as any);

describe('saveSnapshot / restoreSnapshot', () => {
  it('brings back variables, counters, items, feelings, variant, role and clock', () => {
    const ctx = context();
    ctx.setCounter('fuel', 5);
    ctx.setCharacterCounter('char_mara', 'trust', 2);
    ctx.addToInventory('key');
    ctx.setFictionalTime({ year: 2031, month: 3, day: 4, hour: 9, minute: 0 } as any);
    ctx.saveSnapshot('tuesday');

    ctx.setVariable('door', 'open');
    ctx.setCounter('fuel', 1);
    ctx.setCharacterCounter('char_mara', 'trust', 9);
    ctx.addToInventory('map');
    ctx.nudgeCharacterMood('char_mara', -0.6, 0);
    ctx.setActiveCharacterVariant('char_mara', 'bitter', { seedAffect: true, mode: 'shift' });
    ctx.castRole('guide', 'char_odo');
    ctx.setFictionalTime({ year: 2031, month: 3, day: 9, hour: 9, minute: 0 } as any);

    expect(ctx.restoreSnapshot('tuesday')).toBe(true);

    expect(ctx.getVariable('door')).toBe('closed');
    expect(ctx.getCounter('fuel')).toBe(5);
    expect(ctx.getCharacterCounter('char_mara', 'trust')).toBe(2);
    expect(ctx.hasInInventory('key')).toBe(true);
    expect(ctx.hasInInventory('map')).toBe(false);
    expect(ctx.getCharacterMood('char_mara').valence).toBe(0);
    expect(ctx.getActiveCharacterVariant('char_mara')).toBeFalsy();
    expect(ctx.getRoleHolder('guide')).toBe('char_mara');
    expect(ctx.getFictionalTime()?.day).toBe(4);
  });

  it('restores only the parts asked for', () => {
    const ctx = context();
    ctx.setCounter('fuel', 5);
    ctx.saveSnapshot('s');
    ctx.setVariable('door', 'open');
    ctx.setCounter('fuel', 1);
    ctx.addToInventory('map');

    ctx.restoreSnapshot('s', { parts: ['counters'] });

    expect(ctx.getCounter('fuel')).toBe(5);
    expect(ctx.getVariable('door')).toBe('open');
    expect(ctx.hasInInventory('map')).toBe(true);
  });

  it('variables and counters marked keepOnRestore survive: what the traveller still knows', () => {
    const ctx = context();
    ctx.saveSnapshot('start');
    ctx.setVariable('knowsCode', true);
    ctx.setVariable('door', 'open');
    ctx.setCharacterCounter('char_mara', 'loops', 3);
    ctx.setCharacterCounter('char_mara', 'trust', 4);

    ctx.restoreSnapshot('start');

    expect(ctx.getVariable('knowsCode')).toBe(true);
    expect(ctx.getVariable('door')).toBe('closed');
    expect(ctx.getCharacterCounter('char_mara', 'loops')).toBe(3);
    expect(ctx.getCharacterCounter('char_mara', 'trust')).toBe(0);
  });

  it('a story-wide counter marked keepOnRestore in settings.counters survives', () => {
    const ctx = context();
    ctx.saveSnapshot('start');
    ctx.setCounter('jumps', 2);
    ctx.setCounter('fuel', 7);
    ctx.restoreSnapshot('start');
    expect(ctx.getCounter('jumps')).toBe(2);
    expect(ctx.getCounter('fuel')).toBe(0);
  });

  it('the characters part can be limited to one character', () => {
    const ctx = context();
    ctx.saveSnapshot('s');
    ctx.nudgeCharacterMood('char_mara', -0.6, 0);
    ctx.nudgeCharacterMood('char_odo', 0.4, 0);

    ctx.restoreSnapshot('s', { parts: ['characters'], character: 'char_mara' });

    expect(ctx.getCharacterMood('char_mara').valence).toBe(0);     // forgot
    expect(ctx.getCharacterMood('char_odo').valence).toBeCloseTo(0.4); // remembers
  });

  it('saving under the same name replaces the snapshot', () => {
    const ctx = context();
    ctx.setCounter('fuel', 5);
    ctx.saveSnapshot('loop');
    ctx.setCounter('fuel', 3);
    ctx.saveSnapshot('loop');
    ctx.setCounter('fuel', 0);
    ctx.restoreSnapshot('loop');
    expect(ctx.getCounter('fuel')).toBe(3);
  });

  it('restoring a name that was never saved changes nothing', () => {
    const ctx = context();
    ctx.setVariable('door', 'open');
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    expect(ctx.restoreSnapshot('nope')).toBe(false);
    expect(ctx.getVariable('door')).toBe('open');
    expect(ctx.getSnapshotRestores()).toEqual([]);
    warn.mockRestore();
  });

  it('does not move the player', () => {
    const ctx = context();
    ctx.setCurrentBeatId('a');
    ctx.saveSnapshot('s');
    ctx.setCurrentBeatId('b');
    ctx.restoreSnapshot('s');
    expect(ctx.getCurrentBeatId()).toBe('b');
  });

  it('works as effects, with target = the snapshot name', () => {
    const ctx = context();
    ctx.applyEffect({ type: 'saveSnapshot', target: 's' });
    ctx.setVariable('door', 'open');
    ctx.addToInventory('map');
    ctx.applyEffect({ type: 'restoreSnapshot', target: 's', parts: ['variables'] });
    expect(ctx.getVariable('door')).toBe('closed');
    expect(ctx.hasInInventory('map')).toBe(true);
  });

  it('unknown part names are ignored; none left means all parts', () => {
    const ctx = context();
    ctx.saveSnapshot('s');
    ctx.setVariable('door', 'open');
    ctx.restoreSnapshot('s', { parts: ['nonsense' as any] });
    expect(ctx.getVariable('door')).toBe('closed');
    expect(ctx.getSnapshotRestores()[0].parts).toEqual([...SNAPSHOT_PARTS]);
  });
});

describe('remembered and actual history', () => {
  it("restoring 'experience' makes the story forget, while the record keeps what happened", () => {
    const ctx = context();
    ctx.markBeatVisited('hall');
    ctx.saveSnapshot('s');
    ctx.markBeatVisited('vault');
    ctx.recordChoice({ beatId: 'vault', beatName: 'Vault', beatType: 'dialogTree', choiceText: 'Open it' } as any);
    ctx.markChoiceVisited('vault', 'c1');

    ctx.restoreSnapshot('s', { parts: ['experience'] });

    expect(visited(ctx, 'hall')).toBe(true);
    expect(visited(ctx, 'vault')).toBe(false);
    expect(visited(ctx, 'vault', 'actual')).toBe(true);
    expect(visited(ctx, 'vault', 'forgotten')).toBe(true);   // déjà vu
    expect(visited(ctx, 'hall', 'forgotten')).toBe(false);   // remembered
    expect(visited(ctx, 'cellar', 'forgotten')).toBe(false); // never happened
    expect(ctx.getHistory()).toEqual(['hall']);
    expect(ctx.getChoiceHistory()).toEqual([]);
    expect(ctx.getVisitedChoicesForBeat('vault')).toEqual([]);
    expect(ctx.getActualHistory()).toEqual(['hall', 'vault']);
    expect(ctx.getActualChoiceHistory().map(c => c.choiceText)).toEqual(['Open it']);
  });

  it('a Condition beat keeps the memory option through its parameters', async () => {
    const { ConditionBeat } = await import('../../src/beats/ConditionBeat');
    const beat = new ConditionBeat({
      id: 'c', name: 'Deja vu?', type: 'conditionBeat', conditionType: 'visitedBeat',
      parameters: { condition: { type: 'visitedBeat', beatId: 'vault', memory: 'forgotten' }, trueTarget: 'y', falseTarget: 'n' },
    } as any);
    expect((beat as any).condition.memory).toBe('forgotten');
    const again = new ConditionBeat({ id: 'c', name: 'Deja vu?', type: 'conditionBeat', parameters: beat.getParameters() } as any);
    expect((again as any).condition.memory).toBe('forgotten');

    const ctx = context();
    ctx.saveSnapshot('s');
    ctx.markBeatVisited('vault');
    expect(ctx.checkCondition((beat as any).condition)).toBe(false);
    ctx.restoreSnapshot('s', { parts: ['experience'] });
    expect(ctx.checkCondition((beat as any).condition)).toBe(true);
  });

  it('a beat visited again after the restore is remembered again', () => {
    const ctx = context();
    ctx.saveSnapshot('s');
    ctx.markBeatVisited('vault');
    ctx.restoreSnapshot('s');
    ctx.markBeatVisited('vault');
    expect(visited(ctx, 'vault')).toBe(true);
    expect(visited(ctx, 'vault', 'forgotten')).toBe(false);
    expect(ctx.getActualHistory()).toEqual(['vault', 'vault']);
  });

  it('without the experience part nothing is forgotten', () => {
    const ctx = context();
    ctx.saveSnapshot('s');
    ctx.markBeatVisited('vault');
    ctx.restoreSnapshot('s', { parts: ['variables', 'counters'] });
    expect(visited(ctx, 'vault')).toBe(true);
    expect(visited(ctx, 'vault', 'forgotten')).toBe(false);
  });

  it('conversations: the story forgets the lines, the message history keeps them', () => {
    const ctx = context();
    ctx.recordConversationLine('talk', { speaker: 'Mara', text: 'Hello.' } as any);
    ctx.saveSnapshot('s');
    ctx.recordConversationLine('talk', { speaker: 'Mara', text: 'I never told you this.' } as any);
    ctx.recordConversationLine('later', { speaker: 'Odo', text: 'Psst.' } as any);

    ctx.restoreSnapshot('s', { parts: ['experience'] });

    const remembered = ctx.getRememberedConversations();
    expect(remembered.map(c => c.beatId)).toEqual(['talk']);
    expect(remembered[0].lines.map(l => l.text)).toEqual(['Hello.']);
    const read = ctx.getConversations();
    expect(read.find(c => c.beatId === 'talk')!.lines).toHaveLength(2);
    expect(read.some(c => c.beatId === 'later')).toBe(true);

    // A line said after the restore is remembered again.
    ctx.recordConversationLine('talk', { speaker: 'Mara', text: 'Hello again.' } as any);
    expect(ctx.getRememberedConversations()[0].lines.map(l => l.text)).toEqual(['Hello.', 'Hello again.']);

    const loaded = context();
    loaded.loadFromSerialized(JSON.parse(JSON.stringify(ctx.serialize())));
    expect(loaded.getRememberedConversations()[0].lines).toHaveLength(2);
    expect(loaded.getConversations().find(c => c.beatId === 'talk')!.lines).toHaveLength(3);
  });

  it('every restore is recorded, with where in the actual history it ran', () => {
    const ctx = context();
    ctx.saveSnapshot('s');
    ctx.markBeatVisited('a');
    ctx.markBeatVisited('b');
    ctx.restoreSnapshot('s', { parts: ['experience', 'variables'] });
    const [r] = ctx.getSnapshotRestores();
    expect(r.name).toBe('s');
    expect(r.parts).toEqual(['variables', 'experience']);
    expect(r.at).toBe(2);
    expect(ctx.getTimeline().some(e => e.type === 'state-change' && /restored snapshot "s"/.test(e.stateChange || ''))).toBe(true);
  });
});

describe('timers in a snapshot', () => {
  it('a running timer comes back with the time it had left', () => {
    const ctx = context();
    ctx.setTimer('bomb', 120, 'boom');
    vi.advanceTimersByTime(50_000);
    expect(ctx.getTimer('bomb')).toBe(70);
    ctx.saveSnapshot('mid');
    vi.advanceTimersByTime(60_000);
    expect(ctx.getTimer('bomb')).toBe(10);

    ctx.restoreSnapshot('mid');

    expect(ctx.getTimer('bomb')).toBe(70);
    expect(ctx.getTimerTarget('bomb')).toBe('boom');
    vi.advanceTimersByTime(5_000);
    expect(ctx.getTimer('bomb')).toBe(65);
  });

  it('comes back after it ran out, and expires again at the same target', () => {
    const ctx = context();
    const expired = vi.fn();
    ctx.on('timerExpired', expired);
    ctx.setTimer('bomb', 10, 'boom');
    ctx.saveSnapshot('top');
    vi.advanceTimersByTime(10_000);
    expect(expired).toHaveBeenCalledTimes(1);

    ctx.restoreSnapshot('top', { parts: ['timers'] });
    vi.advanceTimersByTime(10_000);

    expect(expired).toHaveBeenCalledTimes(2);
    expect(expired.mock.calls[1][0]).toMatchObject({ name: 'bomb', targetBeat: 'boom' });
  });

  it('a timer that was not running at the snapshot is stopped by a restore of timers', () => {
    const ctx = context();
    ctx.saveSnapshot('calm');
    ctx.setTimer('bomb', 120, 'boom');
    ctx.restoreSnapshot('calm', { parts: ['timers'] });
    expect(ctx.getTimerManager().hasTimer('bomb')).toBe(false);
  });

  it("a beat's own auto-advance countdown is not part of a snapshot", () => {
    const ctx = context();
    const expired = vi.fn();
    ctx.on('timerExpired', expired);
    // As Beat.onEnter: the countdown of the beat on screen, in the same manager.
    ctx.getTimerManager().startTimer('defaultTarget_hall', 30, 'next');
    ctx.setTimer('bomb', 120, 'boom');
    ctx.saveSnapshot('s');
    ctx.getTimerManager().stopTimer('defaultTarget_hall'); // the player left the hall
    ctx.getTimerManager().startTimer('defaultTarget_vault', 30, 'onward');

    ctx.restoreSnapshot('s', { parts: ['timers'] });

    expect(ctx.getTimerManager().hasTimer('defaultTarget_hall')).toBe(false);  // not brought back
    expect(ctx.getTimerManager().hasTimer('defaultTarget_vault')).toBe(true);  // not stopped
    expect(ctx.getTimerManager().hasTimer('bomb')).toBe(true);
  });

  it('timers keep running when the part is not restored', () => {
    const ctx = context();
    ctx.saveSnapshot('calm');
    ctx.setTimer('bomb', 120, 'boom');
    ctx.restoreSnapshot('calm', { parts: ['variables'] });
    expect(ctx.getTimerManager().hasTimer('bomb')).toBe(true);
  });
});

describe('snapshots in a save game', () => {
  it('survive serialize / load, with both histories', () => {
    const ctx = context();
    ctx.markBeatVisited('hall');
    ctx.setCounter('fuel', 5);
    ctx.saveSnapshot('s');
    ctx.markBeatVisited('vault');
    ctx.setCounter('fuel', 1);
    ctx.restoreSnapshot('s', { parts: ['experience'] });

    const saved = JSON.parse(JSON.stringify(ctx.serialize()));
    const loaded = context();
    loaded.loadFromSerialized(saved);

    expect(loaded.getActualHistory()).toEqual(['hall', 'vault']);
    expect(loaded.getHistory()).toEqual(['hall']);
    expect(visited(loaded, 'vault', 'forgotten')).toBe(true);
    expect(loaded.getSnapshotRestores()).toHaveLength(1);
    loaded.restoreSnapshot('s', { parts: ['counters'] });
    expect(loaded.getCounter('fuel')).toBe(5);
  });

  it('a save from before snapshots loads with the actual record equal to the remembered one', () => {
    const ctx = context();
    ctx.markBeatVisited('hall');
    ctx.recordChoice({ beatId: 'hall', beatName: 'Hall', beatType: 'dialogTree', choiceText: 'Go' } as any);
    const saved: any = JSON.parse(JSON.stringify(ctx.serialize()));
    ctx.recordConversationLine('hall', { speaker: 'Mara', text: 'Hello.' } as any);
    const saved2: any = JSON.parse(JSON.stringify(ctx.serialize()));
    Object.assign(saved, { conversations: saved2.conversations });
    delete saved.snapshots; delete saved.actualHistory; delete saved.actualChoiceHistory; delete saved.snapshotRestores;
    delete saved.rememberedConversations;

    const loaded = context();
    loaded.loadFromSerialized(saved);

    expect(loaded.getActualHistory()).toEqual(['hall']);
    expect(loaded.getActualChoiceHistory().map(c => c.choiceText)).toEqual(['Go']);
    expect(loaded.getSnapshotNames()).toEqual([]);
    expect(visited(loaded, 'hall', 'forgotten')).toBe(false);
    expect(loaded.getRememberedConversations()[0].lines.map(l => l.text)).toEqual(['Hello.']);
  });

  it('a fresh start forgets snapshots and both histories', () => {
    const ctx = context();
    ctx.markBeatVisited('hall');
    ctx.saveSnapshot('s');
    ctx.reset();
    expect(ctx.getSnapshotNames()).toEqual([]);
    expect(ctx.getActualHistory()).toEqual([]);
    expect(visited(ctx, 'hall', 'actual')).toBe(false);
  });
});
