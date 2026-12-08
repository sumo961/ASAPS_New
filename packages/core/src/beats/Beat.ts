import type {
  BeatConfig,
  Connection,
  Location,
  Transition,
  Sound,
  AnimationPath,
  BeatLook,
} from '../types';
import type { IRenderer } from '../types';

import { StoryContext } from '../engine/StoryContext';
import { resolveCharacter } from '../utils/characterRef';
import { normalizeTransition } from '../utils/transition';
import { isRoleRef, rolePlaceholderText } from '../engine/roles';

/**
 * Beat types whose defaultTarget can fire on a timer (defaultTargetDelay
 * seconds). Elsewhere a defaultTarget only acts as the exit when the beat
 * has no links at all. Shared by the runtime, the Inspector and the
 * flowchart so they agree on when the "auto-advance" link exists.
 */
export const DEFAULT_TARGET_TIMEOUT_TYPES: ReadonlySet<string> = new Set([
  'titleScreen', 'infoText', 'dialogTree', 'movementChoice', 'pickProp', 'hyperText', 'inputText', 'videoBeat',
  'freeLayout',
]);

/**
 * Settings every beat type has, which the Beat constructor also reads from
 * `parameters` (where generated stories put them). Not in any one beat
 * type's schema, so checks against the schema must accept them.
 */
export const BEAT_BASE_PARAMETERS: ReadonlySet<string> = new Set([
  'defaultTargetDelay', 'showTimer', 'node', 'slotIntent', 'spatialFit', 'slotAnimations', 'spatialAnimations',
  'animations', 'notes', 'speaker', 'characterRef', 'showSpeaker', 'timeDisplayMode', 'timeDisplayText',
  'overrideCountdownMeter', 'explainHuds', 'requires', 'requiresMode', 'textBoxBorder', 'look',
]);

/** Can this beat's defaultTarget ever fire? (on its timer, or as the only exit) */
export function defaultTargetIsLive(beat: {
  type: string; defaultTarget?: string; defaultTargetDelay?: number; connections?: Array<{ targetId?: string }>;
}): boolean {
  if (!beat.defaultTarget) return false;
  if (DEFAULT_TARGET_TIMEOUT_TYPES.has(beat.type) && (beat.defaultTargetDelay ?? 0) > 0) return true;
  return !(beat.connections ?? []).some((c) => c?.targetId);
}

export abstract class Beat {
  public id: string;
  public name: string;
  public type: string;
  public cluster?: string;
  public transition?: Transition;
  public sound?: Sound;
  public locations: Map<string, Location> = new Map();
  public connections: Connection[] = [];
  public defaultTarget?: string;
  public defaultTargetDelay?: number; // Timeout in seconds before auto-advancing to defaultTarget
  public showTimer?: boolean; // Whether to show countdown timer to user
  public x?: number;
  public y?: number;
  public node?: string; // Background image/node reference
  /**
   * Soft responsive layout intent for slot-mode beats (per-slot
   * preferredLines / anchor / gap). Visual-Editor managed. THE invariant:
   * this is a PARAM, never the legacy baked `locations[]` — a beat carrying
   * slotIntent and no locations[] stays responsive. Subclasses that are
   * slot-mode surface this in get/updateParameters; declared on the base so
   * the field + constructor read live in one place.
   */
  public slotIntent?: Record<string, any>;
  /**
   * Background fit for the beat's background image: 'cover' (fill, crop
   * edges) or 'contain' (show whole image, letterbox). Lives on the BASE
   * class because every visible beat can carry a background; the spatial
   * beat classes (titleScreen, movementChoice, pickProp, dialogTree)
   * re-declare and re-parse it themselves for their SpatialFlowView path,
   * while slot-mode beats rely on this base field + the base execute()
   * pushing it into renderer state.
   */
  public spatialFit?: 'contain' | 'cover';
  /**
   * Text-box border on this beat: 'show' or 'hide' overrides the project's
   * Text Box border (Settings → Text Box); unset follows the project.
   */
  public textBoxBorder?: 'show' | 'hide';
  /** This beat's own look over the project's (colours, text box, fonts); unset follows the project. */
  public look?: BeatLook;
  /**
   * Responsive motion intent (P3-anim). Per-slot enter/exit/emphasis (and
   * later spatial pan/zoom + hotspot reveal). DELIBERATELY a separate
   * field from `animations` (the legacy AnimationPath[] of pixel-keyframe
   * paths): the new model is INTENT against the slot's resolved box, not
   * coordinates over baked x/y. See project_responsive_layout_system
   * memory ("Responsive animation model — DESIGN SPEC").
   */
  public slotAnimations?: Record<string, any>;
  /**
   * P3-anim-6 — responsive motion intent for the SPATIAL layer (the
   * Phase-3 composite image). Sibling of `slotAnimations` which targets
   * the flow slots; the split mirrors SpatialFlowView's deliberate
   * data-layer separation (image vs. text+buttons) so they animate
   * independently. Only meaningful for spatial-mode beats; the field
   * exists on the base class so the persistence path is uniform.
   */
  public spatialAnimations?: Record<string, any>;
  public animations?: AnimationPath[]; // Path animations for elements (absolute mode)
  public notes?: string; // Author notes (not shown to player)
  public speaker: string; // Who speaks this beat's text (for TTS voice routing and optional display)
  /**
   * Optional Character.id reference for the speaker (Layer 2 of the rich-character roadmap).
   * When set and resolvable, takes precedence over `speaker` for everything that needs a
   * stable identity (TTS voice routing, dialog history per character, dossier building).
   * The free-text `speaker` remains for legacy / inline cases and as the display fallback
   * when no Character record is found.
   */
  public characterRef?: string;
  public showSpeaker: boolean | undefined; // undefined = inherit global, true = force show, false = force hide
  public timeDisplayMode?: 'fictionalTime' | 'manual' | 'none'; // Per-beat time display mode
  public timeDisplayText?: string; // Override Timer HUD text for this beat (manual mode)
  public overrideCountdownMeter?: boolean; // Override default countdown meter visibility on this beat
  /**
   * Annotate the screen HUDs when this beat is entered — the "overlay" form of
   * the explanation system (the standalone `explanation` beat is the other).
   * The host draws callouts over the real, packed HUD positions and makes the
   * beat inert until acknowledged, so the interactor can't click past the
   * explanation. Cross-cutting like timeDisplayMode / overrideCountdownMeter:
   * any beat type can carry it, so it lives on the base class.
   */
  public explainHuds?: boolean;
  /**
   * Level-2 analyzer annotation. Optional list of state requirements the path
   * analyzer will check when simulating. Not enforced by the engine.
   */
  public requires?: import('../types').StateRequirement[];
  /** How multiple requirements combine. Default 'all' (AND); 'any' means OR. */
  public requiresMode: 'all' | 'any' = 'all';
  public _version: number = 0; // Version counter incremented on parameter updates (for React change detection)

  constructor(config: BeatConfig) {
    this.id = config.id;
    this.name = config.name;
    this.type = config.type;
    this.cluster = config.cluster;
    this.transition = normalizeTransition(config.transition);
    this.sound = config.sound;
    this.defaultTarget = config.defaultTarget;
    // Keep BEAT_BASE_PARAMETERS in step with the parameters read here.
    this.defaultTargetDelay = (config as any).defaultTargetDelay || (config.parameters as any)?.defaultTargetDelay;
    this.showTimer = (config as any).showTimer || (config.parameters as any)?.showTimer;
    this.node = (config as any).node || (config.parameters as any)?.node;
    this.slotIntent = (config.parameters as any)?.slotIntent ?? (config as any).slotIntent;
    {
      const fit = (config as any).spatialFit ?? (config.parameters as any)?.spatialFit;
      this.spatialFit = fit === 'contain' || fit === 'cover' ? fit : undefined;
    }
    {
      const border = (config as any).textBoxBorder ?? (config.parameters as any)?.textBoxBorder;
      this.textBoxBorder = border === 'show' || border === 'hide' ? border : undefined;
    }
    {
      const look = (config as any).look ?? (config.parameters as any)?.look;
      this.look = look && typeof look === 'object' && !Array.isArray(look) ? look : undefined;
    }
    this.slotAnimations = (config.parameters as any)?.slotAnimations ?? (config as any).slotAnimations;
    this.spatialAnimations = (config.parameters as any)?.spatialAnimations ?? (config as any).spatialAnimations;
    this.animations = (config as any).animations || (config.parameters as any)?.animations;
    this.notes = config.notes || (config.parameters as any)?.notes;
    this.speaker = (config as any).speaker || (config.parameters as any)?.speaker || '';
    this.characterRef = (config as any).characterRef || (config.parameters as any)?.characterRef || undefined;
    this.showSpeaker = (config as any).showSpeaker ?? (config.parameters as any)?.showSpeaker ?? undefined;
    this.timeDisplayMode = (config as any).timeDisplayMode || (config.parameters as any)?.timeDisplayMode;
    this.timeDisplayText = (config as any).timeDisplayText || (config.parameters as any)?.timeDisplayText;
    this.overrideCountdownMeter = (config as any).overrideCountdownMeter || (config.parameters as any)?.overrideCountdownMeter;
    this.explainHuds = (config as any).explainHuds ?? (config.parameters as any)?.explainHuds;
    this.requires = (config as any).requires || (config.parameters as any)?.requires;
    this.requiresMode = (config as any).requiresMode
      || (config.parameters as any)?.requiresMode
      || 'all';
    this.x = config.x;
    this.y = config.y;

    // Initialize connections from config
    if (config.connections && Array.isArray(config.connections)) {
      this.connections = config.connections;
    }

    // The Inspector's link picker used to copy its choice into defaultTarget.
    // With no delay and an unconditional link to the same beat that copy can
    // never fire (no timer; the link wins) — drop it so the flowchart does
    // not draw a phantom second link. A real default target (other beat, or
    // a delay) is kept: it can be a second link.
    if (this.defaultTarget && !(this.defaultTargetDelay && this.defaultTargetDelay > 0)
      && this.connections.some((c) => c.targetId === this.defaultTarget && !c.condition)) {
      this.defaultTarget = undefined;
    }

    if (config.locations) {
      config.locations.forEach(loc => {
        this.locations.set(loc.name, loc);
      });
    }
  }

  /**
   * Take the settings every beat has (BEAT_BASE_PARAMETERS) from a
   * parameters object, as the constructor does. For a beat created empty and
   * then filled with updateParameters — a generated story's beats — where
   * the subclass ignores them. Values already on the beat win.
   */
  adoptBaseParameters(params: Record<string, any> | undefined): void {
    if (!params) return;
    const self = this as any;
    for (const key of BEAT_BASE_PARAMETERS) {
      const value = params[key];
      if (value === undefined || value === null) continue;
      if (key === 'spatialFit' && value !== 'contain' && value !== 'cover') continue;
      if (key === 'textBoxBorder' && value !== 'show' && value !== 'hide') continue;
      if (key === 'look' && (typeof value !== 'object' || Array.isArray(value))) continue;
      if (key === 'requiresMode') {
        if (value === 'any' || value === 'all') this.requiresMode = value;
        continue;
      }
      if (self[key] === undefined || (key === 'speaker' && self[key] === '')) self[key] = value;
    }
  }

  abstract getParameters(): Record<string, any>;
  abstract updateParameters(params: Record<string, any>): void;

  /**
   * The player took a choice the author hasn't linked to a beat yet
   * (2026-10-29, class feedback: "If you press a player choice that's not
   * connected to a beat, the program stops letting you click"). The run
   * used to end there with the choices still on screen, all dead. Now
   * nothing happens and the choices stay; the Preview names the choice
   * (renderer state 'unlinkedChoice').
   *
   * A renderer that answers without a person — a test's mock, an automatic
   * playthrough — would pick the same choice again at once and loop for
   * ever (it filled the CI runner's memory). After UNLINKED_REPEAT_LIMIT
   * unlinked picks in a row the beat ends as it used to; no player clicks
   * a dead button that often.
   */
  static readonly UNLINKED_REPEAT_LIMIT = 100;

  protected unlinkedChoice(renderer: IRenderer, choiceText: string | undefined): void {
    console.warn(`[Beat ${this.id}] Choice "${choiceText ?? ''}" is not linked to a beat — staying on "${this.name || this.id}".`);
    renderer.setState('unlinkedChoice', { beatId: this.id, beatName: this.name, choiceText: choiceText ?? '' });
  }

  async execute(context: StoryContext, renderer: IRenderer): Promise<string | null> {
    try {
      // Gate check: evaluate declared requirements before any side effects.
      // If a requirement fails and declares a fallbackTarget, redirect there
      // without rendering or marking this beat visited. Requirements with no
      // fallbackTarget behave as pure annotations and only log a warning.
      const gateResult = this.checkRequirementsGate(context);
      if (gateResult.redirect) {
        console.log(
          `[Beat ${this.id}] Requirement unmet — redirecting to "${gateResult.redirect}" (${gateResult.reason}).`
        );
        return gateResult.redirect;
      }
      if (gateResult.warnings.length > 0) {
        for (const w of gateResult.warnings) {
          console.warn(`[Beat ${this.id}] Requirement unmet (no fallbackTarget declared): ${w}`);
        }
      }

      // Notify renderer of current beat info at the START of execution
      renderer.setState('currentBeatInfo', {
        id: this.id,
        name: this.name,
        type: this.type,
      });

      // Set speaker info in renderer state for TTS routing and display.
      // A speaker LINKED to a character (characterRef) shows the character's
      // current name — the stored speaker text is only a copy taken when the
      // link was made, and it went stale when the character was renamed
      // (UX-Eval B12). Free-text speakers show exactly what the author typed.
      renderer.setState('beatSpeaker', Beat.linkedSpeakerName(this.characterRef, this.speaker, context));
      // The player meets whoever this beat features (HUD reveal on appearance).
      for (const ref of Beat.featuredCharacterRefs(this)) context.markCharacterAppeared(this.processText(ref, context));
      renderer.setState('showSpeaker', this.showSpeaker);

      // Background fit for this beat's background image. Always set —
      // including undefined — so a fit chosen on one beat can't leak into
      // the next (the spatial beat classes also set it in their own
      // performAction; same value, harmless).
      renderer.setState('spatialFit', this.spatialFit);
      // Same rule: always set, so one beat's border choice can't leak on.
      renderer.setState('textBoxBorder', this.textBoxBorder);
      renderer.setState('beatLook', this.look);

      // Fixed-frame island (decision C, 2026-08-31): a beat whose
      // parameters carry fixedFrame keeps its authored aspect on
      // cover-mode players (letterboxed instead of cropped). Set on
      // EVERY beat — including false — so one island can't leak its
      // letterboxing into the next beat (the spatialFit rule).
      renderer.setState('fixedFrame', !!(this.getParameters() as any)?.fixedFrame);

      // Set animations in renderer state for path animations
      if (this.animations && this.animations.length > 0) {
        console.log(`[Beat.execute] Setting animations in renderer state:`, this.animations.length, this.animations);
        renderer.setState('animations', this.animations);
      } else {
        console.log(`[Beat.execute] No animations for beat ${this.id}`);
        renderer.setState('animations', undefined);
      }

      // Push slotIntent + slotAnimations to renderer state so the slot/
      // spatial render paths (SlotFlowView, SpatialFlowView) see the
      // author's anchor + motion intent for THIS beat. Without this, the
      // VE preview reads from beat.slotIntent directly while the
      // runtime reads getState('slotIntent') which stays undefined —
      // anchors set via the custom-template 3×3 picker are honored in
      // the editor but ignored at runtime. Reset to undefined on every
      // beat so a prior beat's intent doesn't leak into one that has
      // none of its own.
      renderer.setState('slotIntent', this.slotIntent);
      renderer.setState('slotAnimations', this.slotAnimations);

      // Prepare transition (set hidden state) BEFORE rendering
      if (this.transition && renderer.prepareTransition) {
        renderer.prepareTransition(this.transition);
      }

      await this.onEnter(context, renderer);

      // Apply transition (animate to visible) AFTER rendering
      if (this.transition) {
        await renderer.applyTransition(this.transition);
      }

      // Handle cluster sound - look up cluster and play its ambient sound
      // This will only change the cluster sound if entering a different cluster
      if (renderer.playClusterSound) {
        const story = context.getStory();
        if (story && this.cluster) {
          const clusters = story.getClusters();
          const cluster = clusters.find(c => c.id === this.cluster || c.name === this.cluster);
          if (cluster?.sound) {
            await renderer.playClusterSound(cluster.id, cluster.sound);
          } else {
            // Beat is in a cluster without sound - keep current cluster sound
            // (AudioManager will detect same clusterId and skip)
            await renderer.playClusterSound(cluster?.id ?? null, null);
          }
        } else {
          // Beat is not in a cluster - stop cluster sound
          await renderer.playClusterSound(null, null);
        }
      }

      // Play beat-level sound (automatically stops previous beat sound)
      if (this.sound) {
        await renderer.playSound(this.sound);
      }

      // Pass locations to renderer
      const locations = Array.from(this.locations.values());
      if (locations.length > 0) {
        renderer.setState('currentBeatLocations', locations);
      }

      // Handle background node with improved lookup
      if (this.node) {
        console.log(`[Beat ${this.id}] Looking up background node: ${this.node}`);
        const story = context.getStory();
        
        if (story) {
          const environment = story.getEnvironment();
          console.log('[Beat] Environment structure:', environment);
          
          // Try multiple lookup paths for compatibility
          let backgroundUrl: string | null = null;
          
          // Path 1: environment.nodes array (new structure)
          if (environment?.nodes && Array.isArray(environment.nodes)) {
            const nodeData = environment.nodes.find((n: any) => n.id === this.node);
            if (nodeData?.url) {
              backgroundUrl = nodeData.url;
              console.log(`[Beat] Found background in nodes array: ${backgroundUrl}`);
            } else if (nodeData?.src) {
              backgroundUrl = nodeData.src;
              console.log(`[Beat] Found background (src format) in nodes array: ${backgroundUrl}`);
            }
          }
          
          // Path 2: Direct environment properties (possible alternative structure)
          if (!backgroundUrl && environment?.[this.node]) {
            const nodeData = environment[this.node];
            if (typeof nodeData === 'string') {
              backgroundUrl = nodeData;
            } else if (nodeData?.src) {
              backgroundUrl = nodeData.src;
            }
            if (backgroundUrl) {
              console.log(`[Beat] Found background in direct property: ${backgroundUrl}`);
            }
          }
          
          // Path 3: Check if node is already a URL
          if (!backgroundUrl && this.node.startsWith('http')) {
            backgroundUrl = this.node;
            console.log(`[Beat] Using node as direct URL: ${backgroundUrl}`);
          }
          
          if (backgroundUrl) {
            renderer.setState('backgroundAssetUrl', backgroundUrl);
            console.log(`[Beat] Set background URL: ${backgroundUrl}`);
          } else {
            console.warn(`[Beat] Could not find background for node: ${this.node}`);
            console.warn('[Beat] Environment:', JSON.stringify(environment, null, 2));
            renderer.setState('backgroundAssetUrl', null);
          }
        } else {
          console.warn('[Beat] No story available in context');
          renderer.setState('backgroundAssetUrl', null);
        }
      } else {
        // No node specified, clear background
        // CRITICAL: Clear BOTH backgroundAssetUrl AND backgroundAssetId to prevent
        // previous beat's background from persisting
        renderer.setState('backgroundAssetUrl', null);
        renderer.setState('backgroundAssetId', null);
      }

      // Always set backgroundAssetId centrally so individual beats don't need to
      // This ensures the background is cleared when a beat doesn't have one
      renderer.setState('backgroundAssetId', this.node || null);
      // Character states set by dialog lines ("angry") last for that
      // conversation only; every beat starts from the authored states.
      renderer.setState('speakerStates', undefined);
      
      // Prefetch: while the user reads/interacts with this beat, start generating
      // content for any connected AI beats in the background
      this.prefetchConnectedBeats(context, renderer);

      const nextBeatId = await this.performAction(context, renderer);

      this.applyTakenLinkEffects(nextBeatId, context);

      await this.onExit(context, renderer);
      
      context.markBeatVisited(this.id);
      
      return nextBeatId;
    } catch (error) {
      console.error(`Error executing beat ${this.id}:`, error);
      throw error;
    }
  }

  protected abstract performAction(
    context: StoryContext, 
    renderer: IRenderer
  ): Promise<string | null>;

  protected async onEnter(context: StoryContext, renderer: IRenderer): Promise<void> {
    console.log(`Entering beat: ${this.name} (${this.id})`);

    // Start default target timer only for visible beats with user interaction
    // Excluded: durScreen (has own timer), logic beats (instant), endScreen (no timeout needed)
    const supportsDefaultTargetTimeout = DEFAULT_TARGET_TIMEOUT_TYPES.has(this.type);

    if (supportsDefaultTargetTimeout && this.defaultTarget && this.defaultTargetDelay && this.defaultTargetDelay > 0) {
      const timerManager = context.getTimerManager();
      const timerName = `defaultTarget_${this.id}`;

      console.log(`[Beat ${this.id}] Starting default target timer: ${timerName} for ${this.defaultTargetDelay}s → ${this.defaultTarget}`);

      // Note: showTimer support would need to be added to TimerManager.startTimer signature
      timerManager.startTimer(timerName, this.defaultTargetDelay, this.defaultTarget);
    }
  }

  protected async onExit(context: StoryContext, renderer: IRenderer): Promise<void> {
    console.log(`Exiting beat: ${this.name} (${this.id})`);

    // Stop the beat sound when leaving the beat
    if (renderer.stopBeatSound) {
      renderer.stopBeatSound();
    }

    // Cancel default target timer if it exists
    if (this.defaultTarget) {
      const timerManager = context.getTimerManager();
      const timerName = `defaultTarget_${this.id}`;

      // Stop the timer to prevent it from firing after user makes a choice
      timerManager.stopTimer(timerName);
      console.log(`[Beat ${this.id}] Stopped default target timer: ${timerName}`);
    }
  }

  /**
   * Evaluate declared `requires[]` against the current context.
   *
   * `requiresMode === 'all'` (default): beat is gated if ANY requirement fails
   * — redirect to the first failing one's fallbackTarget.
   * `requiresMode === 'any'`: beat is gated only if EVERY requirement fails
   * — redirect to the first failing one's fallbackTarget (representative of
   * the unsatisfied set).
   *
   * Requirements without a fallbackTarget behave as annotations: they surface
   * as `warnings` so the engine logs them but don't block progression.
   */
  protected checkRequirementsGate(
    context: StoryContext,
  ): { redirect: string | null; reason: string; warnings: string[] } {
    const warnings: string[] = [];
    if (!this.requires || this.requires.length === 0) {
      return { redirect: null, reason: '', warnings };
    }

    const evals = this.requires.map(req => {
      let satisfied = false;
      try {
        satisfied = context.checkCondition(req.condition);
      } catch (err) {
        console.warn(`[Beat ${this.id}] Failed to evaluate requirement:`, err);
        satisfied = true; // fail-open — don't trap players on evaluator bugs
      }
      return { req, satisfied };
    });

    if (this.requiresMode === 'any') {
      // OR semantics: pass if any is satisfied.
      if (evals.some(e => e.satisfied)) {
        return { redirect: null, reason: '', warnings };
      }
      // All failed — pick the first failure with a fallbackTarget.
      for (const { req } of evals) {
        const label = req.explanation || 'declared prerequisite';
        if (req.fallbackTarget) {
          return { redirect: req.fallbackTarget, reason: `any-of: ${label}`, warnings };
        }
        warnings.push(label);
      }
      return { redirect: null, reason: '', warnings };
    }

    // AND semantics (default): first failure wins.
    for (const { req, satisfied } of evals) {
      if (satisfied) continue;
      const label = req.explanation || 'declared prerequisite';
      if (req.fallbackTarget) {
        return { redirect: req.fallbackTarget, reason: label, warnings };
      }
      warnings.push(label);
    }
    return { redirect: null, reason: '', warnings };
  }

  private static readonly PREFETCHABLE_TYPES = new Set([
    'aiInfoText', 'aiDurScreen', 'aiDialogTree', 'aiConversation', 'aiSummary', 'onlineContent',
  ]);

  /**
   * Fire-and-forget prefetch of AI content for connected beats.
   * Called at the start of execute(), so API calls run while the user
   * reads/interacts with the current beat.
   */
  private prefetchConnectedBeats(context: StoryContext, renderer: IRenderer): void {
    try {
      const story = context.getStory();
      // Collect unique target beat IDs from connections + defaultTarget
      const targetIds = new Set<string>();
      for (const conn of this.connections) {
        if (conn.targetId) targetIds.add(conn.targetId);
      }
      if (this.defaultTarget) targetIds.add(this.defaultTarget);

      for (const targetId of targetIds) {
        const targetBeat = story.getBeat(targetId);
        if (!targetBeat || !Beat.PREFETCHABLE_TYPES.has(targetBeat.type)) continue;

        const prefetchable = targetBeat as Beat & { prefetch?: (ctx: StoryContext, r: IRenderer) => Promise<void> };
        if (typeof prefetchable.prefetch !== 'function') continue;

        console.log(`[Beat ${this.id}] Prefetching connected AI beat: ${targetId} (${targetBeat.type})`);
        prefetchable.prefetch(context, renderer).catch(() => {
          // Non-fatal — will retry on execute
        });
      }
    } catch {
      // Never let prefetch errors affect the current beat
    }
  }

  addConnection(connection: Connection): void {
    if (!this.hasConnection(connection.targetId, connection.label)) {
      this.connections.push(connection);
    }
  }

  clearConnections(): void {
    this.connections = [];
  }

  removeConnection(targetId: string, label?: string): void {
    this.connections = this.connections.filter(c => 
      !(c.targetId === targetId && (!label || c.label === label))
    );
  }

  replaceConnections(newConnections: Connection[]): void {
    this.connections = [...newConnections];
  }

  hasConnection(targetId: string, label?: string): boolean {
    return this.connections.some(c => 
      c.targetId === targetId && (!label || c.label === label)
    );
  }

  getConnections(): Connection[] {
    // Safety check: ensure connections is an array
    if (!this.connections || !Array.isArray(this.connections)) {
      console.warn(`[Beat ${this.id}] connections is not an array, initializing to empty array`);
      this.connections = [];
    }
    return [...this.connections];
  }

  getConnectionsForEdit(): Connection[] {
    return this.connections;
  }

  getNextBeat(context: StoryContext): string | null {
    console.log(`[Beat.getNextBeat] ${this.id} (${this.type}): connections=${this.connections?.length || 0}, defaultTarget=${this.defaultTarget}`);
    if (this.connections && this.connections.length > 0) {
      console.log(`[Beat.getNextBeat] ${this.id} connections:`, this.connections.map(c => ({ target: c.targetId, label: c.label, hasCondition: !!c.condition })));
    }

    // First check conditional connections
    for (const connection of this.connections) {
      if (connection.condition && context.checkCondition(connection.condition)) {
        console.log(`[Beat.getNextBeat] ${this.id}: Using conditional connection → ${connection.targetId}`);
        return connection.targetId;
      }
    }

    // Then check unconditional connections (user button clicks should use these)
    const unconditional = this.connections.find(c => !c.condition);
    if (unconditional) {
      console.log(`[Beat.getNextBeat] ${this.id}: Using unconditional connection → ${unconditional.targetId}`);
      return unconditional.targetId;
    }

    // Only use defaultTarget as fallback when there are NO connections
    // Note: Timer expiry handles defaultTarget directly via timerExpired event,
    // so this is mainly for beats with no explicit connections
    if (this.defaultTarget) {
      console.log(`[Beat.getNextBeat] ${this.id}: Falling back to defaultTarget → ${this.defaultTarget}`);
      return this.defaultTarget;
    }

    console.log(`[Beat.getNextBeat] ${this.id}: No next beat found`);
    return null;
  }

  /**
   * Process text with variable interpolation
   * Supports two syntaxes:
   * - $variableName$ (legacy ASML format)
   * - ${variableName} (modern format)
   *
   * Examples:
   * - "Hello $userName$!" -> "Hello John!"
   * - "You are ${role}!" -> "You are wizard!"
   */
  protected processText(text: string, context: StoryContext): string {
    if (!text) return text;

    // A speaker field holding just '@confidant' names the role's holder.
    const whole = /^\s*@([A-Za-z0-9_-]+)\s*$/.exec(text);
    if (whole && typeof (context as any).getMergedCharacter === 'function') {
      const name = rolePlaceholderText((context as any).getMergedCharacter('@' + whole[1]), 'name');
      if (name) return name;
    }

    // A placeholder names a variable or a counter — authors write "Time
    // left: ${Clock}" without caring which store Clock lives in, and
    // counters used to show up literally. Variables win on a name clash
    // (the long-standing behaviour).
    const valueOf = (name: string): unknown => {
      const v = context.getVariable(name);
      if (v !== undefined && v !== null) return v;
      const c = context as { counterForText?: (n: string) => number | undefined; hasCounter?: (n: string) => boolean; getCounter?: (n: string) => number };
      // A story counter nothing has changed yet shows its start (0), as a
      // condition reads it; a name no beat uses stays as written.
      if (typeof c.counterForText === 'function') return c.counterForText(name);
      if (typeof c.hasCounter === 'function' && c.hasCounter(name) && typeof c.getCounter === 'function') {
        return c.getCounter(name);
      }
      return undefined;
    };
    const sub = (match: string, name: string) => {
      const value = valueOf(name.trim());
      return value !== undefined && value !== null ? String(value) : match;
    };

    // ${@confidant} / ${@confidant.name} / ${@confidant.they} — whoever holds
    // the cast role now (docs/Character-Roles-Design.md). An unknown role or
    // key stays visible so the author sees it.
    text = text.replace(/\$\{\s*@([A-Za-z0-9_-]+)(?:\.([A-Za-z]+))?\s*\}/g, (match, role: string, key?: string) => {
      const holder = typeof (context as any).getMergedCharacter === 'function'
        ? (context as any).getMergedCharacter('@' + role)
        : undefined;
      return rolePlaceholderText(holder, key) ?? match;
    });
    // ${name} — the documented form
    text = text.replace(/\$\{([^}]+)\}/g, sub);
    // $name$ (legacy)
    text = text.replace(/\$([a-zA-Z_][a-zA-Z0-9_]*)\$/g, sub);
    // {name} (AI-generated content often uses this). Only replaced when the
    // name resolves, so unrelated braces are left alone.
    text = text.replace(/\{([a-zA-Z_][a-zA-Z0-9_]*)\}/g, sub);

    return text;
  }

  /**
   * Character references this beat puts in front of the player: its speaker
   * (linked or free text), a linked characterRef, an AI conversation partner
   * (npcName) and characters placed on stage. Dialog-tree node speakers are
   * marked as each node shows (DialogTreeBeat). Unresolvable refs (a
   * narrator, "You") are ignored by the caller.
   */
  static featuredCharacterRefs(beat: Beat): string[] {
    const refs: string[] = [];
    const params: any = beat.getParameters?.() ?? {};
    for (const r of [beat.characterRef, beat.speaker, params.characterRef, params.npcName]) {
      if (typeof r === 'string' && r.trim()) refs.push(r.trim());
    }
    beat.locations?.forEach((loc: any) => {
      if (loc?.kind === 'character' && typeof loc.characterId === 'string' && loc.characterId) refs.push(loc.characterId);
    });
    return refs;
  }

  /**
   * Display name for a speaker site: the linked character's CURRENT name
   * (variant-merged, displayName before name) when `characterRef` resolves
   * to a defined character, else the stored free-text speaker unchanged.
   * Shared by Beat.execute and DialogTreeBeat's per-node speakers.
   */
  static linkedSpeakerName(
    characterRef: string | undefined,
    storedSpeaker: string | undefined,
    context: { getMergedCharacter?: (ref: string) => any } | null | undefined,
  ): string {
    // A speaker typed as '@confidant' is a role reference too.
    const ref = characterRef || (isRoleRef(storedSpeaker) ? storedSpeaker : undefined);
    if (ref && context && typeof context.getMergedCharacter === 'function') {
      const ch = context.getMergedCharacter(ref);
      const name = ch && (ch.displayName || ch.name);
      if (typeof name === 'string' && name) return name;
    }
    return storedSpeaker || '';
  }

  /**
   * Resolve this beat's speaker against a list of defined characters.
   *
   * Priority: `characterRef` (when set and resolvable) → matches a Character by name
   * (case-insensitive) on the free-text `speaker` → free-text fallback. Returns:
   *   - `id`:         canonical Character.id, or null if no match
   *   - `name`:       display name to show (the resolved Character.displayName/name,
   *                   or the free-text speaker if there's no match)
   *   - `character`:  the full Character record when matched, else null
   *
   * Renderers and TTS routing should call this rather than reading `this.speaker`
   * directly, so dialog beats that point at a defined Character get a stable
   * identity even when the free-text speaker drifts.
   */
  getResolvedSpeaker<C extends { id: string; name?: string; displayName?: string }>(
    characters: ReadonlyArray<C> | null | undefined,
  ): { id: string | null; name: string; character: C | null } {
    // Prefer the explicit ref, fall back to matching the free-text speaker.
    const resolved = this.characterRef
      ? resolveCharacter(this.characterRef, characters)
      : resolveCharacter(this.speaker, characters);
    if (resolved) {
      return {
        id: resolved.id,
        name: resolved.displayName || resolved.name || resolved.id,
        character: resolved,
      };
    }
    return {
      id: null,
      name: this.speaker || '',
      character: null,
    };
  }

  /**
   * Apply the effects of the stored link the story is leaving by. Several
   * links to the same beat: the first whose condition holds, else the first
   * unconditional one. Only STORED links (this.connections) — links derived
   * from choices/props/dialog carry effects on the option itself, applied
   * by that beat, so nothing fires twice.
   */
  protected applyTakenLinkEffects(nextBeatId: string | null, context: StoryContext): void {
    if (!nextBeatId || !Array.isArray(this.connections)) return;
    const candidates = this.connections.filter((c) => c?.targetId === nextBeatId);
    if (candidates.length === 0) return;
    const taken = candidates.find((c) => c.condition && context.checkCondition(c.condition))
      ?? candidates.find((c) => !c.condition)
      ?? candidates[0];
    if (!Array.isArray(taken.effects) || taken.effects.length === 0) return;
    for (const effect of taken.effects) {
      try {
        context.applyEffect(effect);
      } catch (err) {
        console.warn(`[Beat ${this.id}] Link effect failed:`, effect, err);
      }
    }
  }

  toJSON(): any {
    // IMPORTANT: Use this.connections directly, NOT getConnections()
    // getConnections() may include derived connections (e.g., from dialogTree choices)
    // which should be re-derived on load, not stored and accumulated.
    // For beats like movementChoice, pickProp, etc., connections are defined in
    // the choices/props arrays within parameters, not in the connections array.
    // Storing derived connections causes duplication on each save/load cycle.
    const storedConnections = [...this.connections];

    // Merge beat-type-specific parameters with base beat properties like animations
    const parameters = {
      ...this.getParameters(),
      // Include animations in parameters so they're preserved during serialization
      ...(this.animations && this.animations.length > 0 ? { animations: this.animations } : {}),
      // Background fit is a base-class field (slot beats' getParameters
      // don't know it) — persist it here so it round-trips for every type.
      ...(this.spatialFit === 'contain' || this.spatialFit === 'cover'
        ? { spatialFit: this.spatialFit }
        : {}),
      ...(this.textBoxBorder === 'show' || this.textBoxBorder === 'hide'
        ? { textBoxBorder: this.textBoxBorder }
        : {}),
      ...(this.look && Object.keys(this.look).length > 0 ? { look: this.look } : {}),
    };

    const json = {
      id: this.id,
      name: this.name,
      type: this.type,
      cluster: this.cluster,
      transition: this.transition,
      sound: this.sound,
      locations: Array.from(this.locations.values()),
      connections: storedConnections,
      defaultTarget: this.defaultTarget,
      defaultTargetDelay: this.defaultTargetDelay,
      showTimer: this.showTimer,
      x: this.x,
      y: this.y,
      node: this.node,
      notes: this.notes,
      speaker: this.speaker || undefined,
      characterRef: this.characterRef || undefined,
      showSpeaker: this.showSpeaker != null ? this.showSpeaker : undefined,
      timeDisplayMode: this.timeDisplayMode,
      timeDisplayText: this.timeDisplayText,
      overrideCountdownMeter: this.overrideCountdownMeter,
      explainHuds: this.explainHuds,
      // Persist state requirements as a top-level field (the constructor also
      // accepts them nested under parameters for backwards compatibility).
      ...(this.requires && this.requires.length > 0 ? { requires: this.requires } : {}),
      // Only persist requiresMode when it's non-default to keep JSON clean.
      ...(this.requiresMode && this.requiresMode !== 'all' ? { requiresMode: this.requiresMode } : {}),
      parameters: parameters
    };
    return json;
  }
}
