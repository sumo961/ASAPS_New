/**
 * The "requires variable" guard on an AI Conversation direction, and its
 * "Is NOT" form (a direction that applies only UNTIL something has happened).
 */
import { describe, it, expect } from 'vitest';
import { AIConversationBeat } from '../../src/beats/AIConversationBeat';
import { buildConversationSystemPrompt } from '../../src/utils/ConversationPromptBuilder';
import type { ConversationDirection } from '../../src/types';

const ctx = (vars: Record<string, unknown>) => ({ getVariable: (n: string) => vars[n] });
const dir = (g: Partial<ConversationDirection>): ConversationDirection => ({
  id: 'd', trigger: { type: 'custom', description: 'x' }, action: { type: 'steer', instruction: 'Back to wings' }, ...g,
});

describe('AIConversationBeat.guardMet', () => {
  it('lets an unguarded direction through', () => {
    expect(AIConversationBeat.guardMet(dir({}), ctx({}))).toBe(true);
  });

  it('"is set" and "equals" as before', () => {
    expect(AIConversationBeat.guardMet(dir({ requiresVariable: 'wings' }), ctx({}))).toBe(false);
    expect(AIConversationBeat.guardMet(dir({ requiresVariable: 'wings' }), ctx({ wings: 'true' }))).toBe(true);
    expect(AIConversationBeat.guardMet(dir({ requiresVariable: 'wings', requiresVariableValue: 'true' }), ctx({ wings: true }))).toBe(true);
    expect(AIConversationBeat.guardMet(dir({ requiresVariable: 'wings', requiresVariableValue: 'true' }), ctx({ wings: 'no' }))).toBe(false);
  });

  it('"is NOT set": applies until the variable is set', () => {
    const d = dir({ requiresVariable: 'wings', requiresVariableNegate: true });
    expect(AIConversationBeat.guardMet(d, ctx({}))).toBe(true);
    expect(AIConversationBeat.guardMet(d, ctx({ wings: false }))).toBe(true);
    expect(AIConversationBeat.guardMet(d, ctx({ wings: 'true' }))).toBe(false);
  });

  it('"is NOT <value>": applies while the variable is unset or has another value', () => {
    const d = dir({ requiresVariable: 'wings', requiresVariableValue: 'true', requiresVariableNegate: true });
    expect(AIConversationBeat.guardMet(d, ctx({}))).toBe(true);
    expect(AIConversationBeat.guardMet(d, ctx({ wings: 'started' }))).toBe(true);
    expect(AIConversationBeat.guardMet(d, ctx({ wings: true }))).toBe(false);
  });

  it('a negate flag without a variable changes nothing', () => {
    expect(AIConversationBeat.guardMet(dir({ requiresVariableNegate: true }), ctx({}))).toBe(true);
  });
});

describe('the "Is NOT" guard in the saved (flat) direction format', () => {
  const make = (directions: any[]) => new AIConversationBeat({
    id: 'c', name: 'c', type: 'aiConversation', parameters: { scenario: 's', npcName: 'Andi', directions },
  } as any);

  it('survives the Properties panel round trip', () => {
    const flat = make([dir({ requiresVariable: 'wings', requiresVariableNegate: true })]).getParameters().directions[0];
    expect(flat.requiresVariable).toBe('wings');
    expect(flat.requiresVariableNegate).toBe(true);
    const back = make([flat]).directions[0];
    expect(back.requiresVariableNegate).toBe(true);
    expect(AIConversationBeat.guardMet(back, ctx({}))).toBe(true);
    expect(AIConversationBeat.guardMet(back, ctx({ wings: 'true' }))).toBe(false);
  });

  it('is off for directions saved before the option existed', () => {
    const flat = make([dir({ requiresVariable: 'wings', requiresVariableValue: 'true' })]).getParameters().directions[0];
    delete flat.requiresVariableNegate;
    const back = make([flat]).directions[0];
    expect(back.requiresVariableNegate).toBeUndefined();
    expect(AIConversationBeat.guardMet(back, ctx({}))).toBe(false);
  });
});

describe('the NPC goals name the inverted guard', () => {
  it('says NOT set / does NOT equal', () => {
    const p = (d: ConversationDirection) => buildConversationSystemPrompt({
      npcName: 'Andi', scenario: 's', playerContext: '', directions: [d], history: [], turnNumber: 1, maxTurns: 10,
    });
    expect(p(dir({ requiresVariable: 'wings', requiresVariableNegate: true }))).toContain('AND variable "wings" is NOT set');
    expect(p(dir({ requiresVariable: 'wings', requiresVariableValue: 'true', requiresVariableNegate: true }))).toContain('AND variable "wings" does NOT equal "true"');
  });
});
