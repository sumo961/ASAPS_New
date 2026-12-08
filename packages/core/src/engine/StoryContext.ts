import  { EventEmitter } from 'eventemitter3';
import type { Condition, Effect, FictionalTime, GeoPoint, SnapshotPart, PresetSnapshot } from '../types';
import { storyCounterNamesUsed } from '../utils/storyCounters';
import { SNAPSHOT_PARTS } from '../types';
import type { Story } from './Story';
import { TimerManager } from './TimerManager';
import { resolveCharacterKey, resolveCharacter } from '../utils/characterRef';
import { normalizeRoles, isRoleRef, stripRolePrefix, fallbackHolder, PLAYER_ROLE_ID, type CastRole } from './roles';
import { resolveCharacterWithVariant, findCharacterVariant } from '../utils/characterVariant';
import { modulateEmotionDelta } from './PersonalityTraits';
import { coerceToDeclaredType, alignForComparison, counterComparisonValue, type DeclaredVariableType } from './variableValues';
import {
  createSensorService,
  MockSensorService,
  type SensorService,
  type SensorPermissionName,
  type PermissionState,
} from './SensorService';

/**
 * Inventory entry with quantity support
 */
export interface InventoryEntry {
  name: string;
  quantity: number;
}

/**
 * 2D mood (Layer 3 / Step 4 — mood + sentiments MVP).
 * `valence`  ∈ [-1, 1]  — negative = unpleasant, positive = pleasant.
 * `arousal`  ∈ [-1, 1]  — negative = calm/sleepy, positive = excited/agitated.
 * Authors and beat actions both use `nudgeCharacterMood` which clamps each
 * axis on write. Default mood is `{ valence: 0, arousal: 0 }` — neutral.
 */
export interface CharacterMood {
  valence: number;
  arousal: number;
}

/**
 * A directed emotional memory (Layer 3 / Step 4). One character "feels
 * `emotion` toward `toEntityRef` with a given strength."
 *
 * `toEntityRef` is intentionally loose: a Character.id, a free-text item
 * name, a beat id, or any author-chosen tag. `emotion` is also a free
 * string — Ekman 6 + pride/shame/interest are sensible defaults, but the
 * runtime doesn't enforce a palette (Step 5 will add an opt-in palette).
 *
 * `strength` ∈ [-1, 1]. Negative values mean "anti-emotion toward target"
 * (e.g. fear-of vs trust-in collapse to one row with opposite signs).
 * `createdAt` is the timestamp when the sentiment was first recorded —
 * `addCharacterSentiment` updates an existing sentiment's strength rather
 * than overwriting createdAt.
 */
export interface Sentiment {
  toEntityRef: string;
  emotion: string;
  strength: number;
  createdAt: number;
}

/**
 * Reflection memory entry (Step 7 — Mode B). A short narrative note about
 * something that happened to / through this character, accumulated as play
 * progresses. Used in dossier rendering when the character's policy is
 * `'reflection'` so the LLM sees recent felt-experience rather than only
 * structured state. Reflections are append-only at the runtime level —
 * `appendCharacterReflection` evicts the oldest when the per-character cap
 * is exceeded so token cost stays bounded.
 */
export interface Reflection {
  /** When the reflection was recorded. */
  timestamp: number;
  /** One- or two-sentence narrative note in the character's voice. */
  text: string;
  /** Beat the reflection originated from, when known — useful for debug. */
  beatId?: string;
  /**
   * Salience ∈ [0, 1] — author's hint at how important this reflection is.
   * Reflections with higher salience are kept longer when the cap evicts.
   * Defaults to 0.5 when omitted by the caller.
   */
  salience?: number;
}

/**
 * Goal status — runtime state for an authored CharacterGoal. `'open'` is the
 * starting state; the runtime flips it to `'met'` when the goal's
 * satisfaction predicate evaluates true, or to `'failed'` / `'abandoned'`
 * via the `setGoalStatus` effect or direct API call.
 */
export type GoalStatus = 'open' | 'met' | 'failed' | 'abandoned';

/**
 * Rich choice record for AI context
 * Captures what choice was made, not just which beat was visited
 */
export interface ChoiceRecord {
  beatId: string;
  beatName?: string;
  beatType?: string;
  choiceText: string;      // What the player clicked (e.g., "Take the bike")
  choiceContext?: string;  // The question/prompt (e.g., "How will you travel?")
  timestamp: number;
}

/**
 * Options for selective reset - each flag controls whether that category is cleared.
 * All default to true for backward compatibility with full reset.
 */
/** Built-in story variable: which playthrough this is (1, 2, …). Readable as ${playthrough} and in conditions. */
export const PLAYTHROUGH_VARIABLE = 'playthrough';

/** One line of a played conversation, as the player saw it. */
export interface ConversationLine {
  speaker: string;
  text: string;
  /** The player's own reply. */
  fromPlayer?: boolean;
  /** The defined character speaking, when there is one (for their picture). */
  characterId?: string;
  /** The character state the line showed the speaker in ("angry"). */
  speakerState?: string;
  /** First line of a later visit to the same conversation. */
  newVisit?: boolean;
}

/** A played conversation (one dialog tree beat), for the message history. */
export interface ConversationRecord {
  beatId: string;
  lines: ConversationLine[];
  /** When it last got a line (ms) — the history lists recent ones first. */
  updatedAt: number;
}

export interface ResetOptions {
  variables?: boolean;
  /** Story counters AND every character's counters (back to their authored values). */
  counters?: boolean;
  /** Characters' feelings (mood, sentiments, emotions, reflections, goals),
   *  their active variant (re-drawn / default), HUD reveal, and character
   *  variables & flags — back to the authored start. */
  characters?: boolean;
  inventory?: boolean;
  timers?: boolean;
  fictionalTime?: boolean;
  visitedTracking?: boolean;
  history?: boolean;
}

interface StoryState {
  currentBeatId: string;
  variables: Record<string, any>;
  /** Which playthrough this is (built-in `playthrough`); absent = 1. */
  playthrough?: number;
  counters: Record<string, number>;
  inventory: InventoryEntry[];
  characterInventories: Record<string, InventoryEntry[]>; // Character-specific inventories
  // Character-scoped state (Layer 2 of the rich-character roadmap).
  // Outer key is the canonical Character.id (or a fallback string for inline /
  // legacy refs). Inner key is the variable / counter / flag name.
  // Existing un-namespaced `variables` and `counters` continue to work for
  // story-global state — character-scoped storage is opt-in.
  characterCounters: Record<string, Record<string, number>>;
  characterVariables: Record<string, Record<string, any>>;
  characterFlags: Record<string, Record<string, boolean>>;
  // Mood + sentiments (Layer 3 / Step 4 of the rich-character roadmap).
  // Both keyed by canonical Character.id (or fallback ref string).
  characterMoods: Record<string, CharacterMood>;
  characterSentiments: Record<string, Sentiment[]>;
  // Emotion levels per character (Step 5). Outer key = canonical Character.id,
  // inner key = emotion name (matched case-insensitively against the story's
  // EmotionPalette). Each value ∈ [0, 1] — emotion intensity decays toward 0
  // each tick (typically per beat-entry) at the rate the palette declares.
  characterEmotionLevels: Record<string, Record<string, number>>;
  // Reflection memory per character (Step 7 — Mode B). Append-only narrative
  // notes accumulated during play, used by characters whose `dossierPolicy`
  // is `'reflection'`. The newest reflections are appended to the tail; the
  // dossier reads the tail. Capped per character to keep token usage bounded
  // — the FIFO eviction is in appendCharacterReflection().
  characterReflections: Record<string, Reflection[]>;
  // Goal status per character (Step 8 — Phase A). Outer key = canonical
  // Character.id; inner key = CharacterGoal.id; value = current status.
  // Goals themselves are authored on Character.goals[]; the runtime tracks
  // only their progress so authoring can stay declarative. Empty by default
  // — characters whose authored goals haven't moved off 'open' have no
  // entries here. The dossier renders status by joining authored goals
  // with these statuses.
  characterGoalStatus: Record<string, Record<string, GoalStatus>>;
  // Active variant per character. Variants are partial overlays on a
  // Character record (alternate persona / portrait / mood seed), exclusive
  // and chosen at story-start. Outer key = canonical Character.id; value =
  // CharacterVariant.id. Empty until the runtime hits a setCharacterVariant
  // effect or the seed step fills it from `Character.defaultVariantId`.
  activeCharacterVariants: Record<string, string>;
  // Characters the player has met: a beat or dialog node featuring them
  // (speaker, linked character, placed on stage, AI conversation partner)
  // has run. Outer key = canonical Character.id. Gates HUDs under
  // hudReveal 'onAppearance'.
  appearedCharacters: Record<string, true>;
  // Who holds each cast role (docs/Character-Roles-Design.md). Key = role
  // id, value = Character.id. A role absent here falls back to its default
  // holder, then its first candidate.
  roleHolders: Record<string, string>;
  // Initial-value capture for delta-from-initial condition baselines
  // (v0.9.45). Each map mirrors the live affect map but is populated
  // *lazily on first touch* — the first mutator call for a (character,
  // slot[, sub-key]) combination records the current pre-mutation value
  // here, and subsequent calls leave it alone. Authored seed values are
  // also captured at seed time so a delta-from-initial check after seed
  // sees the seeded baseline rather than 0. Conditions read this when
  // `condition.baseline === 'initial'`.
  initialMoods: Record<string, CharacterMood>;
  initialEmotionLevels: Record<string, Record<string, number>>;
  initialSentiments: Record<string, Sentiment[]>;
  // Author-named affect snapshots (v0.9.45). Each entry is a frozen
  // mood / emotion / sentiment snapshot taken via the bookmarkAffectState
  // effect. Authors then reference the bookmark from condition baseline
  // switches (`condition.baseline = { bookmark: 'reunion-scene' }`).
  // Writing the same name again overwrites the prior snapshot.
  affectBookmarks: Record<string, AffectSnapshot>;
  // What the story REMEMBERS having happened: conditions, first-time texts
  // and once-only choice effects read these. A restoreSnapshot with the
  // 'experience' part rewinds them; what really happened stays in
  // StoryContext.actualHistory.
  visitedBeats: Set<string>;
  visitedChoices: Set<string>; // Per-choice visited tracking, composite keys: "beatId:choiceId"
  // Story timers (Set Timer). `value` is the length the timer was started
  // with while it runs (the live time left is in the TimerManager; see
  // getTimer) and 0 once it has run out. `total` is its original length.
  timers: Record<string, { value: number; target?: string; total?: number }>;
  fictionalTime?: FictionalTime; // Fictional time for in-story time progression
  // Named geographic point sets written by the Set GPS Location beat
  // (capture current position / explicit coords / random scatter) and read by
  // GpsLocation entries bound via `pointName`. A name maps to one or more
  // points; single-point modes store a 1-element array.
  geoPoints: Record<string, GeoPoint[]>;
}

/**
 * Frozen affect snapshot used by named bookmarks (v0.9.45). The shape
 * mirrors the live mood / emotion / sentiment maps in `StoryState` so
 * baseline reads can resolve the same way against either source.
 */
export interface AffectSnapshot {
  moods: Record<string, CharacterMood>;
  emotionLevels: Record<string, Record<string, number>>;
  sentiments: Record<string, Sentiment[]>;
}

/**
 * The whole restorable story state, kept under a name by the `saveSnapshot`
 * effect. A snapshot always holds every part; `restoreSnapshot` picks which
 * come back (see SNAPSHOT_PARTS). Plain data, so it travels in a save game.
 */
export interface StorySnapshot {
  variables: Record<string, any>;
  counters: Record<string, number>;
  characterCounters: Record<string, Record<string, number>>;
  inventory: InventoryEntry[];
  characterInventories: Record<string, InventoryEntry[]>;
  /** Per-character maps, keyed by state field name (CHARACTER_SNAPSHOT_KEYS). */
  characters: Record<string, Record<string, any>>;
  explicitVariantSet: Record<string, boolean>;
  roleHolders: Record<string, string>;
  fictionalTime?: FictionalTime;
  /** Running timers with the seconds they had left. */
  timers: Record<string, { remaining: number; total: number; target?: string }>;
  /** Made by a preset, which does not follow timers or the clock: a restore
   *  leaves both as they are. */
  timersUnknown?: boolean;
  visitedBeats: string[];
  visitedChoices: string[];
  history: string[];
  choiceHistory: ChoiceRecord[];
  conversations: ConversationRecord[];
  /** Length of the actual history when the snapshot was taken. */
  takenAt: number;
}

/** One `restoreSnapshot` that ran: part of the record of what really happened. */
export interface SnapshotRestoreRecord {
  name: string;
  parts: SnapshotPart[];
  /** Limit of the 'characters' part, when one was set. */
  character?: string;
  /** Length of the actual history when the restore ran. */
  at: number;
  timestamp: number;
}

/**
 * Cheap sniff for whether a Condition's baseline switch is literal (the
 * legacy / default behaviour). Used by checkCondition's affect branches
 * to choose between `current op value` and `(current - baseline) op value`.
 */
function isLiteralBaseline(b: Condition['baseline']): boolean {
  return !b || b === 'literal';
}

/**
 * Haversine great-circle distance in metres between two lat/lng points.
 * Used by the `gpsProximity` condition. Mean Earth radius from WGS84
 * (6,371,008.8m) — accurate to within ±0.5% for any pair of points
 * (the model assumes a sphere, ignoring Earth's oblateness). Plenty
 * good for "are you within 50 metres of the meeting point?" checks.
 */
export function haversineMeters(
  lat1: number, lng1: number,
  lat2: number, lng2: number,
): number {
  const R = 6_371_008.8;
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a = Math.sin(dLat / 2) ** 2
    + Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.min(1, Math.sqrt(a)));
}

/**
 * Initial bearing in degrees (0=N, 90=E, 180=S, 270=W) from `(lat1,lng1)`
 * to `(lat2,lng2)` along the great circle. Used by spatial-sound
 * positioning (S4+) to derive "which way is the sound coming from?"
 * relative to the player's current location.
 *
 * The result is always in [0, 360). Antipodal / co-located inputs are
 * stable but meaningless — caller should treat bearing as undefined
 * when distance is zero.
 */
export function bearingDegrees(
  lat1: number, lng1: number,
  lat2: number, lng2: number,
): number {
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const toDeg = (rad: number) => (rad * 180) / Math.PI;
  const phi1 = toRad(lat1);
  const phi2 = toRad(lat2);
  const dLambda = toRad(lng2 - lng1);
  const y = Math.sin(dLambda) * Math.cos(phi2);
  const x = Math.cos(phi1) * Math.sin(phi2)
    - Math.sin(phi1) * Math.cos(phi2) * Math.cos(dLambda);
  return (toDeg(Math.atan2(y, x)) + 360) % 360;
}

/**
 * Serializable version of StoryState for save/load functionality
 * Used by the standalone player's save system
 */
export interface SerializedStoryState {
  currentBeatId: string;
  variables: Record<string, any>;
  /** Which playthrough (in-story restarts + 1); absent in older saves = 1. */
  playthrough?: number;
  counters: Record<string, number>;
  inventory: InventoryEntry[];  // Now stores entries with quantities
  characterInventories: Record<string, InventoryEntry[]>;
  // Character-scoped state (Layer 2). Optional in serialized form so older
  // save files / committed contexts still load — the loader fills missing
  // slots with empty objects.
  characterCounters?: Record<string, Record<string, number>>;
  characterMoods?: Record<string, CharacterMood>;
  characterSentiments?: Record<string, Sentiment[]>;
  characterEmotionLevels?: Record<string, Record<string, number>>;
  characterReflections?: Record<string, Reflection[]>;
  characterGoalStatus?: Record<string, Record<string, GoalStatus>>;
  activeCharacterVariants?: Record<string, string>;
  appearedCharacters?: Record<string, true>;
  roleHolders?: Record<string, string>;
  characterVariables?: Record<string, Record<string, any>>;
  characterFlags?: Record<string, Record<string, boolean>>;
  // Baseline + bookmark state (v0.9.45). All optional so prior save files
  // keep loading; the loader fills missing maps with empty objects.
  initialMoods?: Record<string, CharacterMood>;
  initialEmotionLevels?: Record<string, Record<string, number>>;
  initialSentiments?: Record<string, Sentiment[]>;
  affectBookmarks?: Record<string, AffectSnapshot>;
  visitedBeats: string[]; // Array instead of Set for JSON serialization
  visitedChoices?: string[]; // Per-choice visited tracking (composite keys: "beatId:choiceId")
  /** Story timers: `value` = seconds LEFT when saved (0 = ran out, not
   *  restarted on load), `total` = the timer's original length. */
  timers: Record<string, { value: number; target?: string; total?: number }>;
  history: string[]; // Include beat history for proper restoration
  choiceHistory?: ChoiceRecord[]; // Rich choice tracking for AI context
  // Snapshots (saveSnapshot / restoreSnapshot). All optional: a save from
  // before them loads with the actual record equal to the remembered one.
  snapshots?: Record<string, StorySnapshot>;
  actualHistory?: string[];
  actualChoiceHistory?: ChoiceRecord[];
  snapshotRestores?: SnapshotRestoreRecord[];
  rememberedConversations?: ConversationRecord[];
  conversations?: ConversationRecord[]; // Played dialog trees, for the message history
  fictionalTime?: FictionalTime; // Fictional time state
  geoPoints?: Record<string, GeoPoint[]>; // Named GPS point sets (optional for older saves)
}

/**
 * Debug session tracking
 */
interface DebugSession {
  sessionId: string;
  startTime: number;
  currentPath: string[]; // Beat IDs in current execution path
  pathHistory: string[][]; // All complete paths taken in this session
}

/**
 * Cached analysis results
 */
interface AnalysisCache {
  reachability?: {
    timestamp: number;
    results: any;
    aiAnalysis?: any;
  };
  paths?: {
    timestamp: number;
    results: any;
    aiAnalysis?: any;
  };
}

/**
 * AI suggestion tracking
 */
interface AISuggestion {
  id: string;
  type: string;
  description: string;
  applied: boolean;
  timestamp: number;
  data?: any;
}

export interface AIOutputRecord {
  beatId: string;
  beatName?: string;
  beatType: string;
  text: string;
  timestamp: number;
}

export type TimelineEventType = 'beat-enter' | 'choice' | 'ai-output' | 'branch' | 'state-change';

export interface TimelineEvent {
  type: TimelineEventType;
  timestamp: number;
  beatId: string;
  beatName?: string;
  beatType?: string;
  /** For 'choice': what the player chose */
  choiceText?: string;
  /** For 'choice': the question/context */
  choiceContext?: string;
  /** For 'ai-output': the generated text */
  text?: string;
  /** For 'branch': which target was chosen and why */
  targetBeatId?: string;
  targetBeatName?: string;
  reason?: string;
  /** For 'state-change': what changed */
  stateChange?: string;
}

/** Deep copy of plain data (records, arrays, primitives). */
function clonePlain<T>(v: T): T {
  if (Array.isArray(v)) return v.map(clonePlain) as any;
  if (v && typeof v === 'object') {
    const out: any = {};
    for (const k in v as any) out[k] = clonePlain((v as any)[k]);
    return out;
  }
  return v;
}

export class StoryContext extends EventEmitter {
  private state: StoryState;
  /**
   * Per-character flag tracking whether the variant was explicitly chosen
   * via `setActiveCharacterVariant` (i.e., a setCharacterVariant Effect or
   * direct API call). Distinguishes explicit user pick from the
   * default-variant auto-apply that runs in seedCharacterAffectFromStory.
   * Reset on full reset() and selectiveReset({history:true}). Not
   * persisted in the serialized state — variant *id* is, but "how it
   * was set" is session-local.
   */
  private explicitVariantSet: Record<string, boolean> = {};
  // The remembered trail (what conditions and AI beats read). Rewound by a
  // restoreSnapshot with the 'experience' part.
  private history: string[] = [];
  private choiceHistory: ChoiceRecord[] = [];
  // What really happened, in order. Never rewound: save games, logs and the
  // 'actual' / 'forgotten' visited-beat checks read these.
  private actualHistory: string[] = [];
  private actualChoiceHistory: ChoiceRecord[] = [];
  private snapshots: Record<string, StorySnapshot> = {};
  private snapshotRestores: SnapshotRestoreRecord[] = [];
  /** Played conversations, oldest first (see recordConversationLine): what
   *  the player really read, for the message history. Never rewound. */
  private conversations: ConversationRecord[] = [];
  /** The same lines as the story remembers them: rewound by a
   *  restoreSnapshot with the 'experience' part. What a beat reads to know
   *  what was said before (dialogExchange.lineCarriedOver). */
  private rememberedConversations: ConversationRecord[] = [];
  /** Conversations entered again whose next line starts a new visit. */
  private conversationRevisits = new Set<string>();
  private aiOutputHistory: AIOutputRecord[] = [];
  private timeline: TimelineEvent[] = [];
  private story?: Story;
  private timerManager: TimerManager;
  /**
   * Sensor service for XR beats (v0.9.48+). Lazily resolves to either
   * WebSensorService (PWA / mobile playback) or MockSensorService
   * (desktop authoring via PreviewWindow). Beats access this via
   * getSensorService(); they should not construct their own.
   */
  private sensorService: SensorService;
  /**
   * Permission state cache (v0.9.48 / S3+). Populated by
   * `ensureXRPermission` (or any code that calls
   * `recordPermissionState`) so synchronous condition evaluators
   * (`permissionGranted`) can branch without awaiting. Keys are the
   * SensorPermissionName strings; values are the most recent observed
   * PermissionState. Untouched permissions resolve to undefined and
   * are treated as "not granted" by the condition evaluator (fail-
   * closed semantics — a beat that wants to gate on a permission
   * must run a probe first).
   */
  private permissionStateCache = new Map<SensorPermissionName, PermissionState>();

  // Debug features
  private debugSession?: DebugSession;
  private analysisCache: AnalysisCache = {};
  private aiSuggestions: AISuggestion[] = [];

  constructor(
    initialState?: Partial<StoryState>,
    story?: Story,
    opts?: { mockMode?: boolean; existingSensorService?: SensorService },
  ) {
    super();
    this.state = {
      currentBeatId: '0',
      variables: {},
      counters: {},
      inventory: [],
      characterInventories: {},
      characterCounters: {},
      characterVariables: {},
      characterFlags: {},
      characterMoods: {},
      characterSentiments: {},
      characterEmotionLevels: {},
      characterReflections: {},
      characterGoalStatus: {},
      activeCharacterVariants: {},
      appearedCharacters: {},
      roleHolders: {},
      initialMoods: {},
      initialEmotionLevels: {},
      initialSentiments: {},
      affectBookmarks: {},
      visitedBeats: new Set(),
      visitedChoices: new Set(),
      timers: {},
      geoPoints: {},
      ...initialState
    };
    this.story = story;
    this.timerManager = new TimerManager();
    // v0.9.48+ — XR sensor service. Mock-mode comes from PreviewWindow
    // (desktop authoring); production playback gets the Web service via
    // capability detection.
    //
    // existingSensorService preserves the SAME service instance across
    // context recreations (StoryEngine.loadStory creates a new context;
    // without preservation, the engine's sensorService getter returns a
    // fresh MockSensorService while the renderer state and any subscribed
    // adapters still point at the old one — the panel's setMockLocation
    // calls land on a different instance than the audio adapter is
    // subscribed to).
    this.sensorService = opts?.existingSensorService
      ?? createSensorService({ mockMode: opts?.mockMode });
    if (opts?.mockMode && !opts?.existingSensorService && this.sensorService instanceof MockSensorService) {
      const mockLoc = (story as any)?.getSettings?.()?.location?.mockLocation;
      if (mockLoc) this.sensorService.seedFromSettings(mockLoc);
    }
    // Seed authored initial affect (mood + sentiments) into the runtime
    // state. No-op when no story or no characters declare initial affect.
    if (story) {
      this.seedCharacterAffectFromStory();
      this.seedCharacterCountersFromStory();
      this.seedCharacterInventoriesFromStory();
    }
    this.seedStoryVariables();
    this.seedStoryCounters();
    this.seedRoles();

    // Forward timer events
    this.timerManager.on('timerExpired', (data) => {
      // A timer that ran out has no time left: getTimer, a timer condition
      // and a save game must not see its original length again.
      const expired = this.state.timers[(data as any)?.name];
      if (expired) expired.value = 0;
      this.emit('timerExpired', data);
    });
    this.timerManager.on('timerTick', (data) => this.emit('timerTick', data));
  }

  /**
   * Get the SensorService for this context. Beats use this to access
   * GPS / beacons / orientation. The same service instance lives for
   * the lifetime of the context — beats subscribe and unsubscribe but
   * don't construct their own.
   */
  getSensorService(): SensorService {
    return this.sensorService;
  }

  /**
   * Record an observed permission state in the cache. Called by
   * `ensureXRPermission` and any other code that probes a permission,
   * so the synchronous `permissionGranted` condition evaluator has a
   * value to read. Idempotent — overwrites any prior cached value.
   */
  recordPermissionState(name: SensorPermissionName, state: PermissionState): void {
    this.permissionStateCache.set(name, state);
    this.emit('permissionStateChanged', { name, state });
  }

  /**
   * Read a previously-cached permission state. Returns undefined when
   * the permission has never been probed in this session — synchronous
   * caller (the condition evaluator) interprets undefined as
   * not-granted.
   */
  getCachedPermissionState(name: SensorPermissionName): PermissionState | undefined {
    return this.permissionStateCache.get(name);
  }

  getVariable(name: string): any {
    const v = this.state.variables[name];
    // Built-in: `playthrough` reads the run count unless the story declares
    // its own variable of that name.
    if (v === undefined && name === PLAYTHROUGH_VARIABLE) return this.getPlaythrough();
    return v;
  }

  setVariable(name: string, value: any): void {
    // A variable declared boolean/number in Project Settings keeps that type
    // when an effect or Set Variable beat writes "true" / "5" as text.
    value = coerceToDeclaredType(value, this.declaredVariableType(name));
    this.state.variables[name] = value;
    this.emit('variableChanged', { name, value });
  }

  /** Named GPS point set (empty array when unset). */
  getGeoPoints(name: string): GeoPoint[] {
    if (!this.state.geoPoints) this.state.geoPoints = {};
    return this.state.geoPoints[name] ? this.state.geoPoints[name].map(p => ({ ...p })) : [];
  }

  /** Store a named GPS point set (Set GPS Location beat). Empty array clears it. */
  setGeoPoints(name: string, points: GeoPoint[]): void {
    if (!this.state.geoPoints) this.state.geoPoints = {};
    this.state.geoPoints[name] = (points || []).map(p => ({ ...p }));
    this.emit('geoPointsChanged', { name, points: this.state.geoPoints[name] });
  }

  /**
   * Owner resolution for BARE counter names. Legacy stories (and plenty of
   * current authoring) define a counter ON a character — Red's 'aggressive'
   * — while their effects and conditions reference it by bare name, because
   * they predate scoped counters. Routing those bare references to the
   * global store meant the writes landed where no meter looks: the debug
   * rail showed the value climbing while Red's HUD sat at its seeded zero.
   *
   * Rule: a bare name routes to a character's scoped store iff EXACTLY ONE
   * character defines a counter of that name. No owner or several owners ⇒
   * the historical story-global behavior, unchanged. Resolution is by
   * DEFINITION (the character's authored counters), never by runtime value,
   * and is cached — the character roster does not change mid-run.
   */
  private implicitCounterOwnerCache = new Map<string, string | null>();

  private resolveImplicitCounterOwner(name: string): string | null {
    if (!this.story) return null;
    const cached = this.implicitCounterOwnerCache.get(name);
    if (cached !== undefined) return cached;
    const characters = (this.story as any).getCharacters?.() as any[] | undefined;
    let owner: string | null = null;
    if (Array.isArray(characters)) {
      const owners = characters.filter((ch) =>
        Array.isArray(ch?.counters) && ch.counters.some((c: any) => c?.name === name));
      if (owners.length === 1) owner = owners[0].id ?? owners[0].name ?? null;
    }
    this.implicitCounterOwnerCache.set(name, owner);
    return owner;
  }

  /**
   * Is `name` a counter this story can read? True for a story-global counter
   * once something has written it, and for a counter declared on exactly one
   * character (which reads its seeded value from the start).
   */
  hasCounter(name: string): boolean {
    return Object.prototype.hasOwnProperty.call(this.state.counters, name)
      || this.resolveImplicitCounterOwner(name) !== null;
  }

  getCounter(name: string): number {
    const owner = this.resolveImplicitCounterOwner(name);
    if (owner) return this.getCharacterCounter(owner, name);
    return this.state.counters[name] || 0;
  }

  setCounter(name: string, value: number): void {
    const owner = this.resolveImplicitCounterOwner(name);
    if (owner) {
      this.setCharacterCounter(owner, name, value);
      return;
    }
    this.state.counters[name] = value;
    this.emit('counterChanged', { name, value });
  }

  incrementCounter(name: string, value: number = 1): void {
    const owner = this.resolveImplicitCounterOwner(name);
    if (owner) {
      this.incrementCharacterCounter(owner, name, value);
      return;
    }
    this.state.counters[name] = (Number(this.state.counters[name]) || 0) + Number(value);
    this.emit('counterChanged', { name, value: this.state.counters[name] });
  }

  addToInventory(item: string, quantity: number = 1): void {
    const existing = this.state.inventory.find(entry => entry.name === item);
    if (existing) {
      existing.quantity += quantity;
      this.emit('inventoryChanged', { action: 'add', item, quantity, newTotal: existing.quantity });
    } else {
      this.state.inventory.push({ name: item, quantity });
      this.emit('inventoryChanged', { action: 'add', item, quantity, newTotal: quantity });
    }
  }

  removeFromInventory(item: string, quantity: number = 1): void {
    const existing = this.state.inventory.find(entry => entry.name === item);
    if (existing) {
      existing.quantity -= quantity;
      if (existing.quantity <= 0) {
        // Remove the item entirely
        const index = this.state.inventory.findIndex(entry => entry.name === item);
        this.state.inventory.splice(index, 1);
        this.emit('inventoryChanged', { action: 'remove', item, quantity, newTotal: 0 });
      } else {
        this.emit('inventoryChanged', { action: 'remove', item, quantity, newTotal: existing.quantity });
      }
    }
  }

  hasInInventory(item: string): boolean {
    const existing = this.state.inventory.find(entry => entry.name === item);
    return existing !== undefined && existing.quantity > 0;
  }

  getInventoryQuantity(item: string): number {
    const existing = this.state.inventory.find(entry => entry.name === item);
    return existing?.quantity ?? 0;
  }

  // Character-specific inventory methods.
  //
  // The `character` arg accepts a Character.id (canonical), a name, or a
  // displayName — we resolve to the canonical id-keyed bucket via
  // resolveCharacterKey. If a legacy bucket exists under one of the alias
  // strings (because an older story wrote to "Granny" before promotion),
  // ensureCanonicalCharacterBucket merges it into the canonical bucket the
  // first time the character is touched. After that, all aliases route to
  // the same storage and stay in sync.

  /**
   * Ensure the canonical-id bucket exists and absorb any legacy alias buckets.
   * Returns the canonical key to use, or null if the ref should route to the
   * global player inventory ('player' / empty).
   */
  private ensureCanonicalCharacterBucket(ref: string): string | null {
    if (this.isPlayerInventoryRef(ref)) return null;
    const canonical = this.resolveCharRef(ref);
    if (!canonical) return null;

    // Find aliases (name, displayName, original ref) that have separate buckets
    // and merge them into the canonical bucket.
    const characters = (this.story as any)?.getCharacters?.() as
      | { id: string; name?: string; displayName?: string }[]
      | undefined;
    const character = characters?.find((c) => c.id === canonical);
    const aliasKeys = new Set<string>();
    if (character) {
      if (character.name && character.name !== canonical) aliasKeys.add(character.name);
      if (character.displayName && character.displayName !== canonical) aliasKeys.add(character.displayName);
    }
    if (ref !== canonical) aliasKeys.add(ref);

    if (!this.state.characterInventories[canonical]) {
      this.state.characterInventories[canonical] = [];
    }
    const target = this.state.characterInventories[canonical];

    for (const alias of aliasKeys) {
      const aliasBucket = this.state.characterInventories[alias];
      if (!aliasBucket || aliasBucket === target) continue;
      // Merge alias entries into target (sum quantities for matching items).
      for (const entry of aliasBucket) {
        const existing = target.find((e) => e.name === entry.name);
        if (existing) existing.quantity += entry.quantity;
        else target.push({ ...entry });
      }
      delete this.state.characterInventories[alias];
    }
    return canonical;
  }

  addInventoryItem(character: string, item: string, quantity: number = 1): void {
    if (this.isPlayerInventoryRef(character)) {
      this.addToInventory(item, quantity);
      return;
    }
    const key = this.ensureCanonicalCharacterBucket(character) ?? character;
    if (!this.state.characterInventories[key]) {
      this.state.characterInventories[key] = [];
    }
    const charInventory = this.state.characterInventories[key];
    const existing = charInventory.find(entry => entry.name === item);
    if (existing) {
      existing.quantity += quantity;
      this.emit('inventoryChanged', { action: 'add', character: key, item, quantity, newTotal: existing.quantity });
    } else {
      charInventory.push({ name: item, quantity });
      this.emit('inventoryChanged', { action: 'add', character: key, item, quantity, newTotal: quantity });
    }
  }

  removeInventoryItem(character: string, item: string, quantity: number = 1): void {
    if (this.isPlayerInventoryRef(character)) {
      this.removeFromInventory(item, quantity);
      return;
    }
    const key = this.ensureCanonicalCharacterBucket(character) ?? character;
    const charInventory = this.state.characterInventories[key];
    if (!charInventory) return;
    const existing = charInventory.find(entry => entry.name === item);
    if (!existing) return;
    existing.quantity -= quantity;
    if (existing.quantity <= 0) {
      const index = charInventory.findIndex(entry => entry.name === item);
      charInventory.splice(index, 1);
      this.emit('inventoryChanged', { action: 'remove', character: key, item, quantity, newTotal: 0 });
    } else {
      this.emit('inventoryChanged', { action: 'remove', character: key, item, quantity, newTotal: existing.quantity });
    }
  }

  hasInventoryItem(character: string, item: string): boolean {
    if (this.isPlayerInventoryRef(character)) {
      return this.hasInInventory(item);
    }
    const key = this.ensureCanonicalCharacterBucket(character) ?? character;
    const charInventory = this.state.characterInventories[key];
    if (!charInventory) return false;
    const existing = charInventory.find(entry => entry.name === item);
    return existing !== undefined && existing.quantity > 0;
  }

  /**
   * What a character carries now, for HUDs. A defined character's bucket is
   * keyed by its id (whatever name or link the granting beat used); the
   * player's character also holds the global player inventory, which is
   * where 'player' / Player-pinned beats and effects put items.
   */
  getCharacterInventoryEntries(charRef: string): InventoryEntry[] {
    const key = this.resolveCharRef(charRef);
    const own = (key && this.state.characterInventories[key]) || this.state.characterInventories[charRef] || [];
    const characters = (this.story as any)?.getCharacters?.() as Array<any> | undefined;
    const isPlayerCharacter = this.isPlayerInventoryRef(charRef)
      || characters?.find((c) => c?.id === key)?.role === 'player';
    if (!isPlayerCharacter) return own.map((entry) => ({ ...entry }));
    const merged = this.state.inventory.map((entry) => ({ ...entry }));
    for (const entry of own) {
      const existing = merged.find((e) => e.name === entry.name);
      if (existing) existing.quantity += entry.quantity;
      else merged.push({ ...entry });
    }
    return merged;
  }

  getCharacterInventoryQuantity(character: string, item: string): number {
    if (this.isPlayerInventoryRef(character)) {
      return this.getInventoryQuantity(item);
    }
    const key = this.ensureCanonicalCharacterBucket(character) ?? character;
    const charInventory = this.state.characterInventories[key];
    if (!charInventory) return 0;
    const existing = charInventory.find(entry => entry.name === item);
    return existing?.quantity ?? 0;
  }

  // ======== Character-scoped state (Layer 2) ========
  //
  // Counters / variables / flags namespaced under a Character ref. The ref
  // can be a Character.id (canonical), a Character.name, or a Character
  // displayName — the resolver normalises all three to the same id-keyed
  // bucket. If the ref doesn't match any defined Character, the original
  // string is used as the bucket key, so inline-only personas and legacy
  // free-text speakers still get coherent storage.
  //
  // These coexist with the un-namespaced `variables` and `counters` for
  // story-global state. Beats opt in to character-scoped storage explicitly.

  // ======== Cast roles (docs/Character-Roles-Design.md) ========

  /** The roles declared in Project Settings. */
  getRoles(): CastRole[] {
    return normalizeRoles((this.story as any)?.getSettings?.()?.roles);
  }

  getRole(roleRef: string): CastRole | undefined {
    const id = stripRolePrefix(roleRef);
    return this.getRoles().find((r) => r.id === id);
  }

  /**
   * The Character.id holding a role: the cast holder, else the default,
   * else the first candidate. null for an unknown role or one with no
   * candidates.
   */
  getRoleHolder(roleRef: string): string | null {
    const role = this.getRole(roleRef);
    if (!role) return null;
    return this.state.roleHolders[role.id] || fallbackHolder(role);
  }

  /** Holders as cast so far (roles not cast yet are absent). */
  getRoleHolders(): Record<string, string> {
    return { ...this.state.roleHolders };
  }

  /** Has something cast this role (or drawn it at story start)? */
  isRoleCast(roleRef: string): boolean {
    return !!this.state.roleHolders[stripRolePrefix(roleRef)];
  }

  /**
   * Cast a role. Applies what was authored: recasting a role that is not
   * marked recastable is flagged while authoring (story review), not
   * silently ignored here.
   */
  castRole(roleRef: string, characterRef: string): void {
    const role = this.getRole(roleRef);
    if (!role) {
      console.warn(`castRole: no role '${roleRef}' under Characters ▸ Roles`);
      return;
    }
    const characters = (this.story as any)?.getCharacters?.() as Array<any> | undefined;
    const character = resolveCharacter(this.resolveRoleRef(characterRef), characters);
    const characterId = character?.id ?? characterRef;
    const previous = this.state.roleHolders[role.id];
    if (previous === characterId) return;
    this.state.roleHolders[role.id] = characterId;
    this.emit('roleCast', { role: role.id, characterId, previous });
  }

  /**
   * '@confidant' → the holder's Character.id. The implicit 'player' key
   * follows a role with id 'player' when the story declares one. Anything
   * else (and an unknown role) comes back unchanged.
   */
  resolveRoleRef(ref: string): string {
    if (isRoleRef(ref)) return this.getRoleHolder(ref) ?? ref;
    if (ref === PLAYER_ROLE_ID && this.getRole(PLAYER_ROLE_ID)) return this.getRoleHolder(PLAYER_ROLE_ID) ?? ref;
    return ref;
  }

  /**
   * Draw 'random' roles and set 'fixed' ones at story start. 'cast' roles
   * stay open until a castRole (they read as their default meanwhile).
   * Never replaces a holder already set.
   */
  seedRoles(): void {
    for (const role of this.getRoles()) {
      if (this.state.roleHolders[role.id]) continue;
      if (role.selection === 'random' && role.candidates.length > 0) {
        this.state.roleHolders[role.id] = role.candidates[Math.floor(Math.random() * role.candidates.length)];
      } else if (role.selection === 'fixed') {
        const holder = fallbackHolder(role);
        if (holder) this.state.roleHolders[role.id] = holder;
      }
    }
  }

  /** The protagonist's bag belongs to the player, whoever plays (D6). */
  private isPlayerInventoryRef(ref: string | null | undefined): boolean {
    return !ref || ref === PLAYER_ROLE_ID || ref === '@' + PLAYER_ROLE_ID;
  }

  /** Resolve a character ref to its canonical storage key, using this story's character list. */
  private resolveCharRef(ref: string | null | undefined): string | null {
    if (!ref) return null;
    ref = this.resolveRoleRef(ref);
    const characters = (this.story as any)?.getCharacters?.() as
      | { id: string; name?: string; displayName?: string }[]
      | undefined;
    return resolveCharacterKey(ref, characters);
  }

  // -- Counters --
  getCharacterCounter(charRef: string, name: string): number {
    const key = this.resolveCharRef(charRef);
    if (!key) return 0;
    return this.state.characterCounters[key]?.[name] ?? 0;
  }

  /**
   * All scoped counters for one character (copy). Unlike getCharacterCounter
   * this distinguishes "unset" from 0 — display surfaces (meter frames) need
   * scoped-first fallback chains: scoped ?? global ?? authored default.
   */
  getCharacterCountersFor(charRef: string): Record<string, number> {
    const key = this.resolveCharRef(charRef);
    if (!key) return {};
    return { ...(this.state.characterCounters[key] || {}) };
  }

  /** Full scoped-counter map (copy), keyed by resolved character key. */
  getAllCharacterCounters(): Record<string, Record<string, number>> {
    const out: Record<string, Record<string, number>> = {};
    for (const [k, v] of Object.entries(this.state.characterCounters)) out[k] = { ...v };
    return out;
  }

  setCharacterCounter(charRef: string, name: string, value: number): void {
    const key = this.resolveCharRef(charRef);
    if (!key) return;
    if (!this.state.characterCounters[key]) this.state.characterCounters[key] = {};
    const previous = this.state.characterCounters[key][name] ?? 0;
    this.state.characterCounters[key][name] = value;
    this.emit('characterCounterChanged', { characterRef: key, name, value, previous });
  }

  incrementCharacterCounter(charRef: string, name: string, delta: number = 1): number {
    const key = this.resolveCharRef(charRef);
    if (!key) return 0;
    const next = (Number(this.state.characterCounters[key]?.[name]) || 0) + Number(delta);
    this.setCharacterCounter(charRef, name, next);
    return next;
  }

  // -- Variables --
  getCharacterVariable(charRef: string, name: string): any {
    const key = this.resolveCharRef(charRef);
    if (!key) return undefined;
    return this.state.characterVariables[key]?.[name];
  }

  setCharacterVariable(charRef: string, name: string, value: any): void {
    const key = this.resolveCharRef(charRef);
    if (!key) return;
    if (!this.state.characterVariables[key]) this.state.characterVariables[key] = {};
    const previous = this.state.characterVariables[key][name];
    this.state.characterVariables[key][name] = value;
    this.emit('characterVariableChanged', { characterRef: key, name, value, previous });
  }

  // -- Flags --
  getCharacterFlag(charRef: string, name: string): boolean {
    const key = this.resolveCharRef(charRef);
    if (!key) return false;
    return this.state.characterFlags[key]?.[name] ?? false;
  }

  setCharacterFlag(charRef: string, name: string, value: boolean): void {
    const key = this.resolveCharRef(charRef);
    if (!key) return;
    if (!this.state.characterFlags[key]) this.state.characterFlags[key] = {};
    const previous = this.state.characterFlags[key][name] ?? false;
    this.state.characterFlags[key][name] = value;
    this.emit('characterFlagChanged', { characterRef: key, name, value, previous });
  }

  /** All character-scoped state (counters, variables, flags) for one character — handy for dossier building / debug panels. */
  getCharacterState(charRef: string): {
    counters: Record<string, number>;
    variables: Record<string, any>;
    flags: Record<string, boolean>;
  } {
    const key = this.resolveCharRef(charRef);
    if (!key) return { counters: {}, variables: {}, flags: {} };
    return {
      counters: { ...(this.state.characterCounters[key] || {}) },
      variables: { ...(this.state.characterVariables[key] || {}) },
      flags: { ...(this.state.characterFlags[key] || {}) },
    };
  }

  // ======== Character mood + sentiments (Layer 3 / Step 4) ========

  private static clampUnit(v: number): number {
    if (Number.isNaN(v)) return 0;
    return Math.min(1, Math.max(-1, v));
  }

  /** Current 2D mood for the character. Defaults to neutral { 0, 0 } when unset. */
  getCharacterMood(charRef: string): CharacterMood {
    const key = this.resolveCharRef(charRef);
    if (!key) return { valence: 0, arousal: 0 };
    return { ...(this.state.characterMoods[key] || { valence: 0, arousal: 0 }) };
  }

  /** Replace the character's mood. Each axis is clamped to [-1, 1]. */
  setCharacterMood(charRef: string, mood: Partial<CharacterMood>): void {
    const key = this.resolveCharRef(charRef);
    if (!key) return;
    this.captureInitialMood(key);
    const current = this.state.characterMoods[key] || { valence: 0, arousal: 0 };
    const next: CharacterMood = {
      valence: StoryContext.clampUnit(mood.valence ?? current.valence),
      arousal: StoryContext.clampUnit(mood.arousal ?? current.arousal),
    };
    this.state.characterMoods[key] = next;
    this.emit('characterMoodChanged', { characterRef: key, mood: next, previous: current });
  }

  // ---------------------------------------------------------------------------
  // Baseline capture (v0.9.45)
  //
  // Continuous-valued affect slots (mood, emotion levels, sentiment strengths)
  // get a parallel "initial" snapshot that condition baselines can compare
  // against. The capture is *idempotent first-touch*: each helper writes
  // only when no entry exists yet. Mutators call these *before* applying a
  // delta, so the initial reflects the value as of the first time the slot
  // was about to change. seedCharacterAffectFor also calls these so authored
  // initialMood / initialSentiments end up as the baseline rather than 0.
  // ---------------------------------------------------------------------------

  /** Record the current mood as the initial mood for `key` if not already captured. */
  private captureInitialMood(key: string): void {
    if (this.state.initialMoods[key]) return;
    const current = this.state.characterMoods[key] || { valence: 0, arousal: 0 };
    this.state.initialMoods[key] = { valence: current.valence, arousal: current.arousal };
  }

  /** Record the current emotion level as the initial level for (key, emotion) if not yet captured. */
  private captureInitialEmotion(key: string, emotionLower: string): void {
    if (!this.state.initialEmotionLevels[key]) this.state.initialEmotionLevels[key] = {};
    if (this.state.initialEmotionLevels[key][emotionLower] !== undefined) return;
    const current = this.state.characterEmotionLevels[key]?.[emotionLower] ?? 0;
    this.state.initialEmotionLevels[key][emotionLower] = current;
  }

  /**
   * Record the current sentiment strength toward (toEntityRef, emotion) as
   * the initial value if not yet captured. New sentiment slots default to
   * 0 — capture before the first delta is applied locks that 0 in as the
   * baseline, which is correct ("trust started at zero").
   */
  private captureInitialSentiment(key: string, toEntityRef: string, emotion: string): void {
    if (!this.state.initialSentiments[key]) this.state.initialSentiments[key] = [];
    const list = this.state.initialSentiments[key];
    const present = list.some((s) => s.toEntityRef === toEntityRef && s.emotion === emotion);
    if (present) return;
    const live = (this.state.characterSentiments[key] || []).find(
      (s) => s.toEntityRef === toEntityRef && s.emotion === emotion,
    );
    list.push({
      toEntityRef,
      emotion,
      strength: live?.strength ?? 0,
      createdAt: live?.createdAt ?? Date.now(),
    });
  }

  /** Look up the captured initial mood for a character (or zero). */
  private getInitialMood(key: string): CharacterMood {
    return this.state.initialMoods[key] || { valence: 0, arousal: 0 };
  }

  /** Look up the captured initial emotion level for (key, emotion) or zero. */
  private getInitialEmotion(key: string, emotionLower: string): number {
    return this.state.initialEmotionLevels[key]?.[emotionLower] ?? 0;
  }

  /** Look up the captured initial sentiment strength for (key, target[, emotion]) or zero. */
  private getInitialSentiment(key: string, toEntityRef: string, emotion?: string): number {
    const list = this.state.initialSentiments[key] || [];
    if (emotion) {
      const found = list.find((s) => s.toEntityRef === toEntityRef && s.emotion === emotion);
      return found?.strength ?? 0;
    }
    return list
      .filter((s) => s.toEntityRef === toEntityRef)
      .reduce((sum, s) => sum + s.strength, 0);
  }

  // ---------------------------------------------------------------------------
  // Affect bookmarks (v0.9.45) — author-named snapshots of mood / emotion /
  // sentiment state used as a baseline for "X has improved since the
  // bookmark moment Y" condition checks. Driven by the bookmarkAffectState
  // effect; readable via getAffectBookmark for debug / inspection.
  // ---------------------------------------------------------------------------

  /**
   * Snapshot mood / emotion / sentiment state under `name`. With `target`
   * given, only that character's slots are captured (other characters'
   * slots in the same-named prior snapshot are preserved). With `target`
   * omitted, every character's slots are captured. Writing the same name
   * with a wider scope overwrites narrower prior captures.
   */
  takeAffectBookmark(name: string, options?: { target?: string }): void {
    if (!name) return;
    const targetKey = options?.target ? this.resolveCharRef(options.target) : undefined;
    const prior = this.state.affectBookmarks[name];
    const next: AffectSnapshot = prior
      ? {
          moods: { ...prior.moods },
          emotionLevels: { ...prior.emotionLevels },
          sentiments: { ...prior.sentiments },
        }
      : { moods: {}, emotionLevels: {}, sentiments: {} };

    const charKeys = targetKey
      ? [targetKey]
      : new Set([
          ...Object.keys(this.state.characterMoods),
          ...Object.keys(this.state.characterEmotionLevels),
          ...Object.keys(this.state.characterSentiments),
        ]);
    for (const key of charKeys) {
      const m = this.state.characterMoods[key];
      if (m) next.moods[key] = { valence: m.valence, arousal: m.arousal };
      const levels = this.state.characterEmotionLevels[key];
      if (levels) next.emotionLevels[key] = { ...levels };
      const sentiments = this.state.characterSentiments[key];
      if (sentiments) next.sentiments[key] = sentiments.map((s) => ({ ...s }));
    }
    this.state.affectBookmarks[name] = next;
    this.emit('affectBookmarkTaken', { name, target: targetKey });
  }

  /** Read a bookmark snapshot by name. Returns undefined when none exists. */
  getAffectBookmark(name: string): AffectSnapshot | undefined {
    return this.state.affectBookmarks[name];
  }

  /** All bookmark names currently recorded. Useful for editor dropdowns. */
  getAffectBookmarkNames(): string[] {
    return Object.keys(this.state.affectBookmarks);
  }

  /**
   * Resolve a baseline mood value for `(key, axis)` against the requested
   * source ('initial' or { bookmark: name }). Missing entries read as 0
   * — the slot's default rest state — so a delta-vs-baseline check on a
   * never-touched character behaves the same as a literal threshold.
   */
  private resolveMoodBaseline(
    key: string,
    axis: 'valence' | 'arousal',
    baseline: Condition['baseline'],
  ): number {
    if (!baseline || baseline === 'literal') return 0;
    if (baseline === 'initial') {
      const init = this.getInitialMood(key);
      return axis === 'arousal' ? init.arousal : init.valence;
    }
    const snap = this.state.affectBookmarks[baseline.bookmark];
    if (!snap) return 0;
    const m = snap.moods[key];
    if (!m) return 0;
    return axis === 'arousal' ? m.arousal : m.valence;
  }

  /** Same idea as resolveMoodBaseline, for a single emotion level. */
  private resolveEmotionBaseline(
    key: string,
    emotionLower: string,
    baseline: Condition['baseline'],
  ): number {
    if (!baseline || baseline === 'literal') return 0;
    if (baseline === 'initial') return this.getInitialEmotion(key, emotionLower);
    const snap = this.state.affectBookmarks[baseline.bookmark];
    return snap?.emotionLevels[key]?.[emotionLower] ?? 0;
  }

  /**
   * Same idea as resolveMoodBaseline, for a sentiment toward a target
   * (optionally filtered by emotion). When emotion is omitted, sums all
   * sentiments toward the target — matches the "overall feeling" read in
   * getSentimentTo.
   */
  private resolveSentimentBaseline(
    key: string,
    toEntityRef: string,
    emotion: string | undefined,
    baseline: Condition['baseline'],
  ): number {
    if (!baseline || baseline === 'literal') return 0;
    if (baseline === 'initial') return this.getInitialSentiment(key, toEntityRef, emotion);
    const snap = this.state.affectBookmarks[baseline.bookmark];
    const list = snap?.sentiments[key] || [];
    if (emotion) {
      const found = list.find((s) => s.toEntityRef === toEntityRef && s.emotion === emotion);
      return found?.strength ?? 0;
    }
    return list
      .filter((s) => s.toEntityRef === toEntityRef)
      .reduce((sum, s) => sum + s.strength, 0);
  }

  /** Add deltas to the mood, clamped per axis. The most common authoring path. */
  nudgeCharacterMood(charRef: string, dValence: number = 0, dArousal: number = 0): CharacterMood {
    const key = this.resolveCharRef(charRef);
    if (!key) return { valence: 0, arousal: 0 };
    this.captureInitialMood(key);
    const current = this.state.characterMoods[key] || { valence: 0, arousal: 0 };
    const next: CharacterMood = {
      valence: StoryContext.clampUnit(current.valence + dValence),
      arousal: StoryContext.clampUnit(current.arousal + dArousal),
    };
    this.state.characterMoods[key] = next;
    this.emit('characterMoodChanged', { characterRef: key, mood: next, previous: current });
    return next;
  }

  /** All sentiments held by the character. Returns a clone — caller can't mutate state. */
  getCharacterSentiments(charRef: string): Sentiment[] {
    const key = this.resolveCharRef(charRef);
    if (!key) return [];
    return (this.state.characterSentiments[key] || []).map((s) => ({ ...s }));
  }

  /**
   * Sentiment strength from `fromCharRef` toward `toEntityRef` for `emotion`.
   * Returns 0 when no matching sentiment exists. Use this in conditions like
   * "if granny.sentimentTo(player, 'trust') >= 0.5".
   */
  getSentimentTo(fromCharRef: string, toEntityRef: string, emotion?: string): number {
    const sentiments = this.getCharacterSentiments(fromCharRef);
    let total = 0;
    for (const s of sentiments) {
      if (s.toEntityRef !== toEntityRef) continue;
      if (emotion && s.emotion !== emotion) continue;
      // When `emotion` is unspecified, sum across all emotions toward the
      // target — gives a rough "overall feeling toward X" scalar.
      total = emotion ? s.strength : total + s.strength;
      if (emotion) break;
    }
    return total;
  }

  /**
   * Add or strengthen a directed emotional memory. When a sentiment with the
   * same `(toEntityRef, emotion)` already exists, strengths sum (clamped to
   * [-1, 1]) and `createdAt` is preserved. Otherwise a new sentiment is
   * recorded with the current timestamp.
   */
  addCharacterSentiment(
    fromCharRef: string,
    toEntityRef: string,
    emotion: string,
    deltaStrength: number,
  ): Sentiment | null {
    const key = this.resolveCharRef(fromCharRef);
    if (!key) return null;
    this.captureInitialSentiment(key, toEntityRef, emotion);
    if (!this.state.characterSentiments[key]) this.state.characterSentiments[key] = [];
    const list = this.state.characterSentiments[key];
    const existingIdx = list.findIndex((s) => s.toEntityRef === toEntityRef && s.emotion === emotion);
    let next: Sentiment;
    if (existingIdx >= 0) {
      const existing = list[existingIdx];
      next = {
        ...existing,
        strength: StoryContext.clampUnit(existing.strength + deltaStrength),
      };
      list[existingIdx] = next;
    } else {
      next = {
        toEntityRef,
        emotion,
        strength: StoryContext.clampUnit(deltaStrength),
        createdAt: Date.now(),
      };
      list.push(next);
    }
    this.emit('characterSentimentChanged', {
      characterRef: key,
      toEntityRef,
      emotion,
      strength: next.strength,
      delta: deltaStrength,
    });
    return next;
  }

  // ======== Character emotions (Step 5 — emotion nodes) ========

  /** Current intensity of a single emotion for the character (∈ [0, 1]). */
  getCharacterEmotion(charRef: string, emotion: string): number {
    const key = this.resolveCharRef(charRef);
    if (!key || !emotion) return 0;
    const lower = emotion.toLowerCase();
    return this.state.characterEmotionLevels[key]?.[lower] ?? 0;
  }

  /** All non-zero emotions for the character — keyed by emotion name (lowercase). */
  getCharacterEmotions(charRef: string): Record<string, number> {
    const key = this.resolveCharRef(charRef);
    if (!key) return {};
    return { ...(this.state.characterEmotionLevels[key] || {}) };
  }

  /** Replace one emotion's intensity directly. Clamped to [0, 1]. */
  setCharacterEmotion(charRef: string, emotion: string, value: number): void {
    const key = this.resolveCharRef(charRef);
    if (!key || !emotion) return;
    const lower = emotion.toLowerCase();
    this.captureInitialEmotion(key, lower);
    if (!this.state.characterEmotionLevels[key]) this.state.characterEmotionLevels[key] = {};
    const previous = this.state.characterEmotionLevels[key][lower] ?? 0;
    const next = Math.max(0, Math.min(1, value));
    this.state.characterEmotionLevels[key][lower] = next;
    this.emit('characterEmotionChanged', { characterRef: key, emotion: lower, value: next, previous });
  }

  /**
   * Fire an emotion at the character: bumps the emotion's level by `delta`
   * (clamped to [0, 1]) AND nudges the character's mood by delta × the
   * emotion's weights from the story's EmotionPalette. This is the primary
   * authoring path — `setCharacterEmotion` is the lower-level escape hatch
   * for cases where mood shouldn't be auto-nudged.
   */
  fireCharacterEmotion(charRef: string, emotion: string, delta: number): number {
    const key = this.resolveCharRef(charRef);
    if (!key || !emotion) return 0;
    const lower = emotion.toLowerCase();
    this.captureInitialEmotion(key, lower);

    // Step 6 — modulate the incoming delta by the character's traits before
    // anything else uses it. A neutral or trait-less character produces the
    // same delta as before (modulateEmotionDelta is a no-op then). Mood
    // nudging downstream uses the modulated delta too, so a trait-amplified
    // joy lifts mood proportionally more.
    // Variants: traits from the active variant overlay take precedence
    // over the base — so Alex-introvert and Alex-extrovert experience
    // emotion deltas differently even though they're the same Character.
    const character = this.getMergedCharacter(key) as { traits?: Record<string, number> } | undefined;
    const modulations = (this.story as any)?.getTraitModulations?.();
    const effectiveDelta = modulateEmotionDelta(delta, lower, character?.traits, modulations);

    if (!this.state.characterEmotionLevels[key]) this.state.characterEmotionLevels[key] = {};
    const previous = this.state.characterEmotionLevels[key][lower] ?? 0;
    const next = Math.max(0, Math.min(1, previous + effectiveDelta));
    this.state.characterEmotionLevels[key][lower] = next;
    this.emit('characterEmotionChanged', { characterRef: key, emotion: lower, value: next, previous, delta: effectiveDelta });

    // Auto-nudge mood via the palette weights when the emotion is recognised.
    const palette: any[] | undefined = (this.story as any)?.getEmotionPalette?.();
    const def = palette?.find((e) => (e.name || '').toLowerCase() === lower);
    if (def) {
      const dV = Number(def.weightToValence ?? 0) * effectiveDelta;
      const dA = Number(def.weightToArousal ?? 0) * effectiveDelta;
      if (dV !== 0 || dA !== 0) this.nudgeCharacterMood(charRef, dV, dA);
    }
    return next;
  }

  /**
   * Decay every emotion's intensity for the character (or all characters
   * when charRef is omitted). Each emotion is reduced by its declared
   * decayRate × current value; emotions that drop below 0.005 are removed
   * from the map to keep state sparse. Typically called once per beat-entry
   * by markBeatVisited.
   */
  decayCharacterEmotions(charRef?: string): void {
    const palette: any[] | undefined = (this.story as any)?.getEmotionPalette?.();
    if (!palette || palette.length === 0) return;
    const rateByEmotion = new Map<string, number>();
    for (const e of palette) {
      rateByEmotion.set((e.name || '').toLowerCase(), Number(e.decayRate ?? 0));
    }
    const targetKeys = charRef
      ? [this.resolveCharRef(charRef)].filter(Boolean) as string[]
      : Object.keys(this.state.characterEmotionLevels);
    for (const key of targetKeys) {
      const levels = this.state.characterEmotionLevels[key];
      if (!levels) continue;
      for (const [emotion, value] of Object.entries(levels)) {
        const rate = rateByEmotion.get(emotion) ?? 0;
        if (rate <= 0) continue;
        const next = value * (1 - rate);
        if (next < 0.005) {
          delete levels[emotion];
        } else {
          levels[emotion] = next;
        }
      }
    }
  }

  // ---------------------------------------------------------------------------
  // Reflection memory (Step 7 — Mode B)
  // ---------------------------------------------------------------------------

  /**
   * Per-character cap on stored reflections. The runtime keeps the most recent
   * `REFLECTION_CAP` entries; older entries are evicted in FIFO order. This is
   * a token-budget guardrail for the dossier — a few dozen entries is plenty
   * for a session-length conversation. Authors who need a larger window can
   * raise this on a per-project basis later (Step 8 territory).
   */
  private static readonly REFLECTION_CAP = 32;

  /**
   * Return a shallow copy of the character's reflections in append order
   * (oldest → newest). Empty array when none have been recorded.
   */
  getCharacterReflections(charRef: string): Reflection[] {
    const key = this.resolveCharRef(charRef);
    if (!key) return [];
    return (this.state.characterReflections[key] || []).map((r) => ({ ...r }));
  }

  /**
   * Append a reflection to a character's memory. Returns the appended entry
   * (with timestamp filled in) for callers that want to chain or echo it.
   * Empty / whitespace-only text is rejected silently — there's no value in
   * storing an empty reflection and downstream dossier rendering would skip
   * it anyway.
   *
   * Eviction policy when the per-character cap is reached: drop the oldest
   * entry whose salience is below the new entry's salience; if all stored
   * entries are at-or-above the new entry's salience, drop the literal-oldest.
   * This keeps highly salient reflections in the window even when the
   * character is generating churn.
   */
  appendCharacterReflection(
    charRef: string,
    text: string,
    options?: { beatId?: string; salience?: number; timestamp?: number },
  ): Reflection | null {
    const key = this.resolveCharRef(charRef);
    if (!key) return null;
    const trimmed = (text || '').trim();
    if (!trimmed) return null;

    const entry: Reflection = {
      timestamp: options?.timestamp ?? Date.now(),
      text: trimmed,
      ...(options?.beatId ? { beatId: options.beatId } : {}),
      ...(options?.salience !== undefined
        ? { salience: Math.max(0, Math.min(1, options.salience)) }
        : {}),
    };

    if (!this.state.characterReflections[key]) this.state.characterReflections[key] = [];
    const list = this.state.characterReflections[key];
    list.push(entry);

    if (list.length > StoryContext.REFLECTION_CAP) {
      const incomingSalience = entry.salience ?? 0.5;
      // Find an evictable entry: oldest with strictly lower salience.
      let evictIdx = -1;
      for (let i = 0; i < list.length - 1; i += 1) {
        const s = list[i].salience ?? 0.5;
        if (s < incomingSalience) { evictIdx = i; break; }
      }
      if (evictIdx === -1) evictIdx = 0;  // all entries ≥ new — drop oldest.
      list.splice(evictIdx, 1);
    }

    this.emit('characterReflectionAdded', { characterRef: key, reflection: { ...entry } });
    return { ...entry };
  }

  // ---------------------------------------------------------------------------
  // Character variants
  //
  // A character can carry several persona profiles (Alex-introvert vs
  // Alex-extrovert; Player-man vs Player-woman). The variant is partial —
  // only fields it sets override the base. The runtime tracks which
  // variant is active per character; readers like fireCharacterEmotion,
  // the dossier, and condition evaluation use `getMergedCharacter` so
  // they see the effective traits / mood / dossierPolicy / displayName
  // for the currently-active variant.
  // ---------------------------------------------------------------------------

  /** Active variant id for a character, or undefined when none is set. */
  getActiveCharacterVariant(charRef: string): string | undefined {
    const key = this.resolveCharRef(charRef);
    if (!key) return undefined;
    return this.state.activeCharacterVariants[key];
  }

  /**
   * True iff the character's variant was explicitly chosen via a
   * setCharacterVariant Effect or direct setActiveCharacterVariant call
   * during this play. False when the active variant is just the engine-
   * applied default from `Character.defaultVariantId`. Use to gate
   * runtime UI ("HUD shows once the player has picked") on actual choice
   * rather than authored default.
   */
  hasExplicitlySetVariant(charRef: string): boolean {
    const key = this.resolveCharRef(charRef);
    if (!key) return false;
    return !!this.explicitVariantSet[key];
  }

  /**
   * Is this character's persona settled, so runtime UI (HUDs) may show
   * them? A character without variants always is. With variants: once one
   * was chosen explicitly (setCharacterVariant), or — for
   * variantSelectionPolicy 'random' — once the story-start draw happened:
   * the draw IS the choice, and nothing else would ever settle it (a
   * random-policy character's meters otherwise never appeared). An authored
   * defaultVariantId alone still waits for the player's pick.
   */
  hasSettledVariant(charRef: string): boolean {
    const key = this.resolveCharRef(charRef);
    if (!key) return false;
    if (this.explicitVariantSet[key]) return true;
    const characters = (this.story as any)?.getCharacters?.() as Array<any> | undefined;
    const base = characters?.find((c) => c?.id === key);
    const variants = Array.isArray(base?.variants) ? base.variants.filter((v: any) => v?.id) : [];
    if (variants.length === 0) return true;
    return base.variantSelectionPolicy === 'random' && !!this.state.activeCharacterVariants[key];
  }

  /** A character ref, role ref or speaker name → the defined character's id (null for a free-text speaker). */
  resolveCharacterId(ref: string | null | undefined): string | null {
    if (!ref) return null;
    const characters = (this.story as any)?.getCharacters?.() as Array<any> | undefined;
    return resolveCharacter(this.resolveRoleRef(ref), characters)?.id ?? null;
  }

  /** Record that the player has met this character (a beat or node featuring them ran). */
  markCharacterAppeared(charRef: string | null | undefined): void {
    if (!charRef) return;
    // Only defined characters — a free-text speaker ("Narrator", a generic
    // label) resolves to nobody and is not recorded.
    const characters = (this.story as any)?.getCharacters?.() as Array<any> | undefined;
    const character = resolveCharacter(this.resolveRoleRef(charRef), characters);
    if (!character?.id || this.state.appearedCharacters[character.id]) return;
    this.state.appearedCharacters[character.id] = true;
    // Hosts repaint HUDs on this: a dialog node can introduce someone
    // after the beat's own refresh already ran.
    this.emit('characterAppeared', { characterRef: character.id });
  }

  /**
   * Has the player met this character? Recorded as beats run; for a story
   * started mid-way (a "Start as if…" preset, a restored save from before
   * this was tracked) any visited beat that features them counts too.
   */
  hasCharacterAppeared(charRef: string): boolean {
    const key = this.resolveCharRef(charRef);
    if (!key) return false;
    if (this.state.appearedCharacters[key]) return true;
    const story: any = this.story;
    if (!story?.getBeat) return false;
    for (const beatId of this.state.visitedBeats) {
      const beat = story.getBeat(beatId);
      const refs: string[] = beat?.constructor?.featuredCharacterRefs?.(beat) ?? [];
      if (refs.some((r) => this.resolveCharRef(r) === key)) return true;
    }
    return false;
  }

  /**
   * Should this character's HUDs (meters, mood frame, inventory) show now?
   * See hudReveal below; a meter panel for someone not yet on stage would
   * announce them early.
   */
  isCharacterHudRevealed(charRef: string): boolean {
    const key = this.resolveCharRef(charRef);
    if (!key) return false;
    const characters = (this.story as any)?.getCharacters?.() as Array<any> | undefined;
    const base = characters?.find((c) => c?.id === key);
    // hudReveal: 'onAppearance' (default but for the player's own character)
    // once the player has met them; 'fromStart' (the player's default);
    // 'onVariantChosen' once a variant is chosen or drawn — for stories
    // where the player picks a persona. Variants alone do not hide the HUD:
    // the base persona is in play until one is switched in (Late Light's
    // Clare and Nathan each have one transition variant; their HUDs were
    // hidden until it).
    // A candidate of the player role is the protagonist only once picked:
    // until then nobody's HUD shows, and afterwards only the holder's.
    const playerRole = this.getRole(PLAYER_ROLE_ID);
    if (playerRole?.candidates.includes(key)) {
      return this.isRoleCast(PLAYER_ROLE_ID) && this.getRoleHolder(PLAYER_ROLE_ID) === key;
    }
    const reveal = base?.hudReveal ?? (base?.role === 'player' ? 'fromStart' : 'onAppearance');
    if (reveal === 'onVariantChosen') return this.hasSettledVariant(key);
    return reveal === 'fromStart' || this.hasCharacterAppeared(key);
  }

  /**
   * Merge the base character with whichever variant is currently active.
   * Falls back to the base record when no variant has been chosen. Used by
   * dossier rendering, trait modulation, mood seeding, etc. — anywhere a
   * downstream reader cares about the *effective* persona.
   */
  getMergedCharacter(charRef: string): any {
    const key = this.resolveCharRef(charRef);
    if (!key) return undefined;
    const characters = (this.story as any)?.getCharacters?.() as
      Array<any> | undefined;
    const base = characters?.find((c) => c?.id === key);
    if (!base) return undefined;
    const variantId = this.state.activeCharacterVariants[key];
    if (!variantId) return base;
    const variant = findCharacterVariant(base, variantId);
    if (!variant) return base;
    return resolveCharacterWithVariant(base, variant);
  }

  /**
   * Switch which variant is active for a character. Returns the previous
   * variant id (or undefined). When `options.seedAffect` is true (default),
   * the runtime re-seeds mood + sentiments from the merged variant —
   * appropriate when the variant is chosen at story-start. Authors
   * driving mid-story personality shifts should pass false explicitly so
   * accumulated affect survives.
   */
  setActiveCharacterVariant(charRef: string, variantId: string | null, options?: { seedAffect?: boolean; mode?: 'reseed' | 'shift' }): string | undefined {
    const key = this.resolveCharRef(charRef);
    if (!key) return undefined;
    const previous = this.state.activeCharacterVariants[key];
    // The persona being left, for a 'shift' (read before the switch).
    const leaving = options?.mode === 'shift' ? this.getMergedCharacter(key) : undefined;
    // Mark this character's variant as explicitly chosen (not default-
    // applied at startup). Used by HUD overlays that want to gate
    // "is the persona settled?" on actual user choice rather than the
    // engine-applied default — see hasExplicitlySetVariant().
    if (variantId != null && variantId !== '') {
      this.explicitVariantSet[key] = true;
    } else {
      delete this.explicitVariantSet[key];
    }
    if (variantId == null || variantId === '') {
      delete this.state.activeCharacterVariants[key];
    } else {
      this.state.activeCharacterVariants[key] = variantId;
    }
    if (previous === variantId) return previous;

    this.emit('characterVariantChanged', { characterRef: key, variantId, previous });

    const seed = options?.seedAffect !== false;
    if (seed && options?.mode === 'shift') {
      this.shiftAffectBetweenPersonas(key, leaving, this.getMergedCharacter(key));
    } else if (seed) {
      // Wipe per-character affect so the new variant's seed is the
      // authoritative starting point, then re-seed from authored data
      // (which now reads the merged character via getMergedCharacter).
      delete this.state.characterMoods[key];
      delete this.state.characterSentiments[key];
      delete this.state.characterEmotionLevels[key];
      this.seedCharacterAffectFor(key);
    }
    return previous;
  }

  /**
   * A mid-story variant switch (2026-09-26): the character keeps what they
   * have lived through and the authored change is applied ON TOP — each mood
   * axis and each sentiment the new persona seeds moves by (its seed −
   * the previous persona's seed, 0 if it had none) — added if absent;
   * feelings the new persona does not mention stay as lived.
   * Emotions and the "since the start" baselines are left alone. A full
   * reseed erased every relationship built so far (Late Light: the whole
   * Act I trust arc, so the Visit could never happen).
   */
  private shiftAffectBetweenPersonas(key: string, from: any, to: any): void {
    if (!to) return;
    const fromMood = from?.initialMood ?? { valence: 0, arousal: 0 };
    const toMood = to.initialMood ?? fromMood;
    const dV = (toMood.valence ?? 0) - (fromMood.valence ?? 0);
    const dA = (toMood.arousal ?? 0) - (fromMood.arousal ?? 0);
    if (dV !== 0 || dA !== 0) {
      const current = this.state.characterMoods[key] ?? { valence: fromMood.valence ?? 0, arousal: fromMood.arousal ?? 0 };
      const next = { valence: StoryContext.clampUnit(current.valence + dV), arousal: StoryContext.clampUnit(current.arousal + dA) };
      this.state.characterMoods[key] = next;
      this.emit('characterMoodChanged', { characterRef: key, mood: next, previous: current });
    }
    const seedOf = (persona: any, ref: string, emotion: string): number =>
      (persona?.initialSentiments ?? []).find((s: any) => s?.toEntityRef === ref && s?.emotion === emotion)?.strength ?? 0;
    // Only what the new persona names: a variant's sentiment list is a
    // partial overlay ("at least one shifted sentiment"), so a feeling it
    // does not mention stays as lived.
    const pairs = new Map<string, { ref: string; emotion: string }>();
    for (const s of to.initialSentiments ?? []) {
      if (s?.toEntityRef && s?.emotion) pairs.set(`${s.toEntityRef}|${s.emotion}`, { ref: s.toEntityRef, emotion: s.emotion });
    }
    if (!this.state.characterSentiments[key]) this.state.characterSentiments[key] = [];
    const list = this.state.characterSentiments[key];
    let changed = false;
    for (const { ref, emotion } of pairs.values()) {
      const delta = seedOf(to, ref, emotion) - seedOf(from, ref, emotion);
      if (delta === 0) continue;
      const existing = list.find((s) => s.toEntityRef === ref && s.emotion === emotion);
      if (existing) existing.strength = StoryContext.clampUnit(existing.strength + delta);
      else list.push({ toEntityRef: ref, emotion, strength: StoryContext.clampUnit(delta), createdAt: Date.now() });
      changed = true;
    }
    if (changed) this.emit('characterSentimentChanged', { characterRef: key });
  }

  // ---------------------------------------------------------------------------
  // Goals (Step 8 — Phase A)
  //
  // Goals are authored on Character.goals[]; this block tracks their runtime
  // status and re-evaluates satisfaction predicates on every beat-enter (via
  // `evaluateCharacterGoals`, called from markBeatVisited). When a goal flips
  // from `open` to `met` / `failed`, the runtime fires GAMYGDALA-style
  // emotions (pride/joy on success, shame/sadness on failure) scaled by the
  // goal's authored priority. Authors can opt out via `suppressEmotion` on
  // the setGoalStatus effect for goals that should change quietly.
  // ---------------------------------------------------------------------------

  /** Default emotion firings on goal status transitions. The lookup is
   *  case-insensitive against the project's EmotionPalette so renaming
   *  emotions doesn't break the auto-fire path — unknown names just no-op. */
  private static readonly GOAL_EMOTIONS: Record<GoalStatus, ReadonlyArray<{ emotion: string; weight: number }>> = {
    open:      [],
    met:       [{ emotion: 'pride', weight: 0.7 }, { emotion: 'joy', weight: 0.4 }],
    failed:    [{ emotion: 'shame', weight: 0.6 }, { emotion: 'sadness', weight: 0.4 }],
    abandoned: [],
  };

  /**
   * Read the runtime status of a single goal on a character. Defaults to
   * 'open' for goals the runtime hasn't touched (and for goals it doesn't
   * know about — the runtime has no opinion until something happens).
   */
  getGoalStatus(charRef: string, goalId: string): GoalStatus {
    const key = this.resolveCharRef(charRef);
    if (!key || !goalId) return 'open';
    return this.state.characterGoalStatus[key]?.[goalId] || 'open';
  }

  /** All known goal statuses for a character (defensive copy). */
  getCharacterGoalStatuses(charRef: string): Record<string, GoalStatus> {
    const key = this.resolveCharRef(charRef);
    if (!key) return {};
    return { ...(this.state.characterGoalStatus[key] || {}) };
  }

  /**
   * Set the runtime status of a goal. Returns the previous status so callers
   * can distinguish a real transition from a no-op. When the status actually
   * changes, fires GAMYGDALA-style emotions per `GOAL_EMOTIONS` (scaled by
   * the authored goal priority) unless `options.suppressEmotion` is set.
   */
  setGoalStatus(charRef: string, goalId: string, status: GoalStatus, options?: { suppressEmotion?: boolean }): GoalStatus | null {
    const key = this.resolveCharRef(charRef);
    if (!key || !goalId) return null;

    const previous: GoalStatus = this.state.characterGoalStatus[key]?.[goalId] || 'open';
    if (previous === status) return previous;

    if (!this.state.characterGoalStatus[key]) this.state.characterGoalStatus[key] = {};
    this.state.characterGoalStatus[key][goalId] = status;
    this.emit('characterGoalStatusChanged', { characterRef: key, goalId, status, previous });

    if (!options?.suppressEmotion) {
      // Look the goal up so we can scale emotion firings by its authored
      // priority. Unknown / fully-defaulted goals fire at priority 0.5 so
      // status changes still register emotionally.
      const characters = (this.story as any)?.getCharacters?.() as
        Array<{ id?: string; goals?: Array<{ id: string; priority?: number }> }> | undefined;
      const character = characters?.find((c) => c?.id === key);
      const goal = character?.goals?.find((g) => g.id === goalId);
      const priority = typeof goal?.priority === 'number'
        ? Math.max(0, Math.min(1, goal.priority))
        : 0.5;

      for (const fire of StoryContext.GOAL_EMOTIONS[status]) {
        const delta = fire.weight * priority;
        if (delta !== 0) this.fireCharacterEmotion(key, fire.emotion, delta);
      }
    }

    return previous;
  }

  /**
   * Re-evaluate every goal with a satisfaction predicate for `charRef`.
   * Goals already in a terminal state ('met' / 'failed' / 'abandoned') are
   * skipped — once a goal closes, only an explicit setGoalStatus reopens it.
   * Open goals whose predicate evaluates true flip to 'met' and trigger the
   * goal-emotion side-effects. Returns the number of goals that flipped so
   * tests / callers can detect motion.
   */
  evaluateCharacterGoals(charRef: string): number {
    const key = this.resolveCharRef(charRef);
    if (!key) return 0;
    const characters = (this.story as any)?.getCharacters?.() as
      Array<{ id?: string; goals?: Array<{ id: string; satisfaction?: Condition }> }> | undefined;
    const character = characters?.find((c) => c?.id === key);
    const goals = character?.goals || [];
    let flipped = 0;
    for (const g of goals) {
      if (!g.satisfaction) continue;
      const status = this.getGoalStatus(key, g.id);
      if (status !== 'open') continue;
      if (this.checkCondition(g.satisfaction)) {
        this.setGoalStatus(key, g.id, 'met');
        flipped += 1;
      }
    }
    return flipped;
  }

  /** Re-evaluate goals across every character that has authored goals. */
  evaluateAllCharacterGoals(): number {
    const characters = (this.story as any)?.getCharacters?.() as
      Array<{ id?: string; goals?: unknown[] }> | undefined;
    if (!characters) return 0;
    let total = 0;
    for (const c of characters) {
      if (!c?.id || !Array.isArray(c.goals) || c.goals.length === 0) continue;
      total += this.evaluateCharacterGoals(c.id);
    }
    return total;
  }

  // Timer methods
  setTimer(name: string, value: number, target?: string): void {
    this.state.timers[name] = { value, target, total: value };
    // Start actual countdown timer
    this.timerManager.startTimer(name, value, target);
    this.emit('timerSet', { name, value, target });
  }

  clearTimer(name: string): void {
    delete this.state.timers[name];
    this.timerManager.stopTimer(name);
    this.emit('timerCleared', { name });
  }

  getTimer(name: string): number {
    // Get live remaining time from timer manager if timer is active
    if (this.timerManager.hasTimer(name)) {
      return this.timerManager.getRemainingTime(name);
    }
    return this.state.timers[name]?.value || 0;
  }

  getTimerTarget(name: string): string | undefined {
    return this.state.timers[name]?.target;
  }
  
  getTimerManager(): TimerManager {
    return this.timerManager;
  }

  // Fictional time methods
  getFictionalTime(): FictionalTime | undefined {
    return this.state.fictionalTime ? { ...this.state.fictionalTime } : undefined;
  }

  setFictionalTime(time: FictionalTime): void {
    this.state.fictionalTime = { ...time };
    this.emit('fictionalTimeChanged', this.state.fictionalTime);
  }

  /**
   * Advance (or subtract with negative amount) the fictional time.
   * Uses JS Date transiently for correct month-length/leap-year arithmetic.
   */
  advanceFictionalTime(
    amount: number,
    unit: 'minutes' | 'hours' | 'days' | 'weeks' | 'months' | 'years'
  ): void {
    const ft = this.state.fictionalTime;
    if (!ft) return;
    const d = new Date(ft.year, ft.month - 1, ft.day, ft.hour, ft.minute);
    // Tolerate singular ("week") — the only realistic non-canonical form.
    const u = unit === ('week' as typeof unit) ? 'weeks' : unit;
    switch (u) {
      case 'minutes': d.setMinutes(d.getMinutes() + amount); break;
      case 'hours':   d.setHours(d.getHours() + amount); break;
      case 'days':    d.setDate(d.getDate() + amount); break;
      // 'weeks' was missing — AI generation legitimately emits it as a
      // natural story time-skip unit. Without this case the switch fell
      // through and time silently never advanced (the "advances once to
      // Jan 31 then stuck" bug: the first jump used 'days', every
      // subsequent one used 'weeks' = no-op).
      case 'weeks':   d.setDate(d.getDate() + amount * 7); break;
      case 'months':  d.setMonth(d.getMonth() + amount); break;
      case 'years':   d.setFullYear(d.getFullYear() + amount); break;
    }
    this.state.fictionalTime = {
      year: d.getFullYear(), month: d.getMonth() + 1,
      day: d.getDate(), hour: d.getHours(), minute: d.getMinutes()
    };
    this.emit('fictionalTimeChanged', this.state.fictionalTime);
  }

  /**
   * Format fictional time for display.
   * @param format One of: 'time-12h', 'time-24h', 'date', 'datetime-12h', 'datetime-24h', 'day-number', 'year'
   * @param initialTime Optional initial time for 'day-number' calculation
   */
  formatFictionalTime(format: string, initialTime?: FictionalTime): string {
    const ft = this.state.fictionalTime;
    if (!ft) return '';

    const monthNames = ['January', 'February', 'March', 'April', 'May', 'June',
      'July', 'August', 'September', 'October', 'November', 'December'];

    const formatTime12h = (h: number, m: number): string => {
      const period = h >= 12 ? 'PM' : 'AM';
      const hour12 = h % 12 || 12;
      return `${hour12}:${m.toString().padStart(2, '0')} ${period}`;
    };

    const formatTime24h = (h: number, m: number): string => {
      return `${h.toString().padStart(2, '0')}:${m.toString().padStart(2, '0')}`;
    };

    const formatDate = (): string => {
      return `${ft.day} ${monthNames[ft.month - 1]} ${ft.year}`;
    };

    switch (format) {
      case 'time-12h':
        return formatTime12h(ft.hour, ft.minute);
      case 'time-24h':
        return formatTime24h(ft.hour, ft.minute);
      case 'date':
        return formatDate();
      case 'datetime-12h':
        return `${formatDate()}, ${formatTime12h(ft.hour, ft.minute)}`;
      case 'datetime-24h':
        return `${formatDate()}, ${formatTime24h(ft.hour, ft.minute)}`;
      case 'day-number': {
        if (!initialTime) return 'Day 1';
        const current = new Date(ft.year, ft.month - 1, ft.day);
        const initial = new Date(initialTime.year, initialTime.month - 1, initialTime.day);
        const diffMs = current.getTime() - initial.getTime();
        const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));
        return `Day ${diffDays + 1}`;
      }
      case 'year':
        return String(ft.year);
      default:
        return `${formatDate()}, ${formatTime12h(ft.hour, ft.minute)}`;
    }
  }

  checkCondition(condition: Condition): boolean {
    // Handle counterCompare conditions separately
    if (condition.type === 'counterCompare') {
      if (!condition.counter1 || !condition.counter2) {
        console.warn('counterCompare condition missing counter1 or counter2');
        return false;
      }

      // When `character` is set, both operands are read from that
      // character's per-character counter store; omitted ⇒ story-global
      // (unchanged).
      const ccOwner = (condition as any).character as string | undefined;
      const counter1Value = ccOwner
        ? this.getCharacterCounter(ccOwner, condition.counter1)
        : this.state.counters[condition.counter1] || 0;
      const counter2Value = ccOwner
        ? this.getCharacterCounter(ccOwner, condition.counter2)
        : this.state.counters[condition.counter2] || 0;

      switch (condition.operator) {
        case '==': return counter1Value === counter2Value;
        case '!=': return counter1Value !== counter2Value;
        case '>': return counter1Value > counter2Value;
        case '<': return counter1Value < counter2Value;
        case '>=': return counter1Value >= counter2Value;
        case '<=': return counter1Value <= counter2Value;
        default: return false;
      }
    }

    // Handle visitedBeat conditions
    if (condition.type === 'visitedBeat') {
      const beatId = condition.beatId || condition.variableName || condition.left;
      if (!beatId) {
        console.warn('visitedBeat condition missing beatId');
        return false;
      }

      const memory = (condition as any).memory;
      const hasVisited = memory === 'actual'
        ? this.hasActuallyVisited(beatId)
        : memory === 'forgotten'
          ? this.hasActuallyVisited(beatId) && !this.state.visitedBeats.has(beatId)
          : this.state.visitedBeats.has(beatId);

      // Support both boolean and operator-based checks
      if (condition.operator === '!=' || condition.operator === 'not') {
        return !hasVisited;
      }
      return hasVisited;
    }

    // Handle fictionalTime conditions
    if (condition.type === 'fictionalTime') {
      const current = this.state.fictionalTime;
      if (!current || !condition.compareTime) return false;
      const currentMs = new Date(current.year, current.month - 1, current.day, current.hour, current.minute).getTime();
      const compareMs = new Date(
        condition.compareTime.year, condition.compareTime.month - 1,
        condition.compareTime.day, condition.compareTime.hour, condition.compareTime.minute
      ).getTime();
      console.log(`[StoryContext] FictionalTime check: current=${currentMs} ${condition.operator} compare=${compareMs}`);
      switch (condition.operator) {
        case '>': return currentMs > compareMs;
        case '<': return currentMs < compareMs;
        case '==': return currentMs === compareMs;
        case '>=': return currentMs >= compareMs;
        case '<=': return currentMs <= compareMs;
        case '!=': return currentMs !== compareMs;
        default: return false;
      }
    }

    // Handle inventory conditions specially - ASML uses 'character' and 'item' fields
    if (condition.type === 'inventory') {
      // Get item to check - support both ASML format (item) and standard format (value/right)
      const itemToCheck = (condition as any).item || condition.value || condition.right;
      if (!itemToCheck) {
        console.warn('inventory condition missing item to check');
        return false;
      }

      const entry = this.state.inventory.find(e => e.name === itemToCheck);
      const itemQuantity = entry?.quantity ?? 0;
      const hasItem = itemQuantity > 0;
      const itemNames = this.state.inventory.map(e => `${e.name}(x${e.quantity})`);

      // Check if this is a quantity comparison (vs just existence check)
      if ((condition.quantityCheck || condition.checkType === 'quantity') && condition.quantityOperator) {
        // Determine the left side of the comparison
        let leftValue: number;
        const compareSource = (condition as any).compareSource || 'inventory';

        if (compareSource === 'variable') {
          // Compare a variable/counter value against the threshold
          const rawVar = (condition as any).compareVariable || '';
          // Strip $ prefix if present (user might enter $goldOffer or goldOffer)
          const compareVar = rawVar.startsWith('$') ? rawVar.substring(1) : rawVar;
          const resolved = this.getVariable(compareVar) ?? this.state.counters[compareVar] ?? 0;
          leftValue = typeof resolved === 'number' ? resolved : parseInt(resolved) || 0;
        } else {
          // Compare inventory quantity against the threshold (default behavior)
          leftValue = itemQuantity;
        }

        // Resolve quantityValue (threshold) - can be a number or a variable name (prefixed with $)
        let threshold: number;
        if (typeof condition.quantityValue === 'string') {
          // Variable reference - strip $ prefix if present
          const varName = condition.quantityValue.startsWith('$')
            ? condition.quantityValue.substring(1)
            : condition.quantityValue;
          const resolved = this.getVariable(varName) ?? this.state.counters[varName] ?? 0;
          threshold = typeof resolved === 'number' ? resolved : parseInt(resolved) || 0;
        } else {
          threshold = condition.quantityValue ?? 0;
        }

        const leftLabel = compareSource === 'variable'
          ? `$${(condition as any).compareVariable}`
          : `"${itemToCheck}" qty`;
        console.log(`[StoryContext] Quantity check: ${leftLabel}=${leftValue} ${condition.quantityOperator} ${threshold}`);

        switch (condition.quantityOperator) {
          case '==': return leftValue === threshold;
          case '!=': return leftValue !== threshold;
          case '>': return leftValue > threshold;
          case '<': return leftValue < threshold;
          case '>=': return leftValue >= threshold;
          case '<=': return leftValue <= threshold;
          default: return false;
        }
      }

      console.log(`[StoryContext] Inventory check: "${itemToCheck}" in [${itemNames.join(', ')}] = ${hasItem}`);

      // Support negation operators, and Condition Check's "Does Not Have
      // Item" (checkType notHas, also what generated stories write)
      if (condition.operator === '!=' || condition.operator === 'not' || condition.checkType === 'notHas') {
        return !hasItem;
      }
      return hasItem;
    }

    // Get variable name - support both new (variableName) and old (left) field names
    // Mood conditions (Step 4). `character` is the mood holder; `moodAxis`
    // is 'valence' or 'arousal'; `value` is the threshold to compare against.
    // v0.9.45 — `baseline` switches the comparison to "delta from initial /
    // bookmark" instead of literal threshold.
    if (condition.type === 'mood') {
      const character = condition.character;
      const axis = condition.moodAxis || 'valence';
      if (!character) {
        console.warn('mood condition missing required character field');
        return false;
      }
      const key = this.resolveCharRef(character);
      const mood = this.getCharacterMood(character);
      const currentVal = axis === 'arousal' ? mood.arousal : mood.valence;
      const baselineVal = key
        ? this.resolveMoodBaseline(key, axis, condition.baseline)
        : 0;
      // For 'literal' (default) baseline is 0 — compare current directly.
      // For 'initial' / bookmark baselines, baselineVal is the captured
      // axis value and the operator compares the *delta*.
      const left = isLiteralBaseline(condition.baseline) ? currentVal : currentVal - baselineVal;
      const right = Number(condition.value ?? condition.right ?? 0);
      switch (condition.operator) {
        case '==': return left === right;
        case '!=': return left !== right;
        case '>': return left > right;
        case '<': return left < right;
        case '>=': return left >= right;
        case '<=': return left <= right;
        default: return false;
      }
    }

    // Emotion conditions (Step 5). Compares the current intensity of
    // `character`'s `emotionName` against `value`. Both `character` and
    // `emotionName` are required; emotionName is matched case-insensitively.
    // v0.9.45 — `baseline` switches to delta-from-initial / bookmark.
    if (condition.type === 'emotion') {
      const character = condition.character;
      const emotionName = condition.emotionName;
      if (!character || !emotionName) {
        console.warn('emotion condition missing character or emotionName');
        return false;
      }
      const key = this.resolveCharRef(character);
      const lower = emotionName.toLowerCase();
      const currentVal = this.getCharacterEmotion(character, emotionName);
      const baselineVal = key
        ? this.resolveEmotionBaseline(key, lower, condition.baseline)
        : 0;
      const left = isLiteralBaseline(condition.baseline) ? currentVal : currentVal - baselineVal;
      const right = Number(condition.value ?? condition.right ?? 0);
      switch (condition.operator) {
        case '==': return left === right;
        case '!=': return left !== right;
        case '>': return left > right;
        case '<': return left < right;
        case '>=': return left >= right;
        case '<=': return left <= right;
        default: return false;
      }
    }

    // CharacterVariant condition. Compares the active variant id on
    // `character` with `variantId` (or `value`). Lets authors branch on
    // which persona was chosen — "if Alex is introvert, take this path".
    if (condition.type === 'characterVariant') {
      const character = condition.character;
      if (!character) {
        console.warn('characterVariant condition missing character');
        return false;
      }
      const left = this.getActiveCharacterVariant(character) || '';
      const right = String((condition as any).variantId ?? condition.value ?? '');
      switch (condition.operator) {
        case '==': return left === right;
        case '!=': return left !== right;
        default: return false;
      }
    }

    // Role holder: "the confidant is Mara". `role` names the role,
    // `character` the character compared against the current holder.
    if (condition.type === 'roleHolder') {
      const roleId = (condition as any).role as string | undefined;
      if (!roleId) {
        console.warn('roleHolder condition missing role');
        return false;
      }
      const holder = this.getRoleHolder(roleId) || '';
      const wanted = this.resolveCharRef(condition.character || String(condition.value ?? '')) || '';
      switch (condition.operator) {
        case '==': return holder === wanted;
        case '!=': return holder !== wanted;
        default: return false;
      }
    }

    // Goal conditions (Step 8). Compares a character's runtime goal status
    // against an authored target string. When `goalStatus` is set on the
    // condition, the operator compares against it; otherwise falls back to
    // `value`. Status read defaults to 'open' for unset goals.
    if (condition.type === 'goal') {
      const character = condition.character;
      const goalId = (condition as any).goalId;
      if (!character || !goalId) {
        console.warn('goal condition missing character or goalId');
        return false;
      }
      const left = this.getGoalStatus(character, goalId);
      const right = String((condition as any).goalStatus ?? condition.value ?? 'met');
      switch (condition.operator) {
        case '==': return left === right;
        case '!=': return left !== right;
        default: return false;
      }
    }

    // Trait conditions (Step 6). Compares a character's static trait value
    // (e.g. neuroticism, openness, or any author-defined trait) against
    // `value`. Traits are stored on the Character record as a Record<string,
    // number> in [0, 1]. Missing trait reads as 0.
    if (condition.type === 'trait') {
      const character = condition.character;
      const traitName = condition.traitName;
      if (!character || !traitName) {
        console.warn('trait condition missing character or traitName');
        return false;
      }
      const charRecord = this.getMergedCharacter(character) as
        { traits?: Record<string, number> } | undefined;
      const left = Number(charRecord?.traits?.[traitName] ?? 0);
      const right = Number(condition.value ?? condition.right ?? 0);
      switch (condition.operator) {
        case '==': return left === right;
        case '!=': return left !== right;
        case '>': return left > right;
        case '<': return left < right;
        case '>=': return left >= right;
        case '<=': return left <= right;
        default: return false;
      }
    }

    // Sentiment conditions (Step 4). Compares the strength of
    // `character`'s sentiment toward `sentimentTarget` (optionally filtered
    // by `sentimentEmotion`) against `value`.
    // v0.9.45 — `baseline` switches to delta-from-initial / bookmark.
    if (condition.type === 'sentiment') {
      const character = condition.character;
      const target = condition.sentimentTarget;
      if (!character || !target) {
        console.warn('sentiment condition missing character or sentimentTarget');
        return false;
      }
      const key = this.resolveCharRef(character);
      const currentVal = this.getSentimentTo(character, target, condition.sentimentEmotion);
      const baselineVal = key
        ? this.resolveSentimentBaseline(key, target, condition.sentimentEmotion, condition.baseline)
        : 0;
      const left = isLiteralBaseline(condition.baseline) ? currentVal : currentVal - baselineVal;
      const right = Number(condition.value ?? condition.right ?? 0);
      switch (condition.operator) {
        case '==': return left === right;
        case '!=': return left !== right;
        case '>': return left > right;
        case '<': return left < right;
        case '>=': return left >= right;
        case '<=': return left <= right;
        default: return false;
      }
    }

    // ===== XR / sensor conditions (v0.9.48 / S3+) =====
    // gpsProximity — test player's distance to a target lat/lng against
    // radiusMeters. Reads the SensorService's last cached location
    // synchronously (no awaiting). When the cache is empty, the
    // condition evaluates false (the player can't be near a place we
    // don't know about; better to fail closed than fire spuriously).
    if (condition.type === 'gpsProximity') {
      const targetLat = Number(condition.targetLat ?? NaN);
      const targetLng = Number(condition.targetLng ?? NaN);
      const radius = Number(condition.radiusMeters ?? 0);
      if (Number.isNaN(targetLat) || Number.isNaN(targetLng) || radius <= 0) {
        console.warn('gpsProximity condition needs targetLat, targetLng, radiusMeters > 0');
        return false;
      }
      const reading = this.sensorService.getLastKnownLocation();
      if (!reading) return false;
      const distance = haversineMeters(reading.lat, reading.lng, targetLat, targetLng);
      const within = distance <= radius;
      return condition.proximityMode === 'outside' ? !within : within;
    }

    // indoorProximity — test whether the named beacon is detected with
    // at least minRssi (signal strength in dBm; closer to 0 = stronger).
    // No matching beacon in the cache → condition is false.
    if (condition.type === 'indoorProximity') {
      const uuid = condition.beaconUuid;
      const minRssi = Number(condition.minRssi ?? -100);
      if (!uuid) {
        console.warn('indoorProximity condition missing beaconUuid');
        return false;
      }
      const beacons = this.sensorService.getLastKnownBeacons();
      const match = beacons.find((b) => {
        if (b.uuid !== uuid) return false;
        if (condition.beaconMajor !== undefined && b.major !== condition.beaconMajor) return false;
        if (condition.beaconMinor !== undefined && b.minor !== condition.beaconMinor) return false;
        return true;
      });
      if (!match) return false;
      // RSSI comparison: a beacon at -60 dBm beats a -70 dBm minRssi
      // threshold (the value is "less negative" / closer to 0).
      return match.rssi >= minRssi;
    }

    // permissionGranted — every listed permission must be 'granted'. Reads
    // the SensorService synchronously by relying on a pre-warmed
    // permissionStateCache populated whenever permission state is queried
    // through the engine. Conditions can't await; the cache is the
    // synchronous read path.
    if (condition.type === 'permissionGranted') {
      const requested = condition.permissions || [];
      if (requested.length === 0) return true;  // empty list → trivially granted
      for (const p of requested) {
        const cached = this.permissionStateCache.get(p);
        // Treat unknown / un-probed permissions as not-granted. A beat
        // that wants to gate on a permission must have run a probe
        // (ensureXRPermission) earlier in the story to populate the cache.
        if (cached !== 'granted') return false;
      }
      return true;
    }

    // Trim to handle ASML imports that may have leading/trailing whitespace in names.
    // `variable` is what the generator guidance teaches for condition objects;
    // the analyzers always read it, so the runtime must too — a generated
    // dialog choice gated on { type:'counter', variable:'candor' } was
    // otherwise never shown in play while the review called it reachable.
    // A timer condition names its timer in `timer` (the schema's field, and
    // what the Condition beat builds); without this it never had a name and
    // was always false.
    const varName = (
      (condition.type === 'timer' ? (condition as any).timer : undefined)
      || condition.variableName || (condition as any).variable || condition.left
    )?.trim();

    // Handle other condition types that use variableName/value pattern
    if (!varName) {
      console.warn(`Condition of type ${condition.type} missing required variableName`);
      return false;
    }

    let leftValue: any;
    // Support both new (value) and old (right) field names
    let rightValue: any = condition.value !== undefined ? condition.value : condition.right;

    // Resolve left value based on condition type
    switch (condition.type) {
      case 'counter': {
        // When `character` is set, read the character-scoped counter store
        // (mirrors setVariable's owner model); omitted ⇒ story-global,
        // unchanged.
        const ctrOwner = (condition as any).character as string | undefined;
        // Bare names go through getCounter, which routes to the unique
        // owning character's scoped store when one exists — conditions must
        // read where the effects write.
        leftValue = ctrOwner
          ? this.getCharacterCounter(ctrOwner, varName)
          : this.getCounter(varName);
        rightValue = counterComparisonValue(rightValue);
        console.log(`[StoryContext] Counter check: "${varName}"${ctrOwner ? ` @${ctrOwner}` : ''} = ${leftValue}, comparing ${condition.operator} ${rightValue}`);
        break;
      }
      case 'variable':
        leftValue = this.getVariable(varName);
        // Condition values are typed as text; compare "false" with a
        // boolean false (and "5" with 5) as the same value.
        [leftValue, rightValue] = alignForComparison(leftValue, rightValue);
        break;
      case 'timer':
        // The seconds LEFT (0 once it ran out or if it was never set), not
        // the length it was started with.
        // "Timer Expired" (the Condition beat's fourth check): the timer was
        // set and has run out. A timer that was never set, or was stopped,
        // has not expired. Had no case, so it was always false.
        if ((condition.operator as string) === 'expired') {
          return this.state.timers[varName] !== undefined && this.getTimer(varName) <= 0;
        }
        leftValue = this.getTimer(varName);
        // Ensure rightValue is numeric for timer comparisons
        if (rightValue === undefined || rightValue === null || Number.isNaN(Number(rightValue))) {
          rightValue = 0;
        } else {
          rightValue = Number(rightValue);
        }
        break;
      default:
        // Fallback to the old resolveValue method for backward compatibility
        leftValue = this.resolveValue(varName);
        break;
    }

    switch (condition.operator) {
      case '==': return leftValue === rightValue;
      case '!=': return leftValue !== rightValue;
      case '>': return leftValue > rightValue;
      case '<': return leftValue < rightValue;
      case '>=': return leftValue >= rightValue;
      case '<=': return leftValue <= rightValue;
      case 'contains':
        if (Array.isArray(leftValue)) return leftValue.includes(rightValue);
        // Text variables (the Condition beat offers Contains for them)
        return typeof leftValue === 'string' && rightValue !== undefined && rightValue !== null
          ? leftValue.toLowerCase().includes(String(rightValue).toLowerCase())
          : false;
      // Offered by the Condition beat for variables; had no case, so both
      // always came out false.
      case 'exists': return leftValue !== undefined && leftValue !== null && leftValue !== '';
      case 'notExists': return leftValue === undefined || leftValue === null || leftValue === '';
      default: return false;
    }
  }

  applyEffect(effect: Effect): void {
    switch (effect.type) {
      // Sound is a renderer concern; core just signals. Hosts subscribe
      // (PreviewWindow / PlayerEngine) and route to the audio pipeline.
      case 'playSound':
        this.emit('playSound', {
          sound: effect.target,
          volume: typeof effect.value === 'number' ? effect.value : undefined,
        });
        break;
      // Music volume, faded or at once — hosts route it to their audio
      // (PreviewWindow / PlayerEngine), like playSound. value = percent of
      // the project's own music level; target 'all' = everything.
      case 'setVolume': {
        const pct = Number(effect.value);
        this.emit('setVolume', {
          target: effect.target === 'all' ? 'all' : 'music',
          volume: Number.isFinite(pct) ? Math.max(0, Math.min(1, pct / 100)) : 1,
          fadeMs: Math.max(0, Number(effect.fadeSeconds) || 0) * 1000,
        });
        break;
      }
      case 'setVariable':
        this.setVariable(effect.target, effect.value);
        break;
      case 'addInventory':
        this.addToInventory(effect.target);
        break;
      case 'removeInventory':
        this.removeFromInventory(effect.target);
        break;
      // When `effect.character` is set the counter is scoped to that
      // character's per-character store (mirrors setVariable.character);
      // omitted ⇒ the story-global counter, unchanged.
      // Effect values can arrive as strings ("2" — e.g. typed while the effect
      // was a setVariable, then switched to a counter type), and `0 + "2"`
      // concatenates. Coerce here so every caller gets arithmetic.
      case 'incrementCounter': {
        const delta = Number(effect.value) || 1;
        if (effect.character) {
          this.incrementCharacterCounter(effect.character, effect.target, delta);
        } else {
          this.incrementCounter(effect.target, delta);
        }
        break;
      }
      case 'setCounter': {
        const value = Number(effect.value ?? 0) || 0;
        if (effect.character) {
          this.setCharacterCounter(effect.character, effect.target, value);
        } else {
          this.setCounter(effect.target, value);
        }
        break;
      }
      // Step 4 / Phase A: character affect effects. The deltas live on the
      // effect record itself (`valenceDelta` / `arousalDelta` / `strengthDelta`)
      // so the existing effect-editor UI can treat them as any other field.
      // `target` is the character ref (id, name, or displayName) — resolved
      // by the underlying nudgeCharacterMood / addCharacterSentiment.
      case 'nudgeMood': {
        const dV = Number(effect.valenceDelta ?? 0);
        const dA = Number(effect.arousalDelta ?? 0);
        if (dV !== 0 || dA !== 0) {
          this.nudgeCharacterMood(effect.target, dV, dA);
        }
        break;
      }
      case 'addSentiment': {
        const t = effect.sentimentTarget;
        const e = effect.sentimentEmotion;
        const d = Number(effect.strengthDelta ?? 0);
        if (t && e && d !== 0) {
          this.addCharacterSentiment(effect.target, t, e, d);
        }
        break;
      }
      // Step 5 — fire an emotion at the character. The runtime auto-nudges
      // mood by the palette weights when the emotion is recognised; unknown
      // emotion names still update the level but skip the mood side-effect.
      case 'fireEmotion': {
        const name = effect.emotion;
        const delta = Number(effect.emotionDelta ?? 0);
        if (name && delta !== 0) {
          this.fireCharacterEmotion(effect.target, name, delta);
        }
        break;
      }
      // Step 7 / Mode B — record a reflection on the character's memory.
      // Effects fire from a beat or choice, so they're a natural place to
      // author "this character now feels X about what just happened".
      case 'addReflection': {
        const text = (effect.reflectionText || '').trim();
        if (text) {
          this.appendCharacterReflection(effect.target, text, {
            salience: typeof effect.reflectionSalience === 'number'
              ? effect.reflectionSalience
              : undefined,
          });
        }
        break;
      }
      // Step 8 — change a character's runtime goal status. Auto-fires
      // GAMYGDALA-style emotions for the new status unless suppressed.
      case 'setGoalStatus': {
        const goalId = (effect as any).goalId;
        const status = (effect as any).goalStatus as GoalStatus | undefined;
        if (goalId && status) {
          this.setGoalStatus(effect.target, goalId, status, {
            suppressEmotion: !!(effect as any).suppressEmotion,
          });
        }
        break;
      }
      // Switch a character's active variant. Re-seeds the character's
      // mood / sentiments from the variant's authored values unless
      // `suppressSeed` is set — appropriate for story-start switches.
      case 'setCharacterVariant': {
        const variantId = (effect as any).variantId as string | undefined;
        if (variantId !== undefined) {
          // Mid-story: keep what the character has lived through and apply
          // the variant's change on top ('shift'); suppressSeed: no change.
          this.setActiveCharacterVariant(effect.target, variantId, {
            seedAffect: !((effect as any).suppressSeed),
            mode: 'shift',
          });
        }
        break;
      }
      // Cast a role: target = role id ('confidant' or '@confidant'),
      // character = who fills it from now on.
      case 'castRole': {
        if (effect.target && effect.character) this.castRole(effect.target, effect.character);
        break;
      }
      // v0.9.45 — snapshot mood / emotion / sentiment state under a name
      // so subsequent condition baselines can compare against it. With
      // scope 'all' (default), every character's slots are captured. With
      // scope 'character' and a target, only that character is captured.
      // Keep the whole story state under a name / bring it back, whole or
      // in parts. Where the story goes next stays a link: neither moves the
      // player.
      case 'saveSnapshot':
        if (effect.target) this.saveSnapshot(effect.target);
        break;
      case 'restoreSnapshot':
        if (effect.target) {
          this.restoreSnapshot(effect.target, { parts: effect.parts, character: effect.character });
        }
        break;
      case 'bookmarkAffectState': {
        const name = (effect as any).bookmarkName as string | undefined;
        if (!name) break;
        const scope = (effect as any).scope as 'all' | 'character' | undefined;
        if (scope === 'character' && effect.target) {
          this.takeAffectBookmark(name, { target: effect.target });
        } else {
          this.takeAffectBookmark(name);
        }
        break;
      }
    }
  }

  markBeatVisited(beatId: string): void {
    // The ending whose Restart just reset the story marks itself visited on
    // its way out (Beat.execute runs after performAction). That mark belongs
    // to the finished run, not the new one — skip it once.
    if (this.restartedFromBeatId === beatId) {
      this.restartedFromBeatId = null;
      return;
    }
    // Step 5 — emotion decay tick on every beat-enter. Emotions decay before
    // the new beat's effects fire, so `fireCharacterEmotion` adds against a
    // freshly-decayed level and the resulting mood nudge reflects recovery.
    this.decayCharacterEmotions();
    // Step 8 — re-evaluate authored goal satisfaction predicates each beat.
    // A goal that just became true (the player picked up the lantern, the
    // counter crossed a threshold, etc.) flips to 'met' and fires the
    // GAMYGDALA-style emotion stack here so subsequent beats see the
    // character's reaction.
    this.evaluateAllCharacterGoals();
    this.state.visitedBeats.add(beatId);
    this.history.push(beatId);
    this.actualHistory.push(beatId);
    // Also record in timeline with beat metadata
    const beat = this.story?.getBeat(beatId);
    this.timeline.push({
      type: 'beat-enter',
      timestamp: Date.now(),
      beatId,
      beatName: beat?.name,
      beatType: beat?.type,
    });
  }

  markChoiceVisited(beatId: string, choiceId: string): void {
    this.state.visitedChoices.add(`${beatId}:${choiceId}`);
  }

  getVisitedChoicesForBeat(beatId: string): string[] {
    const prefix = `${beatId}:`;
    return Array.from(this.state.visitedChoices)
      .filter(key => key.startsWith(prefix))
      .map(key => key.substring(prefix.length));
  }

  /**
   * Record a player choice for rich AI context
   * Called by choice beats (DialogTree, MovementChoice, PickProp, HyperText)
   */
  recordChoice(choice: Omit<ChoiceRecord, 'timestamp'>): void {
    const ts = Date.now();
    this.choiceHistory.push({ ...choice, timestamp: ts });
    this.actualChoiceHistory.push({ ...choice, timestamp: ts });
    this.timeline.push({
      type: 'choice',
      timestamp: ts,
      beatId: choice.beatId,
      beatName: choice.beatName,
      beatType: choice.beatType,
      choiceText: choice.choiceText,
      choiceContext: choice.choiceContext,
    });
  }

  /**
   * Get the rich choice history for AI prompts
   */
  getChoiceHistory(): ChoiceRecord[] {
    return [...this.choiceHistory];
  }

  /**
   * Get recent choices (for context-limited AI prompts)
   */
  getRecentChoices(limit: number = 10): ChoiceRecord[] {
    return this.choiceHistory.slice(-limit);
  }

  /**
   * A dialog tree beat starts (again). Its lines join the same conversation
   * in the message history; on a later visit the first new line is marked.
   */
  beginConversation(beatId: string): void {
    if (this.conversations.some(c => c.beatId === beatId && c.lines.length > 0)) {
      this.conversationRevisits.add(beatId);
    }
  }

  /** Add a line the player saw (or said) to a conversation's history. */
  recordConversationLine(beatId: string, line: ConversationLine): void {
    if (!line.text) return;
    let record = this.conversations.find(c => c.beatId === beatId);
    if (!record) {
      record = { beatId, lines: [], updatedAt: 0 };
      this.conversations.push(record);
    }
    const entry: ConversationLine = { ...line };
    if (this.conversationRevisits.delete(beatId)) entry.newVisit = true;
    record.lines.push(entry);
    record.updatedAt = Date.now();
    let remembered = this.rememberedConversations.find(c => c.beatId === beatId);
    if (!remembered) {
      remembered = { beatId, lines: [], updatedAt: 0 };
      this.rememberedConversations.push(remembered);
    }
    remembered.lines.push({ ...entry });
    remembered.updatedAt = record.updatedAt;
    this.emit('conversationRecorded', { beatId });
  }

  /** Played conversations, most recently active first: everything the
   *  player read, whatever the story remembers (the message history). */
  getConversations(): ConversationRecord[] {
    return this.conversations
      .map(c => ({ ...c, lines: c.lines.map(l => ({ ...l })) }))
      .sort((a, b) => b.updatedAt - a.updatedAt);
  }

  /** The conversations the story remembers, most recently active first. */
  getRememberedConversations(): ConversationRecord[] {
    return this.rememberedConversations
      .map(c => ({ ...c, lines: c.lines.map(l => ({ ...l })) }))
      .sort((a, b) => b.updatedAt - a.updatedAt);
  }

  /**
   * Record AI-generated output for session logging and future AI context
   */
  recordAIOutput(output: Omit<AIOutputRecord, 'timestamp'>): void {
    const ts = Date.now();
    this.aiOutputHistory.push({ ...output, timestamp: ts });
    this.timeline.push({
      type: 'ai-output',
      timestamp: ts,
      beatId: output.beatId,
      beatName: output.beatName,
      beatType: output.beatType,
      text: output.text,
    });
  }

  /**
   * Get all AI output history
   */
  getAIOutputHistory(): AIOutputRecord[] {
    return [...this.aiOutputHistory];
  }

  /**
   * Record a timeline event for the unified session log
   */
  recordTimelineEvent(event: Omit<TimelineEvent, 'timestamp'>): void {
    this.timeline.push({
      ...event,
      timestamp: Date.now(),
    });
  }

  /**
   * Get the full timeline of events
   */
  getTimeline(): TimelineEvent[] {
    return [...this.timeline];
  }

  private resolveValue(ref: string | undefined): any {
    if (!ref) {
      return undefined;
    }

    if (ref.startsWith('var:')) {
      return this.getVariable(ref.substring(4));
    }
    if (ref.startsWith('counter:')) {
      return this.state.counters[ref.substring(8)] || 0;
    }
    if (ref === 'inventory') {
      // Return item names for backward compatibility
      return this.state.inventory.map(entry => entry.name);
    }
    return ref;
  }

  getState(): Readonly<StoryState> {
    return Object.freeze({ ...this.state });
  }

  getVisitedBeats(): string[] {
    return Array.from(this.state.visitedBeats);
  }

  getVariables(): Record<string, any> {
    return { ...this.state.variables };
  }

  getCounters(): Record<string, number> {
    return { ...this.state.counters };
  }

  /**
   * Get inventory as array of item names (backward compatible)
   * Each item appears once regardless of quantity
   */
  getInventory(): string[] {
    return this.state.inventory.map(entry => entry.name);
  }

  /**
   * Get full inventory entries with quantities
   */
  getInventoryEntries(): InventoryEntry[] {
    return this.state.inventory.map(entry => ({ ...entry }));
  }

  /** Story timers with the seconds each has left (0 = ran out). */
  getTimers(): Record<string, { value: number; target?: string; total?: number }> {
    const out: Record<string, { value: number; target?: string; total?: number }> = {};
    for (const [name, t] of Object.entries(this.state.timers)) {
      out[name] = { ...t, value: this.timerManager.hasTimer(name) ? this.timerManager.getRemainingTime(name) : t.value };
    }
    return out;
  }

  reset(): void {
    // Capture counter names before clearing so we can emit change events
    const oldCounterNames = Object.keys(this.state.counters);

    this.timerManager.stopAllTimers();
    this.state = {
      currentBeatId: this.story?.getFirstBeatId() || '0',
      variables: {},
      counters: {},
      inventory: [],
      characterInventories: {},
      characterCounters: {},
      characterVariables: {},
      characterFlags: {},
      characterMoods: {},
      characterSentiments: {},
      characterEmotionLevels: {},
      characterReflections: {},
      characterGoalStatus: {},
      activeCharacterVariants: {},
      appearedCharacters: {},
      roleHolders: {},
      initialMoods: {},
      initialEmotionLevels: {},
      initialSentiments: {},
      affectBookmarks: {},
      visitedBeats: new Set(),
      visitedChoices: new Set(),
      timers: {},
      geoPoints: {}
    };
    this.explicitVariantSet = {};
    this.restartedFromBeatId = null;
    this.history = [];
    this.choiceHistory = [];
    this.actualHistory = [];
    this.actualChoiceHistory = [];
    this.snapshots = {};
    this.snapshotRestores = [];
    this.conversations = [];
    this.rememberedConversations = [];
    this.conversationRevisits.clear();
    this.aiOutputHistory = [];
    this.timeline = [];
    // Re-seed authored initial affect after the wipe so a story restart
    // begins from the same emotional starting point each time.
    this.seedCharacterAffectFromStory();
    this.seedCharacterCountersFromStory();
    this.seedCharacterInventoriesFromStory();
    this.seedStoryVariables();
    this.seedStoryCounters();
    this.seedRoles();
    this.emit('reset');

    // Emit change events so UI listeners (countdown meter, debug panel) update
    for (const name of oldCounterNames) {
      this.emit('counterChanged', { name, value: this.state.counters[name] ?? 0 });
    }
    this.emit('inventoryChanged');
  }

  /**
   * Selective reset - only clear the categories set to true.
   * Allows EndScreen beats to preserve certain state (e.g. keep variables but reset counters).
   */
  selectiveReset(options: ResetOptions): void {
    const oldCounterNames = options.counters ? Object.keys(this.state.counters) : [];

    if (options.variables) {
      this.state.variables = {};
      this.seedStoryVariables();
    }
    if (options.characters) {
      // Before counters: variant choice decides which counter defaults seed.
      this.state.characterVariables = {};
      this.state.characterFlags = {};
      this.state.characterMoods = {};
      this.state.characterSentiments = {};
      this.state.characterEmotionLevels = {};
      this.state.characterReflections = {};
      this.state.characterGoalStatus = {};
      this.state.activeCharacterVariants = {};
      this.state.appearedCharacters = {};
      this.state.roleHolders = {};
      this.seedRoles();
      this.state.initialMoods = {};
      this.state.initialEmotionLevels = {};
      this.state.initialSentiments = {};
      this.state.affectBookmarks = {};
      this.explicitVariantSet = {};
      this.seedCharacterAffectFromStory();
    }
    if (options.counters) {
      this.state.counters = {};
      // A partial reset used to leave character counters untouched even with
      // "Counters" ticked — only story-wide counters were cleared.
      this.state.characterCounters = {};
      this.seedCharacterCountersFromStory();
      this.seedStoryCounters();
    }
    if (options.inventory) {
      this.state.inventory = [];
      this.state.characterInventories = {};
      this.seedCharacterInventoriesFromStory();
    }
    if (options.timers) {
      this.timerManager.stopAllTimers();
      this.state.timers = {};
    }
    if (options.fictionalTime) {
      delete this.state.fictionalTime;
    }
    if (options.visitedTracking) {
      this.state.visitedBeats = new Set();
      this.state.visitedChoices = new Set();
    }
    if (options.history) {
      this.history = [];
      this.choiceHistory = [];
      this.actualHistory = [];
      this.actualChoiceHistory = [];
      this.snapshotRestores = [];
      this.conversations = [];
      this.rememberedConversations = [];
      this.conversationRevisits.clear();
      this.aiOutputHistory = [];
      this.timeline = [];
    }
    this.state.currentBeatId = this.story?.getFirstBeatId() || '0';
    this.emit('selectiveReset', options);

    // Emit change events so UI listeners (countdown meter, debug panel) update
    for (const name of oldCounterNames) {
      this.emit('counterChanged', { name, value: this.state.counters[name] ?? 0 });
    }
    if (options.inventory) {
      this.emit('inventoryChanged');
    }
  }

  getStory(): Story {
    if (!this.story) {
      throw new Error('Story not set in context');
    }
    return this.story;
  }

  setStory(story: Story): void {
    this.story = story;
    this.seedCharacterAffectFromStory();
    this.seedCharacterCountersFromStory();
    this.seedCharacterInventoriesFromStory();
    this.seedStoryVariables();
    this.seedStoryCounters();
    this.seedRoles();
  }

  /**
   * Story variables start at the value the author gave them in Project
   * Settings (`settings.variables[].defaultValue`) — the runtime used to
   * ignore it, so every variable started undefined. Never overwrites a value
   * that is already set.
   */
  seedStoryVariables(): void {
    for (const def of this.storyVariableDefinitions()) {
      if (!def?.name || def.defaultValue === undefined || def.defaultValue === '') continue;
      if (this.state.variables[def.name] !== undefined) continue;
      this.state.variables[def.name] = coerceToDeclaredType(def.defaultValue, def.type);
    }
  }

  private storyVariableDefinitions(): Array<{ name: string; type?: DeclaredVariableType; defaultValue?: unknown; keepOnRestart?: boolean }> {
    const defs = (this.story as any)?.getSettings?.()?.variables;
    return Array.isArray(defs) ? defs : [];
  }

  /** What the author noted about story-wide counters (settings.counters).
   *  Story counters need no declaration; an entry only carries marks. */
  private storyCounterDefinitions(): Array<{ name: string; initialValue?: number; keepOnRestore?: boolean }> {
    const defs = (this.story as any)?.getSettings?.()?.counters;
    return Array.isArray(defs) ? defs : [];
  }

  /**
   * Story counters start at the value Story Data gives them ("Starts at");
   * without one a story counter starts at 0 and is not stored until
   * something changes it. Never overwrites a value that is already set, and
   * leaves a name that one character owns to that character's counter.
   */
  seedStoryCounters(): void {
    for (const def of this.storyCounterDefinitions()) {
      const start = Number(def?.initialValue);
      if (!def?.name || def.initialValue === undefined || def.initialValue === null || !Number.isFinite(start)) continue;
      if (this.state.counters[def.name] !== undefined) continue;
      if (this.resolveImplicitCounterOwner(def.name)) continue;
      this.state.counters[def.name] = start;
    }
  }

  /** Counter names the story's beats use (storyCounterNamesUsed), per story. */
  private usedCounterNames: { story: Story; names: Set<string> } | null = null;

  /**
   * The number `${name}` stands for when `name` is a counter: its value, or
   * for a story counter nothing has changed yet its start (0). Undefined
   * when the story has no counter of that name, so a misspelled placeholder
   * stays visible in the text.
   */
  counterForText(name: string): number | undefined {
    if (this.hasCounter(name)) return this.getCounter(name);
    if (this.storyCounterDefinitions().some((d) => d?.name === name)) return 0;
    if (!this.story) return undefined;
    if (this.usedCounterNames?.story !== this.story) {
      this.usedCounterNames = { story: this.story, names: storyCounterNamesUsed(this.story.getAllBeats()) };
    }
    return this.usedCounterNames.names.has(name) ? 0 : undefined;
  }

  private declaredVariableType(name: string): DeclaredVariableType | undefined {
    return this.storyVariableDefinitions().find(d => d?.name === name)?.type;
  }

  /** Which playthrough this is: 1 on the first, +1 on every in-story restart. */
  getPlaythrough(): number {
    const n = Number(this.state.playthrough);
    return Number.isFinite(n) && n >= 1 ? n : 1;
  }

  /**
   * An in-story restart — the Restart button of an End Screen or AI Summary.
   * Applies the ending's reset ('all', a selective set, or null for none),
   * keeps what the author marked "keep across restarts" (story variables,
   * character counters, a character's chosen variant) and counts the
   * playthrough. A host restart (player menu, preview) calls reset() instead:
   * that one is a fresh start and keeps nothing.
   */
  /** Set by restartPlaythrough: the ending that restarted, until it exits. */
  private restartedFromBeatId: string | null = null;

  restartPlaythrough(reset: ResetOptions | 'all' | null, fromBeatId?: string): void {
    const run = this.getPlaythrough();
    // The ending passes its own id: hosts don't always move currentBeatId
    // onto the beat they run (the exported player's timer-expiry path).
    const from = fromBeatId ?? this.state.currentBeatId;
    const kept = this.captureKeptAcrossRestarts();
    if (reset === 'all') this.reset();
    else if (reset) this.selectiveReset(reset);
    this.restoreKeptAcrossRestarts(kept);
    // Only when the reset cleared the visit record; with visits kept the
    // ending's own mark is harmless and expected.
    this.restartedFromBeatId = reset === 'all' || (reset && reset.visitedTracking) ? from : null;
    this.state.playthrough = run + 1;
    this.emit('variableChanged', { name: PLAYTHROUGH_VARIABLE, value: run + 1 });
  }

  private captureKeptAcrossRestarts(): {
    variables: Record<string, unknown>;
    counters: Array<{ key: string; name: string; value: number }>;
    variants: Array<{ key: string; variantId: string }>;
    roles: Record<string, string>;
  } {
    const variables: Record<string, unknown> = {};
    for (const def of this.storyVariableDefinitions()) {
      if (def?.keepOnRestart && def.name && this.state.variables[def.name] !== undefined) {
        variables[def.name] = this.state.variables[def.name];
      }
    }
    const counters: Array<{ key: string; name: string; value: number }> = [];
    const variants: Array<{ key: string; variantId: string }> = [];
    const characters = ((this.story as any)?.getCharacters?.() ?? []) as Array<any>;
    for (const c of characters) {
      const key = c?.id ? this.resolveCharRef(c.id) : undefined;
      if (!key) continue;
      for (const def of Array.isArray(c.counters) ? c.counters : []) {
        const value = this.state.characterCounters[key]?.[def?.name];
        if (def?.keepOnRestart && def.name && typeof value === 'number') counters.push({ key, name: def.name, value });
      }
      const variantId = this.state.activeCharacterVariants[key];
      if (c.keepVariantOnRestart && variantId) variants.push({ key, variantId });
    }
    const roles: Record<string, string> = {};
    for (const role of this.getRoles()) {
      const holder = this.state.roleHolders[role.id];
      if (role.keepOnRestart && holder) roles[role.id] = holder;
    }
    return { variables, counters, variants, roles };
  }

  private restoreKeptAcrossRestarts(kept: ReturnType<StoryContext['captureKeptAcrossRestarts']>): void {
    for (const [roleId, characterId] of Object.entries(kept.roles)) this.state.roleHolders[roleId] = characterId;
    for (const [name, value] of Object.entries(kept.variables)) this.setVariable(name, value);
    // The variant first: switching it in re-seeds that persona's affect (and
    // so every counter bound to a feeling). Plain counters need nothing here —
    // variants don't carry counter values, so the reset's seeding already
    // matches any persona. Then the kept counter values go back on top.
    for (const { key, variantId } of kept.variants) {
      if (this.state.activeCharacterVariants[key] !== variantId) {
        this.setActiveCharacterVariant(key, variantId, { seedAffect: true, mode: 'reseed' });
      }
    }
    for (const { key, name, value } of kept.counters) this.setCharacterCounter(key, name, value);
  }

  /**
   * Seed character mood + sentiments from authored Character.initialMood /
   * initialSentiments values. Only fills slots that are currently empty —
   * runtime changes already in flight (e.g. from UpdateAffect beats) are
   * never overwritten. Called automatically from setStory and reset; safe
   * to call manually if the story is mutated and the new characters need
   * their starting affect propagated.
   */
  seedCharacterAffectFromStory(): void {
    const story = this.story;
    if (!story) return;
    const characters = (story as any).getCharacters?.() as
      Array<{
        id: string;
        defaultVariantId?: string;
        variantSelectionPolicy?: 'fixed' | 'random';
        variants?: Array<{ id: string }>;
      }> | undefined;
    if (!characters) return;
    for (const char of characters) {
      if (!char?.id) continue;
      // Apply the authored default variant before seeding affect, so a
      // character with `defaultVariantId: 'introvert'` boots into the
      // introvert mood/sentiments without an explicit setCharacterVariant
      // call. Author can still override via a setCharacterVariant effect
      // before the first beat fires.
      //
      // With variantSelectionPolicy 'random', a variant is drawn uniformly
      // instead — reset() wipes activeCharacterVariants, so every restart
      // re-draws (rehearsal variety). Like the default path, the draw does
      // not mark explicitVariantSet, so an authored setCharacterVariant
      // effect still wins.
      if (!this.state.activeCharacterVariants[char.id]) {
        const variants = Array.isArray(char.variants)
          ? char.variants.filter((v) => v?.id)
          : [];
        if (char.variantSelectionPolicy === 'random' && variants.length > 0) {
          const pick = variants[Math.floor(Math.random() * variants.length)];
          this.state.activeCharacterVariants[char.id] = pick.id;
        } else if (char.defaultVariantId) {
          this.state.activeCharacterVariants[char.id] = char.defaultVariantId;
        }
      }
      this.seedCharacterAffectFor(char.id);
    }
  }

  /**
   * Seed each character's authored counters (Character.counters[]) into the
   * runtime per-character store. Without this, an author defining
   * "Wolf.health = 100" in the character editor never reaches
   * `characterCounters` at runtime — reads return the 0 default and the
   * meter never moves while a `setVariable type:counter` beat that targets
   * the same character mutates a value the editor can't see. This connects
   * the two halves of the per-character counter system.
   *
   * Only fills slots that are currently empty, mirroring affect seeding:
   * a value already present (loaded from a saved game, or mutated by a beat
   * that ran before this call) is never overwritten. Idempotent; called
   * from the constructor, reset, and setStory.
   */
  /**
   * Hand out the items listed on each character (Character → Inventory) at
   * the start of the story. The player's character gets them in the player
   * inventory — where 'player' beats, effects and conditions look — every
   * other character in their own. Only items the owner doesn't hold yet are
   * added, so seeding again (setStory after the constructor) never doubles.
   */
  seedCharacterInventoriesFromStory(): void {
    const characters = (this.story as any)?.getCharacters?.() as Array<any> | undefined;
    if (!characters) return;
    let seeded = false;
    for (const char of characters) {
      if (!char?.id) continue;
      const merged = (this.getMergedCharacter(char.id) || char) as { inventory?: Array<{ name?: string; quantity?: number }> };
      const items = Array.isArray(merged.inventory) ? merged.inventory : [];
      if (items.length === 0) continue;
      const isPlayer = char.role === 'player';
      const key = isPlayer ? null : (this.resolveCharRef(char.id) ?? char.id);
      for (const item of items) {
        const name = typeof item?.name === 'string' ? item.name.trim() : '';
        if (!name) continue;
        const quantity = typeof item.quantity === 'number' && item.quantity > 0 ? Math.floor(item.quantity) : 1;
        const bucket = isPlayer
          ? this.state.inventory
          : (this.state.characterInventories[key!] ??= []);
        if (bucket.some((entry) => entry.name === name)) continue;
        bucket.push({ name, quantity });
        seeded = true;
      }
    }
    if (seeded) this.emit('inventoryChanged');
  }

  seedCharacterCountersFromStory(): void {
    const story = this.story;
    if (!story) return;
    const characters = (story as any).getCharacters?.() as
      Array<{ id: string }> | undefined;
    if (!characters) return;
    for (const char of characters) {
      if (!char?.id) continue;
      const key = this.resolveCharRef(char.id);
      if (!key) continue;
      // Merged record so an active variant's counter overrides win, matching
      // how affect seeding reads the merged character.
      const merged = this.getMergedCharacter(key) as
        | { counters?: Array<{ name?: string; value?: number }> }
        | undefined;
      const defs = merged?.counters;
      if (!Array.isArray(defs) || defs.length === 0) continue;
      for (const def of defs) {
        const name = def?.name;
        if (!name) continue;
        if (!this.state.characterCounters[key]) this.state.characterCounters[key] = {};
        if (this.state.characterCounters[key][name] !== undefined) continue;
        const value = typeof def.value === 'number' ? def.value : 0;
        this.state.characterCounters[key][name] = value;
        this.emit('characterCounterChanged', {
          characterRef: key,
          name,
          value,
          previous: 0,
        });
      }
    }
  }

  /**
   * Seed mood + sentiments for one character from the merged record (so the
   * active variant's `initialMood` / `initialSentiments` win over the base).
   * Used both by the cross-character startup walk and by
   * setActiveCharacterVariant after a runtime variant switch.
   */
  private seedCharacterAffectFor(charId: string): void {
    const merged = this.getMergedCharacter(charId) as
      | {
          id?: string;
          initialMood?: { valence: number; arousal: number };
          initialSentiments?: Array<{ toEntityRef: string; emotion: string; strength: number }>;
        }
      | undefined;
    if (!merged) return;
    if (merged.initialMood && !this.state.characterMoods[charId]) {
      const next = {
        valence: StoryContext.clampUnit(merged.initialMood.valence ?? 0),
        arousal: StoryContext.clampUnit(merged.initialMood.arousal ?? 0),
      };
      this.state.characterMoods[charId] = next;
      // Capture the seeded mood as the initial baseline (v0.9.45). Without
      // this, a "mood improved since the start" condition would compare
      // against 0 instead of the authored seed for characters who started
      // off-neutral (e.g. Alex seeded at valence -0.3).
      this.state.initialMoods[charId] = { valence: next.valence, arousal: next.arousal };
      // Emit so HUDs / panels subscribed via characterMoodChanged
      // re-render. Otherwise a runtime variant switch (which wipes the
      // mood map and reseeds here) would change state silently and the
      // overlay would keep showing the prior values.
      this.emit('characterMoodChanged', { characterRef: charId, mood: next, previous: { valence: 0, arousal: 0 } });
    }
    if (merged.initialSentiments && merged.initialSentiments.length > 0) {
      if (!this.state.characterSentiments[charId]) this.state.characterSentiments[charId] = [];
      if (!this.state.initialSentiments[charId]) this.state.initialSentiments[charId] = [];
      const existing = this.state.characterSentiments[charId];
      const initialList = this.state.initialSentiments[charId];
      let seededAny = false;
      for (const seed of merged.initialSentiments) {
        if (!seed?.toEntityRef || !seed?.emotion) continue;
        const present = existing.some(
          (s) => s.toEntityRef === seed.toEntityRef && s.emotion === seed.emotion,
        );
        if (!present) {
          const strength = StoryContext.clampUnit(seed.strength ?? 0);
          existing.push({
            toEntityRef: seed.toEntityRef,
            emotion: seed.emotion,
            strength,
            createdAt: Date.now(),
          });
          // Capture seeded sentiment as the initial baseline so
          // delta-from-initial conditions read against the authored seed.
          if (!initialList.some((s) => s.toEntityRef === seed.toEntityRef && s.emotion === seed.emotion)) {
            initialList.push({
              toEntityRef: seed.toEntityRef,
              emotion: seed.emotion,
              strength,
              createdAt: Date.now(),
            });
          }
          seededAny = true;
        }
      }
      if (seededAny) {
        this.emit('characterSentimentChanged', { characterRef: charId });
      }
    }
  }

  /**
   * Update a character's display name
   * This keeps the character ID stable while allowing dynamic renaming
   */
  updateCharacterDisplayName(characterId: string, displayName: string): void {
    if (!this.story) {
      console.warn('Cannot update character display name: story not set in context');
      return;
    }

    const characters = this.story.getCharacters();
    const character = characters.find((c: any) => c.id === characterId);

    if (character) {
      character.displayName = displayName;
      this.emit('characterRenamed', { characterId, displayName });
    } else {
      console.warn(`Character with id '${characterId}' not found`);
    }
  }

  // ======== Debug Session Management ========

  /**
   * Start a new debug session
   */
  startDebugSession(): string {
    const sessionId = `debug_${Date.now()}_${Math.random().toString(36).substring(7)}`;
    this.debugSession = {
      sessionId,
      startTime: Date.now(),
      currentPath: [],
      pathHistory: []
    };
    this.emit('debugSessionStarted', { sessionId });
    return sessionId;
  }

  /**
   * End the current debug session
   */
  endDebugSession(): void {
    if (this.debugSession) {
      // Save current path to history if not empty
      if (this.debugSession.currentPath.length > 0) {
        this.debugSession.pathHistory.push([...this.debugSession.currentPath]);
      }
      this.emit('debugSessionEnded', { sessionId: this.debugSession.sessionId });
      this.debugSession = undefined;
    }
  }

  /**
   * Get the current path in the debug session
   */
  getCurrentPath(): string[] {
    return this.debugSession ? [...this.debugSession.currentPath] : [];
  }

  /**
   * Get all completed paths from the debug session
   */
  getPathHistory(): string[][] {
    return this.debugSession ? [...this.debugSession.pathHistory] : [];
  }

  /**
   * Add a beat to the current debug path
   */
  addToDebugPath(beatId: string): void {
    if (this.debugSession) {
      this.debugSession.currentPath.push(beatId);
    }
  }

  /**
   * Complete the current path and start a new one (e.g., when reaching an end beat)
   */
  completeDebugPath(): void {
    if (this.debugSession && this.debugSession.currentPath.length > 0) {
      this.debugSession.pathHistory.push([...this.debugSession.currentPath]);
      this.debugSession.currentPath = [];
    }
  }

  // ======== Analysis Caching ========

  /**
   * Cache reachability analysis results
   */
  cacheReachabilityResults(results: any, aiAnalysis?: any): void {
    this.analysisCache.reachability = {
      timestamp: Date.now(),
      results,
      aiAnalysis
    };
  }

  /**
   * Get cached reachability results
   */
  getCachedReachability(): any | null {
    return this.analysisCache.reachability?.results || null;
  }

  /**
   * Cache path analysis results
   */
  cachePathResults(results: any, aiAnalysis?: any): void {
    this.analysisCache.paths = {
      timestamp: Date.now(),
      results,
      aiAnalysis
    };
  }

  /**
   * Get cached path results
   */
  getCachedPaths(): any | null {
    return this.analysisCache.paths?.results || null;
  }

  /**
   * Invalidate all analysis caches (call when story structure changes)
   */
  invalidateAnalysisCache(): void {
    this.analysisCache = {};
    this.emit('analysisCacheInvalidated');
  }

  /**
   * Check if cached analysis is still valid (not older than maxAge in milliseconds)
   */
  isCacheValid(cacheType: 'reachability' | 'paths', maxAge: number = 60000): boolean {
    const cache = this.analysisCache[cacheType];
    if (!cache) return false;
    return Date.now() - cache.timestamp < maxAge;
  }

  // ======== AI Suggestion Management ========

  /**
   * Add an AI-generated suggestion
   */
  addAISuggestion(suggestion: Omit<AISuggestion, 'id' | 'timestamp'>): string {
    const id = `suggestion_${Date.now()}_${Math.random().toString(36).substring(7)}`;
    const fullSuggestion: AISuggestion = {
      ...suggestion,
      id,
      timestamp: Date.now(),
      applied: false
    };
    this.aiSuggestions.push(fullSuggestion);
    this.emit('aiSuggestionAdded', fullSuggestion);
    return id;
  }

  /**
   * Mark a suggestion as applied
   */
  applySuggestion(suggestionId: string): void {
    const suggestion = this.aiSuggestions.find(s => s.id === suggestionId);
    if (suggestion) {
      suggestion.applied = true;
      this.emit('aiSuggestionApplied', suggestion);
    }
  }

  /**
   * Get all AI suggestions, optionally filtered
   */
  getSuggestions(filter?: { applied?: boolean; type?: string }): AISuggestion[] {
    let suggestions = [...this.aiSuggestions];

    if (filter) {
      if (filter.applied !== undefined) {
        suggestions = suggestions.filter(s => s.applied === filter.applied);
      }
      if (filter.type) {
        suggestions = suggestions.filter(s => s.type === filter.type);
      }
    }

    return suggestions;
  }

  /**
   * Clear all AI suggestions
   */
  clearAISuggestions(): void {
    this.aiSuggestions = [];
    this.emit('aiSuggestionsCleared');
  }

  /**
   * Remove a specific AI suggestion
   */
  removeAISuggestion(suggestionId: string): void {
    const index = this.aiSuggestions.findIndex(s => s.id === suggestionId);
    if (index !== -1) {
      this.aiSuggestions.splice(index, 1);
      this.emit('aiSuggestionRemoved', { suggestionId });
    }
  }

  // ======== Snapshots (saveSnapshot / restoreSnapshot effects) ========

  /** The per-character state fields the 'characters' part covers. */
  static readonly CHARACTER_SNAPSHOT_KEYS = [
    'characterMoods', 'characterSentiments', 'characterEmotionLevels', 'characterReflections',
    'characterGoalStatus', 'activeCharacterVariants', 'characterVariables', 'characterFlags',
    'appearedCharacters',
  ] as const;

  /**
   * Keep the whole restorable state under `name`. Saving under a name that
   * exists replaces it (a time loop saves at the top of every round).
   */
  saveSnapshot(name: string): void {
    if (!name) return;
    const st = this.state as any;
    const characters: Record<string, Record<string, any>> = {};
    for (const k of StoryContext.CHARACTER_SNAPSHOT_KEYS) characters[k] = clonePlain(st[k] ?? {});
    // Story timers only (Set Timer). A beat's own auto-advance countdown
    // runs in the same manager ('defaultTarget_<beat>') but belongs to the
    // beat on screen: bringing it back later would jump the player out of
    // a beat they are not on.
    const timers: StorySnapshot['timers'] = {};
    for (const t of this.timerManager.getActiveTimers()) {
      if (!this.state.timers[t.name]) continue;
      if (t.remainingTime > 0) timers[t.name] = { remaining: t.remainingTime, total: t.totalTime, target: t.targetBeat };
    }
    this.snapshots[name] = {
      variables: clonePlain(this.state.variables),
      counters: { ...this.state.counters },
      characterCounters: clonePlain(this.state.characterCounters),
      inventory: clonePlain(this.state.inventory),
      characterInventories: clonePlain(this.state.characterInventories),
      characters,
      explicitVariantSet: { ...this.explicitVariantSet },
      roleHolders: { ...this.state.roleHolders },
      fictionalTime: this.state.fictionalTime ? { ...this.state.fictionalTime } : undefined,
      timers,
      visitedBeats: Array.from(this.state.visitedBeats),
      visitedChoices: Array.from(this.state.visitedChoices),
      history: [...this.history],
      choiceHistory: this.choiceHistory.map(c => ({ ...c })),
      conversations: clonePlain(this.rememberedConversations),
      takenAt: this.actualHistory.length,
    };
    this.emit('snapshotSaved', { name });
  }

  /**
   * Bring back the state saved under `name`: all of it, or only `parts`.
   * `character` limits the 'characters' part to one character. Variables
   * and counters marked `keepOnRestore` keep their current value (what a
   * time traveller still knows). The player is not moved, and the record of
   * what really happened is never rewound. Returns false when there is no
   * such snapshot (nothing changes).
   */
  restoreSnapshot(name: string, options?: { parts?: readonly SnapshotPart[]; character?: string }): boolean {
    const snap = this.snapshots[name];
    if (!snap) {
      console.warn(`[StoryContext] restoreSnapshot: no snapshot named "${name}" has been saved`);
      return false;
    }
    const asked = (options?.parts ?? []).filter((p): p is SnapshotPart => (SNAPSHOT_PARTS as readonly string[]).includes(p));
    const parts: SnapshotPart[] = asked.length > 0 ? SNAPSHOT_PARTS.filter(p => asked.includes(p)) : [...SNAPSHOT_PARTS];
    const has = (p: SnapshotPart) => parts.includes(p);
    const st = this.state as any;
    // An unknown character limits the part to nobody, never to everybody.
    const onlyCharacter = options?.character ? (this.resolveCharRef(options.character) ?? options.character) : undefined;

    if (has('variables')) {
      const before = this.state.variables;
      const next = clonePlain(snap.variables);
      for (const def of this.storyVariableDefinitions()) {
        if (!(def as any)?.keepOnRestore || !def.name) continue;
        if (before[def.name] !== undefined) next[def.name] = before[def.name];
        else delete next[def.name];
      }
      this.state.variables = next;
      for (const key of new Set([...Object.keys(before), ...Object.keys(next)])) {
        if (before[key] !== next[key]) this.emit('variableChanged', { name: key, value: next[key] });
      }
    }

    if (has('counters')) {
      const before = this.state.counters;
      const beforeChar = this.state.characterCounters;
      const next = { ...snap.counters };
      const nextChar = clonePlain(snap.characterCounters);
      // Kept counters: story-wide ones are marked in the story's settings
      // (settings.counters), per-character ones on the character.
      for (const def of this.storyCounterDefinitions()) {
        if (!def?.keepOnRestore || !def.name) continue;
        if (typeof before[def.name] === 'number') next[def.name] = before[def.name];
        else delete next[def.name];
      }
      const characters = ((this.story as any)?.getCharacters?.() ?? []) as Array<any>;
      for (const c of characters) {
        const key = c?.id ? this.resolveCharRef(c.id) : undefined;
        if (!key) continue;
        for (const def of Array.isArray(c.counters) ? c.counters : []) {
          if (!def?.keepOnRestore || !def.name) continue;
          const now = beforeChar[key]?.[def.name];
          if (typeof now === 'number') (nextChar[key] ??= {})[def.name] = now;
          else if (nextChar[key]) delete nextChar[key][def.name];
        }
      }
      this.state.counters = next;
      this.state.characterCounters = nextChar;
      for (const key of new Set([...Object.keys(before), ...Object.keys(next)])) {
        if (before[key] !== next[key]) this.emit('counterChanged', { name: key, value: next[key] ?? 0 });
      }
      for (const key of new Set([...Object.keys(beforeChar), ...Object.keys(nextChar)])) {
        const a = beforeChar[key] ?? {};
        const b = nextChar[key] ?? {};
        for (const n of new Set([...Object.keys(a), ...Object.keys(b)])) {
          if (a[n] !== b[n]) this.emit('characterCounterChanged', { characterRef: key, name: n, value: b[n] ?? 0, previous: a[n] });
        }
      }
    }

    if (has('items')) {
      this.state.inventory = clonePlain(snap.inventory);
      this.state.characterInventories = clonePlain(snap.characterInventories);
      this.emit('inventoryChanged');
    }

    if (has('characters')) {
      this.restoreCharacterState(snap.characters ?? {}, onlyCharacter);
      if (!onlyCharacter) this.explicitVariantSet = { ...snap.explicitVariantSet };
      else if (snap.explicitVariantSet[onlyCharacter]) this.explicitVariantSet[onlyCharacter] = true;
      else delete this.explicitVariantSet[onlyCharacter];
    }

    if (has('roles')) this.state.roleHolders = { ...snap.roleHolders };

    if (has('clock') && !snap.timersUnknown) {
      if (snap.fictionalTime) this.state.fictionalTime = { ...snap.fictionalTime };
      else delete this.state.fictionalTime;
      this.emit('fictionalTimeChanged', this.state.fictionalTime);
    }

    // A snapshot from a preset (loadPresetSnapshots) knows nothing of timers.
    if (has('timers') && !snap.timersUnknown) {
      // A faithful rewind: timers that were not running then are not
      // running after it either.
      // Story timers only: the current beat's auto-advance countdown is
      // not part of a snapshot and keeps running.
      for (const t of this.timerManager.getActiveTimers()) {
        if (this.state.timers[t.name] && !snap.timers[t.name]) this.clearTimer(t.name);
      }
      for (const [timerName, t] of Object.entries(snap.timers)) {
        this.state.timers[timerName] = { value: t.remaining, target: t.target, total: t.total };
        this.timerManager.startTimer(timerName, t.remaining, t.target, t.total);
        this.emit('timerSet', { name: timerName, value: t.remaining, target: t.target });
      }
    }

    if (has('experience')) {
      this.state.visitedBeats = new Set(snap.visitedBeats);
      this.state.visitedChoices = new Set(snap.visitedChoices);
      this.history = [...snap.history];
      this.choiceHistory = snap.choiceHistory.map(c => ({ ...c }));
      this.rememberedConversations = clonePlain(snap.conversations ?? []);
    }

    const record: SnapshotRestoreRecord = {
      name,
      parts,
      ...(onlyCharacter ? { character: onlyCharacter } : {}),
      at: this.actualHistory.length,
      timestamp: Date.now(),
    };
    this.snapshotRestores.push(record);
    this.timeline.push({
      type: 'state-change',
      timestamp: record.timestamp,
      beatId: this.state.currentBeatId,
      stateChange: `restored snapshot "${name}" (${parts.join(', ')})`,
    });
    this.emit('snapshotRestored', { name, parts, character: onlyCharacter });
    return true;
  }

  /**
   * Put the per-character state (CHARACTER_SNAPSHOT_KEYS) back to `saved`,
   * for every character or for one. A key `saved` does not carry is left
   * alone (path analysis follows fewer of them than the engine keeps).
   * The 'characters' part of restoreSnapshot; also what path analysis calls.
   */
  restoreCharacterState(saved: Record<string, any>, onlyCharacter?: string): void {
    const st = this.state as any;
    const only = onlyCharacter ? (this.resolveCharRef(onlyCharacter) ?? onlyCharacter) : undefined;
    for (const k of StoryContext.CHARACTER_SNAPSHOT_KEYS) {
      if (!(k in saved)) continue;
      const was = saved[k] ?? {};
      if (!only) {
        st[k] = clonePlain(was);
      } else if (was[only] !== undefined) {
        st[k] = { ...st[k], [only]: clonePlain(was[only]) };
      } else if (st[k] && only in st[k]) {
        const rest = { ...st[k] };
        delete rest[only];
        st[k] = rest;
      }
    }
  }

  /**
   * A preview started mid-story ("Start as if…"): the snapshots path
   * analysis found saved on the way, and the beats that happened but are no
   * longer remembered. Call after the preset's own state is applied.
   * What path analysis does not follow (running timers, the clock, visited
   * choices, conversations) is saved as it is now.
   */
  loadPresetSnapshots(snapshots?: Record<string, PresetSnapshot>, forgottenBeats?: string[]): void {
    for (const beatId of forgottenBeats ?? []) {
      if (!this.state.visitedBeats.has(beatId)) this.actualHistory.push(beatId);
    }
    for (const [name, preset] of Object.entries(snapshots ?? {})) {
      const counters: Record<string, number> = {};
      const characterCounters: Record<string, Record<string, number>> = {};
      for (const [key, value] of Object.entries(preset.counters ?? {})) {
        // Path analysis names another character's counter of a shared name
        // `@Name:counter`; a bare name declared on one character is theirs.
        const scoped = /^@([^:]+):(.+)$/.exec(key);
        const owner = scoped ? this.resolveCharRef(scoped[1]) : this.resolveImplicitCounterOwner(key);
        const ownerKey = owner ? this.resolveCharRef(owner) : null;
        if (ownerKey) (characterCounters[ownerKey] ??= {})[scoped ? scoped[2] : key] = value;
        else counters[key] = value;
      }
      const affect = (preset.affect ?? {}) as Record<string, any>;
      const characters: Record<string, Record<string, any>> = {};
      for (const k of StoryContext.CHARACTER_SNAPSHOT_KEYS) if (affect[k] !== undefined) characters[k] = clonePlain(affect[k]);
      this.snapshots[name] = {
        variables: clonePlain(preset.variables ?? {}),
        counters,
        characterCounters,
        inventory: (preset.inventory ?? []).map((item) => ({ name: item, quantity: preset.inventoryQuantities?.[item] ?? 1 })),
        characterInventories: Object.fromEntries(
          Object.entries(preset.characterInventories ?? {}).map(([who, items]) => [who, items.map((item) => ({ name: item, quantity: 1 }))]),
        ),
        characters,
        explicitVariantSet: { ...this.explicitVariantSet },
        roleHolders: { ...(affect.roleHolders ?? this.state.roleHolders) },
        fictionalTime: this.state.fictionalTime ? { ...this.state.fictionalTime } : undefined,
        timers: {},
        timersUnknown: true,
        visitedBeats: [...(preset.visitedBeats ?? [])],
        visitedChoices: Array.from(this.state.visitedChoices),
        history: [...(preset.visitedBeats ?? [])],
        choiceHistory: [],
        conversations: [],
        takenAt: this.actualHistory.length,
      };
    }
  }

  hasSnapshot(name: string): boolean {
    return !!this.snapshots[name];
  }

  getSnapshotNames(): string[] {
    return Object.keys(this.snapshots);
  }

  /** Every restore that ran, oldest first. */
  getSnapshotRestores(): SnapshotRestoreRecord[] {
    return this.snapshotRestores.map(r => ({ ...r, parts: [...r.parts] }));
  }

  /** Every beat entered, in order, whatever the story remembers of it. */
  getActualHistory(): string[] {
    return [...this.actualHistory];
  }

  /** Every choice made, in order, whatever the story remembers of it. */
  getActualChoiceHistory(): ChoiceRecord[] {
    return this.actualChoiceHistory.map(c => ({ ...c }));
  }

  /** The beat was entered at some point, remembered or not. */
  hasActuallyVisited(beatId: string): boolean {
    return this.actualHistory.includes(beatId) || this.state.visitedBeats.has(beatId);
  }

  // ======== Save/Load Serialization ========

  /**
   * Serialize the current story state for saving
   * Converts Sets to Arrays for JSON compatibility
   */
  /** The fields of the serialized state that make up the characters' inner
   *  life: moods, sentiments, emotions, reflections, goals, variants, who
   *  the player has met, and the baselines / bookmarks feelings conditions
   *  compare against. */
  static readonly AFFECT_KEYS = [
    'characterMoods', 'characterSentiments', 'characterEmotionLevels', 'characterReflections',
    'characterGoalStatus', 'activeCharacterVariants', 'appearedCharacters',
    'initialMoods', 'initialEmotionLevels', 'initialSentiments', 'affectBookmarks',
    // Who plays each cast role: path analysis follows castings like feelings.
    'roleHolders',
  ] as const;

  /** Snapshot of the affect state only (see AFFECT_KEYS) — a plain deep
   *  copy of those fields (cheap: path analysis takes one per step). */
  getAffectSnapshot(): Partial<SerializedStoryState> {
    const st = this.state as any;
    const out: any = {};
    for (const k of StoryContext.AFFECT_KEYS) if (st[k] !== undefined) out[k] = clonePlain(st[k]);
    return out;
  }

  /** Replace the affect state with a snapshot; everything else is kept. */
  restoreAffectSnapshot(snapshot: Partial<SerializedStoryState>): void {
    const st = this.state as any;
    for (const k of StoryContext.AFFECT_KEYS) {
      // A snapshot from before roles existed says nothing about them: keep
      // the holders this run already has (random draws, fixed roles).
      if (k === 'roleHolders' && (snapshot as any)[k] === undefined) continue;
      const v = (snapshot as any)[k] ?? {};
      // Baselines only gain entries (per character: new keys / list items,
      // each written once) and bookmarks are replaced whole — copying two
      // levels deep is enough. Everything else changes in place: deep copy.
      if (k === 'initialMoods' || k === 'affectBookmarks') st[k] = { ...v };
      else if (k === 'initialEmotionLevels' || k === 'initialSentiments') {
        const out: any = {};
        for (const c in v) out[c] = Array.isArray(v[c]) ? [...v[c]] : { ...v[c] };
        st[k] = out;
      } else st[k] = clonePlain(v);
    }
  }

  /**
   * Path analysis: hand over the live affect state WITHOUT copying and
   * detach it (the context gets fresh empty maps), so the caller owns it
   * and nothing here can mutate it later. Half the cost of a snapshot.
   */
  detachAffectSnapshot(): Partial<SerializedStoryState> {
    const st = this.state as any;
    const out: any = {};
    for (const k of StoryContext.AFFECT_KEYS) { out[k] = st[k]; st[k] = {}; }
    return out;
  }

  /**
   * Path analysis: load a simulated state — its affect snapshot plus plain
   * variables, counters and items — without the full deserializer.
   */
  loadSimulationState(affect: Partial<SerializedStoryState>, variables: Record<string, any>, counters: Record<string, number>, items: Array<string | { name: string; quantity: number }>): void {
    this.restoreAffectSnapshot(affect);
    const st = this.state as any;
    st.variables = { ...variables };
    // Path analysis keeps another character's counter of a shared name as
    // `@Name:counter` (StateSimulationAnalyzer.counterKey).
    st.counters = {};
    st.characterCounters = {};
    for (const [key, value] of Object.entries(counters)) {
      const scoped = /^@([^:]+):(.+)$/.exec(key);
      // A bare name declared on one character is that character's (getCounter).
      const owner = scoped ? this.resolveCharRef(scoped[1]) : this.resolveImplicitCounterOwner(key);
      const ownerKey = owner ? this.resolveCharRef(owner) : null;
      if (ownerKey) (st.characterCounters[ownerKey] ??= {})[scoped ? scoped[2] : key] = value;
      else st.counters[key] = value;
    }
    st.inventory = items.map((it) => (typeof it === 'string' ? { name: it, quantity: 1 } : { ...it }));
  }

  serialize(): SerializedStoryState {
    // Deep-clone the per-character maps so saved snapshots don't alias live state.
    const cloneNamespacedNumbers = (m: Record<string, Record<string, number>>) =>
      Object.fromEntries(Object.entries(m).map(([k, v]) => [k, { ...v }]));
    const cloneNamespacedAny = (m: Record<string, Record<string, any>>) =>
      Object.fromEntries(Object.entries(m).map(([k, v]) => [k, { ...v }]));
    const cloneNamespacedBools = (m: Record<string, Record<string, boolean>>) =>
      Object.fromEntries(Object.entries(m).map(([k, v]) => [k, { ...v }]));
    return {
      currentBeatId: this.state.currentBeatId,
      variables: { ...this.state.variables },
      ...(this.state.playthrough !== undefined ? { playthrough: this.state.playthrough } : {}),
      counters: { ...this.state.counters },
      inventory: this.state.inventory.map(entry => ({ ...entry })),
      characterInventories: Object.fromEntries(
        Object.entries(this.state.characterInventories).map(([k, v]) => [k, v.map(entry => ({ ...entry }))])
      ),
      characterCounters: cloneNamespacedNumbers(this.state.characterCounters),
      characterVariables: cloneNamespacedAny(this.state.characterVariables),
      characterFlags: cloneNamespacedBools(this.state.characterFlags),
      characterMoods: Object.fromEntries(
        Object.entries(this.state.characterMoods).map(([k, v]) => [k, { ...v }])
      ),
      characterSentiments: Object.fromEntries(
        Object.entries(this.state.characterSentiments).map(([k, v]) => [k, v.map((s) => ({ ...s }))])
      ),
      characterEmotionLevels: Object.fromEntries(
        Object.entries(this.state.characterEmotionLevels).map(([k, v]) => [k, { ...v }])
      ),
      characterReflections: Object.fromEntries(
        Object.entries(this.state.characterReflections).map(([k, v]) => [k, v.map((r) => ({ ...r }))])
      ),
      characterGoalStatus: Object.fromEntries(
        Object.entries(this.state.characterGoalStatus).map(([k, v]) => [k, { ...v }])
      ),
      activeCharacterVariants: { ...this.state.activeCharacterVariants },
      appearedCharacters: { ...this.state.appearedCharacters },
      roleHolders: { ...this.state.roleHolders },
      // v0.9.45 — baseline + bookmark snapshots so save/load preserves
      // delta-vs-initial / delta-vs-bookmark comparisons across sessions.
      initialMoods: Object.fromEntries(
        Object.entries(this.state.initialMoods).map(([k, v]) => [k, { ...v }])
      ),
      initialEmotionLevels: Object.fromEntries(
        Object.entries(this.state.initialEmotionLevels).map(([k, v]) => [k, { ...v }])
      ),
      initialSentiments: Object.fromEntries(
        Object.entries(this.state.initialSentiments).map(([k, v]) => [k, v.map((s) => ({ ...s }))])
      ),
      affectBookmarks: Object.fromEntries(
        Object.entries(this.state.affectBookmarks).map(([name, snap]) => [
          name,
          {
            moods: Object.fromEntries(Object.entries(snap.moods).map(([k, v]) => [k, { ...v }])),
            emotionLevels: Object.fromEntries(Object.entries(snap.emotionLevels).map(([k, v]) => [k, { ...v }])),
            sentiments: Object.fromEntries(Object.entries(snap.sentiments).map(([k, v]) => [k, v.map((s) => ({ ...s }))])),
          },
        ])
      ),
      visitedBeats: Array.from(this.state.visitedBeats),
      visitedChoices: Array.from(this.state.visitedChoices),
      // The time LEFT, so a loaded game resumes its countdowns where they
      // were and does not restart one that had run out.
      timers: this.getTimers(),
      history: [...this.history],
      choiceHistory: this.choiceHistory.map(c => ({ ...c })),
      snapshots: clonePlain(this.snapshots),
      actualHistory: [...this.actualHistory],
      actualChoiceHistory: this.actualChoiceHistory.map(c => ({ ...c })),
      snapshotRestores: this.snapshotRestores.map(r => ({ ...r, parts: [...r.parts] })),
      rememberedConversations: clonePlain(this.rememberedConversations),
      conversations: this.conversations.map(c => ({ ...c, lines: c.lines.map(l => ({ ...l })) })),
      fictionalTime: this.state.fictionalTime ? { ...this.state.fictionalTime } : undefined,
      geoPoints: Object.fromEntries(
        Object.entries(this.state.geoPoints || {}).map(([k, v]) => [k, v.map(p => ({ ...p }))])
      ),
    };
  }

  /**
   * Load state from a serialized save
   * Restores the context to the saved state
   * Handles both old format (string[]) and new format (InventoryEntry[])
   */
  loadFromSerialized(serialized: SerializedStoryState): void {
    // Stop any active timers before restoring state
    this.timerManager.stopAllTimers();

    // Helper to migrate old string[] format to InventoryEntry[]
    const migrateInventory = (inv: any[]): InventoryEntry[] => {
      if (!inv || inv.length === 0) return [];
      // Check if it's old format (string[]) or new format (InventoryEntry[])
      if (typeof inv[0] === 'string') {
        // Old format - convert to new format with quantity 1
        return inv.map((name: string) => ({ name, quantity: 1 }));
      }
      // New format - clone entries
      return inv.map((entry: InventoryEntry) => ({ ...entry }));
    };

    // Helper: clone a Record<string, Record<string, V>> from a possibly-undefined
    // serialized field, defaulting to {} for forward-compat with older saves.
    const cloneNs = <V>(m: Record<string, Record<string, V>> | undefined) =>
      m ? Object.fromEntries(Object.entries(m).map(([k, v]) => [k, { ...v }])) : {};

    // Restore state
    this.state = {
      currentBeatId: serialized.currentBeatId,
      variables: { ...serialized.variables },
      ...(serialized.playthrough !== undefined ? { playthrough: serialized.playthrough } : {}),
      counters: { ...serialized.counters },
      inventory: migrateInventory(serialized.inventory),
      characterInventories: Object.fromEntries(
        Object.entries(serialized.characterInventories || {}).map(([k, v]) => [k, migrateInventory(v)])
      ),
      characterCounters: cloneNs<number>(serialized.characterCounters),
      characterVariables: cloneNs<any>(serialized.characterVariables),
      characterFlags: cloneNs<boolean>(serialized.characterFlags),
      characterMoods: serialized.characterMoods
        ? Object.fromEntries(Object.entries(serialized.characterMoods).map(([k, v]) => [k, { ...v }]))
        : {},
      characterSentiments: serialized.characterSentiments
        ? Object.fromEntries(Object.entries(serialized.characterSentiments).map(([k, v]) => [k, v.map((s: any) => ({ ...s }))]))
        : {},
      characterEmotionLevels: serialized.characterEmotionLevels
        ? Object.fromEntries(Object.entries(serialized.characterEmotionLevels).map(([k, v]) => [k, { ...v }]))
        : {},
      characterReflections: serialized.characterReflections
        ? Object.fromEntries(Object.entries(serialized.characterReflections).map(([k, v]) => [k, v.map((r: any) => ({ ...r }))]))
        : {},
      characterGoalStatus: serialized.characterGoalStatus
        ? Object.fromEntries(Object.entries(serialized.characterGoalStatus).map(([k, v]) => [k, { ...v }]))
        : {},
      activeCharacterVariants: serialized.activeCharacterVariants
        ? { ...serialized.activeCharacterVariants }
        : {},
      appearedCharacters: serialized.appearedCharacters ? { ...serialized.appearedCharacters } : {},
      roleHolders: serialized.roleHolders ? { ...serialized.roleHolders } : {},
      // v0.9.45 — restore baseline snapshots and named bookmarks; default
      // to empty maps for older saves (forward-compat).
      initialMoods: serialized.initialMoods
        ? Object.fromEntries(Object.entries(serialized.initialMoods).map(([k, v]) => [k, { ...v }]))
        : {},
      initialEmotionLevels: serialized.initialEmotionLevels
        ? Object.fromEntries(Object.entries(serialized.initialEmotionLevels).map(([k, v]) => [k, { ...v }]))
        : {},
      initialSentiments: serialized.initialSentiments
        ? Object.fromEntries(Object.entries(serialized.initialSentiments).map(([k, v]) => [k, v.map((s: any) => ({ ...s }))]))
        : {},
      affectBookmarks: serialized.affectBookmarks
        ? Object.fromEntries(Object.entries(serialized.affectBookmarks).map(([name, snap]: [string, any]) => [
            name,
            {
              moods: Object.fromEntries(Object.entries(snap.moods || {}).map(([k, v]: [string, any]) => [k, { ...v }])),
              emotionLevels: Object.fromEntries(Object.entries(snap.emotionLevels || {}).map(([k, v]: [string, any]) => [k, { ...v }])),
              sentiments: Object.fromEntries(Object.entries(snap.sentiments || {}).map(([k, v]: [string, any]) => [k, (v as any[]).map((s: any) => ({ ...s }))])),
            },
          ]))
        : {},
      visitedBeats: new Set(serialized.visitedBeats),
      visitedChoices: new Set((serialized as any).visitedChoices || []),
      timers: Object.fromEntries(Object.entries(serialized.timers || {}).map(([k, t]) => [k, { ...t }])),
      fictionalTime: serialized.fictionalTime ? { ...serialized.fictionalTime } : undefined,
      geoPoints: serialized.geoPoints
        ? Object.fromEntries(Object.entries(serialized.geoPoints).map(([k, v]) => [k, (v as any[]).map((p: any) => ({ ...p }))]))
        : {},
    };

    // Restore history
    this.history = [...serialized.history];

    // Restore choice history (if available - may be missing in old saves)
    this.choiceHistory = serialized.choiceHistory
      ? serialized.choiceHistory.map(c => ({ ...c }))
      : [];
    this.conversations = Array.isArray(serialized.conversations)
      ? serialized.conversations.map(c => ({ ...c, lines: (c.lines || []).map(l => ({ ...l })) }))
      : [];
    this.conversationRevisits.clear();
    // A save from before snapshots: nothing was ever restored, so what
    // really happened is what is remembered.
    this.actualHistory = Array.isArray(serialized.actualHistory) ? [...serialized.actualHistory] : [...this.history];
    this.actualChoiceHistory = Array.isArray(serialized.actualChoiceHistory)
      ? serialized.actualChoiceHistory.map(c => ({ ...c }))
      : this.choiceHistory.map(c => ({ ...c }));
    this.rememberedConversations = clonePlain(
      Array.isArray(serialized.rememberedConversations) ? serialized.rememberedConversations : this.conversations,
    );
    this.snapshots = serialized.snapshots ? clonePlain(serialized.snapshots) : {};
    this.snapshotRestores = Array.isArray(serialized.snapshotRestores)
      ? serialized.snapshotRestores.map(r => ({ ...r, parts: [...(r.parts || [])] }))
      : [];

    // Restart any saved timers
    for (const [name, timer] of Object.entries(serialized.timers || {})) {
      if (timer.value > 0) {
        this.timerManager.startTimer(name, timer.value, timer.target, timer.total);
      }
    }

    this.emit('stateLoaded', { serialized });
  }

  /**
   * Get the current beat ID
   */
  getCurrentBeatId(): string {
    return this.state.currentBeatId;
  }

  /**
   * Set the current beat ID
   */
  setCurrentBeatId(beatId: string): void {
    this.state.currentBeatId = beatId;
    this.emit('beatChanged', { beatId });
  }

  /**
   * Get the beat history
   */
  getHistory(): string[] {
    return [...this.history];
  }
}
