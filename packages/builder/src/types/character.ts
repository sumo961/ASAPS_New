/**
 * Character System Types
 * Defines the data model for characters in ASPS stories
 */

import type { CounterSource, CounterBand } from '@asaps/core';

// Re-exported so the editor and renderer can import binding types from the
// same place as the rest of the character model.
export type { CounterSource, CounterBand };

export interface Character {
  id: string;
  name: string;
  displayName: string;
  role: 'player' | 'npc' | 'companion';
  /**
   * Pronouns for ${@role.they}-style placeholders when this character holds
   * a cast role: 'she' | 'he' | 'they', or a custom set (missing forms fall
   * back to they/them). Absent ⇒ they/them.
   */
  pronouns?: 'she' | 'he' | 'they' | Partial<Record<'they' | 'them' | 'their' | 'theirs' | 'themself' | 'is' | 'has' | 'was', string>>;
  /**
   * Speaks in the player's head, not out loud (an inner critic, a second
   * thought). Dialog lines show as thoughts — dashed box, italic, "inner
   * voice" tag — and stack under the line being answered until the player
   * replies (core beats/dialogExchange).
   */
  innerVoice?: boolean;
  
  // Visual Configuration
  visual: {
    type: 'static' | 'sprite';
    defaultImage?: string;  // URL for static characters (blob URL for display)
    defaultAssetId?: string; // Asset ID for persistence (resolves to URL after reload)
    spriteSheet?: {
      url: string;
      assetId?: string;    // Asset ID for persistence (resolves to URL after reload)
      frameWidth: number;
      frameHeight: number;
      imageWidth?: number;  // Full sprite sheet image width (for frame position calculation)
      imageHeight?: number; // Full sprite sheet image height
      animations: SpriteAnimation[];
    };
  };

  // Speaker Portrait (face/head image for dialog display)
  portrait?: {
    image?: string;      // Blob URL for display
    assetId?: string;    // Asset ID for persistence
  };

  // Character States
  states: CharacterState[];
  defaultState: string;
  
  // Game Variables
  counters: CharacterCounter[];
  inventory: InventoryItem[];

  // Authored initial affect — seeded into the runtime when the story starts.
  // Both fields are optional; characters without affect spec start at neutral
  // mood and zero sentiments. Step 4 of the rich-character roadmap.
  /** Initial 2D mood at story start (each axis ∈ [-1, 1], runtime clamps). */
  initialMood?: { valence: number; arousal: number };
  /** Initial directed sentiments at story start. */
  initialSentiments?: Array<{
    /** Entity the sentiment is directed at — Character.id, item name, beat id, or any author tag. */
    toEntityRef: string;
    /** Emotion label — free text (e.g. trust, fear, anger, joy, pride, shame). */
    emotion: string;
    /** Strength ∈ [-1, 1]. Negative = opposite of the named emotion. */
    strength: number;
  }>;

  /**
   * Personality traits — Step 6. Static, author-set keyed bag in [0, 1].
   * Default schema is Big Five (openness, conscientiousness, extraversion,
   * agreeableness, neuroticism). Authors can rename / extend. Traits never
   * gate choices on their own — they modulate emotion deltas at runtime
   * via the project's TraitModulationProfile.
   */
  traits?: Record<string, number>;

  /**
   * Step 7 — dossier policy. Controls how the character's LLM dossier is
   * assembled at runtime:
   *   'reAnchor'   — Mode A (default). Rebuild dossier from structured
   *                  state every turn. The NPC cannot drift away from
   *                  who they are; reflections are not surfaced.
   *   'reflection' — Mode B. Append accumulated reflection memory to the
   *                  dossier so the LLM sees recent felt-experience.
   *                  The character is allowed to grow over the session.
   * Optional — characters that omit this field default to 'reAnchor'.
   */
  dossierPolicy?: 'reAnchor' | 'reflection';

  /**
   * Step 8 — authored goals. Each entry is static authoring data; the
   * runtime tracks status (open / met / failed / abandoned) separately on
   * StoryContext. Optional satisfaction predicate is a Condition the
   * runtime re-evaluates each beat-enter and uses to flip status to 'met'.
   * Drives the GAMYGDALA-style emotion firings and the dossier "Pursuing:"
   * block.
   */
  goals?: Array<{
    id: string;
    name: string;
    description?: string;
    priority?: number;
    satisfaction?: import('@asaps/core').Condition;
  }>;

  /**
   * Variants — alternate personality / visual profiles for the same
   * character. Each variant is a *partial overlay* on the base: any field
   * the variant defines replaces the base value when that variant is
   * active. Use cases:
   *   - Two Alexes for a coming-out story (introvert / extrovert) sharing
   *     the same beats.
   *   - "Play as a man or a woman" — one Player character with two
   *     variants differing in displayName + portrait + traits.
   *
   * Variants are *exclusive* and *chosen at story-start* (either via a
   * `setCharacterVariant` effect on a player-facing choice, or via the
   * `defaultVariantId` field below). Switching mid-story is not
   * recommended — it would discard accumulated mood / sentiments from
   * the previous variant.
   *
   * The character keeps one stable `id` regardless of active variant —
   * all beats that reference the character keep working without
   * duplication. Only the affect / persona slice swaps.
   */
  variants?: CharacterVariant[];
  /**
   * Variant id that becomes active at story-start when no
   * `setCharacterVariant` effect has fired yet. Optional — when omitted,
   * the base character (no overlay) is used until a variant is chosen.
   */
  defaultVariantId?: string;
  /**
   * How the story-start variant is chosen when no `setCharacterVariant`
   * effect has fired yet:
   *   - 'fixed' (default / omitted): use `defaultVariantId`, or the base
   *     character when that is unset.
   *   - 'random': draw uniformly from `variants` on every story start —
   *     restarts re-draw, so replays meet a different disposition
   *     (rehearsal variety). An authored setCharacterVariant effect
   *     still overrides the draw.
   */
  variantSelectionPolicy?: 'fixed' | 'random';

  /**
   * An ending's Restart (End Screen / AI Summary) keeps the variant in play
   * instead of making the story-start choice again — a persona the player
   * picked stays theirs across replays. A host restart still starts fresh.
   */
  keepVariantOnRestart?: boolean;

  /**
   * When this character's HUDs (meter frame, mood frame, inventory) appear
   * at runtime.
   *   - 'onAppearance': once the player meets them — a beat or dialog node
   *     featuring them (speaker / linked character, placed on stage, AI
   *     conversation partner) has run. Default for every role but 'player'.
   *   - 'fromStart': from the first beat after the title. Default for the
   *     player's own character.
   *   - 'onVariantChosen': once a variant is chosen (setCharacterVariant)
   *     or drawn at random — for "the player picks a persona" stories.
   */
  hudReveal?: 'onAppearance' | 'fromStart' | 'onVariantChosen';

  // Metadata
  description?: string;
  tags?: string[];
  color?: string; // Theme color for UI
  createdAt: string;
  updatedAt: string;

  // Translated display names per language code (e.g., { de: { displayName: 'Rot' } })
  translations?: Record<string, { displayName: string }>;

  // Meter Frame Configuration
  /** Configuration for grouped meter display (HUD overlay) */
  meterFrame?: MeterFrameConfig;

  // Inventory Frame Configuration
  /** Configuration for inventory display (HUD overlay) */
  inventoryFrame?: InventoryFrameConfig;

  // Mood Frame Configuration — opt-in 2D mood-pad HUD overlay.
  /** When set with `enabled: true`, the renderer shows a compact
   *  Russell's-circumplex mood pad next to the character (or fixed to
   *  a screen corner). Off by default. */
  moodFrame?: MoodFrameConfig;
}

export interface MoodFrameConfig {
  enabled: boolean;
  dockMode: MeterFrameDockMode;
  /** 'base': on the character, at the foot of their picture (clear of speech bubbles). */
  anchor: MeterFrameAnchor | 'base';
  screenPosition: MeterFrameScreenPosition;
  offset: { x: number; y: number };
  /** Pixel size of the disc inside the HUD card. The card itself adds
   *  ~22px header + ~18px qualitative-label rows, so the actual on-stage
   *  card height is larger than this when those rows are enabled. */
  size: number;
  /** Plot project emotion-palette markers on the disc. */
  showEmotionMarkers: boolean;
  /** Cardinal axis labels (sad / happy / calm / excited) inside the disc. */
  showLabels: boolean;
  /** Qualitative descriptor below the disc (e.g. "sad, alert"). Default
   *  on — most useful HUD signal beyond the dot itself. */
  showQualitativeLabel: boolean;
  /** Override the mood-dot fill colour. Defaults to the character's
   *  `color`, falling back to a strong default blue. */
  dotColor?: string;
  /** Background opacity (0 = transparent, 1 = opaque). */
  backgroundOpacity: number;
  /**
   * Glance-tier vs detail-tier display (v0.9.81). `'token'` (default) shows
   * the compact mood token — a coloured blob in the mood's circumplex
   * quadrant, readable at HUD/mobile size and collected into a rail when
   * several characters share a screen corner. `'disc'` keeps the full
   * Russell's-circumplex card (precise, but the old hard-to-read HUD).
   */
  displayStyle?: 'token' | 'disc';
  /** Token style: the name and mood word always shown (default), or only after a click on the token. */
  labelMode?: 'always' | 'onClick';
}

export const DEFAULT_MOOD_FRAME_CONFIG: MoodFrameConfig = {
  enabled: false,
  dockMode: 'character',
  anchor: 'top-right',
  screenPosition: 'screen-top-right',
  offset: { x: 0, y: 0 },
  size: 140,
  showEmotionMarkers: true,
  showLabels: false,
  showQualitativeLabel: true,
  backgroundOpacity: 0.95,
  displayStyle: 'token',
};

/**
 * A partial overlay on a Character — only the fields the variant defines
 * are replaced; everything else falls through to the base. Variants are
 * exclusive (one active at a time) and chosen at story-start.
 */
export interface CharacterVariant {
  /** Stable identifier used by setCharacterVariant effect / condition. */
  id: string;
  /** Display name shown in the editor's variant picker. */
  name: string;
  /** Optional one-line author note. Surfaced in the variant picker UI. */
  description?: string;
  /** When set, replaces the base character's user-facing display name. */
  displayName?: string;
  /** Portrait override — same shape as the base Character.portrait. */
  portrait?: { image?: string; assetId?: string };
  /** Personality traits override (Big Five, [0, 1]). */
  traits?: Record<string, number>;
  /**
   * Interpersonal-circumplex position of this disposition (Leary/Wiggins:
   * warmth = affiliation axis, dominance = control axis, each [-1, 1]).
   * Written by the AI character helper, which derives the variant's
   * agreeableness/extraversion from the base traits + this stance
   * (McCrae & Costa 1989 rotation). Informational for the runtime today;
   * reserved for stance-aware features (e.g. complementarity feedback).
   */
  stance?: { warmth: number; dominance: number };
  /** Dossier-policy override (Mode A vs Mode B). */
  dossierPolicy?: 'reAnchor' | 'reflection';
  /** Initial 2D mood at story start, when this variant is active. */
  initialMood?: { valence: number; arousal: number };
  /** Initial directed sentiments at story start, when this variant is active. */
  initialSentiments?: Array<{
    toEntityRef: string;
    emotion: string;
    strength: number;
  }>;
  /** Description override — useful when the variant has a different
   *  backstory / authored persona block than the base. */
  characterDescription?: string;
}

export interface CharacterState {
  id: string;
  name: string;
  displayName: string;
  visual: {
    image?: string;        // Static image URL for this state (blob URL for display)
    assetId?: string;      // Asset ID for persistence (resolves to URL after reload)
    animation?: string;    // Sprite animation name
    effects?: VisualEffect[];
  };
  transitions?: StateTransition[];
}

export interface SpriteAnimation {
  name: string;
  frames: number[];        // Frame indices in sprite sheet
  frameDuration: number;   // Milliseconds per frame
  loop: boolean;
}

export interface CharacterCounter {
  name: string;
  displayName: string;
  value: number;
  /** Survives an ending's Restart (End Screen / AI Summary) instead of going
   *  back to `value`. A host restart still starts fresh. */
  keepOnRestart?: boolean;
  /** Keeps its current value when a restoreSnapshot effect brings back the counters. */
  keepOnRestore?: boolean;
  min?: number;
  max?: number;
  visible: boolean;
  icon?: string;
  color?: string;
  /** Show level meter in preview */
  showLevelMeter?: boolean;
  /** Level meter orientation */
  levelMeterOrientation?: 'horizontal' | 'vertical';
  /** Show numeric value alongside level meter */
  showNumericValue?: boolean;
  /**
   * Numeric display format: 'value' (75), 'fraction' (75/100),
   * 'percentage' (75%), or 'band' — the qualitative phrase from `bands`
   * shown where the number would otherwise go ("trusting").
   */
  numericFormat?: 'value' | 'fraction' | 'percentage' | 'band';

  // ---- Counter binding (docs/Counter-Binding-Design.md) ----
  /**
   * Omitted (the default, and every counter authored before this existed) =
   * an authored counter, moved only by effects. Present = a derived,
   * read-only display of affect state; `value` is then ignored and the
   * counter cannot be targeted by setCounter/changeCounter effects.
   */
  source?: CounterSource;
  /**
   * Optional named ranges rendered as a phrase (with `numericFormat: 'band'`).
   * Applies to authored counters too — nothing here is affect-specific.
   * `label` is player-facing and must ride through both translation extractors.
   */
  bands?: CounterBand[];
}

// ============================================
// Meter Frame Types
// ============================================

/**
 * Dock mode: relative to character or fixed to screen corner
 */
export type MeterFrameDockMode = 'character' | 'screen';

/**
 * Anchor position for meter frame relative to character
 */
export type MeterFrameAnchor =
  | 'top' | 'bottom' | 'left' | 'right'
  | 'top-left' | 'top-right' | 'bottom-left' | 'bottom-right';

/**
 * Screen corner positions for fixed docking
 */
export type MeterFrameScreenPosition =
  | 'screen-top-left' | 'screen-top-right'
  | 'screen-bottom-left' | 'screen-bottom-right';

/**
 * Configuration for the grouped meter frame that displays character counters
 */
export interface MeterFrameConfig {
  /** Dock mode: 'character' follows the character, 'screen' is fixed to a corner */
  dockMode: MeterFrameDockMode;
  /** Anchor position relative to character (used when dockMode is 'character') */
  anchor: MeterFrameAnchor;
  /** Screen corner position (used when dockMode is 'screen') */
  screenPosition: MeterFrameScreenPosition;
  /** Offset from anchor/corner position in pixels */
  offset: { x: number; y: number };
  /** Visual style settings */
  style: {
    backgroundColor: string;
    borderColor: string;
    borderWidth: number;
    borderRadius: number;
    padding: number;
    opacity: number;  // 0-100
  };
  /** Height of each meter bar in pixels */
  meterHeight: number;
  /** Gap between meters in pixels */
  meterSpacing: number;
  /** Show displayName label for each counter */
  showLabels: boolean;
  /** Width of meter bars in pixels */
  meterWidth: number;
}

/**
 * Default configuration for meter frames
 */
export const DEFAULT_METER_FRAME_CONFIG: MeterFrameConfig = {
  dockMode: 'character',
  anchor: 'top',
  screenPosition: 'screen-top-left',
  offset: { x: 0, y: -10 },
  style: {
    backgroundColor: '#1b1f2b',
    borderColor: '#3d4356',
    borderWidth: 1,
    borderRadius: 6,
    padding: 8,
    opacity: 90,
  },
  meterHeight: 12,
  meterSpacing: 6,
  showLabels: true,
  meterWidth: 100,
};

// ============================================
// Inventory Frame Types
// ============================================

/**
 * Configuration for the inventory frame that displays character items
 */
export interface InventoryFrameConfig {
  /** Dock mode: 'character' follows the character, 'screen' is fixed to a corner */
  dockMode: MeterFrameDockMode;
  /** Anchor position relative to character (used when dockMode is 'character') */
  anchor: MeterFrameAnchor;
  /** Screen corner position (used when dockMode is 'screen') */
  screenPosition: MeterFrameScreenPosition;
  /** Offset from anchor/corner position in pixels */
  offset: { x: number; y: number };
  /** Visual style settings */
  style: {
    backgroundColor: string;
    borderColor: string;
    borderWidth: number;
    borderRadius: number;
    padding: number;
    opacity: number;  // 0-100
  };
  /** Size of each item icon in pixels */
  itemSize: number;
  /** Number of columns in grid */
  columns: number;
  /** Gap between items in pixels */
  itemSpacing: number;
  /** Show item name labels below icons */
  showLabels: boolean;
  /** If true, inventory is hidden until Ctrl/Cmd+I is pressed */
  showOnDemand: boolean;
}

/**
 * Default configuration for inventory frames
 */
export const DEFAULT_INVENTORY_FRAME_CONFIG: InventoryFrameConfig = {
  dockMode: 'screen',
  anchor: 'bottom-right',
  screenPosition: 'screen-bottom-right',
  offset: { x: 0, y: 0 },
  style: {
    backgroundColor: '#1b1f2b',
    borderColor: '#3d4356',
    borderWidth: 1,
    borderRadius: 8,
    padding: 10,
    opacity: 95,
  },
  itemSize: 48,
  columns: 4,
  itemSpacing: 6,
  showLabels: false,
  showOnDemand: false,  // Show by default; can enable for Ctrl/Cmd+I toggle
};

export interface InventoryItem {
  id: string;
  name: string;
  displayName: string;
  description: string;
  icon: string;           // URL for display (blob URL)
  assetId?: string;       // Asset ID for persistence (resolves to URL after reload)
  quantity: number;
  stackable: boolean;
  category: string;
  maxStack?: number;
}

/**
 * An item as the project defines it (Characters ▸ Items): what it is called,
 * looks like and says, whoever holds it. A character's own item record
 * (InventoryItem) is the same thing plus how many that character starts with.
 */
export type ItemDefinition = Omit<InventoryItem, 'quantity'>;

export interface VisualEffect {
  type: 'filter' | 'overlay' | 'particle';
  properties: Record<string, any>;
}

export interface StateTransition {
  fromState: string;
  toState: string;
  condition?: string;
  duration?: number;
}

// Helper type for character selection in beats
export interface CharacterReference {
  characterId: string;
  stateId?: string;
}

// Default character templates
/**
 * Starter characters offered by "New from template".
 *
 * Trait sets are taken VERBATIM from DEFAULT_PERSONALITY_ARCHETYPES in
 * @asaps/core, so the Character Editor's archetype picker recognises the
 * template and shows which archetype it started from — templates stay legible
 * in the same vocabulary the AI helper and the hand-authoring UI already use.
 * Before this, templates predated the personality model entirely and produced
 * characters the affect system read as flat-neutral, with the archetype picker
 * sitting unused beside them.
 *
 * Traits and mood are a STARTING POINT, not a prescription — the point is that
 * a new character arrives somewhere rather than nowhere.
 */
export const CHARACTER_TEMPLATES: Partial<Character>[] = [
  {
    name: 'player',
    displayName: 'Player',
    role: 'player',
    visual: { type: 'static' },
    states: [
      { id: 'default', name: 'default', displayName: 'Default', visual: {} }
    ],
    defaultState: 'default',
    counters: [
      { name: 'health', displayName: 'Health', value: 100, min: 0, max: 100, visible: true, color: '#ff4444' },
      { name: 'energy', displayName: 'Energy', value: 100, min: 0, max: 100, visible: true, color: '#4444ff' },
    ],
    inventory: [],
    // 'balanced' — deliberately neutral. The player stands in for the
    // interactor, so the template imposes no personality of its own.
    traits: { openness: 0.5, conscientiousness: 0.5, extraversion: 0.5, agreeableness: 0.5, neuroticism: 0.5 },
    initialMood: { valence: 0, arousal: 0 },
  },
  {
    name: 'npc_merchant',
    displayName: 'Merchant',
    role: 'npc',
    visual: { type: 'static' },
    states: [
      { id: 'default', name: 'default', displayName: 'Default', visual: {} },
      { id: 'happy', name: 'happy', displayName: 'Happy', visual: {} },
      { id: 'angry', name: 'angry', displayName: 'Angry', visual: {} },
    ],
    defaultState: 'default',
    counters: [
      { name: 'friendship', displayName: 'Friendship', value: 0, min: -100, max: 100, visible: false },
    ],
    inventory: [],
    // 'conscientious-leader' — a reliable, sociable trader: disciplined,
    // outgoing, slow to anger.
    traits: { openness: 0.55, conscientiousness: 0.85, extraversion: 0.65, agreeableness: 0.65, neuroticism: 0.25 },
    initialMood: { valence: 0.2, arousal: 0.1 },
  },
  {
    name: 'npc_wizard',
    displayName: 'Old Wizard',
    role: 'npc',
    visual: { type: 'static' },
    states: [
      { id: 'default', name: 'default', displayName: 'Default', visual: {} },
      { id: 'casting', name: 'casting', displayName: 'Casting', visual: {} },
      { id: 'pleased', name: 'pleased', displayName: 'Pleased', visual: {} },
      { id: 'displeased', name: 'displeased', displayName: 'Displeased', visual: {} },
    ],
    defaultState: 'default',
    counters: [
      { name: 'wisdom', displayName: 'Wisdom', value: 100, min: 0, max: 100, visible: false },
      { name: 'trust', displayName: 'Trust', value: 50, min: 0, max: 100, visible: false },
    ],
    inventory: [],
    // 'stoic' — self-contained and emotionally even, the mentor register.
    traits: { openness: 0.50, conscientiousness: 0.75, extraversion: 0.35, agreeableness: 0.55, neuroticism: 0.15 },
    initialMood: { valence: 0.1, arousal: -0.3 },
  },
  {
    // Animated character. Sprite AUTHORING already existed (SpriteSheetEditor),
    // but no template started from it, so the sprite path was invisible unless
    // an author knew to switch visual.type by hand. Frame size and animations
    // are a conventional starting grid — the author picks the sheet asset in
    // the editor, which fills url/assetId and the real image dimensions.
    name: 'npc_animated',
    displayName: 'Animated Character',
    role: 'npc',
    visual: {
      type: 'sprite',
      spriteSheet: {
        url: '',
        frameWidth: 128,
        frameHeight: 128,
        animations: [
          { name: 'idle', frames: [0, 1, 2, 1], frameDuration: 200, loop: true },
          { name: 'talk', frames: [3, 4, 5, 4], frameDuration: 120, loop: true },
          { name: 'react', frames: [6, 7], frameDuration: 160, loop: false },
        ],
      },
    },
    states: [
      { id: 'default', name: 'default', displayName: 'Default', visual: {} },
      { id: 'talking', name: 'talking', displayName: 'Talking', visual: {} },
    ],
    defaultState: 'default',
    counters: [],
    inventory: [],
    // 'free-spirit' — expressive and animated in register as well as visuals.
    traits: { openness: 0.85, conscientiousness: 0.30, extraversion: 0.75, agreeableness: 0.55, neuroticism: 0.40 },
    initialMood: { valence: 0.3, arousal: 0.35 },
  },
  {
    // Pre-wired counter bindings — the fiddly half of "counter as display,
    // not mechanic" (docs/Counter-Binding-Design.md). Three meters reading
    // the three affect stores, plus one ordinary counter for contrast.
    //
    // NOTE the half this template cannot carry: meters only move when
    // *choices* fire addSentiment / fireEmotion / nudgeMood. A character
    // alone gives you motionless meters. The template card says so, and the
    // "Counter Displays" starter template has the working other half.
    name: 'npc_affect_meters',
    displayName: 'Character with affect meters',
    role: 'npc',
    visual: { type: 'static' },
    states: [
      { id: 'default', name: 'default', displayName: 'Default', visual: {} },
    ],
    defaultState: 'default',
    counters: [
      {
        name: 'gold', displayName: 'Gold', value: 0, min: 0, max: 100, visible: true,
        color: '#c9a227', showLevelMeter: true, levelMeterOrientation: 'horizontal',
        showNumericValue: true, numericFormat: 'value',
      },
      {
        // Bipolar: zero sits at the centre, so distrust reads as distrust.
        name: 'trust', displayName: 'Trust', value: 0, min: -100, max: 100, visible: true,
        color: '#4ade80', showLevelMeter: true, levelMeterOrientation: 'horizontal',
        showNumericValue: true, numericFormat: 'band',
        source: { kind: 'sentiment', toEntityRef: 'player', emotion: 'trust' },
        bands: [
          { from: -100, label: 'strong distrust' },
          { from: -60, label: 'wary' },
          { from: -20, label: 'neutral' },
          { from: 20, label: 'trusting' },
          { from: 60, label: 'deep trust' },
        ],
      },
      {
        // Unipolar: an emotion level has no opposite, so min stays at 0.
        name: 'fear', displayName: 'Fear', value: 0, min: 0, max: 100, visible: true,
        color: '#f87171', showLevelMeter: true, levelMeterOrientation: 'horizontal',
        showNumericValue: true, numericFormat: 'band',
        source: { kind: 'emotion', emotion: 'fear' },
        bands: [
          { from: 0, label: 'calm' },
          { from: 25, label: 'uneasy' },
          { from: 50, label: 'afraid' },
          { from: 75, label: 'terrified' },
        ],
      },
      {
        name: 'spirits', displayName: 'Spirits', value: 0, min: -100, max: 100, visible: true,
        color: '#60a5fa', showLevelMeter: true, levelMeterOrientation: 'horizontal',
        showNumericValue: true, numericFormat: 'value',
        source: { kind: 'mood', axis: 'valence' },
      },
    ],
    inventory: [],
    meterFrame: {
      ...DEFAULT_METER_FRAME_CONFIG,
      dockMode: 'screen',
      screenPosition: 'screen-top-left',
      meterWidth: 130,
    },
    // 'agreeable' — high agreeableness, so the opening-stance suggestion in
    // the Affect tab has something to propose.
    traits: { openness: 0.6, conscientiousness: 0.6, extraversion: 0.5, agreeableness: 0.8, neuroticism: 0.3 },
    initialMood: { valence: 0.1, arousal: 0 },
    // Opens mildly trusting rather than dead neutral, so the meters do not
    // all start pinned at their origin.
    initialSentiments: [{ toEntityRef: 'player', emotion: 'trust', strength: 0.11 }],
  },
];
