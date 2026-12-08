import type { Story } from '../engine/Story';
import { normalizeRoles } from '../engine/roles';
import type { Beat } from '../beats/Beat';
import type { Connection, Condition } from '../types';
import { analysisLinks, EXTRA_LINK } from './analysisLinks';
import { isTextForCounter } from '../engine/variableValues';
import { StoryContext, PLAYTHROUGH_VARIABLE } from '../engine/StoryContext';
import type { GateOnTheWay, CounterRangeFacts, RangeClosure } from './StateSimulationAnalyzer';

/**
 * Analysis of a specific condition's satisfiability
 */
export interface ConditionAnalysis {
  condition: Condition;
  isSatisfiable: boolean;
  reason?: string;
  possibleValues?: {
    min: number;
    max: number;
  };
  suggestedFix?: string;
}

/**
 * Information about an unreachable beat
 */
export interface UnreachableBeat {
  beatId: string;
  beatName: string;
  beatType: string;
  reason: 'noIncoming' | 'impossibleCondition' | 'unreachableParent' | 'orphaned' | 'unreachableConditionTarget' | 'neverOffered';
  details: string;
  blockingConditions?: ConditionAnalysis[];
  incomingConnections?: Array<{
    sourceBeatId: string;
    sourceBeatName: string;
    connection: Connection;
  }>;
  suggestedFixes?: string[];
  /**
   * The search stopped at its limit before it could rule this beat out: a
   * link route leads here, so some way of playing it did not try may.
   */
  unsure?: boolean;
  /**
   * Out of reach within one playthrough: only values carried over a Replay
   * could get players here (and the search didn't replay that often).
   */
  afterReplays?: boolean;
}

/**
 * Warning about unreachable ConditionBeat targets
 */
export interface ConditionBeatWarning {
  conditionBeatId: string;
  conditionBeatName: string;
  unreachableBranch: 'true' | 'false';
  targetBeatId: string;
  condition: Condition;
  analysis: ConditionAnalysis;
}

/**
 * Warning about potentially problematic beats
 */
export interface ReachabilityWarning {
  beatId: string;
  message: string;
  severity: 'warning' | 'error';
  type: 'hard-to-reach' | 'conditional-only';
}

/**
 * Information about a broken connection (pointing to non-existent beat)
 */
export interface BrokenConnection {
  sourceBeatId: string;
  sourceBeatName: string;
  targetId: string;
  label?: string;
}

/**
 * Result of reachability analysis
 */
export interface ReachabilityResult {
  reachableBeats: Set<string>;
  unreachableBeats: UnreachableBeat[];
  warnings: ReachabilityWarning[];
  orphanedBeats: string[];
  brokenConnections: BrokenConnection[];
  conditionBeatWarnings: ConditionBeatWarning[];
  analysis: {
    totalBeats: number;
    reachableCount: number;
    unreachableCount: number;
    orphanedCount: number;
    brokenConnectionCount: number;
    unreachableConditionTargetCount: number;
  };
}

/**
 * Configuration for reachability analysis
 */
export interface ReachabilityConfig {
  analyzeConditions?: boolean; // Analyze condition satisfiability (default: true)
  detectOrphans?: boolean; // Detect beats with no incoming connections (default: true)
  suggestFixes?: boolean; // Generate fix suggestions (default: true)
  /**
   * Beats on a simulated playthrough. Given, they decide what is reachable:
   * a beat that is linked but that no way of playing gets to is unreachable.
   * Without it, reachable means linked from the start.
   */
  playedBeats?: ReadonlySet<string>;
  /** The search behind playedBeats stopped at its limit before trying everything. */
  searchLimited?: boolean;
  /**
   * The conditions on a link between two played beats, with how many of the
   * states players arrive in meet each (StateSimulationAnalyzer.gatesOnTheWay):
   * says which of them keeps a never-taken link closed.
   */
  gatesOnTheWay?: (fromBeatId: string, toBeatId: string) => GateOnTheWay[][];
  /**
   * The counter ranges the search ran with (StateSimulationAnalyzer.rangeFacts):
   * beats outside them and links they shut are out on every way of playing.
   */
  ranges?: CounterRangeFacts | null;
  /**
   * The same within one playthrough (StateSimulationAnalyzer.oneRunFacts): a
   * beat the search left open that is out of reach here needs Replays.
   */
  oneRun?: CounterRangeFacts | null;
}

/**
 * ReachabilityAnalyzer - Analyzes which beats can be reached in a story
 *
 * Uses breadth-first search to find all reachable beats, then analyzes
 * why unreachable beats cannot be reached (impossible conditions, missing
 * connections, etc.)
 */
function conditionsIn(condition: unknown): any[] {
  return (Array.isArray(condition) ? condition : [condition]).filter(Boolean);
}

/** A condition in words: "Gold in the player's bag", "a visit to \"Talk to Skuli\"". */
export function describeGate(c: any, beatName: (id: string) => string, characterName: (id: string) => string = (id) => id): string {
  const name = c.variableName || c.variable || c.left;
  const negative = c.operator === 'not' || c.operator === '!=' || c.checkType === 'notHas';
  switch (c.type) {
    case 'inventory': return negative ? `not having ${c.item || c.value || c.right}` : `${c.item || c.value || c.right} in the player's bag`;
    case 'visitedBeat': {
      const where = `"${beatName(c.beatId || c.value)}"`;
      // After a restoreSnapshot of 'experience' the two records differ.
      if (c.memory === 'forgotten') return `${negative ? 'no forgotten visit' : 'a forgotten visit'} to ${where}`;
      if (c.memory === 'actual') return `${negative ? 'no visit' : 'a visit'} to ${where}, remembered or not`;
      return `${negative ? 'no visit' : 'a visit'} to ${where}`;
    }
    case 'variable':
    case 'counter': return `${name} ${c.operator || '=='} ${c.value ?? c.right}`;
    case 'roleHolder': {
      const role = String(c.role || 'player').replace(/^@/, '');
      // As the engine reads it: the character, else the value (StoryContext).
      const who = String(c.character || c.value || '').replace(/^@/, '');
      return `${negative ? 'someone other than ' : ''}${who ? characterName(who) : 'nobody'} as the ${role}`;
    }
    default: return `a ${c.type} condition`;
  }
}

/** Names a story's characters by id or name, as the story shows them; unknown ids stay as they are. */
export function characterNamer(story: Story): (id: string) => string {
  return (id) => {
    const characters: any[] = (story as any).getCharacters?.() ?? [];
    const c = characters.find((x) => x?.id === id || x?.name === id);
    return c?.displayName || c?.name || id;
  };
}

export class ReachabilityAnalyzer {
  private story: Story;
  private config: Required<Omit<ReachabilityConfig, 'playedBeats' | 'searchLimited' | 'gatesOnTheWay' | 'ranges' | 'oneRun'>>
    & Pick<ReachabilityConfig, 'playedBeats' | 'searchLimited' | 'gatesOnTheWay' | 'ranges' | 'oneRun'>;
  private counterModifications: Map<string, { min: number; max: number }>;
  private variableValues: Map<string, Set<any>>;
  /** Variables with a Project Settings default: they never start unset. */
  private variablesWithStartValue = new Set<string>();
  private stateAnalyzed: boolean = false;
  /** Where each variable (v), counter (c) and item (i) is changed: beat id → the values it sets. */
  private setters = new Map<string, Map<string, Set<string>>>();
  /** The beat whose effects are being read. */
  private settingBeat: string | null = null;
  private brokenConnections: BrokenConnection[] = [];
  private conditionBeatWarnings: ConditionBeatWarning[] = [];

  /** A character by its id, as the story names them. */
  private characterName = (id: string): string => characterNamer(this.story)(id);

  constructor(story: Story, config: ReachabilityConfig = {}) {
    this.story = story;
    this.config = {
      analyzeConditions: config.analyzeConditions ?? true,
      detectOrphans: config.detectOrphans ?? true,
      suggestFixes: config.suggestFixes ?? true,
      playedBeats: config.playedBeats,
      searchLimited: config.searchLimited,
      gatesOnTheWay: config.gatesOnTheWay,
      ranges: config.ranges,
      oneRun: config.oneRun,
    };
    this.counterModifications = new Map();
    this.variableValues = new Map();
  }

  /**
   * Analyze reachability of all beats in the story
   */
  public analyze(): ReachabilityResult {
    console.log('[ReachabilityAnalyzer] Starting reachability analysis...');

    const allBeats = this.story.getAllBeats();
    const totalBeats = allBeats.length;

    if (totalBeats === 0) {
      console.warn('[ReachabilityAnalyzer] No beats in story');
      return this.createEmptyResult();
    }

    // Reset for new analysis
    this.brokenConnections = [];
    this.conditionBeatWarnings = [];

    // Step 1: Analyze counter and variable modifications
    if (this.config.analyzeConditions) {
      this.ensureStateAnalyzed();
    }

    // Step 2: Find all reachable beats via BFS (also detects broken connections)
    const linkedBeats = this.findReachableBeats();
    const played = this.config.playedBeats;
    const reachableBeats = played
      ? new Set([...linkedBeats].filter((id) => played.has(id)))
      : linkedBeats;

    // Step 3: Analyze unreachable beats
    // Stopped at its limit, the search can't rule out what an open link route
    // leads to; what none does is unreachable whatever it tried.
    const openLinked = this.config.searchLimited ? this.beatsOnOpenLinks() : new Set<string>();
    const unreachableBeats = this.analyzeUnreachableBeats(allBeats, reachableBeats, openLinked);

    // Step 4: Detect orphaned beats (no incoming connections)
    const orphanedBeats = this.config.detectOrphans
      ? this.detectOrphanedBeats(allBeats)
      : [];

    // Step 5: Analyze ConditionBeat internal conditions for unreachable targets
    if (this.config.analyzeConditions) {
      this.analyzeConditionBeats(allBeats, reachableBeats);
    }

    // Step 6: Generate warnings. With played beats the simulation has already
    // settled it: a beat that was played is no longer in question for sitting
    // behind a condition, and a branch only counts if its target went unplayed.
    const warnings = played ? [] : this.generateWarnings(reachableBeats);
    if (played) {
      this.conditionBeatWarnings = this.conditionBeatWarnings.filter((w) => !played.has(w.targetBeatId));
    }

    console.log(`[ReachabilityAnalyzer] Analysis complete. ${reachableBeats.size}/${totalBeats} beats reachable, ${this.brokenConnections.length} broken connections, ${this.conditionBeatWarnings.length} condition warnings`);

    return {
      reachableBeats,
      unreachableBeats,
      warnings,
      orphanedBeats,
      brokenConnections: this.brokenConnections,
      conditionBeatWarnings: this.conditionBeatWarnings,
      analysis: {
        totalBeats,
        reachableCount: reachableBeats.size,
        unreachableCount: unreachableBeats.length,
        orphanedCount: orphanedBeats.length,
        brokenConnectionCount: this.brokenConnections.length,
        unreachableConditionTargetCount: this.conditionBeatWarnings.length
      }
    };
  }

  /**
   * Find all beats reachable from the first beat using BFS
   */
  private findReachableBeats(): Set<string> {
    const reachable = new Set<string>();
    const queue: string[] = [];

    const firstBeatId = this.story.getFirstBeatId();
    if (!firstBeatId) {
      console.warn('[ReachabilityAnalyzer] No first beat found');
      return reachable;
    }

    queue.push(firstBeatId);
    reachable.add(firstBeatId);

    while (queue.length > 0) {
      const beatId = queue.shift()!;
      const beat = this.story.getBeat(beatId);

      if (!beat) continue;

      // Every link out: choices, auto-advance, requirement fallbacks, timer
      // and QR targets (analysisLinks — the walk every analyzer shares).
      for (const connection of analysisLinks(beat)) {
        // First, verify the target beat actually exists
        const targetBeat = this.story.getBeat(connection.targetId);
        if (!targetBeat) {
          // Record broken connection (pointing to non-existent beat)
          this.brokenConnections.push({
            sourceBeatId: beatId,
            sourceBeatName: beat.name,
            targetId: connection.targetId,
            label: connection.label
          });
          continue; // Don't add non-existent beats to reachable set
        }

        // For unconditional connections, mark as reachable
        // When config.analyzeConditions is false, treat all connections as reachable
        const isReachable = !connection.condition ||
                            !this.config.analyzeConditions ||
                            this.isConditionPossible(connection.condition);

        if (isReachable) {
          if (!reachable.has(connection.targetId)) {
            reachable.add(connection.targetId);
            queue.push(connection.targetId);
          }
        }
      }
    }

    return reachable;
  }

  /**
   * Ensure state modifications have been analyzed (lazy initialization)
   */
  private ensureStateAnalyzed(): void {
    if (this.stateAnalyzed) return;
    this.analyzeStateModifications();
    this.stateAnalyzed = true;
  }

  /**
   * Analyze all beats to find counter and variable modifications
   */
  private analyzeStateModifications(): void {
    this.counterModifications.clear();
    this.variableValues.clear();
    this.variablesWithStartValue.clear();
    this.setters.clear();

    // Values a variable has without any beat setting it: its Project
    // Settings default (the runtime starts it there), and the built-in
    // playthrough count, which can be any run number (marked like user input).
    const defs = (this.story as any).getSettings?.()?.variables;
    for (const def of Array.isArray(defs) ? defs : []) {
      if (def?.name && def.defaultValue !== undefined && def.defaultValue !== '') {
        if (!this.variableValues.has(def.name)) this.variableValues.set(def.name, new Set());
        this.variableValues.get(def.name)!.add(def.defaultValue);
        this.variablesWithStartValue.add(def.name);
      }
    }
    this.variableValues.set(PLAYTHROUGH_VARIABLE, new Set(['__user_input__']));

    const allBeats = this.story.getAllBeats();

    for (const beat of allBeats) {
      const params = beat.getParameters();
      this.settingBeat = beat.id;

      // Items a beat hands over: Add/Remove Inventory (add, or a transfer), a picked prop.
      if (beat.type === 'addRemoveInventory') {
        const item = params.item || params.prop;
        const action = params.action || params.operation || 'add';
        if (item && (action === 'add' || action === 'transfer')) this.noteSetter('i', item);
      }
      if (beat.type === 'pickProp') {
        for (const prop of Array.isArray(params.props) ? params.props : []) {
          const item = prop?.inventoryName || prop?.locationName || prop?.name || prop?.id;
          if (item) this.noteSetter('i', item);
        }
      }

      // Analyze SetVariable beats (including 'variable' alias)
      if (beat.type === 'setVariable' || beat.type === 'variable') {
        const varType = params.type; // 'variable' or 'counter'
        const varName = params.name;
        const varValue = params.value;
        const operation = params.operation || 'set';

        if (!varName) continue;

        this.noteSetter(varType === 'counter' ? 'c' : 'v', varName, varValue);
        if (varType === 'variable') {
          // Track variable values
          if (!this.variableValues.has(varName)) {
            this.variableValues.set(varName, new Set());
          }
          this.variableValues.get(varName)!.add(varValue);
        } else if (varType === 'counter') {
          // Track counter modifications
          const value = Number(varValue) || 0;

          if (!this.counterModifications.has(varName)) {
            this.counterModifications.set(varName, { min: 0, max: 0 });
          }

          const range = this.counterModifications.get(varName)!;

          if (operation === 'set') {
            range.max = Math.max(range.max, value);
            range.min = Math.min(range.min, value);
          } else if (operation === 'change' || operation === 'add') {
            // 'change' or 'add' operation adds to current value
            if (value > 0) {
              range.max += value;
            } else {
              range.min += value;
            }
          } else if (operation === 'subtract') {
            // 'subtract' operation subtracts from current value
            if (value > 0) {
              range.min -= value;
            } else {
              range.max -= value;
            }
          } else if (operation === 'multiply') {
            // 'multiply' operation - conservative estimate
            if (value > 0) {
              const newMax = Math.max(range.max * value, range.min * value);
              const newMin = Math.min(range.max * value, range.min * value);
              range.max = newMax;
              range.min = newMin;
            } else if (value < 0) {
              // Negative multiplier inverts the range
              const newMax = Math.max(range.max * value, range.min * value);
              const newMin = Math.min(range.max * value, range.min * value);
              range.max = newMax;
              range.min = newMin;
            }
          } else if (operation === 'divide') {
            // 'divide' operation - conservative estimate
            if (value !== 0) {
              const newMax = Math.max(range.max / value, range.min / value);
              const newMin = Math.min(range.max / value, range.min / value);
              range.max = newMax;
              range.min = newMin;
            }
          }
        }
      }

      // Effects wherever a beat keeps them: choices of every choice beat
      // (multiChoice, chooseCharacter, movementChoice, pickProp, hotspots …),
      // dialog lines and continue steps, random branches, link effects,
      // updateAffect rows. Only movementChoice/pickProp/dialogTree counter
      // effects were read before, and setVariable effects never — so any
      // variable a choice sets read as "never set in the story".
      this.collectEffectsOf(beat, params);

      // Analyze inputText and keypad beats (user input saved to variable/counter)
      if (beat.type === 'inputText' || beat.type === 'keypad') {
        const saveToType = params.saveToType;
        if (saveToType === 'variable') {
          const varName = params.variable;
          if (varName) {
            this.noteSetter('v', varName, 'what the player enters');
            if (!this.variableValues.has(varName)) {
              this.variableValues.set(varName, new Set());
            }
            // Sentinel: user input can be anything
            this.variableValues.get(varName)!.add('__user_input__');
          }
        } else if (saveToType === 'counter') {
          const counterName = params.counter;
          if (counterName) {
            this.noteSetter('c', counterName);
            if (!this.counterModifications.has(counterName)) {
              this.counterModifications.set(counterName, { min: 0, max: 0 });
            }
            // User input is unbounded — widen range conservatively
            const range = this.counterModifications.get(counterName)!;
            range.min = Math.min(range.min, -999999);
            range.max = Math.max(range.max, 999999);
          }
        }
      }
    }
    this.settingBeat = null;
  }

  /** Note that the beat being read changes a variable (v), counter (c) or item (i). */
  private noteSetter(kind: 'v' | 'c' | 'i', name: unknown, value?: unknown): void {
    if (!this.settingBeat || typeof name !== 'string' || !name) return;
    const key = `${kind}\u0001${name}`;
    let byBeat = this.setters.get(key);
    if (!byBeat) this.setters.set(key, (byBeat = new Map()));
    let values = byBeat.get(this.settingBeat);
    if (!values) byBeat.set(this.settingBeat, (values = new Set()));
    if (value !== undefined && value !== null && value !== '') values.add(String(value));
  }

  /**
   * Where the story changes what a condition reads, in words: "markFakeRole
   * is set in \"Call Mark\" (to made)". Beats no way of playing reaches say so.
   */
  private whereSet(c: any): string | null {
    if (!c || typeof c !== 'object') return null;
    this.ensureStateAnalyzed();
    if (c.type === 'visitedBeat') {
      const visited = this.story.getBeat(c.beatId || c.value);
      const negative = c.operator === '!=' || c.operator === 'not';
      if (!visited || negative || !this.config.playedBeats) return null;
      return this.config.playedBeats.has(visited.id)
        ? `"${visited.name.trim()}" is reached on some ways of playing`
        : `"${visited.name.trim()}" is not reached`;
    }
    const name = c.variableName || c.variable || c.left;
    const item = c.item || c.value || c.right;
    const [key, what] =
      c.type === 'variable' && name ? [`v\u0001${name}`, name]
      : c.type === 'counter' && name ? [`c\u0001${name}`, name]
      : c.type === 'inventory' && item ? [`i\u0001${item}`, item]
      : [null, null];
    if (!key) return null;
    const byBeat = this.setters.get(key);
    if (!byBeat || byBeat.size === 0) {
      if (c.type === 'variable') return this.variablesWithStartValue.has(name) ? `Nothing in the story sets ${name}: it keeps its starting value` : `Nothing in the story sets ${name}`;
      if (c.type === 'counter') return `Nothing in the story changes ${name}`;
      return null;
    }
    const played = this.config.playedBeats;
    const entries = [...byBeat].map(([beatId, values]) => ({ beatId, values, reached: !played || played.has(beatId) }));
    entries.sort((a, b) => Number(b.reached) - Number(a.reached));
    const shown = entries.slice(0, 3).map((e) => {
      const beatName = `"${this.story.getBeat(e.beatId)?.name?.trim() || e.beatId}"`;
      const notes = [
        ...(c.type === 'variable' && e.values.size > 0 ? [`to ${[...e.values].join(' or ')}`] : []),
        ...(e.reached ? [] : ['not reached']),
      ];
      return notes.length > 0 ? `${beatName} (${notes.join(', ')})` : beatName;
    });
    const more = entries.length - shown.length;
    const list = more > 0 ? `${shown.join(', ')} and ${more} more` : shown.length > 1 ? `${shown.slice(0, -1).join(', ')} and ${shown[shown.length - 1]}` : shown[0];
    const verb = c.type === 'variable' ? 'is set in' : c.type === 'counter' ? 'changes in' : 'is given in';
    return `${what} ${verb} ${list}`;
  }

  /** Walk a beat's parameters and links and record every state-changing effect. */
  private collectEffectsOf(beat: any, params: any): void {
    const seen = new Set<object>();
    const visit = (node: any, depth: number): void => {
      if (!node || typeof node !== 'object' || depth > 2000 || seen.has(node)) return;
      seen.add(node);
      if (Array.isArray(node)) {
        for (const child of node) visit(child, depth + 1);
        return;
      }
      this.recordEffect(node);
      // Legacy flat counter fields on a choice (counter + counterValue, or counterEffect)
      if (node.counterEffect || (node.counter !== undefined && node.counterValue !== undefined)) {
        this.analyzeChoiceCounterEffects(node);
      }
      for (const key of Object.keys(node)) visit(node[key], depth + 1);
    };
    visit(params, 0);
    visit(beat.connections, 0);
  }

  /** Record one effect object (setVariable / incrementCounter / setCounter). */
  private recordEffect(effect: any): void {
    if (effect.type === 'addInventory') this.noteSetter('i', effect.target || effect.item);
    else if (effect.type === 'counter') this.noteSetter('c', effect.counter);
    else if (effect.type === 'variable') this.noteSetter('v', effect.variable, effect.value ?? true);
    if (effect.type === 'setVariable') {
      const name = effect.target || effect.variable || effect.variableName;
      if (typeof name !== 'string' || !name) return;
      this.noteSetter('v', name, effect.value ?? true);
      if (!this.variableValues.has(name)) this.variableValues.set(name, new Set());
      this.variableValues.get(name)!.add(effect.value);
    } else if (effect.type === 'incrementCounter' || effect.type === 'setCounter') {
      const name = effect.target;
      if (typeof name !== 'string' || !name) return;
      this.noteSetter('c', name);
      if (!this.counterModifications.has(name)) this.counterModifications.set(name, { min: 0, max: 0 });
      const range = this.counterModifications.get(name)!;
      if (effect.type === 'setCounter') {
        const value = Number(effect.value) || 0;
        range.max = Math.max(range.max, value);
        range.min = Math.min(range.min, value);
      } else {
        // The runtime treats a missing or non-numeric delta as +1.
        const delta = Number(effect.value) || 1;
        if (delta > 0) range.max += delta;
        else range.min += delta;
      }
    }
  }

  /**
   * Extract counter modifications from a choice's flat counter fields (legacy)
   */
  private analyzeChoiceCounterEffects(choice: any): void {
    // effects[] entries are recorded by recordEffect; this reads only the
    // legacy flat fields, unless an effect already covers the same counter.
    const counterName = choice.counterEffect?.counter || choice.counter;
    const counterValue = choice.counterEffect?.value ?? choice.counterValue;
    if (counterName && counterValue !== undefined) {
      // Only process if not already handled via effects array
      const alreadyProcessed = choice.effects?.some((e: any) =>
        (e.type === 'incrementCounter' || e.type === 'setCounter') && e.target === counterName
      );
      if (!alreadyProcessed) {
        this.noteSetter('c', counterName);
        const value = Number(counterValue) || 0;
        if (!this.counterModifications.has(counterName)) {
          this.counterModifications.set(counterName, { min: 0, max: 0 });
        }
        const range = this.counterModifications.get(counterName)!;
        if (value > 0) range.max += value;
        else range.min += value;
      }
    }
  }

  /**
   * Check if a condition is theoretically possible
   */
  private isConditionPossible(condition: Condition | Condition[]): boolean {
    // A choice's conditions (Multi Choice, Free Layout buttons) all have to hold.
    if (Array.isArray(condition)) return condition.every((c) => !c || this.isConditionPossible(c));
    const analysis = this.analyzeCondition(condition);
    return analysis.isSatisfiable;
  }

  /**
   * Analyze a specific condition for satisfiability
   */
  public analyzeCondition(condition: Condition): ConditionAnalysis {
    // Ensure state modifications have been analyzed
    this.ensureStateAnalyzed();

    const { type, operator, left, right, counter1, counter2, beatId } = condition;

    switch (type) {
      case 'counter': {
        const counterName = left;
        const requiredValue = right;

        if (!counterName || requiredValue === undefined) {
          return {
            condition,
            isSatisfiable: true,
            reason: 'Invalid condition format'
          };
        }

        if (isTextForCounter(requiredValue)) {
          if (operator === '!=') return { condition, isSatisfiable: true };
          return {
            condition,
            isSatisfiable: false,
            reason: `"${counterName}" is checked as a counter, and a counter holds a number, so it can never match the text "${requiredValue}"`,
            suggestedFix: `If "${counterName}" holds text, change this check to a Variable check`,
          };
        }

        const range = this.counterModifications.get(counterName);

        if (!range) {
          return {
            condition,
            isSatisfiable: false,
            reason: `Counter "${counterName}" is never modified in the story`,
            suggestedFix: `Add a setVariable beat or choice that modifies "${counterName}"`
          };
        }

        const isSatisfiable = this.checkCounterCondition(range, operator, requiredValue);

        if (!isSatisfiable) {
          return {
            condition,
            isSatisfiable: false,
            reason: `Counter "${counterName}" cannot satisfy ${operator} ${requiredValue}. Range: ${range.min} to ${range.max}`,
            possibleValues: range,
            suggestedFix: this.suggestCounterFix(counterName, operator, requiredValue, range)
          };
        }

        return {
          condition,
          isSatisfiable: true,
          possibleValues: range
        };
      }

      case 'counterCompare': {
        if (!counter1 || !counter2) {
          return { condition, isSatisfiable: true };
        }

        const range1 = this.counterModifications.get(counter1);
        const range2 = this.counterModifications.get(counter2);

        if (!range1 || !range2) {
          return {
            condition,
            isSatisfiable: false,
            reason: `One or both counters ("${counter1}", "${counter2}") are never modified`
          };
        }

        // Conservative: assume satisfiable if ranges overlap
        return {
          condition,
          isSatisfiable: true,
          possibleValues: range1
        };
      }

      case 'variable': {
        const varName = left;
        const requiredValue = right;

        if (!varName) {
          return { condition, isSatisfiable: true };
        }

        const possibleValues = this.variableValues.get(varName);
        if (!possibleValues || possibleValues.size === 0) {
          return {
            condition,
            isSatisfiable: false,
            reason: `Variable "${varName}" is never set in the story`,
            suggestedFix: `Add a setVariable beat that sets "${varName}"`
          };
        }

        // If user input can set this variable, any value is possible
        if (possibleValues.has('__user_input__')) {
          return { condition, isSatisfiable: true };
        }

        const isSatisfiable = Array.from(possibleValues).some(val =>
          this.compareValues(val, operator, requiredValue)
        );

        if (!isSatisfiable) {
          return {
            condition,
            isSatisfiable: false,
            reason: `Variable "${varName}" never equals ${requiredValue}. Possible values: ${Array.from(possibleValues).join(', ')}`,
            suggestedFix: `Change condition or add setVariable that sets "${varName}" to ${requiredValue}`
          };
        }

        return { condition, isSatisfiable: true };
      }

      case 'inventory':
      case 'visitedBeat':
      case 'timer':
        // These are runtime-dependent, assume satisfiable
        return { condition, isSatisfiable: true };

      case 'roleHolder': {
        // Any candidate can come to play the role; anyone else never does.
        const roleId = String((condition as any).role || '').replace(/^@/, '');
        const role = normalizeRoles((this.story as any).getSettings?.()?.roles).find((r) => r.id === roleId);
        const who = (condition as any).character;
        if (!role) {
          return { condition, isSatisfiable: false, reason: `There is no role "${roleId}" under Characters ▸ Roles`, suggestedFix: 'Add the role under Characters ▸ Roles' };
        }
        if (operator === '==' && who && !role.candidates.includes(who)) {
          return { condition, isSatisfiable: false, reason: `${who} is not one of the characters who can play @${roleId}`, suggestedFix: `Add ${who} to the role's characters, or test for one of them` };
        }
        return { condition, isSatisfiable: true };
      }

      default:
        return { condition, isSatisfiable: true };
    }
  }

  /**
   * Check if a counter condition can be satisfied
   */
  private checkCounterCondition(
    range: { min: number; max: number },
    operator: string,
    value: number
  ): boolean {
    switch (operator) {
      case '==':
        return range.min <= value && value <= range.max;
      case '!=':
        return true; // Always possible
      case '>':
        return range.max > value;
      case '>=':
        return range.max >= value;
      case '<':
        return range.min < value;
      case '<=':
        return range.min <= value;
      default:
        return true;
    }
  }

  /**
   * Compare two values with an operator
   */
  private compareValues(left: any, operator: string, right: any): boolean {
    switch (operator) {
      case '==':
        return left === right;
      case '!=':
        return left !== right;
      case '>':
        return left > right;
      case '>=':
        return left >= right;
      case '<':
        return left < right;
      case '<=':
        return left <= right;
      case 'contains':
        return String(left).includes(String(right));
      case 'not':
        return !left;
      default:
        return true;
    }
  }

  /**
   * Suggest a fix for an unsatisfiable counter condition
   */
  private suggestCounterFix(
    counterName: string,
    operator: string,
    required: number,
    range: { min: number; max: number }
  ): string {
    switch (operator) {
      case '>=':
      case '>':
        if (range.max < required) {
          const needed = required - range.max;
          return `Add ${needed} more to "${counterName}" via setVariable or choice effects`;
        }
        break;
      case '<=':
      case '<':
        if (range.min > required) {
          return `Reduce minimum value of "${counterName}" or change condition threshold`;
        }
        break;
      case '==':
        if (required < range.min || required > range.max) {
          return `Add a setVariable beat that sets "${counterName}" to exactly ${required}`;
        }
        break;
    }

    return `Adjust counter "${counterName}" values or modify condition`;
  }

  /**
   * Analyze why beats are unreachable
   */
  private analyzeUnreachableBeats(
    allBeats: Beat[],
    reachableBeats: Set<string>,
    openLinked: Set<string>
  ): UnreachableBeat[] {
    const unreachable: UnreachableBeat[] = [];

    for (const beat of allBeats) {
      if (reachableBeats.has(beat.id)) continue;

      // Find all incoming connections
      const incomingConnections = this.findIncomingConnections(beat.id, allBeats);

      let reason: UnreachableBeat['reason'] = 'noIncoming';
      let details = 'No paths lead to this beat';
      const blockingConditions: ConditionAnalysis[] = [];
      const suggestedFixes: string[] = [];

      if (incomingConnections.length === 0) {
        reason = 'orphaned';
        details = 'This beat has no incoming connections';
        suggestedFixes.push(`Add a connection from another beat to "${beat.name}"`);
      } else {
        // Check if all incoming connections are blocked by impossible conditions
        let hasImpossibleCondition = false;
        let allParentsUnreachable = true;

        for (const incoming of incomingConnections) {
          const sourceBeat = this.story.getBeat(incoming.sourceBeatId);
          if (sourceBeat && reachableBeats.has(incoming.sourceBeatId)) {
            allParentsUnreachable = false;
          }

          if (incoming.connection.condition) {
            const analysis = this.analyzeCondition(incoming.connection.condition);
            blockingConditions.push(analysis);

            if (!analysis.isSatisfiable) {
              hasImpossibleCondition = true;
              if (analysis.suggestedFix) {
                suggestedFixes.push(analysis.suggestedFix);
              }
            }
          }
        }

        const reachedParents = incomingConnections.filter((i) => reachableBeats.has(i.sourceBeatId));
        const replays = openLinked.has(beat.id) ? this.afterReplaysDetails(beat.id, reachedParents) : null;
        if (this.config.playedBeats && reachedParents.length > 0) {
          reason = 'neverOffered';
          details = replays || this.neverOfferedDetails(beat.id, reachedParents, openLinked.has(beat.id));
        } else if (hasImpossibleCondition) {
          reason = 'impossibleCondition';
          details = 'All paths to this beat have impossible conditions';
        } else if (allParentsUnreachable) {
          reason = 'unreachableParent';
          details = 'All beats that connect to this beat are themselves unreachable';
        }
      }

      unreachable.push({
        beatId: beat.id,
        beatName: beat.name,
        beatType: beat.type,
        reason,
        details,
        ...(openLinked.has(beat.id) ? { unsure: true } : {}),
        ...(openLinked.has(beat.id) && this.config.oneRun && !this.config.oneRun.reached.has(beat.id) ? { afterReplays: true } : {}),
        blockingConditions: blockingConditions.length > 0 ? blockingConditions : undefined,
        incomingConnections,
        suggestedFixes: suggestedFixes.length > 0 ? suggestedFixes : undefined
      });
    }

    return unreachable;
  }

  /**
   * Beats a link route from the start leads to, leaving out links that are
   * closed whatever players do: a condition on the way that can never hold.
   */
  private beatsOnOpenLinks(): Set<string> {
    const first = this.story.getFirstBeatId();
    const open = new Set<string>(first ? [first] : []);
    const todo = [...open];
    while (todo.length > 0) {
      const beat = this.story.getBeat(todo.pop()!);
      if (!beat) continue;
      for (const conn of analysisLinks(beat)) {
        if (open.has(conn.targetId) || !this.story.getBeat(conn.targetId) || this.linkNeverOpens(beat, conn)) continue;
        if (this.config.ranges && !this.config.ranges.reached.has(conn.targetId)) continue;
        open.add(conn.targetId);
        todo.push(conn.targetId);
      }
    }
    return open;
  }

  /** A link with a condition on the way that can never hold (neverHolds). */
  private linkNeverOpens(beat: Beat, conn: Connection): boolean {
    if (this.config.ranges?.closed(beat.id, conn.targetId)) return true;
    if (conditionsIn(conn.condition).some((c) => this.neverHolds(c))) return true;
    if (beat.type === 'conditionBeat') {
      const params: any = beat.getParameters();
      const more = Array.isArray(params.moreConditions) ? params.moreConditions : [];
      if (conn.targetId === params.trueTarget && conn.targetId !== params.falseTarget && more.length === 0
        && params.condition && this.neverHolds(params.condition)) return true;
    }
    // Closed only if every way through has one (a Dialog Tree can have several).
    const ways = this.config.gatesOnTheWay?.(beat.id, conn.targetId) ?? [];
    return ways.length > 0 && ways.every((gates) => gates.some((g) =>
      g.neverShown || (g.earlierLine && g.conditions.length === 0) || (!g.earlierLine && g.conditions.some((c) => this.neverHolds(c)))));
  }

  /**
   * Why a condition can never hold, whatever the players do, or null. Only
   * what is certain: text checked as a counter, a variable nothing sets to
   * that value, an item nothing gives the player.
   */
  private neverHolds(c: any): string | null {
    if (!c || typeof c !== 'object') return null;
    this.ensureStateAnalyzed();
    const name = c.variableName || c.variable || c.left;
    const value = c.value ?? c.right;
    const op = c.operator || '==';
    if (c.type === 'counter' && name && isTextForCounter(value) && op !== '!=') {
      return `${name} is checked as a counter, and a counter holds a number, so it can never be "${value}"`;
    }
    if (c.type === 'variable' && name && (op === '==' || op === '===')) {
      if (value === undefined || value === null || value === '' || value === 0 || value === '0' || value === false || value === 'false') return null;
      const values = this.variableValues.get(name) ?? new Set();
      if (values.has('__user_input__')) return null;
      // Loosely, as the runtime compares: 1 matches "1", true matches "true".
      const same = (v: unknown) => String(v) === String(value)
        || (String(v).trim() !== '' && String(value).trim() !== '' && Number(v) === Number(value));
      if ([...values].some(same)) return null;
      return values.size === 0 ? `Nothing in the story sets ${name}` : `Nothing in the story sets ${name} to ${value}`;
    }
    if (c.type === 'inventory') {
      const item = String(c.item || c.value || c.right || '');
      if (!item || c.quantityCheck || c.checkType === 'quantity' || c.checkType === 'notHas' || op === 'not' || op === '!=') return null;
      if ((this.setters.get(`i\u0001${item}`)?.size ?? 0) > 0) return null;
      const characters: any[] = (this.story as any).getCharacters?.() ?? [];
      const carriers = characters.filter((ch) => (Array.isArray(ch?.inventory) ? ch.inventory : []).some((it: any) => String(it?.name ?? '').trim() === item));
      if (carriers.some((ch) => ch?.role === 'player')) return null;
      return carriers.length > 0
        ? `Nothing in the story gives ${item} to the player: only ${carriers.map((ch) => ch.name).join(' and ')} ${carriers.length === 1 ? 'carries' : 'carry'} it`
        : `Nothing in the story gives ${item}`;
    }
    return null;
  }

  /**
   * Why a link from a played beat is never taken: the Condition beat's check
   * that always goes the other way, or the conditions on the way that the
   * players who get there don't meet, and where the story sets what they read.
   */
  private neverOfferedDetails(
    beatId: string,
    reachedParents: Array<{ sourceBeatId: string; sourceBeatName: string; connection: Connection }>,
    unsure: boolean,
  ): string {
    const nameOf = (id: string) => this.story.getBeat(id)?.name ?? id;
    const names = [...new Set(reachedParents.map((i) => `"${i.sourceBeatName}"`))].join(', ');
    const noWay = unsure ? 'no way of playing the search tried' : 'no way of playing';
    const withHints = (text: string, conditions: any[]): string => {
      const hints = [...new Set(conditions.map((c) => this.neverHolds(c) ?? this.whereSet(c)).filter((h): h is string => !!h))];
      return hints.length > 0 ? `${text}. ${hints.join('. ')}.` : text;
    };

    // Ruled out by the counter ranges: certain, and they say why.
    for (const parent of reachedParents) {
      const why = this.config.ranges?.closed(parent.sourceBeatId, beatId);
      if (why) return withHints(this.rangeClosedDetails(parent.sourceBeatId, why, nameOf), why.conditions);
    }

    const checker = reachedParents.map((i) => this.story.getBeat(i.sourceBeatId)).find((b) => b?.type === 'conditionBeat');
    const asked = checker ? (checker.getParameters() as any).condition : null;
    if (asked) {
      return withHints(
        `"${checker!.name}" checks ${describeGate(asked, nameOf, this.characterName)}, and on every way of playing${unsure ? ' the search tried' : ''} the answer sends players the other way, so this branch never runs`,
        conditionsIn(asked),
      );
    }

    const measured = this.config.gatesOnTheWay
      // Only parents with states to measure: one the other search reached has none.
      ? [...new Map(reachedParents
        .flatMap((i) => this.config.gatesOnTheWay!(i.sourceBeatId, beatId).flat())
        .filter((g) => g.of > 0)
        .map((g) => [`${g.earlierLine}|${JSON.stringify(g.conditions)}`, g] as const)).values()]
      : null;
    if (measured?.some((g) => g.neverShown)) {
      return `${names} links here, but the line or reply leading here is never shown: a next line before it always plays instead, or it is set to hidden`;
    }
    if (measured && measured.length > 0) {
      const describe = (g: GateOnTheWay) => g.earlierLine
        ? (g.conditions.length > 0
          ? `no earlier line taking its place (one does when ${g.conditions.map((c) => describeGate(c, nameOf, this.characterName)).join(' and ')})`
          : 'no earlier line taking its place (one always does)')
        : g.conditions.map((c) => describeGate(c, nameOf, this.characterName)).join(' and ');
      const closed = measured.filter((g) => g.met === 0);
      const shown = closed.length > 0 ? closed : measured;
      const needs = [...new Set(shown.map(describe))].join(' and ');
      const text = closed.length > 0
        ? `${names} links here, but it needs ${needs}, and ${noWay} has that there`
        : `${names} links here, but it needs ${needs} at once, and ${noWay} has all of that there`;
      return withHints(text, shown.flatMap((g) => g.conditions));
    }

    const conditions = reachedParents.flatMap((i) => conditionsIn(i.connection.condition));
    const gates = [...new Set(conditions.map((c) => describeGate(c, nameOf, this.characterName)))];
    return gates.length > 0
      ? withHints(`${names} links here, but it needs ${gates.join(' and ')}, and ${noWay} has that there`, conditions)
      : `${names} links here, but ${noWay} takes that link: the choice or line leading here is never on offer`;
  }

  /**
   * A beat out of reach within one playthrough but not across Replays: the
   * check that shuts it in one run, what it reads there, and the end screens
   * that carry values into the next run. Null if not that.
   */
  private afterReplaysDetails(
    beatId: string,
    reachedParents: Array<{ sourceBeatId: string; sourceBeatName: string; connection: Connection }>,
  ): string | null {
    const oneRun = this.config.oneRun;
    if (!oneRun || oneRun.reached.has(beatId)) return null;
    const nameOf = (id: string) => this.story.getBeat(id)?.name ?? id;
    let check = '';
    for (const parent of reachedParents) {
      const why = oneRun.closed(parent.sourceBeatId, beatId);
      if (!why) continue;
      const from = this.story.getBeat(parent.sourceBeatId);
      const gates = why.conditions.map((c) => describeGate(c, nameOf, this.characterName)).join(' and ');
      const values = why.values.length > 0 ? `, and in one playthrough ${why.values.join(' and ')}` : '';
      check = from?.type === 'conditionBeat'
        ? ` "${from.name}" checks ${gates}${values}.`
        : ` "${from?.name ?? parent.sourceBeatId}" links here, but it needs ${gates}${values}.`;
      break;
    }
    // The end screens players reach whose Restart resets nothing.
    const played = this.config.playedBeats;
    const keepers = this.story.getAllBeats().filter((b) => {
      if (b.type !== 'endScreen' || (played && !played.has(b.id))) return false;
      const p = b.getParameters() as any;
      return p.showRestart !== false && p.reset !== true;
    }).map((b) => `"${b.name}"`);
    const listed = keepers.length <= 2 ? keepers.join(' and ')
      : keepers.length === 3 ? `${keepers[0]}, ${keepers[1]} and ${keepers[2]}`
        : `${keepers[0]}, ${keepers[1]} and ${keepers.length - 2} more`;
    const carry = keepers.length > 0
      ? `${listed} restart${keepers.length === 1 ? 's' : ''} the story without resetting, so values carry into the next run`
      : 'values marked to keep across restarts carry into the next run';
    return `Can't be reached in one playthrough.${check} Only replaying can get players here: ${carry}. The search did not replay that often, so it may be reachable that way.`;
  }

  /** A link the counter ranges shut, in words: the check, and the values that settle it. */
  private rangeClosedDetails(fromId: string, why: RangeClosure, nameOf: (id: string) => string): string {
    const from = this.story.getBeat(fromId);
    const each = (list: any[]) => list.map((c) => describeGate(c, nameOf, this.characterName)).join(' and ');
    const ways = why.ways && why.ways.length > 1 ? why.ways : [why.conditions];
    const gates = ways.length === 1 ? each(ways[0]) : `either ${ways.map(each).join('; or ')}`;
    const values = why.values.length > 0 ? `, and ${why.values.join(' and ')}` : '';
    if (from?.type === 'conditionBeat') {
      return `"${from.name}" checks ${gates}${values}, so the answer always sends players the other way: this branch never runs`;
    }
    if (why.earlierLine) {
      return `"${from?.name ?? fromId}" links here, but an earlier line plays instead whenever ${gates}${values}, so the line or reply leading here is never shown`;
    }
    return `"${from?.name ?? fromId}" links here, but it needs ${gates}${values}, so no way of playing has that there`;
  }

  /**
   * Find all connections pointing to a specific beat
   */
  private findIncomingConnections(
    targetBeatId: string,
    allBeats: Beat[]
  ): Array<{ sourceBeatId: string; sourceBeatName: string; connection: Connection }> {
    const incoming: Array<{
      sourceBeatId: string;
      sourceBeatName: string;
      connection: Connection;
    }> = [];

    for (const beat of allBeats) {
      for (const connection of analysisLinks(beat)) {
        if (connection.targetId !== targetBeatId) continue;
        // Requirement redirects name their explanation.
        const req = connection.label === EXTRA_LINK.requiresFallback
          ? ((beat as any).requires as any[] | undefined)?.find((r) => r?.fallbackTarget === targetBeatId)
          : undefined;
        incoming.push({
          sourceBeatId: beat.id,
          sourceBeatName: beat.name,
          connection: req
            ? { targetId: targetBeatId, label: `requires: ${req.explanation ? String(req.explanation).slice(0, 40) : 'fallback'}` }
            : connection
        });
      }
    }

    return incoming;
  }

  /**
   * Detect orphaned beats (no incoming connections except first beat)
   */
  private detectOrphanedBeats(allBeats: Beat[]): string[] {
    const orphaned: string[] = [];
    const firstBeatId = this.story.getFirstBeatId();

    for (const beat of allBeats) {
      if (beat.id === firstBeatId) continue;

      const incoming = this.findIncomingConnections(beat.id, allBeats);
      if (incoming.length === 0) {
        orphaned.push(beat.id);
      }
    }

    return orphaned;
  }

  /**
   * Generate warnings for potentially problematic beats
   */
  private generateWarnings(reachableBeats: Set<string>): ReachabilityWarning[] {
    const warnings: ReachabilityWarning[] = [];
    const allBeats = this.story.getAllBeats();

    for (const beat of allBeats) {
      if (!reachableBeats.has(beat.id)) continue;

      const incoming = this.findIncomingConnections(beat.id, allBeats);

      // Warning: Only reachable via conditional paths (check this first, it's more specific)
      const allConditional = incoming.every(conn => conn.connection.condition !== undefined);
      if (allConditional && incoming.length > 0) {
        warnings.push({
          beatId: beat.id,
          message: `Beat "${beat.name}" is only reachable via conditional paths`,
          severity: 'warning',
          type: 'conditional-only'
        });
      }
      // (A beat with a single way in is ordinary story structure, not a
      // problem — that warning flooded the report and was removed.)
    }

    return warnings;
  }

  /**
   * Create empty result
   */
  private createEmptyResult(): ReachabilityResult {
    return {
      reachableBeats: new Set(),
      unreachableBeats: [],
      warnings: [],
      orphanedBeats: [],
      brokenConnections: [],
      conditionBeatWarnings: [],
      analysis: {
        totalBeats: 0,
        reachableCount: 0,
        unreachableCount: 0,
        orphanedCount: 0,
        brokenConnectionCount: 0,
        unreachableConditionTargetCount: 0
      }
    };
  }

  /**
   * Analyze ConditionBeat internal conditions to detect unreachable targets
   *
   * This checks whether the true/false targets of ConditionBeats can actually
   * be reached based on the counter/variable state that's possible in the story.
   */
  private analyzeConditionBeats(allBeats: Beat[], reachableBeats: Set<string>): void {
    for (const beat of allBeats) {
      // Only analyze ConditionBeats that are themselves reachable
      if (beat.type !== 'conditionBeat' || !reachableBeats.has(beat.id)) {
        continue;
      }

      const params = beat.getParameters();
      const condition = params.condition as Condition;
      const trueTarget = params.trueTarget as string;
      const falseTarget = params.falseTarget as string | undefined;

      if (!condition) continue;

      // Normalize the condition for analysis
      // ConditionBeat stores condition differently - extract the fields
      // Use 'any' cast for properties that exist at runtime but aren't in the Condition interface
      const condAny = condition as any;
      const normalizedCondition: Condition = {
        type: condition.type || params.conditionType || 'counter',
        operator: condition.operator || params.operator || '==',
        // For counter/variable types, the variable name might be in different places
        left: condition.variableName || condAny.variable || params.variableName || params.variable,
        right: condition.value ?? params.value ?? params.val,
        counter1: condition.counter1 || params.counter1,
        counter2: condition.counter2 || params.counter2,
        beatId: condition.beatId || params.beatId
      };

      // Analyze if the condition can ever be true
      let analysis = this.analyzeCondition(normalizedCondition);
      // More conditions (AND / OR): combine, each judged on its own.
      const more = (Array.isArray(params.moreConditions) ? params.moreConditions : []) as any[];
      let combinedAlwaysTrue: boolean | null = null;
      if (more.length > 0) {
        const all = [normalizedCondition, ...more.map((c) => ({
          type: c.type || 'counter',
          operator: c.operator || '==',
          left: c.variableName || c.variable || c.left,
          right: c.value ?? c.right,
          counter1: c.counter1,
          counter2: c.counter2,
          beatId: c.beatId,
        }) as Condition)];
        const results = all.map((c) => {
          const a = this.analyzeCondition(c);
          return { a, always: a.isSatisfiable && this.isConditionAlwaysTrue(c) };
        });
        const any = params.conditionsMatch === 'any';
        const satisfiable = any ? results.some((r) => r.a.isSatisfiable) : results.every((r) => r.a.isSatisfiable);
        combinedAlwaysTrue = any ? results.some((r) => r.always) : results.every((r) => r.always);
        analysis = satisfiable
          ? { condition: normalizedCondition, isSatisfiable: true }
          : { condition: normalizedCondition, isSatisfiable: false, reason: (results.find((r) => !r.a.isSatisfiable)?.a.reason ?? 'No combination of the conditions can hold') };
      }

      // If the condition can NEVER be satisfied, the trueTarget is unreachable
      if (!analysis.isSatisfiable && trueTarget) {
        this.conditionBeatWarnings.push({
          conditionBeatId: beat.id,
          conditionBeatName: beat.name,
          unreachableBranch: 'true',
          targetBeatId: trueTarget,
          condition: normalizedCondition,
          analysis
        });

        console.warn(
          `[ReachabilityAnalyzer] ConditionBeat "${beat.name}" (${beat.id}): ` +
          `true branch to "${trueTarget}" is UNREACHABLE. ${analysis.reason}`
        );
      }

      // Check if the condition is ALWAYS true (false branch unreachable)
      // This is harder to detect - we need to check if the condition is always satisfied
      if (analysis.isSatisfiable && falseTarget) {
        const alwaysTrue = combinedAlwaysTrue ?? this.isConditionAlwaysTrue(normalizedCondition);
        if (alwaysTrue) {
          this.conditionBeatWarnings.push({
            conditionBeatId: beat.id,
            conditionBeatName: beat.name,
            unreachableBranch: 'false',
            targetBeatId: falseTarget,
            condition: normalizedCondition,
            analysis: {
              condition: normalizedCondition,
              isSatisfiable: true,
              reason: 'Condition is always true, false branch is unreachable'
            }
          });

          console.warn(
            `[ReachabilityAnalyzer] ConditionBeat "${beat.name}" (${beat.id}): ` +
            `false branch to "${falseTarget}" is UNREACHABLE. Condition is always true.`
          );
        }
      }
    }
  }

  /**
   * Check if a condition is always true (cannot fail)
   */
  private isConditionAlwaysTrue(condition: Condition): boolean {
    const { type, operator, left, right } = condition;

    // A variable is always true only if every value it can hold passes —
    // including its start value. Without a declared default it starts unset,
    // which a test against a value fails, so it is never "always true".
    if (type === 'variable') {
      if (!left || !this.variablesWithStartValue.has(left)) return false;
      const possibleValues = this.variableValues.get(left);
      if (!possibleValues || possibleValues.size === 0 || possibleValues.has('__user_input__')) return false;
      return Array.from(possibleValues).every((val) => this.compareValues(val, operator, right));
    }

    // For counter conditions, check if the minimum value already satisfies the condition
    if (type === 'counter') {
      const varName = left;
      if (!varName) return false;

      const range = this.counterModifications.get(varName);
      if (!range) {
        // If the counter is never set, it defaults to 0
        // Check if 0 satisfies the condition
        return this.evaluateCondition(0, operator, right);
      }

      // Check if even the minimum value satisfies the condition
      return this.evaluateCondition(range.min, operator, right);
    }

    // For other condition types, we can't easily determine if they're always true
    return false;
  }

  /**
   * Evaluate a simple numeric condition
   */
  private evaluateCondition(leftValue: number, operator: string, rightValue: any): boolean {
    const numRight = Number(rightValue) || 0;
    switch (operator) {
      case '==': return leftValue === numRight;
      case '!=': return leftValue !== numRight;
      case '>': return leftValue > numRight;
      case '>=': return leftValue >= numRight;
      case '<': return leftValue < numRight;
      case '<=': return leftValue <= numRight;
      default: return false;
    }
  }
}
