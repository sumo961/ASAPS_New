/**
 * Story counters: a starting value (Story Data ▸ Counters ▸ "Starts at",
 * settings.counters[].initialValue), and `${name}` in text for a counter
 * nothing has changed yet (2026-12-08). An untouched story counter read 0
 * in a condition but showed as the raw placeholder in text.
 */
import { describe, it, expect } from 'vitest';
import { Story } from '../../src/engine/Story';
import { StoryContext } from '../../src/engine/StoryContext';
import { StateSimulationAnalyzer } from '../../src/analysis/StateSimulationAnalyzer';
import { storyCounterNamesUsed } from '../../src/utils/storyCounters';
import { createTestBeat } from '../test-utils';

const info = (id: string, to: string | null, text: string, effects?: any[]) =>
  ({ id, name: id, type: 'infoText', parameters: { text }, connections: to ? [{ targetId: to, ...(effects ? { effects } : {}) }] : [] });

function build(beats: any[], settings: any = {}, characters?: any[]) {
  const story = new Story({ title: 'T', author: 'T', firstBeatId: beats[0].id });
  story.setSettings(settings);
  for (const b of beats) story.addBeat(createTestBeat(b));
  if (characters) (story as any).getCharacters = () => characters;
  return { story, ctx: new StoryContext(undefined, story) };
}
const shown = (story: Story, ctx: StoryContext, id: string) => (story.getBeat(id) as any).processText((story.getBeat(id) as any).getParameters().text, ctx);

describe('a story counter\'s starting value', () => {
  const beats = () => [
    info('a', 'b', 'Lives: ${lives}. Score: ${score}. Typo: ${scroe}.', [{ type: 'incrementCounter', target: 'score', value: 2 }]),
    info('b', 'a', 'Lives: ${lives}.', [{ type: 'incrementCounter', target: 'lives', value: -1 }]),
  ];

  it('is there from the start, in conditions and in text', () => {
    const { story, ctx } = build(beats(), { counters: [{ name: 'lives', initialValue: 5 }] });
    expect(ctx.getCounter('lives')).toBe(5);
    expect(ctx.checkCondition({ type: 'counter', variableName: 'lives', operator: '>=', value: 5 } as any)).toBe(true);
    expect(shown(story, ctx, 'a')).toBe('Lives: 5. Score: 0. Typo: ${scroe}.');
  });

  it('a counter the story uses shows 0 until something changes it; a name no beat uses stays as written', () => {
    const { story, ctx } = build(beats());
    expect(shown(story, ctx, 'a')).toBe('Lives: 0. Score: 0. Typo: ${scroe}.');
    ctx.applyEffect({ type: 'incrementCounter', target: 'score', value: 2 });
    expect(shown(story, ctx, 'a')).toBe('Lives: 0. Score: 2. Typo: ${scroe}.');
  });

  it('a counter only listed in Story Data shows its start too', () => {
    const { story, ctx } = build([info('a', null, 'Gold: ${gold}. Debt: ${debt}.')], { counters: [{ name: 'gold', initialValue: 12 }, { name: 'debt', keepOnRestore: true }] });
    expect(shown(story, ctx, 'a')).toBe('Gold: 12. Debt: 0.');
  });

  it('comes back after a reset, full or of the counters alone', () => {
    const { ctx } = build(beats(), { counters: [{ name: 'lives', initialValue: 5 }] });
    ctx.setCounter('lives', 1);
    ctx.reset();
    expect(ctx.getCounter('lives')).toBe(5);
    ctx.setCounter('lives', 2);
    ctx.selectiveReset({ counters: true } as any);
    expect(ctx.getCounter('lives')).toBe(5);
  });

  it('a snapshot taken before any change holds it, and a restore brings it back', () => {
    const { story, ctx } = build(beats(), { counters: [{ name: 'lives', initialValue: 5 }] });
    ctx.applyEffect({ type: 'saveSnapshot', target: 'top' });
    ctx.setCounter('lives', 1);
    ctx.applyEffect({ type: 'incrementCounter', target: 'score', value: 2 });
    ctx.applyEffect({ type: 'restoreSnapshot', target: 'top' });
    expect(ctx.getCounter('lives')).toBe(5);
    // Not stored when the snapshot was taken: back to "nothing changed it", shown as 0.
    expect(shown(story, ctx, 'a')).toBe('Lives: 5. Score: 0. Typo: ${scroe}.');
  });

  it('leaves a name one character owns to that character\'s counter', () => {
    const { ctx } = build(beats(), { counters: [{ name: 'lives', initialValue: 5 }] }, [{ id: 'char_a', name: 'a', counters: [{ name: 'lives', value: 3 }] }]);
    expect(ctx.getCounter('lives')).toBe(3);
  });

  it('ignores a start that is not a number', () => {
    const { ctx } = build(beats(), { counters: [{ name: 'lives', initialValue: 'many' }, { name: 'score' }] });
    expect(ctx.hasCounter('lives')).toBe(false);
    expect(ctx.getCounter('lives')).toBe(0);
  });

  it('a saved game keeps the saved value, not the start', () => {
    const { story, ctx } = build(beats(), { counters: [{ name: 'lives', initialValue: 5 }] });
    ctx.setCounter('lives', 2);
    const loaded = new StoryContext(undefined, story);
    loaded.loadFromSerialized(ctx.serialize());
    expect(loaded.getCounter('lives')).toBe(2);
  });
});

describe('the debug tools start a story counter where the story does', () => {
  const gated = (start?: number) => {
    const story = new Story({ title: 'T', author: 'T', firstBeatId: 'start' });
    story.setSettings(start === undefined ? {} : { counters: [{ name: 'lives', initialValue: start }] });
    story.addBeat(createTestBeat({ id: 'start', name: 'start', type: 'multiChoice', parameters: { question: '?', choices: [
      { id: 'c1', text: 'Risk it', target: 'vault', conditions: [{ type: 'counter', variableName: 'lives', operator: '>=', value: 3 }] },
      { id: 'c2', text: 'Leave', target: 'end' },
    ] } } as any));
    story.addBeat(createTestBeat({ id: 'vault', name: 'vault', type: 'infoText', parameters: { text: 'v' }, connections: [{ targetId: 'end' }] } as any));
    story.addBeat(createTestBeat({ id: 'end', name: 'end', type: 'endScreen', parameters: { message: 'e' } } as any));
    return story;
  };
  const reached = (story: Story) => new Set(new StateSimulationAnalyzer(story).analyzeRaw().flatMap((p) => p.steps.map((s) => s.beatId)));

  it('a gate the start value meets is open', () => {
    expect(reached(gated(5)).has('vault')).toBe(true);
  });
  it('and shut without it', () => {
    expect(reached(gated()).has('vault')).toBe(false);
    expect(reached(gated(2)).has('vault')).toBe(false);
  });
});

describe('storyCounterNamesUsed', () => {
  it('finds counters in effects, conditions, Set Counter beats, Condition Checks and inputs', () => {
    const names = storyCounterNamesUsed([
      { id: 'a', type: 'infoText', parameters: {}, connections: [{ targetId: 'b', effects: [{ type: 'incrementCounter', target: 'score' }, { type: 'setVariable', target: 'door' }] }] },
      { id: 'b', type: 'multiChoice', parameters: { choices: [{ conditions: [{ type: 'counter', variableName: 'gold' }, { type: 'counterCompare', counter1: 'x', counter2: 'y' }] }] } },
      { id: 'c', type: 'setVariable', parameters: { type: 'counter', name: 'days' } },
      { id: 'd', type: 'conditionBeat', parameters: { conditionType: 'counter', variableName: 'heat' } },
      { id: 'e', type: 'inputText', parameters: { counter: 'guesses' } },
      { id: 'f', type: 'setVariable', parameters: { type: 'variable', name: 'notACounter' } },
    ]);
    expect([...names].sort()).toEqual(['days', 'gold', 'guesses', 'heat', 'score', 'x', 'y']);
  });
});
