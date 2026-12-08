/**
 * Story Logic Validator
 *
 * Analyzes narrative consistency in stories:
 * - Hub beats with state-dependent text (text assumes player state without condition checks)
 * - Text/state mismatches (references to clues/items/evidence without gating)
 * - Path analysis to detect convergence points that may have inconsistent narratives
 */

import { stateMentions, type SimulationState } from '@asaps/core';
import { beatTargetIds } from './storyLinks';

export interface LogicIssue {
  type: 'error' | 'warning' | 'info';
  category: 'hub_state_assumption' | 'ungated_state_reference' | 'missing_condition_gate' | 'narrative_inconsistency' | 'undescribed_item' | 'dialog_line_without_exit';
  message: string;
  beatId: string;
  beatName?: string;
  beatType?: string;
  problematicText?: string;
  suggestedFix?: string;
  incomingPaths?: number;
  /** Distinct states players arrive in, and how many of them lack what the text assumes. */
  arrivalStates?: number;
  arrivalsLacking?: number;
  itemName?: string;
  targetBeatType?: string;
}

export interface LogicValidationResult {
  valid: boolean;
  issues: LogicIssue[];
  /** Beats reached in different states (from arrival states), or — without
   *  them — from more than one beat. */
  hubBeats: string[];
  pathAnalysis: Map<string, string[]>;  // Beat ID -> array of beats that lead to it
}

/**
 * Keywords/phrases that suggest the text assumes player state
 */
const STATE_ASSUMPTION_PATTERNS = [
  // Evidence/clues patterns
  { pattern: /you('ve| have) (enough|gathered|collected|found) (evidence|clues|proof|information)/i, category: 'evidence' },
  { pattern: /with (the|all|your) (evidence|clues|proof|information)/i, category: 'evidence' },
  { pattern: /the (evidence|clues|proof) you('ve| have) (gathered|collected|found)/i, category: 'evidence' },
  { pattern: /(enough|sufficient) (pieces|evidence|clues|proof)/i, category: 'evidence' },

  // Item possession patterns
  { pattern: /you('ve| have) the ([a-z]+\s)?(key|sword|lantern|map|item|tool)/i, category: 'item' },
  { pattern: /with (the|your) ([a-z]+\s)?(key|sword|lantern|map|item|tool)/i, category: 'item' },
  { pattern: /using (the|your) ([a-z]+\s)?(key|sword|lantern|map|item|tool)/i, category: 'item' },

  // Knowledge/discovery patterns
  { pattern: /you (now )?know (about|that|the)/i, category: 'knowledge' },
  { pattern: /(having|with) (learned|discovered|uncovered)/i, category: 'knowledge' },
  { pattern: /the secret you('ve| have) (learned|discovered|uncovered)/i, category: 'knowledge' },

  // Progress/achievement patterns
  { pattern: /you('ve| have) (completed|finished|accomplished|achieved)/i, category: 'progress' },
  { pattern: /(all|everything) (is|has been) (done|completed|gathered)/i, category: 'progress' },
  { pattern: /your (investigation|search|quest) (is|has) (complete|revealed)/i, category: 'progress' },

  // Counter/score patterns
  { pattern: /(your|the) ([a-z]+\s)?(score|count|points?) (is|are|reach)/i, category: 'counter' },
  { pattern: /you('ve| have) (earned|accumulated|gained) (enough|sufficient)/i, category: 'counter' },
];

/**
 * What a matched phrase assumes, as names to look for in a state: "the key"
 * → key; "the evidence you gathered" → evidence, clue, proof.
 */
function assumedNames(match: string, category: string): string[] {
  const nouns: Record<string, string[]> = {
    evidence: ['evidence', 'clue', 'proof', 'information', 'info'],
    knowledge: ['secret', 'truth', 'know', 'learn', 'discover', 'found'],
    progress: ['done', 'complete', 'finish', 'solved', 'investigat', 'quest'],
  };
  if (category === 'item' || category === 'counter') {
    const noun = match.match(/(key|sword|lantern|map|item|tool|score|count|points?)\b/i)?.[1];
    if (noun) return [noun.replace(/s$/i, '')];
  }
  return nouns[category] ?? [];
}

/**
 * Extract text content from a beat for analysis
 */
function extractBeatText(beat: any): string[] {
  const texts: string[] = [];
  const params = beat.parameters || {};

  // infoText, durScreen
  if (params.text) texts.push(params.text);

  // movementChoice question
  if (params.question) texts.push(params.question);

  // titleScreen
  if (params.title) texts.push(params.title);

  // endScreen
  if (params.message) texts.push(params.message);

  // dialogTree - extract speaker text
  if (params.dialogTree) {
    extractDialogText(params.dialogTree, texts);
  }

  return texts;
}

/**
 * Recursively extract text from dialog tree
 */
function extractDialogText(node: any, texts: string[]): void {
  if (!node) return;

  if (node.text) texts.push(node.text);

  if (node.choices && Array.isArray(node.choices)) {
    node.choices.forEach((choice: any) => {
      if (choice.text) texts.push(choice.text);
      if (choice.dialogNode) {
        extractDialogText(choice.dialogNode, texts);
      }
    });
  }
}

/**
 * Check if text contains state assumption patterns
 */
function detectStateAssumptions(text: string): { found: boolean; matches: { pattern: string; category: string }[] } {
  const matches: { pattern: string; category: string }[] = [];

  for (const { pattern, category } of STATE_ASSUMPTION_PATTERNS) {
    if (pattern.test(text)) {
      const match = text.match(pattern);
      if (match) {
        matches.push({ pattern: match[0], category });
      }
    }
  }

  return { found: matches.length > 0, matches };
}

/**
 * Build a map of incoming connections for each beat
 */
function buildIncomingPathsMap(beats: any[]): Map<string, string[]> {
  const incomingPaths = new Map<string, string[]>();

  // Initialize all beats with empty arrays
  for (const beat of beats) {
    if (beat.id) {
      incomingPaths.set(beat.id, []);
    }
  }

  // Build incoming connections
  for (const beat of beats) {
    const targets = beatTargetIds(beat);
    for (const target of targets) {
      const existing = incomingPaths.get(target) || [];
      if (!existing.includes(beat.id)) {
        existing.push(beat.id);
        incomingPaths.set(target, existing);
      }
    }
  }

  return incomingPaths;
}

/**
 * Check if a single path has a conditionBeat gate
 */
function pathHasConditionGate(
  sourceBeatId: string,
  beats: any[],
  incomingPaths: Map<string, string[]>,
  depth: number = 3,
  intoBeatId?: string
): boolean {
  if (depth <= 0) return false;

  const sourceBeat = beats.find(b => b.id === sourceBeatId);
  if (!sourceBeat) return false;

  // A Restore Snapshot here can take the item or value away again: a gate
  // further back no longer vouches for it.
  if (JSON.stringify([sourceBeat.parameters, sourceBeat.connections]).includes('"restoreSnapshot"')) return false;

  // Check if this is a conditionBeat
  if (sourceBeat.type === 'conditionBeat') {
    return true;
  }

  // A choice shown only under conditions gates where it leads, as does a
  // beat's own requirement with a fallback (the engine redirects when it is
  // unmet; without a fallbackTarget it only logs and the beat plays).
  if (intoBeatId && choicesInto(sourceBeat, intoBeatId).every(hasConditions) && choicesInto(sourceBeat, intoBeatId).length > 0) {
    return true;
  }
  if (Array.isArray(sourceBeat.requires) && sourceBeat.requires.some((r: any) => r?.condition && r?.fallbackTarget)) {
    return true;
  }

  // Recursively check predecessors (but only for single-path beats)
  const sourceIncoming = incomingPaths.get(sourceBeatId) || [];
  if (sourceIncoming.length === 1) {
    return pathHasConditionGate(sourceIncoming[0], beats, incomingPaths, depth - 1, sourceBeatId);
  }

  return false;
}

const hasConditions = (choice: any): boolean => Array.isArray(choice?.conditions) && choice.conditions.length > 0;

/** The choices (Multi Choice, Movement, Free Layout buttons, dialog replies) on `beat` leading to `targetId`. */
function choicesInto(beat: any, targetId: string): any[] {
  const out: any[] = [];
  const p = beat?.parameters || {};
  for (const c of Array.isArray(p.choices) ? p.choices : []) if (c && (c.target ?? c.targetId) === targetId) out.push(c);
  const walk = (node: any, depth: number): void => {
    if (!node || depth > 1000) return;
    for (const c of Array.isArray(node.choices) ? node.choices : []) {
      if (c?.target === targetId) out.push(c);
      if (c?.dialogNode) walk(c.dialogNode, depth + 1);
    }
  };
  walk(p.dialogTree, 0);
  return out;
}

/**
 * Check if a beat is preceded by a conditionBeat that checks relevant state.
 * For hub beats (multiple incoming paths), ALL paths must be gated to suppress the warning.
 * For non-hub beats (single incoming path), only that path needs to be gated.
 */
function isPrecededByConditionCheck(
  beatId: string,
  beats: any[],
  incomingPaths: Map<string, string[]>,
  isHubBeat: boolean
): boolean {
  const incoming = incomingPaths.get(beatId) || [];

  // The beat's own requirement gates it whichever way it is reached — when
  // it has a fallback to send the player to (without one the beat plays).
  const self = beats.find(b => b.id === beatId);
  if (Array.isArray(self?.requires) && self.requires.some((r: any) => r?.condition && r?.fallbackTarget)) return true;

  if (incoming.length === 0) return false;

  if (isHubBeat) {
    // For hub beats: ALL incoming paths must be gated
    return incoming.every(sourceBeatId =>
      pathHasConditionGate(sourceBeatId, beats, incomingPaths, 3, beatId)
    );
  } else {
    // For non-hub beats: ANY incoming path with a gate is sufficient
    return incoming.some(sourceBeatId =>
      pathHasConditionGate(sourceBeatId, beats, incomingPaths, 3, beatId)
    );
  }
}

/**
 * Check if pickProp items lead to infoText beats that describe them
 */
function validatePickPropDescriptions(beats: any[]): LogicIssue[] {
  const issues: LogicIssue[] = [];
  const beatMap = new Map(beats.map(b => [b.id, b]));

  for (const beat of beats) {
    if (beat.type !== 'pickProp') continue;

    const props = beat.parameters?.props || [];

    for (const prop of props) {
      if (!prop.target) continue;

      const targetBeat = beatMap.get(prop.target);
      if (!targetBeat) continue;

      // Check if the target is an infoText (good) or something else (potentially bad)
      if (targetBeat.type !== 'infoText' && targetBeat.type !== 'durScreen') {
        // The item picked doesn't lead to a description beat
        issues.push({
          type: 'warning',
          category: 'undescribed_item',
          message: `pickProp item "${prop.name}" in beat '${beat.name || beat.id}' leads directly to ${targetBeat.type} without an infoText describing what the player learns from the item.`,
          beatId: beat.id,
          beatName: beat.name,
          beatType: beat.type,
          itemName: prop.name,
          targetBeatType: targetBeat.type,
          suggestedFix: `Add an infoText beat between the pickProp and ${targetBeat.type} to describe what the player sees/learns from "${prop.name}" (e.g., what a letter says, what a photo shows, what makes a key special).`
        });
      }
    }
  }

  return issues;
}

/** A Dialog Tree line nothing follows: no replies, no continue step, no exit link. */
export interface LineWithoutExit {
  beatId: string;
  beatName?: string;
  nodeId?: string;
  text: string;
  /** Name (or id) of the beat the scene falls back to, if the beat links on. */
  fallbackTo?: string;
}

/**
 * Dialog Tree lines that end the scene without saying where it goes: no
 * replies, no continue step, no exit link. The scene then ends on that line
 * and moves on by the beat's own link, if it has one. The editor ends a
 * scene with an exit link on the last line; this shape comes from older
 * files, hand-written JSON and imports.
 */
export function findDialogLinesWithoutExit(beats: any[]): LineWithoutExit[] {
  const byId = new Map((beats || []).map((b: any) => [b.id, b]));
  const out: LineWithoutExit[] = [];
  for (const beat of beats || []) {
    if (beat?.type !== 'dialogTree') continue;
    const tree = beat.parameters?.dialogTree ?? beat.dialogTree;
    if (!tree || typeof tree !== 'object') continue;
    // The beat's own link (not its lines' targets): where an ended scene goes.
    const link = (Array.isArray(beat.connections) ? beat.connections : [])
      .map((c: any) => c?.targetId || c?.targetBeatId || c?.target)
      .find((id: any) => typeof id === 'string' && byId.has(id));
    const fallbackTo = link ? (byId.get(link)?.name || link) : undefined;
    const seen = new Set<any>();
    const visit = (node: any): void => {
      if (!node || typeof node !== 'object' || seen.has(node)) return;
      seen.add(node);
      const choices = Array.isArray(node.choices) ? node.choices : [];
      // An old `next` (beat id or nested line) is a way on, too.
      const goesOn = choices.length > 0 || !!node.target || !!node.next;
      if (!goesOn && typeof node.text === 'string' && node.text.trim()) {
        out.push({ beatId: beat.id, beatName: beat.name, nodeId: node.id, text: node.text.trim(), fallbackTo });
      }
      for (const c of choices) visit(c?.dialogNode);
      if (node.next && typeof node.next === 'object') visit(node.next);
    };
    visit(tree);
  }
  return out;
}

/** The start of a line, for messages. */
function lineSnippet(text: string): string {
  const flat = text.replace(/\s+/g, ' ');
  return flat.length > 60 ? `${flat.slice(0, 57)}…` : flat;
}

/** Author sentence for a line nothing follows (Story Logic and the import banner). */
export function describeLineWithoutExit(l: LineWithoutExit): string {
  const where = l.fallbackTo
    ? `the scene ends on it (after Continue) and goes on by the beat's own link to "${l.fallbackTo}"`
    : `the scene ends on it, and the beat has no link, so the story stops there`;
  return `In "${l.beatName || l.beatId}", the line "${lineSnippet(l.text)}" has no replies and no exit link: ${where}.`;
}

/** The states players arrive in at one beat (path simulation: arrivalStates). */
export interface BeatArrivalStates {
  states: SimulationState[];
  /** The way taken decides the state (arrivesDifferently): a hub. */
  differs: boolean;
}

export interface StoryLogicOptions {
  /** With these, a hub is a beat the way taken reaches in different states,
   *  and text that assumes the key is flagged only when some of them lack
   *  anything named like a key. Beats missing here (never reached, or no
   *  simulation) fall back to the links. */
  arrivals?: Map<string, BeatArrivalStates>;
}

/**
 * Validate story logic for narrative consistency
 */
export function validateStoryLogic(story: any, options: StoryLogicOptions = {}): LogicValidationResult {
  const issues: LogicIssue[] = [];
  const hubBeats: string[] = [];

  if (!story || !story.beats || !Array.isArray(story.beats)) {
    return {
      valid: true,
      issues: [],
      hubBeats: [],
      pathAnalysis: new Map()
    };
  }

  const beats = story.beats;
  const incomingPaths = buildIncomingPathsMap(beats);

  // Check for undescribed pickProp items
  const pickPropIssues = validatePickPropDescriptions(beats);
  issues.push(...pickPropIssues);

  for (const line of findDialogLinesWithoutExit(beats)) {
    issues.push({
      type: 'warning',
      category: 'dialog_line_without_exit',
      message: describeLineWithoutExit(line),
      beatId: line.beatId,
      beatName: line.beatName,
      beatType: 'dialogTree',
      problematicText: line.text,
      suggestedFix: line.fallbackTo
        ? `Give the line an exit link to "${line.fallbackTo}" (or replies) so the scene says where it goes.`
        : 'Give the line an exit link to the beat that should come next, or add replies.',
    });
  }

  // Hub beats: reached in different states — or, where the simulation
  // says nothing about a beat, reached from more than one beat.
  const arrivals = options.arrivals;
  for (const [beatId, sources] of incomingPaths.entries()) {
    const at = arrivals?.get(beatId);
    if (at ? at.differs : sources.length > 1) {
      hubBeats.push(beatId);
    }
  }

  // Analyze each beat for narrative logic issues
  for (const beat of beats) {
    if (!beat.id) continue;

    const texts = extractBeatText(beat);
    const incomingCount = (incomingPaths.get(beat.id) || []).length;
    const isHubBeat = incomingCount > 1;

    const states = arrivals?.get(beat.id)?.states;
    for (const text of texts) {
      const { found, matches } = detectStateAssumptions(text);

      if (found && states && states.length > 0) {
        // The states say whether the assumption holds: flagged only where
        // some way in arrives without anything of that name.
        const lacking = matches.filter((m) => {
          const names = assumedNames(m.pattern, m.category);
          return names.length > 0 && states.some((st) => !stateMentions(st, names));
        });
        if (lacking.length === 0) continue;
        const names = [...new Set(lacking.flatMap((m) => assumedNames(m.pattern, m.category).slice(0, 1)))];
        const lackingCount = states.filter((st) => lacking.some((m) => !stateMentions(st, assumedNames(m.pattern, m.category)))).length;
        const what = names.map((n) => `"${n}"`).join(' or ');
        const all = lackingCount === states.length;
        issues.push({
          type: all ? 'info' : 'warning',
          category: all ? 'ungated_state_reference' : 'hub_state_assumption',
          message: all
            ? `Beat '${beat.name || beat.id}' assumes the player has something (${lacking.map((m) => m.category).join(', ')}), but no way in holds anything named like ${what}. If the story tracks it under another name, this is fine; otherwise the text may promise something the player never got.`
            : `Beat '${beat.name || beat.id}' assumes the player has something (${lacking.map((m) => m.category).join(', ')}), but ${lackingCount} of the ${states.length} states players arrive in hold nothing named like ${what}.`,
          beatId: beat.id,
          beatName: beat.name,
          beatType: beat.type,
          problematicText: lacking.map((m) => `"${m.pattern}" (${m.category})`).join(', '),
          suggestedFix: all
            ? 'Check the text, or give the item or variable the name the text uses.'
            : `Either: 1) Word the text so it holds for every way in, 2) Gate the ways in that arrive without it (a Condition beat, a choice condition, or a requirement with a fallback), or 3) Split the beat by state`,
          arrivalStates: states.length,
          arrivalsLacking: lackingCount,
        });
        continue;
      }

      if (found) {
        // Check if this beat is properly gated by a conditionBeat
        const isGated = isPrecededByConditionCheck(beat.id, beats, incomingPaths, isHubBeat);

        if (isHubBeat && !isGated) {
          // Hub beat with state assumption but no condition gate - this is the main issue!
          issues.push({
            type: 'warning',
            category: 'hub_state_assumption',
            message: `Beat '${beat.name || beat.id}' has text that assumes player state but can be reached from ${incomingCount} different paths without condition checks. Players may reach this with different states.`,
            beatId: beat.id,
            beatName: beat.name,
            beatType: beat.type,
            problematicText: matches.map(m => `"${m.pattern}" (${m.category})`).join(', '),
            suggestedFix: `Either: 1) Use generic text that doesn't assume state, 2) Add a conditionBeat before this beat to gate access, or 3) Split into multiple beats with different text based on state`,
            incomingPaths: incomingCount
          });
        } else if (!isGated) {
          // Not a hub but still has state assumption without gating
          issues.push({
            type: 'info',
            category: 'ungated_state_reference',
            message: `Beat '${beat.name || beat.id}' references player state (${matches.map(m => m.category).join(', ')}) but isn't preceded by a condition check. Verify this is intentional.`,
            beatId: beat.id,
            beatName: beat.name,
            beatType: beat.type,
            problematicText: matches.map(m => `"${m.pattern}"`).join(', ')
          });
        }
      }
    }
  }

  return {
    valid: issues.filter(i => i.type === 'error').length === 0,
    issues,
    hubBeats,
    pathAnalysis: incomingPaths
  };
}

/**
 * Format validation result for display
 */
export function formatLogicValidationResult(result: LogicValidationResult): string {
  const lines: string[] = [];

  lines.push(`=== Story Logic Validation ===`);
  lines.push(`Beats reached in different states: ${result.hubBeats.length}`);
  if (result.hubBeats.length > 0) {
    lines.push(`  ${result.hubBeats.join(', ')}`);
  }

  const warnings = result.issues.filter(i => i.type === 'warning');
  const infos = result.issues.filter(i => i.type === 'info');

  if (warnings.length > 0) {
    lines.push(`\n⚠️ Warnings (${warnings.length}):`);
    for (const issue of warnings) {
      lines.push(`  [${issue.beatId}] ${issue.message}`);
      if (issue.problematicText) {
        lines.push(`    Text: ${issue.problematicText}`);
      }
      if (issue.suggestedFix) {
        lines.push(`    Fix: ${issue.suggestedFix}`);
      }
    }
  }

  if (infos.length > 0) {
    lines.push(`\nℹ️ Info (${infos.length}):`);
    for (const issue of infos) {
      lines.push(`  [${issue.beatId}] ${issue.message}`);
    }
  }

  if (warnings.length === 0 && infos.length === 0) {
    lines.push(`\n✓ No narrative logic issues detected`);
  }

  return lines.join('\n');
}
