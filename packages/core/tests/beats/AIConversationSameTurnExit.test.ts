/**
 * A direction that only became active through a variable set in this turn
 * may steer in that turn, but cannot end the conversation until the player's
 * next message. Otherwise "order complete, then confirm" collapses into one
 * turn and the beat exits before the NPC has asked for the confirmation.
 */
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { AIConversationBeat } from '../../src/beats/AIConversationBeat';
import { StoryContext } from '../../src/engine/StoryContext';
import { Story } from '../../src/engine/Story';
import type { IRenderer, ConversationDirection } from '../../src/types';

/** An AI that says every direction it is asked about is triggered. */
function eagerAI() {
  const evalPrompts: string[] = [];
  return {
    evalPrompts,
    generateConversationTurn: vi.fn().mockImplementation((request: any) => {
      if (request.systemPrompt.includes('conversation analyzer')) {
        const prompt: string = request.messages[0].content;
        if (!prompt.includes('DIRECTIONS:')) return Promise.resolve({ text: '{}' });
        evalPrompts.push(prompt);
        const count = (prompt.split('DIRECTIONS:')[1].split('MATCHING RULES')[0].match(/^\s+\d+: /gm) || []).length;
        const directions = Array.from({ length: count }, (_, index) => ({ index, quote: 'player input', triggered: true }));
        return Promise.resolve({ text: JSON.stringify({ directions }) });
      }
      return Promise.resolve({ text: 'NPC line' });
    }),
  };
}

function rendererFor(aiService: any): IRenderer {
  return {
    initialize: vi.fn(), clear: vi.fn(), playSound: vi.fn(), stopSound: vi.fn(), setState: vi.fn(),
    getState: vi.fn().mockImplementation((key: string) => (key === 'aiService' ? aiService : null)),
    renderDialog: vi.fn().mockResolvedValue(undefined),
    renderText: vi.fn().mockResolvedValue(undefined),
    renderInputText: vi.fn().mockResolvedValue('player input'),
    renderConversationInput: vi.fn().mockResolvedValue('player input'),
    applyTransition: vi.fn().mockResolvedValue(undefined),
    waitForUserInput: vi.fn().mockResolvedValue(undefined),
  } as unknown as IRenderer;
}

const complete: ConversationDirection = {
  id: 'complete',
  trigger: { type: 'custom', description: 'the order is complete' },
  action: { type: 'set-variable', variableName: 'order_done', variableValue: 'true' },
};
const confirmExit: ConversationDirection = {
  id: 'confirm',
  trigger: { type: 'custom', description: 'the player has confirmed the order' },
  action: { type: 'exit', exitTarget: 'order_beat' },
  requiresVariable: 'order_done',
  requiresVariableValue: 'true',
};
const readBack: ConversationDirection = {
  id: 'readback',
  trigger: { type: 'custom', description: 'the order is complete' },
  action: { type: 'steer', instruction: 'Read the order back' },
  requiresVariable: 'order_done',
  requiresVariableValue: 'true',
};

describe('AI Conversation: an exit that became active this turn waits for the next message', () => {
  let context: StoryContext;

  beforeEach(() => {
    context = new StoryContext();
    context.setStory(new Story({ title: 'Test', firstBeatId: 'conv1' }));
  });

  const beatWith = (directions: ConversationDirection[]) => new AIConversationBeat({
    id: 'conv1', type: 'aiConversation',
    parameters: { scenario: 'test', npcName: 'NPC', openingLine: 'Hello', maxTurns: 10, directions },
  } as any);

  it('does not exit on the message that set the guard variable; exits on the next one', async () => {
    const ai = eagerAI();
    const renderer = rendererFor(ai);
    const result = await beatWith([complete, confirmExit]).execute(context, renderer);

    expect(result).toBe('order_beat');
    expect(context.getVariable('order_done')).toBe('true');
    // Two player messages: the one that completed the order, then the confirmation.
    expect((renderer as any).renderConversationInput).toHaveBeenCalledTimes(2);
    // The exit direction was never put to the model in the first turn.
    expect(ai.evalPrompts[0]).toContain('the order is complete');
    expect(ai.evalPrompts[0]).not.toContain('has confirmed the order');
    expect(ai.evalPrompts.some((p) => p.includes('has confirmed the order'))).toBe(true);
  });

  it('still lets a steering direction that became active fire in the same turn', async () => {
    const ai = eagerAI();
    const renderer = rendererFor(ai);
    await beatWith([complete, readBack, confirmExit]).execute(context, renderer);

    // Turn 1: the first check sees only "complete"; the re-check sees "readback" and not the exit.
    expect(ai.evalPrompts.length).toBeGreaterThanOrEqual(2);
    expect(ai.evalPrompts[1]).toContain('the order is complete');
    expect(ai.evalPrompts[1]).not.toContain('has confirmed the order');
    const firstNpcTurn = ai.generateConversationTurn.mock.calls
      .map((c: any[]) => c[0])
      .find((r: any) => !r.systemPrompt.includes('conversation analyzer'));
    expect(firstNpcTurn.systemPrompt).toContain('Read the order back');
  });

  it('an unguarded exit still fires on the first message', async () => {
    const ai = eagerAI();
    const renderer = rendererFor(ai);
    const direct: ConversationDirection = { id: 'bye', trigger: { type: 'custom', description: 'says goodbye' }, action: { type: 'exit', exitTarget: 'bye_beat' } };
    const result = await beatWith([direct]).execute(context, renderer);
    expect(result).toBe('bye_beat');
    expect((renderer as any).renderConversationInput).toHaveBeenCalledTimes(1);
  });

  it('directionExits sees exits inside a multi action', () => {
    expect(AIConversationBeat.directionExits(confirmExit)).toBe(true);
    expect(AIConversationBeat.directionExits(complete)).toBe(false);
    expect(AIConversationBeat.directionExits({
      id: 'm', trigger: { type: 'custom', description: 'x' },
      action: { type: 'multi', actions: [{ type: 'steer', instruction: 'a' }, { type: 'exit', exitTarget: 't' }] },
    })).toBe(true);
  });
});
