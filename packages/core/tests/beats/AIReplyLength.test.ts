import { describe, it, expect } from 'vitest';
import { AIConversationBeat } from '../../src/beats/AIConversationBeat';
import { AIDialogTreeBeat } from '../../src/beats/AIDialogTreeBeat';
import {
  buildConversationSystemPrompt,
  replyLengthInstruction,
  dialogTreeLineLength,
  normalizeReplyLength,
} from '../../src/utils/ConversationPromptBuilder';

const ctx = (extra: Record<string, unknown> = {}) => ({
  npcName: 'Andi',
  scenario: 'What to eat during the game',
  playerContext: '',
  directions: [],
  history: [],
  turnNumber: 1,
  maxTurns: 10,
  ...extra,
});

describe('reply length: the NPC prompt', () => {
  it('asks for short, talk-like turns when nothing is set', () => {
    const prompt = buildConversationSystemPrompt(ctx());
    expect(prompt).toContain('REPLY LENGTH:');
    expect(prompt).toContain('one to three short sentences');
    expect(prompt).toContain('at most one question at a time');
  });

  it('asks for a short paragraph on medium', () => {
    const prompt = buildConversationSystemPrompt(ctx({ replyLength: 'medium' }));
    expect(prompt).toContain('at most about five sentences');
    expect(prompt).not.toContain('one to three short sentences');
  });

  it('says nothing about length on none', () => {
    expect(buildConversationSystemPrompt(ctx({ replyLength: 'none' }))).not.toContain('REPLY LENGTH');
    expect(replyLengthInstruction('none')).toBe('');
  });

  it("puts the rule before the author's own instructions, so those can say otherwise", () => {
    const prompt = buildConversationSystemPrompt(ctx({ systemInstructions: 'Answer in long monologues.' }));
    expect(prompt.indexOf('REPLY LENGTH:')).toBeGreaterThan(-1);
    expect(prompt.indexOf('REPLY LENGTH:')).toBeLessThan(prompt.indexOf('ADDITIONAL INSTRUCTIONS:'));
  });

  it('reads an unknown or missing value as short', () => {
    expect(normalizeReplyLength(undefined)).toBe('short');
    expect(normalizeReplyLength('')).toBe('short');
    expect(normalizeReplyLength('long')).toBe('short');
    expect(normalizeReplyLength('medium')).toBe('medium');
    expect(normalizeReplyLength('none')).toBe('none');
  });
});

describe('reply length: the beats', () => {
  it('AI Conversation saved before the setting existed gets short', () => {
    const beat = new AIConversationBeat({ id: 'b1', type: 'aiConversation', parameters: { scenario: 's' } } as any);
    expect(beat.replyLength).toBe('short');
    expect(beat.getParameters().replyLength).toBe('short');
  });

  it('AI Conversation keeps the chosen value through save and update', () => {
    const beat = new AIConversationBeat({ id: 'b1', type: 'aiConversation', parameters: { scenario: 's', replyLength: 'none' } } as any);
    expect(beat.getParameters().replyLength).toBe('none');
    beat.updateParameters({ replyLength: 'medium' });
    expect(beat.getParameters().replyLength).toBe('medium');
    const again = new AIConversationBeat({ id: 'b2', type: 'aiConversation', parameters: beat.getParameters() } as any);
    expect(again.replyLength).toBe('medium');
  });

  it('AI Dialog Tree defaults to short and keeps the chosen value', () => {
    const beat = new AIDialogTreeBeat({ id: 'b3', type: 'aiDialogTree', parameters: { scenario: 's' } } as any);
    expect(beat.getParameters().replyLength).toBe('short');
    beat.updateParameters({ replyLength: 'medium' });
    expect(beat.getParameters().replyLength).toBe('medium');
  });

  it('gives the tree generator a line length per setting', () => {
    expect(dialogTreeLineLength(undefined)).toContain('1-3 short sentences');
    expect(dialogTreeLineLength('medium')).toBe('2-4 sentences');
    expect(dialogTreeLineLength('none')).toBe('');
  });
});
