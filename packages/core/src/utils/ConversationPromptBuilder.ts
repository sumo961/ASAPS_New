/**
 * ConversationPromptBuilder
 *
 * Abstracts prompt construction for AIConversationBeat.
 * This is the key architectural seam for future knowledge graphs:
 * today it formats directions as prompt rules, tomorrow it queries a graph.
 */

import type { ConversationDirection, ConversationAction } from '../types';

export interface ConversationTurn {
  role: 'npc' | 'player';
  text: string;
  turnNumber: number;
}

export interface ConversationPromptContext {
  /** NPC name */
  npcName: string;
  /**
   * The beat's NPC Personality field: scene notes when a dossier is given
   * ("In this scene"), the NPC's description otherwise. Pass it through
   * sceneNotesFor() so a copy of the character's description is dropped.
   */
  npcPersonality?: string;
  /**
   * Pre-built character dossier (Step 2 of the rich-character roadmap).
   * When the AI beat's NPC has a characterRef linked to a defined Character,
   * the beat builds the dossier via buildDossier() and passes it here.
   * Rendered as a re-anchor block at the top of the system prompt — the LLM
   * always sees the canonical character data, preventing personality drift
   * across long conversations or beat-to-beat state changes.
   */
  characterDossier?: string;
  /** Scene/scenario description */
  scenario: string;
  /** Player context string (from PlayerContextBuilder) */
  playerContext: string;
  /** Active conversation directions */
  directions: ConversationDirection[];
  /** Conversation history so far */
  history: ConversationTurn[];
  /** Current turn number */
  turnNumber: number;
  /** Max turns allowed */
  maxTurns: number;
  /** Custom system instructions from author */
  systemInstructions?: string;
  /** Active steering instructions from triggered directions */
  activeSteeringInstructions?: string[];
  /** How long the NPC's replies should be (default 'short') */
  replyLength?: ReplyLength;
}

/**
 * How long an NPC's reply should be. People speak in short turns: single-unit
 * turns in casual talk average under 5 words, telephone turns 14-16, text
 * messages 8-14. Left to themselves, models answer in paragraphs (Sonnet 5.5
 * gave 70-200 words a turn in the author's test conversation, 2026-12-03), so
 * conversations default to 'short'. 'none' leaves the length to the model.
 */
export type ReplyLength = 'short' | 'medium' | 'none';

export function normalizeReplyLength(value: unknown): ReplyLength {
  return value === 'medium' || value === 'none' ? value : 'short';
}

/** The reply-length rule for a live NPC turn ('' for 'none'). */
export function replyLengthInstruction(value: unknown): string {
  switch (normalizeReplyLength(value)) {
    case 'none':
      return '';
    case 'medium':
      return 'REPLY LENGTH: Keep each reply to a short paragraph: at most about five sentences (around 80 words), with one question at a time. No lists or headings.';
    default:
      return 'REPLY LENGTH: Speak the way people do in conversation: usually one to three short sentences (about 15 to 40 words), and ask at most one question at a time. Do not lay out every option at once; mention one or two and let the player ask for more. No lists or headings. Go a little longer only when the player asks you to explain something.';
  }
}

/** The per-line length rule for a generated dialog tree ('' for 'none'). */
export function dialogTreeLineLength(value: unknown): string {
  switch (normalizeReplyLength(value)) {
    case 'none':
      return '';
    case 'medium':
      return '2-4 sentences';
    default:
      return '1-3 short sentences (about 15 to 40 words), with at most one question';
  }
}

/**
 * Who the NPC is, for any AI prompt that speaks as them. A linked character
 * brings its dossier (identity); the beat's NPC Personality field then holds
 * how they behave in this scene ("In this scene"). Without a linked
 * character there is no dossier, and the field is the NPC's whole
 * description, so it keeps its PERSONALITY label.
 */
export function npcIdentityBlock(characterDossier: string | undefined, sceneNotes: string | undefined): string {
  const dossier = characterDossier?.trim() || '';
  const notes = sceneNotes?.trim() || '';
  const lines: string[] = [];
  if (dossier) lines.push(dossier);
  if (notes) lines.push(dossier ? `IN THIS SCENE: ${notes}` : `PERSONALITY: ${notes}`);
  return lines.join('\n\n');
}

/**
 * Build the system prompt for an AI conversation turn
 */
export function buildConversationSystemPrompt(ctx: ConversationPromptContext): string {
  const parts: string[] = [];

  parts.push(`You are ${ctx.npcName}, a character in an interactive narrative.`);

  // Re-anchor block (Mode A policy): when the NPC is linked to a defined
  // Character, the dossier is rebuilt fresh on every turn from structured
  // state and prepended here. The LLM always sees the canonical identity,
  // so it can't drift away from who the character is — directly addresses
  // the personality-drift problem flagged in the rich-character design.
  const identity = npcIdentityBlock(ctx.characterDossier, ctx.npcPersonality);
  if (identity) parts.push(`\n${identity}`);

  parts.push(`\nSCENARIO: ${ctx.scenario}`);

  if (ctx.playerContext) {
    parts.push(`\nPLAYER CONTEXT:\n${ctx.playerContext}`);
  }

  // Format directions as conversational goals — only include steering instructions,
  // not action metadata (exits, variable-setting) which the NPC shouldn't know about.
  // Those are evaluated separately by the direction evaluation system.
  if (ctx.directions.length > 0) {
    const goals: string[] = [];
    for (const dir of ctx.directions) {
      // Only include directions that have steering instructions
      if (dir.action.type === 'steer' && dir.action.instruction) {
        goals.push(`- ${formatTriggerDescription(dir)}: ${dir.action.instruction}`);
      } else if (dir.action.type === 'multi' && dir.action.actions) {
        const steer = dir.action.actions.find(a => a.type === 'steer');
        if (steer?.instruction) {
          goals.push(`- ${formatTriggerDescription(dir)}: ${steer.instruction}`);
        }
      }
    }
    if (goals.length > 0) {
      parts.push('\nCONVERSATION GOALS (guide the conversation toward these):');
      goals.forEach(g => parts.push(g));
    }
  }

  // Active steering from triggered directions
  if (ctx.activeSteeringInstructions && ctx.activeSteeringInstructions.length > 0) {
    parts.push('\nACTIVE INSTRUCTIONS (follow these NOW in your next response):');
    for (const instruction of ctx.activeSteeringInstructions) {
      parts.push(`- ${instruction}`);
    }
  }

  // Before the author's own instructions, so those can say otherwise.
  const lengthRule = replyLengthInstruction(ctx.replyLength);
  if (lengthRule) parts.push(`\n${lengthRule}`);

  if (ctx.systemInstructions) {
    parts.push(`\nADDITIONAL INSTRUCTIONS: ${ctx.systemInstructions}`);
  }

  parts.push(`\nTurn ${ctx.turnNumber} of ${ctx.maxTurns}. Respond in character as ${ctx.npcName}.`);
  parts.push('Respond with ONLY the NPC dialog text — no stage directions, no JSON, no metadata.');
  parts.push('PERSONALIZATION: Use the player\'s actual name and details from context. Never use placeholder syntax like {playerName}.');

  return parts.join('\n');
}

/**
 * Build the direction evaluation prompt.
 * Given a player's input, determine which directions are triggered.
 *
 * The model quotes, per direction, the player's words that trigger it
 * before deciding — and the parser drops a direction whose quote isn't in
 * the player's message (parseDirectionEvaluationResponse). Measured
 * 2026-11-11 on 20 cases × 2 runs: asking for a bare index list made
 * models fire directions on messages that didn't trigger them (Apple's
 * on-device model 13 false fires in 20 cases, llama3.1:8b 17 in 40,
 * gemma3:12b 14 in 40) — an AI Conversation then ended on the player's
 * greeting. Quoting first cut that to 0–4 on every model tried.
 */
export function buildDirectionEvaluationPrompt(
  playerInput: string,
  directions: ConversationDirection[],
  history: ConversationTurn[],
  turnNumber: number,
): string {
  // Only show trigger conditions to the evaluator — actions are internal.
  // The "requires variable" guard is left out: the beat has already dropped
  // every direction whose guard isn't met, and the evaluator is never told
  // variable values. Shown "AND variable X equals true", a careful model
  // (Sonnet 5.5) declines the direction because it can't confirm X, and a
  // chain of guarded directions never advances to its exit.
  const directionDescriptions = directions.map((d, i) => {
    const triggerDesc = formatTriggerDescription(d, false);
    return `  ${i}: ${triggerDesc}${d.once ? ' (once only)' : ''}`;
  });
  // The history before the latest message: that one is quoted from below.
  const earlier = history.length > 0 && history[history.length - 1].role === 'player' && history[history.length - 1].text === playerInput
    ? history.slice(0, -1)
    : history;
  const skeleton = directions.map((_, i) => `{"index": ${i}, "quote": "...", "triggered": false}`).join(', ');

  return `Decide which of these conversation directions the player's latest message triggers. Most messages trigger none of them.

CONVERSATION SO FAR (turn ${turnNumber}):
${earlier.length > 0 ? earlier.map(t => `  ${t.role === 'npc' ? 'NPC' : 'Player'}: ${t.text}`).join('\n') : '  (nothing yet)'}

PLAYER'S LATEST MESSAGE: "${playerInput}"

DIRECTIONS:
${directionDescriptions.join('\n')}

MATCHING RULES:
- Keyword matching is CASE-INSENSITIVE: "goddess" counts as a mention of "Goddess" and vice versa.
- Singular/plural and inflected forms count ("spirit" matches "Spirits").
- A clear paraphrase of a keyword's topic counts as mentioning it; an unrelated word that merely shares letters does not.
- For NOT conditions, apply the same rules first, then invert.

For each direction, first copy the exact words from the player's latest message that trigger it (leave the quote empty if there are none), then decide. A NOT direction may have an empty quote.
Answer with only this JSON: {"directions": [${skeleton}]}`;
}

/**
 * Format a conversation direction as a human-readable rule for the system prompt
 */
function formatDirectionAsRule(dir: ConversationDirection): string {
  const trigger = formatTriggerDescription(dir);
  const action = formatActionDescription(dir.action);
  return `${trigger}: ${action}`;
}

function formatTriggerDescription(dir: ConversationDirection, includeGuard = true): string {
  const t = dir.trigger;
  const neg = t.negate ? ' does NOT' : '';
  let desc: string;
  switch (t.type) {
    case 'topic-mention':
      desc = t.negate
        ? `If the player does NOT mention ${t.keywords?.join(', ')}`
        : `If the player mentions ${t.keywords?.join(', ')}`;
      break;
    case 'sentiment':
      desc = `If the player${neg} seem${neg ? '' : 's'} ${t.sentiment}`;
      break;
    case 'turn-count':
      desc = `After ${t.turnCount} turns`;
      break;
    case 'variable':
      desc = t.negate
        ? `If variable "${t.variableName}" does NOT equal ${JSON.stringify(t.variableValue)}`
        : `If variable "${t.variableName}" equals ${JSON.stringify(t.variableValue)}`;
      break;
    case 'silence':
      desc = `If the player doesn't respond`;
      break;
    case 'custom':
      desc = t.negate ? `If NOT: ${t.description}` : `If: ${t.description}`;
      break;
    default:
      desc = `Unknown trigger: ${t.type}`;
  }

  // Append variable guard if present
  if (includeGuard && dir.requiresVariable) {
    const guardVal = dir.requiresVariableValue;
    const not = dir.requiresVariableNegate;
    desc += guardVal
      ? ` AND variable "${dir.requiresVariable}" ${not ? 'does NOT equal' : 'equals'} ${JSON.stringify(guardVal)}`
      : ` AND variable "${dir.requiresVariable}" is ${not ? 'NOT ' : ''}set`;
  }

  return desc;
}

function formatActionDescription(action: ConversationAction): string {
  switch (action.type) {
    case 'steer':
      return action.instruction || 'adjust conversation';
    case 'exit':
      return `end conversation (exit to ${action.exitTarget})`;
    case 'set-variable':
      return `set ${action.variableName} = ${JSON.stringify(action.variableValue)}`;
    case 'multi':
      return (action.actions || []).map(formatActionDescription).join(', then ');
    default:
      return `unknown action: ${action.type}`;
  }
}

/**
 * Reply shape for direction evaluation, enforced on providers that support
 * structured outputs. The parser also accepts the bare array the prompt asks
 * other providers for.
 */
export const DIRECTION_EVALUATION_SCHEMA: Record<string, unknown> = {
  type: 'object',
  properties: {
    directions: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          index: { type: 'integer' },
          quote: { type: 'string' },
          triggered: { type: 'boolean' },
        },
        required: ['index', 'quote', 'triggered'],
        additionalProperties: false,
      },
    },
  },
  required: ['directions'],
  additionalProperties: false,
};

const quoteWords = (s: string): string[] => s.toLowerCase().replace(/\u2019/g, "'").match(/[\p{L}\p{N}']+/gu) ?? [];

/**
 * Whether a quote is the player's own words: at least 80% of its words occur
 * in the message (tolerating a dropped article or changed punctuation).
 */
export function quoteIsFromMessage(quote: string, message: string): boolean {
  const q = quoteWords(quote);
  if (q.length === 0) return false;
  const have = new Set(quoteWords(message));
  return q.filter((w) => have.has(w)).length / q.length >= 0.8;
}

/**
 * Reply shape for variable extraction: one field per variable, null when the
 * conversation does not say.
 */
export function extractionSchema(names: string[]): Record<string, unknown> {
  const value = { anyOf: [{ type: 'string' }, { type: 'number' }, { type: 'boolean' }, { type: 'null' }] };
  return {
    type: 'object',
    properties: Object.fromEntries(names.map((n) => [n, value])),
    required: names,
    additionalProperties: false,
  };
}

/**
 * Parse direction evaluation response from AI.
 *
 * The reply lists each direction with the player's words that trigger it
 * ({"directions": [{index, quote, triggered}]}). With `check`, a triggered
 * direction counts only when its quote is from the player's message, or
 * when it is a NOT direction (nothing to quote). Older shapes —
 * {"triggered": [...]} and a bare array — are still read, unchecked.
 */
export function parseDirectionEvaluationResponse(
  response: string,
  check?: { playerInput: string; directions: ConversationDirection[] },
): number[] {
  try {
    const trimmed = response.trim();
    const start = trimmed.indexOf('{');
    const end = trimmed.lastIndexOf('}');
    if (start >= 0 && end > start) {
      try {
        const parsed = JSON.parse(trimmed.slice(start, end + 1));
        if (Array.isArray(parsed?.directions)) {
          const out: number[] = [];
          for (const d of parsed.directions) {
            if (!d || typeof d.index !== 'number' || d.triggered !== true) continue;
            if (check) {
              const dir = check.directions[d.index];
              if (!dir) continue;
              if (!dir.trigger.negate && !quoteIsFromMessage(String(d.quote ?? ''), check.playerInput)) continue;
            }
            if (!out.includes(d.index)) out.push(d.index);
          }
          return out;
        }
        if (Array.isArray(parsed?.triggered)) return parsed.triggered.filter((i: any) => typeof i === 'number');
      } catch { /* fall through to the array scan */ }
    }
    const match = response.match(/\[[\s\S]*?\]/);
    if (!match) return [];
    const indices = JSON.parse(match[0]);
    if (!Array.isArray(indices)) return [];
    return indices.filter((i: any) => typeof i === 'number');
  } catch {
    return [];
  }
}

/**
 * Collect all actions from triggered directions, handling 'multi' composition
 */
export interface CollectedActions {
  steeringInstructions: string[];
  exitTarget: string | null;
  /** Optional prompt for NPC farewell message before exiting */
  exitMessage: string | null;
  variableSets: Array<{ name: string; value: any }>;
  /** Variables that need AI extraction — resolved separately via extractVariableValues() */
  extractions: Array<{ name: string; prompt: string }>;
}

export function collectActions(directions: ConversationDirection[], triggeredIndices: number[]): CollectedActions {
  const result: CollectedActions = {
    steeringInstructions: [],
    exitTarget: null,
    exitMessage: null,
    variableSets: [],
    extractions: [],
  };

  for (const idx of triggeredIndices) {
    if (idx < 0 || idx >= directions.length) continue;
    processAction(directions[idx].action, result);
  }

  return result;
}

function processAction(action: ConversationAction, result: CollectedActions): void {
  switch (action.type) {
    case 'steer':
      if (action.instruction) result.steeringInstructions.push(action.instruction);
      break;
    case 'exit':
      if (action.exitTarget) result.exitTarget = action.exitTarget;
      if (action.exitMessage) result.exitMessage = action.exitMessage;
      break;
    case 'set-variable':
      if (action.variableName !== undefined) {
        if (action.extractionPrompt) {
          // Dynamic: AI extracts the value from conversation
          result.extractions.push({ name: action.variableName, prompt: action.extractionPrompt });
        } else {
          // Static: use the fixed value
          result.variableSets.push({ name: action.variableName, value: action.variableValue });
        }
      }
      break;
    case 'multi':
      if (action.actions) {
        for (const sub of action.actions) {
          processAction(sub, result);
        }
      }
      break;
  }
}

/**
 * Build a prompt to extract variable values from conversation history.
 * Used when directions have extractionPrompt set on set-variable actions.
 */
export function buildExtractionPrompt(
  extractions: Array<{ name: string; prompt: string }>,
  history: ConversationTurn[],
): string {
  const extractionDescs = extractions.map((e, i) =>
    `  ${i}. Variable "${e.name}": ${e.prompt}`
  ).join('\n');

  return `Extract values from this conversation and return them as a JSON object.

CONVERSATION:
${history.map(t => `  ${t.role === 'npc' ? 'NPC' : 'Player'}: ${t.text}`).join('\n')}

EXTRACT:
${extractionDescs}

Return a JSON object mapping variable names to extracted values. Be concise but complete.
Use null for a value the conversation does not give.
Example: {"order_content": "2 dozen fried boneless chicken wings with hot sauce"}
Only return the JSON object, nothing else.`;
}
