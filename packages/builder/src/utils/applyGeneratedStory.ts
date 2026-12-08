/**
 * applyGeneratedStory — the ONE path that turns an AI-produced story object
 * (in-app generator, Ideator handoff, or Claude-Desktop MCP injection) into
 * builder state.
 *
 * History: App.tsx carried two ~350-line handlers for this, and they drifted
 * for a year. The injection handler never applied the suggested theme or the
 * fictional-time HUD, left the previous project's characters in place when
 * the story had none, and dropped the beats' notes; the generation handler
 * skipped the legacy "Interactor" speaker migration, fell back to no position
 * at all, and re-rendered once per beat (addBeat ×N) instead of once. Every
 * fix landed in one and had to be re-discovered in the other (the variables
 * drop, the cluster drop, the link-walk fork — see storyLinks.ts).
 *
 * Everything the builder needs is injected through `deps`, so this module has
 * no React and can be unit-tested with fakes. The callers keep only what is
 * genuinely theirs: the "replace the workspace?" confirm (generation), the
 * WebSocket de-dup (injection), and the deferred create-project + save.
 */
import type { Beat } from '@asaps/core';
import { normalizeStory, buildClustersFromBeats, DEFAULT_THEME_ID, BEAT_BASE_PARAMETERS } from '@asaps/core';
import type { Character } from '../types/character';
import type { GlobalSettings } from '../storage/types';
import { applyTreeLayoutToBeats } from './TreeLayoutAlgorithm';
import { storyLinks as storyLinksOf, dedupeLinks } from './storyLinks';
import { mergeGeneratedVariables, applyGeneratedRoles, inferUndeclaredRoles, generatedStoryCounters } from './generatedVariables';
import { validateStoryLogic, formatLogicValidationResult } from './storyLogicValidator';
import { themeToGlobalSettings } from '../themes/migration/GlobalSettingsAdapter';
import { analyzeStoryFindings } from './generationReview';
import type { GenerationFinding } from '../types/generationReview';

export interface ApplyGeneratedStoryDeps {
  /** Store actions — only the batch-safe pair is needed. */
  actions: {
    createBeat: (type: string, position?: { x: number; y: number }, options?: { id?: string; name?: string }) => Beat;
    loadStoryData: (storyData: any) => void;
  };
  /** Current author, kept when the story carries none. */
  currentAuthor?: string;
  /** Current global settings (ref-backed so it is never a render behind). */
  getGlobalSettings: () => GlobalSettings;
  /**
   * Commit new global settings. Callers write BOTH the ref and React state
   * here — the deferred project save reads the ref before the state→ref
   * effect has run.
   */
  commitGlobalSettings: (next: GlobalSettings) => void;
  setCharacters: (characters: Character[]) => void;
  /** Runs the import validators and raises the import-issues banner, with the
   *  typed findings the review proposes fixes for. Called AFTER normalize so
   *  the findings' parameter paths match the beats as they will be loaded. */
  reportImportValidation: (story: any, findings?: GenerationFinding[]) => void;
  /** Previous project's translations must not bleed into the new one. */
  clearTranslations?: () => void;
  /** Queue the cluster-aware auto-arrange for the next render. */
  requestClusterArrange: () => void;
  /**
   * Called synchronously right before the single loadStoryData. The App
   * sets its "project switch pending" guard here so the load effect does
   * not reload the previous project when the new beats land in state.
   */
  beforeStateLoad?: () => void;
  /** Loads the beat schema for the normalize pipeline (only used when `normalize` is set). */
  loadSchema?: () => Promise<any | undefined>;
  /** Resolves a suggested theme id to a theme definition; return null when unknown. */
  resolveTheme?: (themeId: string) => Promise<any | null>;
}

export interface ApplyGeneratedStoryOptions {
  /** Title used when the story metadata has none. */
  fallbackTitle: string;
  /**
   * Run the schema-driven normalize pipeline in here. The in-app generator
   * already normalizes inside AIService.generateStory; the MCP injection
   * path receives raw JSON and needs it. Not idempotent for clusters
   * (buildClustersFromBeats), so never run it twice.
   */
  normalize?: boolean;
}

export interface ApplyGeneratedStoryResult {
  title: string;
  beatCount: number;
  connectionCount: number;
  clusterCount: number;
  characterCount: number;
  themeApplied: string | null;
  /** Id of that theme — the new project records it so the theme picker names it. */
  themeIdApplied: string | null;
  fictionalTimeHudEnabled: boolean;
  unknownBeatTypes: string[];
  logicIssueCount: number;
  /** The story exactly as it arrived here — before normalize, layout or any fix. */
  original: unknown;
  /** Typed findings (from the generator's validator when present, else analysed here). */
  findings: GenerationFinding[];
}

/** Beat types the generators may emit, including the aliases the registry maps. */
const KNOWN_BEAT_TYPES = new Set([
  'titleScreen', 'infoText', 'dialogTree', 'conversationChoice', 'multiChoice', 'chooseCharacter', 'movementChoice',
  'pickProp', 'videoBeat', 'endScreen', 'durScreen', 'inputText', 'hyperText',
  'setVariable', 'setGlobal', 'setCounter', 'counter', 'variable', 'conditionBeat', 'conditionCheck', 'condition',
  'randomTarget', 'setTimer', 'addRemoveInventory', 'addInventory', 'removeInventory',
]);

/**
 * conditionBeat parameter shapes the generators emit. The normalize
 * pipeline flattens `condition.*` these days; this is the safety net for
 * un-normalized input plus the trueConnection/falseConnection → target
 * extraction the runtime needs regardless.
 */
export function flattenConditionParams(params: Record<string, any>): Record<string, any> {
  const out = { ...params };
  if (out.condition && typeof out.condition === 'object') {
    const cond = out.condition;
    out.conditionType = cond.type || out.conditionType;
    // AI may generate 'variable', 'variableName', or 'left' — support all
    out.variableName = cond.variableName || cond.variable || cond.left || out.variableName;
    out.operator = cond.operator || out.operator;
    out.value = cond.value ?? cond.right ?? out.value;
    delete out.condition;
  }
  // Object form from the generators, bare-string form from the normalize
  // pipeline's schema alias (trueTarget → trueConnection).
  const target = (v: any) => (typeof v === 'string' ? v : v?.target);
  if (target(out.trueConnection)) {
    out.trueTarget = target(out.trueConnection);
    delete out.trueConnection;
  }
  if (target(out.falseConnection)) {
    out.falseTarget = target(out.falseConnection);
    delete out.falseConnection;
  }
  return out;
}

/**
 * Auto-enable the fictional-time HUD when (and only when) the story uses
 * fictional time. Generators reliably set up the data side (setVariable
 * type fictionalTime, conditionBeat type fictionalTime) but forget the
 * display toggle, leaving the in-story clock invisible. Returns `prev`
 * untouched when nothing needs to change.
 */
export function withFictionalTimeHud(prev: GlobalSettings, story: any): GlobalSettings {
  if (!Array.isArray(story?.beats)) return prev;
  let usesFictionalTime = false;
  let earliestSetTime: { year: number; month: number; day: number; hour: number; minute: number } | null = null;
  // Does the story ever move the time of day? If not, a clock time would
  // sit frozen next to an advancing date (Late Light: "9:00 AM" for months).
  let movesTimeOfDay = false;
  const setTimesOfDay = new Set<string>();

  for (const b of story.beats) {
    const t = b?.type;
    const p = b?.parameters || {};
    if (t === 'setVariable' && p.type === 'fictionalTime') {
      usesFictionalTime = true;
      const unit = String(p.timeUnit ?? p.unit ?? '').toLowerCase();
      if (p.operation !== 'set' && /^(minute|hour)s?$/.test(unit)) movesTimeOfDay = true;
      // Setting the clock to different times of day moves it too (23:48, then 03:04).
      if (p.operation === 'set') setTimesOfDay.add(`${Number(p.timeHour ?? 9)}:${Number(p.timeMinute ?? 0)}`);
      if (p.operation === 'set' && earliestSetTime == null) {
        earliestSetTime = {
          year: Number(p.timeYear ?? 2024),
          month: Number(p.timeMonth ?? 1),
          day: Number(p.timeDay ?? 1),
          hour: Number(p.timeHour ?? 9),
          minute: Number(p.timeMinute ?? 0),
        };
      }
    }
    if (t === 'conditionBeat') {
      const cond = p.condition || p;
      if (cond?.type === 'fictionalTime' || cond?.conditionType === 'fictionalTime') usesFictionalTime = true;
    }
  }
  if (!usesFictionalTime) return prev;
  if (setTimesOfDay.size > 1) movesTimeOfDay = true;
  const hud: any = prev.hudOverlays || {};
  if (hud.fictionalTime?.enabled) return prev;

  // Generators write the clock setting as globalSettings.hudOverlays.
  // fictionalTime (where the prompt asks for it) or globalSettings.
  // fictionalTime; honour their displayFormat. Else
  // pick one that fits how the story moves time: date only unless something
  // advances minutes or hours.
  const FORMATS = ['time-12h', 'time-24h', 'date', 'datetime-12h', 'datetime-24h', 'day-number', 'year'];
  const stray = story?.globalSettings?.hudOverlays?.fictionalTime ?? story?.globalSettings?.fictionalTime ?? (prev as any).fictionalTime;
  const displayFormat = FORMATS.includes(stray?.displayFormat) ? stray.displayFormat : (movesTimeOfDay ? 'datetime-12h' : 'date');

  const initialTime = earliestSetTime || { year: 2024, month: 1, day: 1, hour: 9, minute: 0 };
  return {
    ...prev,
    hudOverlays: {
      ...hud,
      fictionalTime: {
        enabled: true,
        initialTime,
        displayFormat,
        showInTimerHud: true,
      },
      // The Timer HUD container must be on for anything to render.
      timerHud: hud.timerHud?.enabled
        ? hud.timerHud
        : {
            enabled: true,
            timerName: '',
            staticText: '',
            position: 'top-right',
            style: 'digital',
            fontSize: 18,
            textColor: '#FFFFFF',
            backgroundColor: '#000000',
            backgroundOpacity: 70,
            borderRadius: 6,
            padding: 8,
            showLabel: false,
            label: '',
            showWhenInactive: false,
          },
    },
  } as GlobalSettings;
}

export async function applyGeneratedStory(
  story: any,
  deps: ApplyGeneratedStoryDeps,
  options: ApplyGeneratedStoryOptions,
): Promise<ApplyGeneratedStoryResult> {
  const title: string = story?.metadata?.title || options.fallbackTitle;
  const original = JSON.parse(JSON.stringify(story ?? {}));

  // 1. Narrative-logic validation (console only).
  let logicIssueCount = 0;
  try {
    const logic = validateStoryLogic(story);
    logicIssueCount = logic.issues.length;
    console.log('[applyGeneratedStory] Story logic validation:\n' + formatLogicValidationResult(logic));
  } catch (err) {
    console.warn('[applyGeneratedStory] Logic validation failed; continuing:', err);
  }

  // Beat schema: the authority on beat types (the hardcoded list below is
  // only the fallback when no schema is loadable — it went stale and
  // flagged aiConversation / aiSummary as unknown).
  let schema: any;
  if (deps.loadSchema) {
    try { schema = await deps.loadSchema(); } catch (err) { console.warn('[applyGeneratedStory] Schema unavailable:', err); }
  }
  const knownBeatTypes = new Set<string>([...KNOWN_BEAT_TYPES, ...Object.keys(schema?.beatTypes ?? {})]);

  // 3. Schema-driven normalize pipeline (raw MCP input only — see option doc).
  if (options.normalize) {
    try {
      if (schema?.beatTypes) {
        const result = normalizeStory(story, schema);
        if (result.story) Object.assign(story, result.story); // in place: the rest reads `story`
        if (result.report.changes.length > 0) {
          console.log(
            `[applyGeneratedStory] Pipeline applied ${result.report.changes.length} changes ` +
              `(${result.report.beatsNormalized} beats, ${result.report.charactersNormalized} characters, ` +
              `${result.report.clustersCreated.length} clusters auto-created)`,
          );
        }
      }
    } catch (err) {
      console.warn('[applyGeneratedStory] Pipeline failed; continuing with raw story:', err);
    }
  }

  // 3b. Structural validation → import-issues banner, with typed findings.
  //     After normalize on purpose: the proposals' parameter paths must match
  //     the shape the beats are loaded in. The import proceeds regardless — a
  //     story with a few bad links is mostly good work.
  // Roles the story uses but forgot to declare are declared from how it uses
  // them (Choose Your Character options, Cast Role effects) — as undeclared
  // variables are — before the review looks for unknown roles.
  const inferredRoles = inferUndeclaredRoles(story);
  if (inferredRoles.length > 0) {
    story.roles = [...(Array.isArray(story.roles) ? story.roles : []), ...inferredRoles];
    console.log('[applyGeneratedStory] Declared roles the story used:', inferredRoles.map((r) => r.id).join(', '));
  }
  const inferredIds = new Set(inferredRoles.map((r) => r.id));
  // Findings computed before the roles were declared (by the generator's
  // validator) would still call them unknown.
  const findings: GenerationFinding[] = (story?.generationIssues?.findings ?? analyzeStoryFindings(story))
    .filter((f: GenerationFinding) => !(f.kind === 'role' && (f as any).problem === 'unknown-role' && inferredIds.has((f as any).role)));
  deps.reportImportValidation(story, findings);

  // 4. A generated story is a new project: nothing of the previous one bleeds through.
  deps.clearTranslations?.();

  // 5. Characters. Always set — leaving the previous project's characters in
  //    place when the story has none was the v0.9.50 stale-characters bug.
  const storyCharacters: Character[] = Array.isArray(story.characters) ? story.characters : [];
  deps.setCharacters(storyCharacters);

  // 6. Global settings: variables → suggested theme → fictional-time HUD.
  //    Each step builds on the previous commit, so the theme sees the
  //    merged variables and the HUD sees the theme.
  // A generated story is a new project: the open project's story-specific
  // settings (its declared variables, cast roles, start beat, story clock)
  // must not carry over. (The theme step below used to rebuild the settings
  // from scratch, which hid this — and also dropped the generated variables
  // and roles.) The clock is set up from the story below.
  const current = deps.getGlobalSettings();
  const { fictionalTime: _previousClock, ...otherHuds } = ((current as any).hudOverlays ?? {}) as Record<string, any>;
  let settings = {
    ...current,
    variables: [],
    counters: undefined,
    roles: [],
    debug: { ...((current as any).debug ?? {}), firstbeat: '' },
    hudOverlays: otherHuds,
  } as GlobalSettings;
  const mergedVars = mergeGeneratedVariables(settings, story.variables);
  if (mergedVars) {
    settings = mergedVars;
    deps.commitGlobalSettings(settings);
    console.log(`[applyGeneratedStory] Wired ${settings.variables?.length ?? 0} variable(s) into globalSettings.variables`);
  }
  // Story counters with a start other than 0, or that survive a Restore Snapshot.
  const storyCounters = generatedStoryCounters((story as any).storyCounters);
  if (storyCounters.length > 0) {
    settings = { ...settings, counters: storyCounters } as GlobalSettings;
    deps.commitGlobalSettings(settings);
  }
  const withRoles = applyGeneratedRoles(settings, story.roles);
  if (withRoles) {
    settings = withRoles;
    deps.commitGlobalSettings(settings);
  }

  // A generated story becomes a new project, so it starts from the default
  // look when it suggests none (or one we don't have) — never from whatever
  // project happened to be open.
  let themeApplied: string | null = null;
  let themeIdApplied: string | null = null;
  const suggestedId = story.suggestedTheme?.themeId;
  if (deps.resolveTheme) {
    try {
      let theme = suggestedId ? await deps.resolveTheme(suggestedId) : null;
      if (!theme) {
        if (suggestedId) console.warn('[applyGeneratedStory] Suggested theme not found:', suggestedId, '- using the default');
        theme = await deps.resolveTheme(DEFAULT_THEME_ID);
      }
      if (theme) {
        settings = themeToGlobalSettings(theme, settings);
        deps.commitGlobalSettings(settings);
        themeApplied = theme.meta?.name ?? theme.meta?.id ?? null;
        themeIdApplied = theme.meta?.id ?? null;
        console.log('[applyGeneratedStory] Applied theme:', themeApplied, '-', story.suggestedTheme?.reason ?? 'default');
      }
    } catch (err) {
      console.warn('[applyGeneratedStory] Failed to apply suggested theme:', err);
    }
  }

  const withHud = withFictionalTimeHud(settings, story);
  const fictionalTimeHudEnabled = withHud !== settings;
  if (fictionalTimeHudEnabled) {
    settings = withHud;
    deps.commitGlobalSettings(settings);
    console.log('[applyGeneratedStory] Auto-enabled fictional-time HUD for generated story');
  }

  // 7. Layout: tree layout from the connection graph.
  const beatsIn: any[] = Array.isArray(story.beats) ? story.beats : [];
  const externalConnections = Array.isArray(story.connections)
    ? story.connections.map((conn: any) => ({
        source: conn.sourceId || conn.source,
        target: conn.targetId || conn.target,
      }))
    : [];
  const firstBeatId = story.metadata?.firstBeatId || story.firstBeatId || beatsIn[0]?.id;
  const adjustedPositions: Map<string, { x: number; y: number }> = beatsIn.length
    ? applyTreeLayoutToBeats(beatsIn, undefined, externalConnections, firstBeatId)
    : new Map();

  // 8. Build every Beat instance WITHOUT touching state (createBeat, not
  //    addBeat) so the whole story lands in ONE state update below.
  const unknownBeatTypes: string[] = [];
  const createdBeats: Beat[] = beatsIn.map((beatData: any) => {
    const position = adjustedPositions.get(beatData.id) ||
      beatData.position ||
      { x: beatData.x || 200, y: beatData.y || 200 };
    const beatType: string = beatData.type || 'infoText';
    if (!knownBeatTypes.has(beatType)) unknownBeatTypes.push(beatType);

    const beat = deps.actions.createBeat(beatType, position, {
      id: beatData.id,
      name: beatData.name || beatData.label,
    });

    if (typeof beatData.cluster === 'string' && beatData.cluster.trim()) {
      (beat as any).cluster = beatData.cluster.trim();
    }
    if (typeof beatData.notes === 'string' && beatData.notes.trim()) {
      (beat as any).notes = beatData.notes;
    }
    if (beatData.parameters) {
      // updateParameters (not Object.assign) so beat-specific handling runs
      // (e.g. DialogTree migration).
      const params = beatType === 'conditionBeat'
        ? flattenConditionParams(beatData.parameters)
        : { ...beatData.parameters };
      beat.updateParameters(params);
      // Settings every beat has (timeDisplayMode, spatialFit, requires …)
      // are read only by the constructor; updateParameters drops them.
      beat.adoptBaseParameters(params);
    }
    // The settings every beat has may also come beside its parameters (as
    // the beat saves them); adoptBaseParameters checks the values and fills
    // only what is not set yet. Only the look was taken from there, so a
    // generated beat's own clock text (timeDisplayMode "manual" beside its
    // parameters) was dropped and the HUD showed the running clock.
    const beside: Record<string, unknown> = {};
    for (const key of BEAT_BASE_PARAMETERS) {
      if (key !== 'notes' && beatData[key] !== undefined) beside[key] = beatData[key];
    }
    if (Object.keys(beside).length) beat.adoptBaseParameters(beside);
    return beat;
  });
  if (unknownBeatTypes.length) {
    console.warn('[applyGeneratedStory] Unknown beat type(s) from generator:', unknownBeatTypes);
  }

  // Legacy "Interactor" speaker → the player character's name.
  const pc = storyCharacters.find((c: any) => c.role === 'player');
  if (pc) {
    const pcName = (pc as any).displayName || pc.name;
    for (const beat of createdBeats) {
      if (beat.speaker === 'Interactor') beat.speaker = pcName;
    }
  }

  // 9. Connections from the one shared walk (storyLinks) — wired onto the
  //    source instances BEFORE the load because the graph reads
  //    beat.getConnections(), not state.connections.
  const connections = dedupeLinks(storyLinksOf(story)).map((l) => ({
    source: l.source, target: l.target, ...(l.label ? { label: l.label } : {}),
  }));
  const beatMap = new Map(createdBeats.map((b) => [b.id, b]));
  for (const conn of connections) {
    const sourceBeat = beatMap.get(conn.source);
    const targetBeat = beatMap.get(conn.target);
    if (sourceBeat && targetBeat) {
      sourceBeat.addConnection({ targetId: conn.target, label: conn.label || `To ${targetBeat.name}` });
    }
  }
  // Link effects ("connection": { "target", "effects" } on a linear beat, or
  // effects on a connections[] entry): storyLinks carries target + label
  // only, so copy them onto the links just made — the engine applies them
  // when the player continues.
  for (const raw of (Array.isArray(story.beats) ? story.beats : []) as any[]) {
    const src = beatMap.get(raw?.id);
    if (!src) continue;
    const withEffects = [raw.parameters?.connection, ...(Array.isArray(raw.connections) ? raw.connections : [])]
      .filter((c: any) => c && Array.isArray(c.effects) && c.effects.length > 0);
    for (const c of withEffects) {
      const target = c.target ?? c.targetId;
      const link = src.getConnectionsForEdit().find((l) => l.targetId === target);
      if (link) link.effects = c.effects;
    }
  }

  // 10. The single batch load. Clusters ride along (loadStoryData takes
  //     them) instead of an addCluster per cluster after the fact.
  //     Beats that name a cluster no object exists for get a shell built
  //     the same way the pipeline builds them — otherwise the graph shows
  //     "orphaned" beats (84 of 84 on the 2026-09-08 dragon story, whose
  //     repair pass had dropped the clusters array).
  const clusters: any[] = Array.isArray(story.clusters) ? [...story.clusters] : [];
  const referencedClusters = new Set<string>(
    beatsIn.map((b: any) => (typeof b.cluster === 'string' ? b.cluster.trim() : '')).filter(Boolean),
  );
  const missingClusters = [...referencedClusters].filter(
    (name) => !clusters.some((c: any) => c.id === name || c.name === name),
  );
  if (missingClusters.length > 0) {
    const positioned = beatsIn
      .filter((b: any) => missingClusters.includes(String(b.cluster ?? '').trim()))
      .map((b: any) => ({ ...b, position: adjustedPositions.get(b.id) || b.position || { x: b.x || 200, y: b.y || 200 } }));
    clusters.push(...buildClustersFromBeats(positioned));
    console.warn('[applyGeneratedStory] Built cluster shell(s) for beats whose cluster object was missing:', missingClusters);
  }
  deps.beforeStateLoad?.();
  deps.actions.loadStoryData({
    title,
    author: story.metadata?.author || deps.currentAuthor,
    beats: createdBeats,
    connections,
    characters: storyCharacters,
    clusters,
    environment: story.environment,
  });
  if (clusters.length > 0) {
    deps.requestClusterArrange();
  }

  const result: ApplyGeneratedStoryResult = {
    original,
    findings,
    title,
    beatCount: createdBeats.length,
    connectionCount: connections.length,
    clusterCount: clusters.length,
    characterCount: storyCharacters.length,
    themeApplied,
    themeIdApplied,
    fictionalTimeHudEnabled,
    unknownBeatTypes,
    logicIssueCount,
  };
  const { original: _o, findings: _f, ...summary } = result;
  console.log('[applyGeneratedStory] Applied:', { ...summary, findings: findings.length });
  return result;
}
