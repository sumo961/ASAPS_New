/**
 * A generated story's snapshot fields survive the normalize pipeline
 * (2026-12-08): a restore's `parts` and `character`, a visited check's
 * `memory` (flattened from a conditionBeat's condition object, and on a
 * choice's conditions), and the keepOnRestore marks.
 */
import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { normalizeStory } from '../../src/normalize';

const schema = JSON.parse(readFileSync(resolve(__dirname, '../../../../beat-definitions/core-beats.json'), 'utf8'));

describe('snapshot fields through the normalize pipeline', () => {
  const story = () => ({
    metadata: { title: 'T', author: 'T', firstBeatId: 'a' },
    variables: [{ name: 'knowsCode', initialValue: false, keepOnRestore: true }],
    storyCounters: [{ name: 'loops', keepOnRestore: true }, { name: 'lives', initialValue: 5 }],
    characters: [{ id: 'char_mara', name: 'mara', displayName: 'Mara', counters: [{ name: 'nerve', displayName: 'Nerve', value: 3, keepOnRestore: true }] }],
    beats: [
      { id: 'a', name: 'A', type: 'infoText', parameters: { text: 'a' }, connections: [{ targetId: 'c', effects: [{ type: 'saveSnapshot', target: 'top' }] }] },
      { id: 'c', name: 'C', type: 'conditionBeat', parameters: { condition: { type: 'visitedBeat', beatId: 'b', memory: 'forgotten' }, trueTarget: 'm', falseTarget: 'm' } },
      { id: 'm', name: 'M', type: 'multiChoice', parameters: { question: '?', choices: [
        { id: 'x', text: 'Rewind', target: 'a', effects: [{ type: 'restoreSnapshot', target: 'top', parts: ['experience', 'characters'], character: 'char_mara' }] },
        { id: 'y', text: 'Go', target: 'b', conditions: [{ type: 'visitedBeat', beatId: 'b', memory: 'actual' }] },
      ] } },
      { id: 'b', name: 'B', type: 'endScreen', parameters: { message: 'e', showRestart: true, reset: true } },
    ],
  });

  it('keeps them', () => {
    const { story: out } = normalizeStory(story() as any, schema);
    const beat = (id: string) => (out as any).beats.find((b: any) => b.id === id);
    const text = JSON.stringify(out);
    expect(JSON.stringify(beat('a'))).toContain('"saveSnapshot"');
    const restore = beat('m').parameters.choices[0].effects[0];
    expect(restore).toMatchObject({ type: 'restoreSnapshot', target: 'top', parts: ['experience', 'characters'], character: 'char_mara' });
    expect(beat('m').parameters.choices[1].conditions[0].memory).toBe('actual');
    const check = beat('c').parameters;
    expect(check.conditionType).toBe('visitedBeat');
    expect(check.memory ?? check.condition?.memory).toBe('forgotten');
    expect(check.beatId ?? check.condition?.beatId).toBe('b');
    expect((out as any).variables[0].keepOnRestore).toBe(true);
    expect((out as any).characters[0].counters[0].keepOnRestore).toBe(true);
    expect((out as any).storyCounters).toEqual([{ name: 'loops', keepOnRestore: true }, { name: 'lives', initialValue: 5 }]);
  });
});
