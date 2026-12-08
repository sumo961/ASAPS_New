/**
 * PathBasedPresetGenerator - Generate state presets from path analysis
 *
 * Uses StateSimulationAnalyzer to find all paths through a story,
 * then extracts the simulation state at specific beats to create
 * presets for testing.
 */

import { rolesReferencedIn } from '../utils/rolePreview';
import { simulateStory, simulateStoryAsync } from './storySimulation';
import { describeGate, characterNamer } from '@asaps/core';
import { StoryContext, type Story, type StatePreset, type PresetSnapshot } from '@asaps/core';
import {
  StateSimulationAnalyzer,
  itemQuantity,
  type SimulationState,
  type SimulatedPath,
  type SimulatedStep,
  type SimulationProgress,
} from '@asaps/core';

/**
 * Information about an inputText beat that needs user input
 */
export interface InputTextBeatInfo {
  beatId: string;
  beatName: string;
  prompt: string;
  variableName: string;
  saveToType: 'variable' | 'counter' | 'characterName';
  validation: 'none' | 'numeric' | 'email' | 'alphanumeric';
  placeholder?: string;
  minLength?: number;
  maxLength?: number;
  // The auto-generated placeholder value from simulation
  simulatedValue: string | number;
}

/**
 * A generated preset with path context
 */
export interface GeneratedPreset {
  // Preset data (ready to use)
  preset: Omit<StatePreset, 'id' | 'createdAt' | 'modifiedAt'>;

  // Path context for grouping/display
  outcomeGroup: string;        // Which ending this path leads to
  pathDescription: string;     // e.g., "Via Expert A → Expert B"
  pathIndex: number;           // Index in the outcome group
  totalPathsInGroup: number;   // How many paths lead to this outcome

  // InputText beats in this path that need user input
  inputTextBeats: InputTextBeatInfo[];

  // How many paths lead to this exact game state (after dedup)
  pathCount: number;
}

/**
 * Result of preset generation
 */
export interface PresetGenerationResult {
  targetBeatId: string;
  targetBeatName: string;
  presets: GeneratedPreset[];       // Deduplicated by game state
  totalPaths: number;               // Total paths before dedup
  analysisTime: number;
}

/**
 * Generate state presets from path analysis
 *
 * @param story - The story to analyze
 * @param targetBeatId - The beat to generate presets for
 * @returns Generated presets grouped by outcome
 */
export function generatePathPresets(
  story: Story,
  targetBeatId: string
): PresetGenerationResult {
  const startTime = performance.now();

  const targetBeat = story.getBeat(targetBeatId);
  if (!targetBeat) {
    return {
      targetBeatId,
      targetBeatName: 'Unknown',
      presets: [],
      totalPaths: 0,
      analysisTime: performance.now() - startTime,
    };
  }

  const simulation = simulateStory(story);
  return presetsFromAnalysis(story, targetBeat, simulation.analyzer, simulation.result(), startTime);
}

/**
 * generatePathPresets without freezing the UI: the story's one simulation
 * (storySimulation) runs in frame-sized slices and reports progress.
 */
export async function generatePathPresetsAsync(
  story: Story,
  targetBeatId: string,
  onProgress?: (progress: SimulationProgress) => void,
  signal?: { aborted: boolean }
): Promise<PresetGenerationResult> {
  const startTime = performance.now();
  const targetBeat = story.getBeat(targetBeatId);
  if (!targetBeat) {
    return { targetBeatId, targetBeatName: 'Unknown', presets: [], totalPaths: 0, analysisTime: performance.now() - startTime };
  }
  const simulation = await simulateStoryAsync(story, onProgress);
  if (signal?.aborted) throw new DOMException('Path analysis cancelled', 'AbortError');
  return presetsFromAnalysis(story, targetBeat, simulation.analyzer, simulation.result(), startTime);
}

function presetsFromAnalysis(
  story: Story,
  targetBeat: NonNullable<ReturnType<Story['getBeat']>>,
  analyzer: StateSimulationAnalyzer,
  analysisResult: ReturnType<StateSimulationAnalyzer['analyze']>,
  startTime: number
): PresetGenerationResult {
  const targetBeatId = targetBeat.id;

  // Find paths that pass through the target beat
  const pathsToTarget = findPathsToTarget([...analysisResult.outcomes, ...(analysisResult.replayOutcomes ?? [])], targetBeatId);

  // Generate presets from the paths
  const presets = pathsToTarget.map((pathInfo, index) => {
    const { path, stepIndex, outcomeGroup, pathIndexInGroup, totalInGroup } = pathInfo;

    // The state the player ARRIVES with — the preset starts the story AT this
    // beat, which then runs its own effects. (stateAfter of the target itself
    // already included them, and for a dialog tree the effects of whichever
    // choice this path went on to take.)
    const stateAtTarget = stepIndex > 0 ? path.steps[stepIndex - 1].stateAfter : createEmptyState();

    // Build the path description from decisions
    const pathDescription = buildPathDescription(path, stepIndex);

    // Convert simulation state to preset format
    const preset = convertToPreset(
      stateAtTarget,
      targetBeatId,
      targetBeat.name,
      pathDescription,
      outcomeGroup,
      path.steps.slice(0, stepIndex + 1).map(s => s.beatId)
    );
    const affect = analyzer.affectAt(stateAtTarget);
    if (affect) preset.state.affect = affect;

    // Extract inputText beats from the path (up to the target beat)
    const inputTextBeats = extractInputTextBeats(story, path, stepIndex, stateAtTarget);

    return {
      preset,
      outcomeGroup,
      pathDescription,
      pathIndex: pathIndexInGroup,
      totalPathsInGroup: totalInGroup,
      inputTextBeats,
      pathCount: 1,
    };
  });

  // Deduplicate presets with identical states, then with states that only
  // differ in what nothing from here on reads (hundreds → a handful).
  const totalPaths = presets.length;
  const relevant = relevantState(story, targetBeatId);
  const uniquePresets = groupByOwnConditions(
    story, targetBeat, condenseByRelevance(deduplicatePresets(presets, relevant.visitedAhead), relevant), relevant.context,
  );

  return {
    targetBeatId,
    targetBeatName: targetBeat.name,
    presets: uniquePresets,
    totalPaths,
    analysisTime: performance.now() - startTime,
  };
}

/**
 * Find all paths that pass through a target beat
 */
function findPathsToTarget(
  outcomes: any[],
  targetBeatId: string
): Array<{
  path: SimulatedPath;
  stepIndex: number;
  outcomeGroup: string;
  pathIndexInGroup: number;
  totalInGroup: number;
}> {
  const result: Array<{
    path: SimulatedPath;
    stepIndex: number;
    outcomeGroup: string;
    pathIndexInGroup: number;
    totalInGroup: number;
  }> = [];

  for (const outcome of outcomes) {
    // Each outcome has pathVariations with simulated paths
    const paths = outcome.pathVariations || [];
    let pathIndexInGroup = 0;

    for (const variation of paths) {
      // Check if the path has detailed step data
      // If not, we need to reconstruct from pathBeatIds
      if (variation.simulatedPath) {
        const path = variation.simulatedPath as SimulatedPath;
        const stepIndex = path.steps.findIndex(s => s.beatId === targetBeatId);

        if (stepIndex !== -1) {
          result.push({
            path,
            stepIndex,
            outcomeGroup: (variation as any).simulatedPath?.viaReplay ? "after an end screen's Replay" : outcome.endingBeatName || 'Unknown Ending',
            pathIndexInGroup,
            totalInGroup: paths.length,
          });
        }
      } else if (variation.pathBeatIds) {
        // Path beat IDs are available but not full state data
        // We can still check if the path passes through target
        const beatIds = variation.pathBeatIds as string[];
        const stepIndex = beatIds.indexOf(targetBeatId);

        if (stepIndex !== -1 && variation.finalState) {
          // Create a minimal path structure
          result.push({
            path: {
              steps: beatIds.map((beatId, i) => ({
                beatId,
                beatName: beatId,
                beatType: 'unknown',
                stateAfter: i === beatIds.length - 1 ? variation.finalState : createEmptyState(),
              })),
              decisions: variation.decisions || [],
              outcome: {
                beatId: outcome.endingBeatId || '',
                beatName: outcome.endingBeatName || 'Unknown',
                type: 'ending' as const,
              },
              finalState: variation.finalState,
            },
            stepIndex,
            outcomeGroup: (variation as any).simulatedPath?.viaReplay ? "after an end screen's Replay" : outcome.endingBeatName || 'Unknown Ending',
            pathIndexInGroup,
            totalInGroup: paths.length,
          });
        }
      }

      pathIndexInGroup++;
    }
  }

  return result;
}

/**
 * Build a human-readable path description
 */
function buildPathDescription(path: SimulatedPath, upToIndex: number): string {
  // Decisions taken BEFORE arriving — not the one made at the target itself.
  const relevant = path.steps.slice(0, upToIndex).filter(s => s.decisionMade);

  if (relevant.length === 0) {
    return 'Direct path';
  }

  // Take up to 3 most recent decisions
  const recent = relevant.slice(-3);
  return 'Via ' + recent.map(s => s.decisionMade).join(' → ');
}

/**
 * Extract inputText beat information from a path
 */
function extractInputTextBeats(
  story: Story,
  path: SimulatedPath,
  upToIndex: number,
  stateAtTarget: SimulationState
): InputTextBeatInfo[] {
  const inputTextBeats: InputTextBeatInfo[] = [];

  // Look through the path steps up to the target beat
  for (let i = 0; i <= upToIndex; i++) {
    const step = path.steps[i];
    if (step.beatType === 'inputText' || step.beatType === 'keypad') {
      const beat = story.getBeat(step.beatId);
      if (!beat) continue;

      const params = beat.getParameters();
      const variableName = params.variable || params.variableName || 'userInput';
      const saveToType = params.saveToType || 'variable';
      const validation = params.validation || 'none';

      // Get the simulated value from state
      let simulatedValue: string | number = '';
      if (saveToType === 'variable') {
        const value = stateAtTarget.variables.get(variableName);
        // Convert boolean to string, otherwise use as-is
        simulatedValue = typeof value === 'boolean' ? String(value) : (value || '');
      } else if (saveToType === 'counter') {
        const counterName = params.counter;
        simulatedValue = stateAtTarget.counters.get(counterName) || 0;
      } else if (saveToType === 'characterName') {
        const charKey = `character_${params.characterId}_name`;
        const value = stateAtTarget.variables.get(charKey);
        simulatedValue = typeof value === 'boolean' ? String(value) : (value || '');
      }

      inputTextBeats.push({
        beatId: step.beatId,
        beatName: step.beatName,
        prompt: params.prompt || 'Enter your response:',
        variableName,
        saveToType: saveToType as 'variable' | 'counter' | 'characterName',
        validation: validation as 'none' | 'numeric' | 'email' | 'alphanumeric',
        placeholder: params.placeholder,
        minLength: params.minLength,
        maxLength: params.maxLength,
        simulatedValue,
      });
    }
  }

  return inputTextBeats;
}

/**
 * Convert SimulationState to StatePreset format
 */
function convertToPreset(
  state: SimulationState,
  beatId: string,
  beatName: string,
  pathDescription: string,
  outcomeGroup: string,
  visitedBeatIds: string[]
): Omit<StatePreset, 'id' | 'createdAt' | 'modifiedAt'> {
  // Convert Map-based state to Record-based preset format
  const variables: Record<string, string> = {};
  state.variables.forEach((value, key) => {
    variables[key] = String(value);
  });

  const counters: Record<string, number> = {};
  state.counters.forEach((value, key) => {
    counters[key] = value;
  });

  // The player's bag is the player's; other characters keep their own
  // (a shopkeeper's Lantern is not the player's).
  const inventory = [...(state.inventory.get('player') ?? [])];
  const inventoryQuantities: Record<string, number> = {};
  for (const item of inventory) {
    const n = itemQuantity(state, 'player', item);
    if (n > 1) inventoryQuantities[item] = n;
  }
  const characterInventories: Record<string, string[]> = {};
  state.inventory.forEach((items, bag) => {
    if (bag !== 'player' && items.size > 0) characterInventories[bag] = [...items];
  });

  // A restoreSnapshot ran on the way: the beats of the path are no longer
  // all remembered. What the story remembers is in the state; the rest of
  // the path happened and was forgotten.
  const restored = (state.restoreCount ?? 0) > 0;
  const remembered = restored ? [...new Set([...state.visitedBeats, beatId])] : visitedBeatIds;
  const forgottenBeats = restored
    ? [...new Set([...(state.forgotten ?? []), ...visitedBeatIds])].filter((id) => !remembered.includes(id))
    : [];
  // What was saved on the way, for a restoreSnapshot ahead.
  const snapshots: Record<string, PresetSnapshot> = {};
  state.snapshots?.forEach((snap, name) => {
    const items = [...(snap.inventory.get('player') ?? [])];
    const quantities: Record<string, number> = {};
    for (const item of items) {
      const n = snap.itemCounts?.get(`player\u0001${item}`) ?? 1;
      if (n > 1) quantities[item] = n;
    }
    const others: Record<string, string[]> = {};
    snap.inventory.forEach((bagItems, bag) => { if (bag !== 'player' && bagItems.size > 0) others[bag] = [...bagItems]; });
    snapshots[name] = {
      variables: Object.fromEntries(snap.variables),
      counters: Object.fromEntries(snap.counters),
      inventory: items,
      ...(Object.keys(quantities).length > 0 ? { inventoryQuantities: quantities } : {}),
      ...(Object.keys(others).length > 0 ? { characterInventories: others } : {}),
      visitedBeats: [...snap.visitedBeats],
      ...(snap.runtime ? { affect: snap.runtime as Record<string, unknown> } : {}),
    };
  });

  return {
    name: `${beatName} - ${pathDescription}`,
    description: `State at "${beatName}" (${outcomeGroup})`,
    beatId,
    state: {
      variables,
      counters,
      inventory,
      ...(Object.keys(inventoryQuantities).length > 0 ? { inventoryQuantities } : {}),
      ...(Object.keys(characterInventories).length > 0 ? { characterInventories } : {}),
      visitedBeats: remembered,
      ...(forgottenBeats.length > 0 ? { forgottenBeats } : {}),
      ...(Object.keys(snapshots).length > 0 ? { snapshots } : {}),
    },
  };
}

/**
 * Create an empty simulation state
 */
function createEmptyState(): SimulationState {
  return {
    variables: new Map(),
    counters: new Map(),
    inventory: new Map(),
    visitedBeats: new Set(),
  };
}

/**
 * What can make a difference from `targetBeatId` on, in any beat reachable
 * from it (the beat included): every variable / counter / inventory
 * condition (beat conditions, choice guards, requirements) and every text
 * placeholder.
 */
export function relevantState(story: Story, targetBeatId: string): { conditions: any[]; visitedAhead: Set<string>; placeholders: Set<string>; roles: Set<string>; context: StoryContext } {
  const conditions: any[] = [];
  const placeholders = new Set<string>();
  // Cast roles used ahead ('@role' speakers / AI partners, ${@role…} text):
  // who plays them changes what the player sees.
  const roles = new Set<string>();
  const seenConds = new Set<string>();
  // Beats a condition ahead asks about. The operator is optional on these.
  const visitedAhead = new Set<string>();
  const seen = new Set<string>();
  const queue = [targetBeatId];
  const collect = (o: any): void => {
    if (Array.isArray(o)) { o.forEach(collect); return; }
    if (!o || typeof o !== 'object') return;
    // Any condition: variables, counters, items — and feelings (sentiment,
    // mood, emotion, goal, variant), which presets now carry.
    if (o.type === 'visitedBeat') {
      const id = o.beatId || o.variableName || o.left;
      if (id) visitedAhead.add(id);
    } else if (typeof o.operator === 'string' && (typeof o.type === 'string' || typeof o.variableName === 'string')) {
      const k = JSON.stringify(o);
      if (!seenConds.has(k)) { seenConds.add(k); conditions.push(o); }
    }
    Object.values(o).forEach(collect);
  };
  while (queue.length) {
    const id = queue.shift()!;
    if (seen.has(id)) continue;
    seen.add(id);
    const beat: any = story.getBeat(id);
    if (!beat) continue;
    const data = { p: beat.getParameters?.(), r: beat.requires, c: beat.connections };
    collect(data);
    for (const m of JSON.stringify(data).matchAll(/\$\{([^}]+)\}|(?<!\$)\{([A-Za-z_][A-Za-z0-9_]*)\}|\$([A-Za-z_][A-Za-z0-9_]*)\$/g)) {
      const name = (m[1] ?? m[2] ?? m[3]).trim();
      if (!name.startsWith('@')) placeholders.add(name);
    }
    rolesReferencedIn({ ...data, s: beat.speaker, cr: beat.characterRef }, roles);
    if (beat.type === 'chooseCharacter') roles.add(String(beat.getParameters?.()?.role || 'player').replace(/^@/, ''));
    // A restart resets state: nothing past it depends on the arrival state.
    for (const c of beat.getConnections?.() ?? []) if (c.role !== 'restart') queue.push(c.targetId);
    for (const r of beat.requires ?? []) if (r?.fallbackTarget) queue.push(r.fallbackTarget);
    if (beat.defaultTarget) queue.push(beat.defaultTarget);
  }
  // A runtime context for evaluating them (feelings need the story's cast).
  let context: StoryContext;
  try { context = new StoryContext(undefined, story); } catch { context = new StoryContext(); }
  return { conditions, visitedAhead, placeholders, roles, context };
}

/**
 * Merge presets that play the same from the target beat on: every condition
 * ahead comes out the same and every placeholder reads the same. The kept
 * preset keeps its FULL state (play is unchanged); pathCount sums the rest.
 */
function condenseByRelevance(presets: GeneratedPreset[], relevant: { conditions: any[]; visitedAhead: Set<string>; placeholders: Set<string>; roles: Set<string>; context: StoryContext }): GeneratedPreset[] {
  const seen = new Map<string, GeneratedPreset>();
  for (const p of presets) {
    const { variables, counters, inventory, inventoryQuantities, affect } = p.preset.state;
    const ctx = relevant.context;
    ctx.loadSimulationState((affect ?? {}) as any, variables, counters,
      inventory.map((name) => ({ name, quantity: inventoryQuantities?.[name] ?? 1 })));
    const outcomes = relevant.conditions.map((c) => { try { return ctx.checkCondition(c) ? 1 : 0; } catch { return -1; } });
    const texts = [...relevant.placeholders].map((n) => variables[n] ?? counters[n] ?? null);
    const holders = [...relevant.roles].map((r) => (ctx as any).getRoleHolder?.(r) ?? null);
    const visited = p.preset.state.visitedBeats.filter((id) => relevant.visitedAhead.has(id)).sort();
    // What a restoreSnapshot ahead would bring back, and what was forgotten
    // (the 'actual' / 'forgotten' visited checks): alike now is not alike later.
    const saved = p.preset.state.snapshots ?? null;
    const forgotten = [...(p.preset.state.forgottenBeats ?? [])].sort();
    const key = JSON.stringify([outcomes, texts, holders, visited, saved, forgotten]);
    const kept = seen.get(key);
    if (kept) kept.pathCount += p.pathCount;
    else seen.set(key, p);
  }
  return Array.from(seen.values());
}

/**
 * For a beat with conditions of its own, what tells its states apart for an
 * author is which of them are met: which opening plays, which replies show.
 * Those become the groups, in place of where the path ended up.
 */
function groupByOwnConditions(story: Story, beat: any, presets: GeneratedPreset[], context: StoryContext): GeneratedPreset[] {
  const own: any[] = [];
  const seen = new Set<string>();
  const collect = (o: any): void => {
    if (Array.isArray(o)) { o.forEach(collect); return; }
    if (!o || typeof o !== 'object') return;
    if (o.type && (o.type === 'visitedBeat' || typeof o.operator === 'string')) {
      const k = JSON.stringify(o);
      if (!seen.has(k)) { seen.add(k); own.push(o); }
    }
    Object.values(o).forEach(collect);
  };
  collect(beat.getParameters?.());
  if (own.length === 0) return presets;
  const negative = (c: any) => c.operator === 'not' || c.operator === '!=' || c.checkType === 'notHas';
  const nameOf = (id: string) => story.getBeat(id)?.name?.trim() ?? id;
  const characterName = characterNamer(story);
  return presets.map((p) => {
    const { variables, counters, inventory, inventoryQuantities, affect, visitedBeats } = p.preset.state;
    context.loadSimulationState((affect ?? {}) as any, variables, counters,
      inventory.map((name) => ({ name, quantity: inventoryQuantities?.[name] ?? 1 })));
    const met = own.filter((c) => !negative(c)).filter((c) => {
      if (c.type === 'visitedBeat') {
        const id = c.beatId || c.variableName || c.left;
        const remembered = visitedBeats.includes(id);
        const happened = remembered || (p.preset.state.forgottenBeats ?? []).includes(id);
        return c.memory === 'actual' ? happened : c.memory === 'forgotten' ? happened && !remembered : remembered;
      }
      try { return context.checkCondition(c); } catch { return false; }
    });
    return {
      ...p,
      outcomeGroup: met.length > 0
        ? `With ${met.map((c) => describeGate(c, nameOf, characterName)).join(' and ')}`
        : "With none of this beat's conditions met",
    };
  });
}

/**
 * Deduplicate presets with identical states
 */
function deduplicatePresets(presets: GeneratedPreset[], visitedAhead: Set<string> = new Set()): GeneratedPreset[] {
  const seen = new Map<string, GeneratedPreset>();

  for (const preset of presets) {
    // Create a hash of the game-relevant state (vars, counters, inventory)
    // Routes are redundant for testing, except where a condition ahead asks
    // about a beat on them: those stay apart until condenseByRelevance.
    const stateHash = JSON.stringify({
      vars: preset.preset.state.variables,
      counters: preset.preset.state.counters,
      inv: preset.preset.state.inventory.sort(),
      qty: preset.preset.state.inventoryQuantities ?? null,
      others: preset.preset.state.characterInventories ?? null,
      affect: preset.preset.state.affect ?? null, // feelings are state too
      visited: preset.preset.state.visitedBeats.filter((id) => visitedAhead.has(id)).sort(),
      saved: preset.preset.state.snapshots ?? null,
      forgotten: [...(preset.preset.state.forgottenBeats ?? [])].sort(),
    });

    const existing = seen.get(stateHash);
    if (existing) {
      // Increment pathCount on the existing representative entry
      existing.pathCount++;
    } else {
      // Keep the first occurrence (shortest path) as representative
      seen.set(stateHash, preset);
    }
  }

  return Array.from(seen.values());
}

/**
 * Group presets by outcome for display
 */
export function groupPresetsByOutcome(
  presets: GeneratedPreset[]
): Map<string, GeneratedPreset[]> {
  const groups = new Map<string, GeneratedPreset[]>();

  for (const preset of presets) {
    const group = groups.get(preset.outcomeGroup) || [];
    group.push(preset);
    groups.set(preset.outcomeGroup, group);
  }

  return groups;
}
