/**
 * A generated Set Variable beat that sets the story clock (type
 * fictionalTime) has no name and no counter. The import step gave it the
 * name "variable" and an empty value with a "missing name" warning, and
 * turned one whose operation was "subtract" into a counter (seen in a real
 * generation run, 2026-12-09).
 */
import { describe, it, expect, vi, beforeAll, afterAll } from 'vitest';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { AIService } from '../AIService';
import { AIValidator } from '../AIValidator';

const clock = (parameters: Record<string, unknown>) =>
  ({ id: 'beat_clock', name: 'Clock', type: 'setVariable', parameters: { type: 'fictionalTime', ...parameters }, connections: [] });
const transform = (beat: unknown) => (new AIService({ validateSchema: false }) as any).transformBeatFormat(beat);

// The real schema, not whatever a running API server on :3001 happens to serve.
const schemaText = readFileSync(resolve(__dirname, '../../../../../beat-definitions/core-beats.json'), 'utf-8');
const realFetch = global.fetch;
beforeAll(() => { global.fetch = vi.fn(async () => new Response(schemaText, { status: 200 })) as any; });
afterAll(() => { global.fetch = realFetch; });

describe('importing a beat that sets the story clock', () => {
  it('adds no name and no value, and does not warn', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    const out = transform(clock({ operation: 'set', timeYear: 2024, timeMonth: 3, timeDay: 2, timeHour: 3, timeMinute: 0 }));
    expect(out.parameters.type).toBe('fictionalTime');
    expect(out.parameters).not.toHaveProperty('name');
    expect(out.parameters).not.toHaveProperty('value');
    expect(warn.mock.calls.flat().join(' ')).not.toMatch(/missing/);
    warn.mockRestore();
  });

  it('keeps "subtract" a clock operation', () => {
    const out = transform(clock({ operation: 'subtract', value: 20, timeUnit: 'minutes' }));
    expect(out.parameters).toMatchObject({ type: 'fictionalTime', operation: 'subtract', value: 20, timeUnit: 'minutes' });
  });

  it('a counter beat without a name still gets one, and its warning', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    const out = transform({ id: 'b', name: 'b', type: 'setVariable', parameters: { type: 'counter', operation: 'add', value: 1 }, connections: [] });
    expect(out.parameters.name).toBe('counter');
    expect(warn.mock.calls.flat().join(' ')).toMatch(/missing variable\/counter name/);
    warn.mockRestore();
  });

  it('the validator asks a clock beat for neither', async () => {
    const result = await new AIValidator().validateBeat(clock({ operation: 'advance', value: 40, timeUnit: 'minutes' }) as any);
    expect(result.warnings.join(' ')).not.toMatch(/SetVariable missing/);
    expect(result.errors.map((e: any) => e.message).join(' ')).not.toMatch(/Required parameter '(name|value)'/);
  });

  it('the validator still asks a variable beat for its name', async () => {
    const result = await new AIValidator().validateBeat({ id: 'b', name: 'b', type: 'setVariable', parameters: { type: 'variable' }, connections: [] } as any);
    expect(result.errors.map((e: any) => e.message).join(' ')).toMatch(/Required parameter 'name'/);
  });
});
