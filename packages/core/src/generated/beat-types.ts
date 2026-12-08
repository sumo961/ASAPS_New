/**
 * Auto-generated TypeScript types from beat-definitions/core-beats.json
 * DO NOT EDIT MANUALLY - Run 'npm run generate:types' to regenerate
 * 
 * Schema Version: 2.17.0
 * Generated: 2026-12-07T23:32:23.275Z
 */

// ============================================
// Custom Types from Schema
// ============================================

import type { Connection, Condition, Effect } from '../types';

/**
 * A node in a dialog tree representing NPC/system output. Followed by player choices, or auto-advances if target is set with no choices.
 */
export interface DialogNode {
  id: string;
  speaker: string;
  text: string;
  emotion?: string;
  speakerState?: string;
  conditions?: Condition[];
  choices: DialogChoice[];
  effects?: Effect[];
  target?: string;
}

/**
 * A player choice in dialog. Can exit to a beat or continue with nested dialog.
 */
export interface DialogChoice {
  id: string;
  text: string;
  target?: string;
  dialogNode?: DialogNode;
  conditions?: Condition[];
  effects?: Effect[];
  visible?: boolean;
  counter?: string;
  counterOperation?: 'set' | 'change';
  counterValue?: number;
  soundEffect?: string;
  hotspot?: SpatialHotspot;
  continue?: boolean;
}

/**
 * A button-style choice in a MultiChoice beat (NPC text + several response buttons, single level, no spatial layer). Same per-choice effect surface as a movementOption / dialogChoice, but no location / hotspot fields — the choice is always a button.
 */
export interface MultiChoiceOption {
  id: string;
  text: string;
  displayText?: string;
  target: string;
  conditions?: Condition[];
  effects?: Effect[];
  soundEffect?: string;
}

/**
 * An option in a Choose your character beat: a Multi Choice option that names the character it casts into the beat's role.
 */
export interface CharacterOption {
  id: string;
  character: string;
  text?: string;
  displayText?: string;
  description?: string;
  image?: string;
  target?: string;
  conditions?: Condition[];
  effects?: Effect[];
  soundEffect?: string;
}

/**
 * A movement choice
 */
export interface MovementOption {
  id: string;
  text: string;
  displayText?: string;
  location: string;
  locationName?: string;
  target: string;
  conditions?: Condition[];
  effects?: Effect[];
  counter?: string;
  counterOperation?: 'set' | 'change';
  counterValue?: number;
  soundEffect?: string;
  hotspot?: SpatialHotspot;
}

/**
 * A prop interaction choice
 */
export interface PropOption {
  id: string;
  name: string;
  displayName?: string;
  description: string;
  assetId?: string;
  locationName?: string;
  inventoryName?: string;
  target: string;
  conditions?: Condition[];
  effects?: Effect[];
  counter?: string;
  counterOperation?: 'set' | 'change';
  counterValue?: number;
  soundEffect?: string;
  hotspot?: SpatialHotspot;
}

/**
 * Normalized 0–1 clickable region on the spatial image (P3-3c). Coordinates are RELATIVE to the LETTERBOXED image rect (objectFit:'contain'), so the hotspot tracks the picture pixels across viewports / orientations.
 */
export interface SpatialHotspot {
  x: number;
  y: number;
  width: number;
  height: number;
  shape?: 'rect' | 'ellipse';
}

/**
 * A hotspot in a 360° panorama placed at pitch/yaw coordinates
 */
export interface PanoramaHotspot {
  id: string;
  pitch: number;
  yaw: number;
  text: string;
  displayText?: string;
  locationName?: string;
  soundEffect?: string;
  target: string;
  conditions?: Condition[];
  effects?: Effect[];
}

/**
 * A button on a Free Layout beat: an element the author placed on the stage (a text button, or a picture marked clickable) that leads on like a Multi Choice choice.
 */
export interface FreeLayoutButton {
  id: string;
  locationName: string;
  elementId?: string;
  text: string;
  displayText?: string;
  target: string;
  conditions?: Condition[];
  effects?: Effect[];
  soundEffect?: string;
}

/**
 * The words of a text box placed by hand on a Free Layout beat.
 */
export interface FreeLayoutText {
  locationName: string;
  elementId?: string;
  text: string;
  displayText?: string;
}

// ============================================
// Beat Parameter Interfaces
// ============================================

/**
 * Title Screen - Opening title screen with start button
 * Category: visible
 * Connection Type: single
 */
export interface TitleScreenParameters {
  /** Soft responsive layout intent for slot-mode rendering (per-slot preferredLines / anchor / gap). Visual-Editor managed; NEVER serialized as baked locations[] — a beat carrying slotIntent and no locations[] stays responsive (slot mode). Absent → pure flow. */
  slotIntent?: Object | undefined;
  /** Responsive motion intent for slot-mode rendering (P3-anim). Per-slot enter/exit/emphasis presets resolved against the slot's responsive box — survives reflow/orientation. Distinct from the legacy `animations` (AnimationPath[] over absolute x/y). Absent → no animation. P3-anim-1 supports the 'fade' enter preset; further presets land per the P3-anim phasing in project_responsive_layout_system memory. */
  slotAnimations?: Object | undefined;
  /** Responsive motion intent for the SPATIAL layer (Phase-3 composite image). Cinematic enter presets — ken-burns, zoom-in, zoom-out, pan-{left,right,up,down}. Resolved against the image's currently-rendered rect, so motion survives reflow / viewport. Distinct from slotAnimations (flow layer). Absent → no animation. Only meaningful for spatial-mode beats. */
  spatialAnimations?: Object | undefined;
  /** Story title text */
  title: string;
  /** Author name */
  author?: string | undefined;
  /** Start button text */
  buttonText?: string | undefined;
  /** How the background image fits the stage. 'contain' (default) preserves the full image with letterboxed bars when aspect ratios differ; 'cover' fills the stage and may crop the image's edges. Override the schema-level default per beat. */
  spatialFit?: string | undefined;
  /** Who speaks this beat's text (for TTS voice and optional display) */
  speaker?: string | undefined;
  /** Show speaker name to the interactor */
  showSpeaker?: boolean | undefined;
  /** Target beat when start is clicked */
  connection: Connection;
  /** Annotate the screen HUDs when this beat is entered. The beat is held inert until the interactor acknowledges, so they can't click past the explanation. */
  explainHuds?: boolean | undefined;
  /** Keep this beat's shape on every device (fixed-frame island, decision C 2026-08-31). When true, a mobile/cover player letterboxes this beat at its authored aspect instead of cover-cropping it — nothing is cut off, at the cost of bars. Use for compositions designed as a frame (title cards, illustrated spreads, precisely staged scenes). Default false: the beat crops like the rest of the story. */
  fixedFrame?: boolean | undefined;
}

/**
 * Info Text - Text display with continue button
 * Category: visible
 * Connection Type: single
 */
export interface InfoTextParameters {
  /** Text content to display. Supports markdown-lite formatting: **bold**, *italic*, ~~strikethrough~~, ==highlight== — use sparingly, for emphasis a reader should feel. A backslash shows a marker character itself: \* for a literal *, \_ for _. */
  text: string;
  /** Optional array of text variations. Combined with main text for random selection at runtime. */
  textVariations?: String[] | undefined;
  /** Continue button text (also used as connection label) */
  buttonText?: string | undefined;
  /** Who speaks this beat's text (for TTS voice and optional display) */
  speaker?: string | undefined;
  /** Show speaker name to the interactor */
  showSpeaker?: boolean | undefined;
  /** Target beat when button is clicked */
  connection: Connection;
  /** Responsive motion intent for slot-mode rendering (P3-anim). Per-slot enter/exit/emphasis presets resolved against the slot's responsive box — survives reflow/orientation. Distinct from the legacy `animations` (AnimationPath[] over absolute x/y). Absent → no animation. P3-anim-1 supports the 'fade' enter preset; further presets land per the P3-anim phasing in project_responsive_layout_system memory. */
  slotAnimations?: Object | undefined;
  /** Annotate the screen HUDs when this beat is entered. The beat is held inert until the interactor acknowledges, so they can't click past the explanation. */
  explainHuds?: boolean | undefined;
  /** Keep this beat's shape on every device (fixed-frame island, decision C 2026-08-31). When true, a mobile/cover player letterboxes this beat at its authored aspect instead of cover-cropping it — nothing is cut off, at the cost of bars. Use for compositions designed as a frame (title cards, illustrated spreads, precisely staged scenes). Default false: the beat crops like the rest of the story. */
  fixedFrame?: boolean | undefined;
}

/**
 * Explanation - Teaches the interactor what the on-screen HUDs mean. Callout labels are drawn over the real, packed HUD positions, so they stay correct when a HUD moves or the stack re-packs.
 * Category: visible
 * Connection Type: single
 */
export interface ExplanationParameters {
  /** Intro text shown in the beat's own text box. Supports markdown-lite formatting: **bold**, *italic*, ~~strikethrough~~, ==highlight== — use sparingly, for emphasis a reader should feel. A backslash shows a marker character itself: \* for a literal *, \_ for _. */
  text?: string | undefined;
  /** Continue button text (also used as connection label) */
  buttonText?: string | undefined;
  /** Callout caption for the timer HUD. Leave blank to use the built-in wording. */
  captionTimer?: string | undefined;
  /** Callout caption for the countdown HUD. Leave blank to use the built-in wording. */
  captionCountdown?: string | undefined;
  /** Callout caption for the counters HUD. Leave blank to use the built-in wording. */
  captionMeter?: string | undefined;
  /** Callout caption for the inventory HUD. Leave blank to use the built-in wording. */
  captionInventory?: string | undefined;
  /** Callout caption for the mood HUD. Leave blank to use the built-in wording. */
  captionMood?: string | undefined;
  /** Target beat when button is clicked */
  connection: Connection;
  /** Responsive motion intent for slot-mode rendering (P3-anim). */
  slotAnimations?: Object | undefined;
  /** Annotate the screen HUDs when this beat is entered. The beat is held inert until the interactor acknowledges, so they can't click past the explanation. */
  explainHuds?: boolean | undefined;
  /** Keep this beat's shape on every device (fixed-frame island, decision C 2026-08-31). When true, a mobile/cover player letterboxes this beat at its authored aspect instead of cover-cropping it — nothing is cut off, at the cost of bars. Use for compositions designed as a frame (title cards, illustrated spreads, precisely staged scenes). Default false: the beat crops like the rest of the story. */
  fixedFrame?: boolean | undefined;
}

/**
 * Dialog Tree - Complex branching conversation system
 * Category: visible
 * Connection Type: multiple
 */
export interface DialogTreeParameters {
  /** Root dialog node with full conversation tree */
  dialogTree: DialogNode;
  /** Delay in seconds before showing choices with fade-in */
  choiceDelay?: number | undefined;
  /** Block and dim choices leading to previously visited beats */
  markVisited?: boolean | undefined;
  /** When true, a choice stays selectable on revisits but its effects[] (and, for pickProp, the inventory add) fire only the FIRST time it is picked. Use on evidence/clue beats so re-examining a document never re-scores suspicion counters. Differs from markVisited, which dims AND blocks the choice entirely: effectsOncePerChoice = re-readable but once-scored. */
  effectsOncePerChoice?: boolean | undefined;
  /** How the dialog renders in responsive mode. 'conversation' (default) lays text on one side and choices on the other — the natural back-and-forth feel. 'stacked' keeps text on top, choices below. 'chat-scroll' is a scrollable chat history. 'chat-bubble' shows one bubble at a time. 'custom' reads slotIntent anchors for fine-grained author control. Lives in the LEFT-side VE settings panel (it's a layout property, not a content property). */
  layoutTemplate?: string | undefined;
  /** DEPRECATED in v0.9.62 — use layoutTemplate instead. Existing projects auto-migrate at load: 'positioned' → 'conversation', 'chat-scroll' → 'chat-scroll', 'chat-bubble' → 'chat-bubble'. The field is kept in the schema only so legacy ZIPs deserialize without warnings; new projects should never write to it. */
  presentationMode?: string | undefined;
  /** Show character avatars in chat mode */
  showAvatars?: boolean | undefined;
  /** Chat layouts: a picture drawn behind the conversation (an image asset id) — e.g. a phone or messenger screen with its buttons. Place the conversation inside it with chatWindow. */
  chatFrameImage?: string | undefined;
  /** Chat layouts: where the conversation sits on the stage, {x, y, width, height} in stage pixels. Unset: the whole stage. Leave room around it for a frame picture (chatFrameImage) or the background. */
  chatWindow?: Object | undefined;
  /** Delay in seconds before an NPC speaks in chat mode, with a typing indicator: after the player answers, and between two characters' lines (a 'Then another character speaks' handover). Unset: 1.5 seconds in chat layouts */
  responseDelay?: number | undefined;
  /** How a line a character says without the player answering (a 'Then another character speaks' handover, or a farewell line that ends the dialog) moves on. 'click': it waits until the player clicks Continue — right for reflective scenes, inner voices and anything the player should take in at their own pace. 'auto': it moves on by itself after reading time (with a Continue button to skip ahead, see allowSkipAhead) — right for messenger chats and group scenes with their own rhythm. Unset: 'auto' in chat layouts (chat-scroll, chat-bubble), 'click' in every other layout. */
  lineAdvance?: string | undefined;
  /** Only when lines move on by themselves (lineAdvance 'auto', the default in chat layouts): whether the player can skip ahead while other characters speak. On (default): those lines show a Continue button and also move on after reading time. Off: no Continue button; those lines play at reading pace (in chat layouts with the typing indicator before each next speaker) and the player waits until it is their turn to answer. Turn it off for group scenes that should unfold at their own pace. */
  allowSkipAhead?: boolean | undefined;
  /** Displays per-node speaker names as labels during dialog */
  showSpeaker?: boolean | undefined;
  /** How the background image fits the stage. 'contain' (default) preserves the full image with letterboxed bars when aspect ratios differ; 'cover' fills the stage and may crop the image's edges. Edited in the VE left sidebar (Background section), not the inspector. */
  spatialFit?: string | undefined;
  /** Annotate the screen HUDs when this beat is entered. The beat is held inert until the interactor acknowledges, so they can't click past the explanation. */
  explainHuds?: boolean | undefined;
  /** Keep this beat's shape on every device (fixed-frame island, decision C 2026-08-31). When true, a mobile/cover player letterboxes this beat at its authored aspect instead of cover-cropping it — nothing is cut off, at the cost of bars. Use for compositions designed as a frame (title cards, illustrated spreads, precisely staged scenes). Default false: the beat crops like the rest of the story. */
  fixedFrame?: boolean | undefined;
}

/**
 * Multi Choice - NPC prompt + several response buttons. Simpler than DialogTree (no nesting, single level), more powerful than ConversationChoice (full per-choice effects + conditions).
 * Category: visible
 * Connection Type: multiple
 */
export interface MultiChoiceParameters {
  /** Prompt text shown above the choice buttons. Supports markdown-lite formatting: **bold**, *italic*, ~~strikethrough~~, ==highlight== — use sparingly, for emphasis a reader should feel. A backslash shows a marker character itself: \* for a literal *, \_ for _. */
  question: string;
  /** Array of choice buttons. Each has its own target + per-choice effect/condition bundle (same surface as DialogTree's choices). */
  choices: MultiChoiceOption[];
  /** Delay in seconds before the choices fade in (lets the player read the prompt first) */
  choiceDelay?: number | undefined;
  /** Block and dim choices that lead to previously visited beats */
  markVisited?: boolean | undefined;
  /** When true, a choice stays selectable on revisits but its effects[] (and, for pickProp, the inventory add) fire only the FIRST time it is picked. Use on evidence/clue beats so re-examining a document never re-scores suspicion counters. Differs from markVisited, which dims AND blocks the choice entirely: effectsOncePerChoice = re-readable but once-scored. */
  effectsOncePerChoice?: boolean | undefined;
  /** Soft responsive layout intent (responsive projects only). Optional per-choice pinning: slotIntent.actions.buttonAnchors maps a choice id to a stage anchor ({h:'left'|'center'|'right', v:'top'|'bottom', relativeTo:'stage', gap}) and lifts that ONE choice out of the shared button row — e.g. a 'Leave' choice in the top-right corner while the real answers stay under the question. Choices pinned to the same spot stack in one column; the question and row step around pinned choices on every device. Unpinned choices stay in the row. Visual-Editor managed (Elements → Action slot → choice → Pin); NEVER serialized as baked locations[]. */
  slotIntent?: Object | undefined;
  /** How the beat renders in responsive mode. 'stacked' (default) is the standard question-on-top / buttons-below layout. 'conversation' lays the prompt and buttons side-by-side — useful when the prompt has a speaker and reads like NPC dialogue. 'chat-bubble' renders as a single bubble (NPC says X, player picks). 'custom' reads slotIntent anchors for fine-grained author control. NOTE: 'chat-scroll' is intentionally not exposed here — MultiChoice is single-screen by design; for multi-turn scrollable chat use DialogTree. Lives in the LEFT-side VE settings panel. */
  layoutTemplate?: string | undefined;
  /** Who speaks the prompt (for TTS voice routing and optional display) */
  speaker?: string | undefined;
  /** Show speaker name to the interactor */
  showSpeaker?: boolean | undefined;
  /** Annotate the screen HUDs when this beat is entered. The beat is held inert until the interactor acknowledges, so they can't click past the explanation. */
  explainHuds?: boolean | undefined;
  /** Keep this beat's shape on every device (fixed-frame island, decision C 2026-08-31). When true, a mobile/cover player letterboxes this beat at its authored aspect instead of cover-cropping it — nothing is cut off, at the cost of bars. Use for compositions designed as a frame (title cards, illustrated spreads, precisely staged scenes). Default false: the beat crops like the rest of the story. */
  fixedFrame?: boolean | undefined;
}

/**
 * Choose Your Character - The player picks who to be (or who joins them): a Multi Choice whose options each cast a character into a role from Characters ▸ Roles. Each option shows the character's name and a short description, as a button or as a picture card (optionStyle).
 * Category: visible
 * Connection Type: multiple
 */
export interface ChooseCharacterParameters {
  /** The role the picked character fills (a role id from Characters ▸ Roles, e.g. 'player' for the protagonist). Later beats refer to it as @player in speaker/NPC/character fields and ${@player.name}, ${@player.they} in text. */
  role: string;
  /** Prompt shown above the characters. Supports ${@role.name} placeholders like any text. */
  question: string;
  /** One option per character the player can pick. Each names its character; the label defaults to the character's name, and description adds a second line. Filled from the role's candidates when the role is chosen. */
  choices: CharacterOption[];
  /** How the options look. 'buttons' (default): text buttons with the name and description. 'pictures': a picture card per option, with the name (and description) under the picture. 'picturesOnly': just the pictures; the name is still read out and given to screen readers. The picture is the character's portrait, or the option's own image. Use pictures when the characters have portraits and looks help the player choose; a character without any picture shows a card with their initial. */
  optionStyle?: string | undefined;
  /** Delay in seconds before the choices fade in (lets the player read the prompt first) */
  choiceDelay?: number | undefined;
  /** Block and dim choices that lead to previously visited beats */
  markVisited?: boolean | undefined;
  /** When true, a choice stays selectable on revisits but its effects[] (and, for pickProp, the inventory add) fire only the FIRST time it is picked. Use on evidence/clue beats so re-examining a document never re-scores suspicion counters. Differs from markVisited, which dims AND blocks the choice entirely: effectsOncePerChoice = re-readable but once-scored. */
  effectsOncePerChoice?: boolean | undefined;
  /** Soft responsive layout intent (responsive projects only). Optional per-choice pinning: slotIntent.actions.buttonAnchors maps a choice id to a stage anchor ({h:'left'|'center'|'right', v:'top'|'bottom', relativeTo:'stage', gap}) and lifts that ONE choice out of the shared button row — e.g. a 'Leave' choice in the top-right corner while the real answers stay under the question. Choices pinned to the same spot stack in one column; the question and row step around pinned choices on every device. Unpinned choices stay in the row. Visual-Editor managed (Elements → Action slot → choice → Pin); NEVER serialized as baked locations[]. */
  slotIntent?: Object | undefined;
  /** How the beat renders in responsive mode. 'stacked' (default) is the standard question-on-top / buttons-below layout. 'conversation' lays the prompt and buttons side-by-side — useful when the prompt has a speaker and reads like NPC dialogue. 'chat-bubble' renders as a single bubble (NPC says X, player picks). 'custom' reads slotIntent anchors for fine-grained author control. NOTE: 'chat-scroll' is intentionally not exposed here — MultiChoice is single-screen by design; for multi-turn scrollable chat use DialogTree. Lives in the LEFT-side VE settings panel. */
  layoutTemplate?: string | undefined;
  /** Who speaks the prompt (for TTS voice routing and optional display) */
  speaker?: string | undefined;
  /** Show speaker name to the interactor */
  showSpeaker?: boolean | undefined;
  /** Annotate the screen HUDs when this beat is entered. The beat is held inert until the interactor acknowledges, so they can't click past the explanation. */
  explainHuds?: boolean | undefined;
  /** Keep this beat's shape on every device (fixed-frame island, decision C 2026-08-31). When true, a mobile/cover player letterboxes this beat at its authored aspect instead of cover-cropping it — nothing is cut off, at the cost of bars. Use for compositions designed as a frame (title cards, illustrated spreads, precisely staged scenes). Default false: the beat crops like the rest of the story. */
  fixedFrame?: boolean | undefined;
}

/**
 * Free Layout - A screen the author lays out by hand in the Visual Editor: text boxes, buttons, pictures and characters wherever they should be. Each button (or clickable picture) leads on like a choice; the beat's auto-advance (defaultTarget after defaultTargetDelay seconds, with its countdown) goes on by itself; with neither, a click anywhere goes on.
 * Category: visible
 * Connection Type: multiple
 */
export interface FreeLayoutParameters {
  /** The words of each text box, keyed to its stage element by locationName. */
  texts?: FreeLayoutText[] | undefined;
  /** The buttons (text buttons and clickable pictures), each keyed to its stage element by locationName, with its own target, effects and conditions. */
  choices?: FreeLayoutButton[] | undefined;
  /** Buttons of pictures or characters that were made clickable and then unticked: kept with their link, conditions and effects for when they are clickable again. Not part of the story's links. */
  parkedButtons?: FreeLayoutButton[] | undefined;
  /** Where a click anywhere leads — used only while the beat has no buttons and no auto-advance timer. */
  nextTarget?: string | undefined;
  /** Dim buttons the player already picked and stop them being picked again. */
  markVisited?: boolean | undefined;
  /** A button's effects fire only the first time it is picked; the button stays clickable. */
  effectsOncePerChoice?: boolean | undefined;
  /** Annotate the screen HUDs when this beat is entered. The beat is held inert until the interactor acknowledges, so they can't click past the explanation. */
  explainHuds?: boolean | undefined;
}

/**
 * Movement Choice - Location-based navigation choices
 * Category: visible
 * Connection Type: multiple
 */
export interface MovementChoiceParameters {
  /** Question prompt */
  question: string;
  /** Array of movement options (each contains a target) */
  choices: MovementOption[];
  /** Delay in seconds before showing choices with fade-in */
  choiceDelay?: number | undefined;
  /** Block and dim choices leading to previously visited beats */
  markVisited?: boolean | undefined;
  /** When true, a choice stays selectable on revisits but its effects[] (and, for pickProp, the inventory add) fire only the FIRST time it is picked. Use on evidence/clue beats so re-examining a document never re-scores suspicion counters. Differs from markVisited, which dims AND blocks the choice entirely: effectsOncePerChoice = re-readable but once-scored. */
  effectsOncePerChoice?: boolean | undefined;
  /** Only show choice text when hovering over the hotspot */
  showTextOnHover?: boolean | undefined;
  /** How the background image fits the stage. 'contain' (default) preserves the full image with letterboxed bars when aspect ratios differ; 'cover' fills the stage and may crop the image's edges. Edited in the VE left sidebar (Background section), not the inspector. */
  spatialFit?: string | undefined;
  /** Who speaks this beat's text (for TTS voice and optional display) */
  speaker?: string | undefined;
  /** Show speaker name to the interactor */
  showSpeaker?: boolean | undefined;
  /** Annotate the screen HUDs when this beat is entered. The beat is held inert until the interactor acknowledges, so they can't click past the explanation. */
  explainHuds?: boolean | undefined;
  /** Keep this beat's shape on every device (fixed-frame island, decision C 2026-08-31). When true, a mobile/cover player letterboxes this beat at its authored aspect instead of cover-cropping it — nothing is cut off, at the cost of bars. Use for compositions designed as a frame (title cards, illustrated spreads, precisely staged scenes). Default false: the beat crops like the rest of the story. */
  fixedFrame?: boolean | undefined;
}

/**
 * Pick Prop - Interactive object selection
 * Category: visible
 * Connection Type: multiple
 */
export interface PickPropParameters {
  /** Interaction prompt */
  question: string;
  /** Available props to interact with (each contains a target) */
  props: PropOption[];
  /** Delay in seconds before showing choices with fade-in */
  choiceDelay?: number | undefined;
  /** Block and dim choices leading to previously visited beats */
  markVisited?: boolean | undefined;
  /** When true, a choice stays selectable on revisits but its effects[] (and, for pickProp, the inventory add) fire only the FIRST time it is picked. Use on evidence/clue beats so re-examining a document never re-scores suspicion counters. Differs from markVisited, which dims AND blocks the choice entirely: effectsOncePerChoice = re-readable but once-scored. */
  effectsOncePerChoice?: boolean | undefined;
  /** How the background image fits the stage. 'contain' (default) preserves the full image with letterboxed bars when aspect ratios differ; 'cover' fills the stage and may crop the image's edges. Edited in the VE left sidebar (Background section), not the inspector. */
  spatialFit?: string | undefined;
  /** Who speaks this beat's text (for TTS voice and optional display) */
  speaker?: string | undefined;
  /** Show speaker name to the interactor */
  showSpeaker?: boolean | undefined;
  /** Annotate the screen HUDs when this beat is entered. The beat is held inert until the interactor acknowledges, so they can't click past the explanation. */
  explainHuds?: boolean | undefined;
  /** Keep this beat's shape on every device (fixed-frame island, decision C 2026-08-31). When true, a mobile/cover player letterboxes this beat at its authored aspect instead of cover-cropping it — nothing is cut off, at the cost of bars. Use for compositions designed as a frame (title cards, illustrated spreads, precisely staged scenes). Default false: the beat crops like the rest of the story. */
  fixedFrame?: boolean | undefined;
}

/**
 * Video Beat - Video playback with optional controls
 * Category: visible
 * Connection Type: single
 */
export interface VideoBeatParameters {
  /** Direct URL/path to video file (legacy — prefer videoAssetId) */
  videoFile?: string | undefined;
  /** Asset ID referencing the video file */
  videoAssetId?: string | undefined;
  /** Start playing automatically */
  autoplay?: boolean | undefined;
  /** Show video controls */
  controls?: boolean | undefined;
  /** Allow skipping video */
  skipButton?: boolean | undefined;
  /** Show captions/subtitles when cues are present */
  captionsEnabled?: boolean | undefined;
  /** Caption/subtitle cues (start/end in seconds + text). Cue text is translated by the normal translation system, so subtitles come free in every language. */
  captions?: Object[] | undefined;
  /** Per-language alternate video: { langCode: { videoAssetId } }. Applied at export/preview time; falls back to the base video for languages without an override. */
  videoTranslations?: Object | undefined;
  /** Who speaks this beat's text (for TTS voice and optional display) */
  speaker?: string | undefined;
  /** Show speaker name to the interactor */
  showSpeaker?: boolean | undefined;
  /** Target beat after video ends */
  connection?: Connection | undefined;
  /** Annotate the screen HUDs when this beat is entered. The beat is held inert until the interactor acknowledges, so they can't click past the explanation. */
  explainHuds?: boolean | undefined;
  /** Keep this beat's shape on every device (fixed-frame island, decision C 2026-08-31). When true, a mobile/cover player letterboxes this beat at its authored aspect instead of cover-cropping it — nothing is cut off, at the cost of bars. Use for compositions designed as a frame (title cards, illustrated spreads, precisely staged scenes). Default false: the beat crops like the rest of the story. */
  fixedFrame?: boolean | undefined;
}

/**
 * End Screen - Story conclusion screen
 * Category: visible
 * Connection Type: single
 */
export interface EndScreenParameters {
  /** Soft responsive layout intent for slot-mode rendering (per-slot preferredLines / anchor / gap). Visual-Editor managed; NEVER serialized as baked locations[] — a beat carrying slotIntent and no locations[] stays responsive (slot mode). Absent → pure flow. */
  slotIntent?: Object | undefined;
  /** Responsive motion intent for slot-mode rendering (P3-anim). Per-slot enter/exit/emphasis presets resolved against the slot's responsive box — survives reflow/orientation. Distinct from the legacy `animations` (AnimationPath[] over absolute x/y). Absent → no animation. P3-anim-1 supports the 'fade' enter preset; further presets land per the P3-anim phasing in project_responsive_layout_system memory. */
  slotAnimations?: Object | undefined;
  /** Ending message. Supports markdown-lite formatting: **bold**, *italic*, ~~strikethrough~~, ==highlight== — use sparingly, for emphasis a reader should feel. A backslash shows a marker character itself: \* for a literal *, \_ for _. */
  message?: string | undefined;
  /** Show restart button */
  showRestart?: boolean | undefined;
  /** Show credits button */
  showCredits?: boolean | undefined;
  /** Reset all values on restart. Items marked keepOnRestart (variables, character counters) or keepVariantOnRestart (characters) survive; the built-in ${playthrough} counts the runs */
  reset?: boolean | undefined;
  /** Clear all variables */
  resetVariables?: boolean | undefined;
  /** Clear story counters and every character's counters (back to their starting values) */
  resetCounters?: boolean | undefined;
  /** Clear inventory */
  resetInventory?: boolean | undefined;
  /** Clear all timers */
  resetTimers?: boolean | undefined;
  /** Clear fictional time */
  resetFictionalTime?: boolean | undefined;
  /** Clear visited beat tracking */
  resetVisitedTracking?: boolean | undefined;
  /** Reset the characters: feelings (mood, sentiments, emotions), the active variant (drawn again or back to the default), when their HUD appears, and character variables. Untick to let characters remember the last playthrough while the rest resets. Anything marked keepOnRestart / keepVariantOnRestart survives either way */
  resetCharacters?: boolean | undefined;
  /** Clear beat history */
  resetHistory?: boolean | undefined;
  /** Text for restart button */
  restartText?: string | undefined;
  /** Text for credits button */
  creditsText?: string | undefined;
  /** Title text for the credits page */
  creditsPageTitle?: string | undefined;
  /** Body text for the credits page (auto-populated from metadata if empty) */
  creditsPageBody?: string | undefined;
  /** Text for the close button on credits page */
  creditsCloseText?: string | undefined;
  /** Who speaks this beat's text (for TTS voice and optional display) */
  speaker?: string | undefined;
  /** Show speaker name to the interactor */
  showSpeaker?: boolean | undefined;
  /** Target beat for restart (usually beat 0) */
  restartConnection?: Connection | undefined;
  /** Alias of restartConnection — accepted because AI generation commonly emits this name. Both shapes resolve to the restart target. */
  connection?: Connection | undefined;
  /** Annotate the screen HUDs when this beat is entered. The beat is held inert until the interactor acknowledges, so they can't click past the explanation. */
  explainHuds?: boolean | undefined;
  /** Keep this beat's shape on every device (fixed-frame island, decision C 2026-08-31). When true, a mobile/cover player letterboxes this beat at its authored aspect instead of cover-cropping it — nothing is cut off, at the cost of bars. Use for compositions designed as a frame (title cards, illustrated spreads, precisely staged scenes). Default false: the beat crops like the rest of the story. */
  fixedFrame?: boolean | undefined;
}

/**
 * 360° Panorama - 360-degree panoramic view with interactive hotspots
 * Category: visible
 * Connection Type: multiple
 */
export interface PanoramaParameters {
  /** How the panorama image is mapped. Equirectangular = full sphere (360° cameras), Cylindrical = cylinder wrap (phone panoramas) */
  projectionType?: string | undefined;
  /** Panorama image (equirectangular 2:1 or cylindrical 4:1–8:1, depending on projection) */
  panoramaAssetId: string;
  /** Array of interactive hotspots (each contains a target) */
  hotspots: PanoramaHotspot[];
  /** Initial vertical angle (-90 to 90, 0 = horizon) */
  initialPitch?: number | undefined;
  /** Initial horizontal angle (-180 to 180, 0 = front-center) */
  initialYaw?: number | undefined;
  /** Horizontal field of view in degrees */
  hfov?: number | undefined;
  /** Minimum horizontal FOV in degrees (maximum zoom in) */
  minHfov?: number | undefined;
  /** Maximum horizontal FOV in degrees (maximum zoom out) */
  maxHfov?: number | undefined;
  /** Mouse wheel zoom speed multiplier (0.1 = very slow, 3.0 = very fast) */
  zoomSpeed?: number | undefined;
  /** Optional instruction text overlay (e.g. 'Look around to explore') */
  prompt?: string | undefined;
  /** How prompt text is displayed: static (floating overlay) or pinned (scrolls with panorama) */
  promptDisplay?: string | undefined;
  /** Who speaks this beat's text (for TTS voice and optional display) */
  speaker?: string | undefined;
  /** Show speaker name to the interactor */
  showSpeaker?: boolean | undefined;
  /** Annotate the screen HUDs when this beat is entered. The beat is held inert until the interactor acknowledges, so they can't click past the explanation. */
  explainHuds?: boolean | undefined;
  /** Keep this beat's shape on every device (fixed-frame island, decision C 2026-08-31). When true, a mobile/cover player letterboxes this beat at its authored aspect instead of cover-cropping it — nothing is cut off, at the cost of bars. Use for compositions designed as a frame (title cards, illustrated spreads, precisely staged scenes). Default false: the beat crops like the rest of the story. */
  fixedFrame?: boolean | undefined;
}

/**
 * Set Variable/Counter - Modify story variables or counters (or fictional-time clock)
 * Category: invisible
 * Connection Type: single
 */
export interface SetVariableParameters {
  /** Discriminator: 'variable' | 'counter' | 'fictionalTime'. Drives which fields below are read at runtime. */
  type: string;
  /** Variable or counter name (ignored when type='fictionalTime' — the runtime targets the project's fictional-time clock instead) */
  name: string;
  /** type='counter' only. Counter owner. OMIT for a story-global counter (default — world/plot tallies). Set to a Character id/name to scope the counter to that character's per-character store (per-character stats like health/trust). Unlike inventory there is no implicit 'player' default — absence means global. Ignored for type='variable'|'fictionalTime'. */
  character?: string | undefined;
  /** New value (string for variables, number for counters). Prefix with '=' (spreadsheet convention) to compute an arithmetic expression at runtime, e.g. "= (var1 + var2) / 100" — supports + - * / parentheses, unary minus, numeric literals, and variable/counter references (plain identifiers like score, plus ${name}, $name$, {name}; names resolve against variables first, then counters; character-scoped counters via owner.counter, e.g. alice.trust). If evaluation fails (unknown reference, division by zero, syntax error) the raw string is stored unchanged. Without the leading '=' nothing is evaluated — '5+3' stays the literal string '5+3'. For type='fictionalTime' with operation='advance'/'subtract', this is the magnitude (paired with timeUnit). Empty/zero is a valid value. */
  value: any;
  /** Variable: 'set'. Counter: 'set' | 'change' | 'add' | 'subtract' | 'multiply'. fictionalTime: 'set' | 'advance' | 'subtract'. */
  operation?: string | undefined;
  /** Next beat after variable/counter is set */
  connection: Connection;
  /** type='fictionalTime' / operation='set' only. Year component (e.g. 2024). */
  timeYear?: number | undefined;
  /** type='fictionalTime' / operation='set' only. Month component (1-12). */
  timeMonth?: number | undefined;
  /** type='fictionalTime' / operation='set' only. Day component (1-31). */
  timeDay?: number | undefined;
  /** type='fictionalTime' / operation='set' only. Hour component (0-23). */
  timeHour?: number | undefined;
  /** type='fictionalTime' / operation='set' only. Minute component (0-59). */
  timeMinute?: number | undefined;
  /** type='fictionalTime' / operation='advance'|'subtract' only. Unit of advance: 'minutes' | 'hours' | 'days' | 'weeks' | 'months' | 'years'. */
  timeUnit?: string | undefined;
}

/**
 * Set GPS Location - Write a named GPS point set into story state — capture the player's current position, set explicit coordinates, or randomly scatter points around a center. A GpsLocation beat can then geofence the named set dynamically (bind an entry to the same name), and a Condition beat can react to it.
 * Category: invisible
 * Connection Type: single
 */
export interface SetGpsLocationParameters {
  /** 'capture' pins the player's current position; 'explicit' stores author-entered coordinates; 'scatter' randomly distributes points within a radius of a center at play time; 'preset' writes a set of points you place and review on a map at authoring time (optionally auto-generated onto streets/parks). */
  mode: string;
  /** preset mode: author-curated GPS points ({ lat, lng, radiusMeters? }) placed and reviewed on a map, optionally auto-generated onto walkable streets/parks. Written verbatim at play time — no network or sensor needed. */
  presetPoints?: Object[] | undefined;
  /** Name of the GPS point set to write. Reference this name from a GpsLocation entry (its 'pointName') to geofence these points. */
  pointName: string;
  /** Latitude (WGS84). Used by 'explicit' mode, and by 'scatter' when the center source is explicit coordinates. */
  lat?: number | undefined;
  /** Longitude (WGS84). Used by 'explicit' mode, and by 'scatter' when the center source is explicit coordinates. */
  lng?: number | undefined;
  /** Optional geofence radius (metres) stamped on each stored point; falls back to the GpsLocation beat's radius when omitted. */
  pointRadiusMeters?: number | undefined;
  /** scatter mode: how many points to generate. */
  count?: number | undefined;
  /** scatter mode: maximum distance (metres) from the center to scatter points. */
  scatterRadiusMeters?: number | undefined;
  /** scatter mode: where the scatter is centered. */
  centerSource?: string | undefined;
  /** scatter mode with center source 'point': the name of the point set to center on (uses its first point). */
  centerPointName?: string | undefined;
  /** scatter mode: 'uniform' places points by pure math (offline, may land inside buildings/water); 'walkable' snaps points onto real streets, paths, and parks via OpenStreetMap (needs a network connection at play time; falls back to uniform when coverage is thin or the lookup fails). */
  placement?: string | undefined;
  /** Fallback latitude used when the sensor is unavailable / permission denied (capture, or scatter-from-current). */
  fallbackLat?: number | undefined;
  /** Fallback longitude used when the sensor is unavailable / permission denied (capture, or scatter-from-current). */
  fallbackLng?: number | undefined;
  /** Next beat after the points are stored */
  connection: Connection;
}

/**
 * Condition Check - Conditional branching logic
 * Category: invisible
 * Connection Type: conditional
 */
export interface ConditionBeatParameters {
  /** Condition to evaluate */
  condition: Condition;
  /** Target if condition is true */
  trueConnection: Connection;
  /** Target if condition is false */
  falseConnection?: Connection | undefined;
  /** Further conditions checked together with `condition`, each in the same shape (e.g. {"type":"variable","variableName":"attachedOldChat","operator":"==","value":true}). With conditionsMatch 'any' the beat takes trueConnection when AT LEAST ONE condition holds (OR); with 'all' (default) only when EVERY condition holds (AND). Use this instead of chaining several Condition Check beats for one decision. */
  moreConditions?: Object[] | undefined;
  /** How `condition` and `moreConditions` combine: 'all' = every one must hold (AND), 'any' = at least one (OR). Only matters when moreConditions has entries. */
  conditionsMatch?: string | undefined;
}

/**
 * Duration Screen - Timed display screen
 * Category: visible
 * Connection Type: single
 */
export interface DurScreenParameters {
  /** Soft responsive layout intent for slot-mode rendering (per-slot preferredLines / anchor / gap). Visual-Editor managed; NEVER serialized as baked locations[] — a beat carrying slotIntent and no locations[] stays responsive (slot mode). Absent → pure flow. */
  slotIntent?: Object | undefined;
  /** Responsive motion intent for slot-mode rendering (P3-anim). Per-slot enter/exit/emphasis presets resolved against the slot's responsive box — survives reflow/orientation. Distinct from the legacy `animations` (AnimationPath[] over absolute x/y). Absent → no animation. P3-anim-1 supports the 'fade' enter preset; further presets land per the P3-anim phasing in project_responsive_layout_system memory. */
  slotAnimations?: Object | undefined;
  /** Text to display. Supports markdown-lite formatting: **bold**, *italic*, ~~strikethrough~~, ==highlight== — use sparingly, for emphasis a reader should feel. A backslash shows a marker character itself: \* for a literal *, \_ for _. */
  text: string;
  /** Optional array of text variations. Combined with main text for random selection at runtime. */
  textVariations?: String[] | undefined;
  /** Display duration in SECONDS (fractional allowed, e.g. 0.5). Set proportional to text length — roughly ceil(words / 200 * 60 * 1.5), minimum ~3s. Legacy projects storing milliseconds (value > 60) are auto-migrated to seconds on load. */
  duration: number;
  /** Who speaks this beat's text (for TTS voice and optional display) */
  speaker?: string | undefined;
  /** Show speaker name to the interactor */
  showSpeaker?: boolean | undefined;
  /** Target beat after duration expires */
  connection?: Connection | undefined;
  /** Annotate the screen HUDs when this beat is entered. The beat is held inert until the interactor acknowledges, so they can't click past the explanation. */
  explainHuds?: boolean | undefined;
  /** Keep this beat's shape on every device (fixed-frame island, decision C 2026-08-31). When true, a mobile/cover player letterboxes this beat at its authored aspect instead of cover-cropping it — nothing is cut off, at the cost of bars. Use for compositions designed as a frame (title cards, illustrated spreads, precisely staged scenes). Default false: the beat crops like the rest of the story. */
  fixedFrame?: boolean | undefined;
}

/**
 * Random Target - Randomly picks the next beat — the random branch. Each branch can set state when drawn (effects) and be more or less likely (weight), e.g. draw case variant A/B/C and record which one in a variable.
 * Category: invisible
 * Connection Type: multiple
 */
export interface RandomTargetParameters {
  /** The branches. Each is a bare beat id ("beat_12") or an object { "target": "beat_12", "weight": 2, "effects": [ … ] } — weight defaults to 1 (0 = never drawn), effects run when that branch is drawn (same effect shapes as choices). Use bare ids when no branch needs either. */
  choices: Connection[];
}

/**
 * Set Timer - Set or clear a named timer
 * Category: invisible
 * Connection Type: single
 */
export interface SetTimerParameters {
  /** Timer name */
  name: string;
  /** Timer value in seconds (0 to clear) */
  value: number;
  /** Beat to jump to when timer expires */
  timerTarget: string;
  /** Next beat after timer is set */
  connection: Connection;
}

/**
 * Inventory Management - Add, remove, or transfer inventory items with optional quantity
 * Category: invisible
 * Connection Type: single
 */
export interface AddRemoveInventoryParameters {
  /** Action: add, remove, or transfer */
  action: string;
  /** Item name */
  item: string;
  /** Number of items to add/remove/transfer. Can be a number or variable name (e.g., $goldAmount). The runtime accepts both forms; the schema declares string because it's the most general (variable refs need to be strings). The pipeline coerces emitted numbers/booleans to string so AI output validates without per-field carve-outs. */
  quantity?: string | undefined;
  /** Character name (for add/remove) */
  character: string;
  /** Source character (for transfer) */
  fromChar?: string | undefined;
  /** Target character (for transfer) */
  toChar?: string | undefined;
  /** Picture for the item in the inventory HUD (an image asset id). Give one when the item is new to the story, i.e. not in a character's starting inventory and not picked up through a Pick Prop beat that already shows it. The picture belongs to the item name, so every later add or transfer of the same item shows it too. Add/remove inventory effects on choices and links take the same picture as itemImage. */
  itemImage?: string | undefined;
  /** Next beat after inventory change */
  connection: Connection;
}

/**
 * Update Affect - Nudge a character's mood and/or strengthen a sentiment toward another entity. The runtime clamps each axis and sentiment strength to [-1, 1].
 * Category: invisible
 * Connection Type: single
 */
export interface UpdateAffectParameters {
  /** Character whose affect changes */
  character: string;
  /** Pushes the character's mood pleasanter (positive) or unpleasanter (negative). Runtime clamps the resulting mood to [-1, 1]. */
  moodValenceDelta?: number | undefined;
  /** Pushes the character calmer (negative) or more excited (positive). Clamped to [-1, 1]. */
  moodArousalDelta?: number | undefined;
  /** Entity the sentiment is directed at (Character.id, item name, beat id, or any author tag). */
  sentimentTarget?: string | undefined;
  /** Emotion label (e.g. trust, fear, anger, joy, pride, shame). Free-text — no enforced palette. */
  sentimentEmotion?: string | undefined;
  /** Adds to (or subtracts from) the existing (target, emotion) sentiment strength. Negative values weaken or invert the feeling. Clamped to [-1, 1]. */
  sentimentDelta?: number | undefined;
  /** Emotion name to fire (e.g. joy, anger, fear). When the emotion is in the project's emotion palette, mood is auto-nudged by its weights — no need to also set mood deltas above. Unknown names still update the level but skip the mood side-effect so typos are surfaced. */
  emotion?: string | undefined;
  /** Intensity delta for the named emotion. Positive bumps the emotion; negative reduces it. Clamped to [0, 1] post-add. */
  emotionDelta?: number | undefined;
  /** Next beat after the affect update */
  connection: Connection;
  /** v0.9.45+ canonical shape — an ordered list of Effects (mood nudge, sentiment delta, emotion fire, goal status, variant switch, bookmark, …). When present, this replaces the legacy single-row fields above (moodValenceDelta, sentimentTarget, …). The migration helpers in core promote legacy shapes into this array on load. */
  effects?: Effect[] | undefined;
}

/**
 * GPS Location - Show one or more GPS-anchored locations on a map. Each location has its own next-beat target and Effects bundle (counters, mood, sentiment, etc) — the first location the player crosses into (or out of) wins, like a movement choice on a map. The runtime probes GPS permission via ensureXRPermission and falls back per the project's LocationSettings.onPermissionDenied policy.
 * Category: xr
 * Connection Type: multiple
 */
export interface GpsLocationParameters {
  /** Behaviour mode: 'display' shows the map with a continue button (no waiting); 'trigger-on-arrival' resolves when the player enters the radius; 'trigger-on-departure' resolves when the player leaves it. */
  mode: string;
  /** Target latitude in degrees (WGS84). E.g. 51.5074 for London. */
  targetLat: number;
  /** Target longitude in degrees (WGS84). E.g. -0.1278 for London. */
  targetLng: number;
  /** Proximity radius in metres. Falls back to the project's LocationSettings.defaultProximityRadiusM when unset, then 25m. */
  radiusMeters?: number | undefined;
  /** Instructional text shown over the map (e.g. 'Walk to the meeting point at the fountain'). */
  text?: string | undefined;
  /** Continue button label (display mode). */
  buttonText?: string | undefined;
  /** Optional skip / cancel button label. Lets the player exit the beat without waiting for arrival. */
  cancelButtonText?: string | undefined;
  /** Optional timeout in milliseconds. The beat resolves with 'timeout' if no arrival / departure / skip happens within this window. */
  timeoutMs?: number | undefined;
  /** Visual style for the map. */
  mapStyle?: string | undefined;
  /** Whether to show the player's current location on the map. */
  showPlayerMarker?: boolean | undefined;
  /** Next beat after the GPS beat resolves (regardless of how — arrival, timeout, skip). */
  connection: Connection;
}

/**
 * Indoor Location - Show a floor plan for this beat with one or more target Bluetooth beacons. Each beat carries its own floor plan + dimensions, so different beats can show different rooms or scales. Each location has its own (x, y) on this floor plan, beaconUuid, target beat, and Effects bundle. The first beacon the player walks within radius wins.
 * Category: xr
 * Connection Type: multiple
 */
export interface IndoorLocationParameters {
  /** Behaviour mode: 'display' shows the floor plan with a continue button; 'trigger-on-arrival' resolves when the player enters the radius around the target beacon; 'trigger-on-departure' resolves when the player leaves it. */
  mode: string;
  /** UUID of the target beacon — must match a beacon configured in Project Settings ▸ Location & AR ▸ Indoor venue ▸ Beacons. */
  targetBeaconUuid: string;
  /** Proximity radius in metres. Falls back to LocationSettings.defaultProximityRadiusM when unset, then 5m (room-scale default — indoor is tighter than outdoor). */
  radiusMeters?: number | undefined;
  /** Instructional text shown over the floor plan (e.g. 'Find the artefact in the east wing'). */
  text?: string | undefined;
  /** Continue button label (display mode). */
  buttonText?: string | undefined;
  /** Optional skip / cancel button label. */
  cancelButtonText?: string | undefined;
  /** Optional timeout in milliseconds. Beat resolves with 'timeout' if no arrival / departure / skip within this window. */
  timeoutMs?: number | undefined;
  /** Next beat after the indoor-location beat resolves. */
  connection: Connection;
}

/**
 * Input Text - Prompts user for text input and stores in a variable or character display name
 * Category: visible
 * Connection Type: single
 */
export interface InputTextParameters {
  /** Question or prompt text to display. Supports markdown-lite formatting: **bold**, *italic*, ~~strikethrough~~, ==highlight== — use sparingly, for emphasis a reader should feel. A backslash shows a marker character itself: \* for a literal *, \_ for _. */
  prompt: string;
  /** Save input to: 'variable', 'characterName', or 'counter' */
  saveToType: string;
  /** Variable name to store the input (when saveToType='variable'). AI sometimes emits 'variableName' — pipeline aliases it to 'variable'. */
  variable?: string | undefined;
  /** Character ID to update display name (when saveToType='characterName') */
  characterId?: string | undefined;
  /** Counter name to store numeric input (when saveToType='counter') */
  counter?: string | undefined;
  /** Counter operation: 'set' or 'change' (when saveToType='counter') */
  counterOperation?: string | undefined;
  /** Optional placeholder text for input field */
  placeholder?: string | undefined;
  /** Validation type: none, numeric, email, alphanumeric */
  validation?: string | undefined;
  /** Minimum character length */
  minLength?: number | undefined;
  /** Maximum character length */
  maxLength?: number | undefined;
  /** Whether input is required */
  required?: boolean | undefined;
  /** Text for submit button */
  buttonText?: string | undefined;
  /** Who speaks this beat's text (for TTS voice and optional display) */
  speaker?: string | undefined;
  /** Show speaker name to the interactor */
  showSpeaker?: boolean | undefined;
  /** Target beat after input is submitted */
  connection: Connection;
  /** Annotate the screen HUDs when this beat is entered. The beat is held inert until the interactor acknowledges, so they can't click past the explanation. */
  explainHuds?: boolean | undefined;
  /** Keep this beat's shape on every device (fixed-frame island, decision C 2026-08-31). When true, a mobile/cover player letterboxes this beat at its authored aspect instead of cover-cropping it — nothing is cut off, at the cost of bars. Use for compositions designed as a frame (title cards, illustrated spreads, precisely staged scenes). Default false: the beat crops like the rest of the story. */
  fixedFrame?: boolean | undefined;
}

/**
 * Input Image - Lets the player submit a photo (camera or upload). The image is analyzed by AI and the resulting text is stored in a variable.
 * Category: visible
 * Connection Type: single
 */
export interface InputImageParameters {
  /** Question or instruction shown to the player */
  prompt: string;
  /** Instruction for the AI describing what to extract from the image. Not shown to the player; stays in the source language. */
  analysisPrompt: string;
  /** Variable name that receives the AI's answer text */
  saveTo: string;
  /** How the player provides the image */
  imageSource?: string | undefined;
  /** Submit button label */
  buttonText?: string | undefined;
  /** Skip button label (lets the player continue without an image) */
  cancelButtonText?: string | undefined;
  /** Stored in the variable when AI is unavailable, fails, or the player skips */
  fallbackValue?: string | undefined;
  /** Maximum AI response time in ms before falling back */
  timeout?: number | undefined;
  /** Who speaks this beat's text (for TTS voice and optional display) */
  speaker?: string | undefined;
  /** Show speaker name to the interactor */
  showSpeaker?: boolean | undefined;
  /** Target beat after the image is analyzed (or the player skips) */
  connection: Connection;
  /** Annotate the screen HUDs when this beat is entered. The beat is held inert until the interactor acknowledges, so they can't click past the explanation. */
  explainHuds?: boolean | undefined;
  /** Keep this beat's shape on every device (fixed-frame island, decision C 2026-08-31). When true, a mobile/cover player letterboxes this beat at its authored aspect instead of cover-cropping it — nothing is cut off, at the cost of bars. Use for compositions designed as a frame (title cards, illustrated spreads, precisely staged scenes). Default false: the beat crops like the rest of the story. */
  fixedFrame?: boolean | undefined;
}

/**
 * Keypad - Numeric keypad for phone, safe lock, PIN entry
 * Category: visible
 * Connection Type: single
 */
export interface KeypadParameters {
  /** Prompt text displayed above the keypad */
  prompt: string;
  /** Keypad layout: numeric (1-9,←,0,✓), phone (1-9,*,0,#), pin (1-9,C,0,✓) */
  layout?: string | undefined;
  /** Maximum number of digits */
  maxDigits?: number | undefined;
  /** Minimum number of digits */
  minDigits?: number | undefined;
  /** Expected code (empty = accept any input) */
  correctCode?: string | undefined;
  /** Beat to navigate to on wrong code. Shown in the flowchart as a 'Wrong code' link. */
  failTarget?: string | undefined;
  /** Maximum attempts (0 = unlimited) */
  maxAttempts?: number | undefined;
  /** Show * instead of digits */
  maskInput?: boolean | undefined;
  /** Save input to: variable or counter */
  saveToType?: string | undefined;
  /** Variable name to store the entered code */
  variable?: string | undefined;
  /** Counter name to store numeric input */
  counter?: string | undefined;
  /** Counter operation: set or change */
  counterOperation?: string | undefined;
  /** Submit button text */
  buttonText?: string | undefined;
  /** Clear button text */
  clearButtonText?: string | undefined;
  /** Show digit display area above keypad */
  showDisplay?: boolean | undefined;
  /** Target beat after code is entered */
  connection: Connection;
  /** Annotate the screen HUDs when this beat is entered. The beat is held inert until the interactor acknowledges, so they can't click past the explanation. */
  explainHuds?: boolean | undefined;
  /** Keep this beat's shape on every device (fixed-frame island, decision C 2026-08-31). When true, a mobile/cover player letterboxes this beat at its authored aspect instead of cover-cropping it — nothing is cut off, at the cost of bars. Use for compositions designed as a frame (title cards, illustrated spreads, precisely staged scenes). Default false: the beat crops like the rest of the story. */
  fixedFrame?: boolean | undefined;
}

/**
 * QR Scan - Opens the camera and waits for the player to scan a QR code. The decoded string is saved to a variable, then the beat branches.
 * Category: visible
 * Connection Type: single
 */
export interface QrScanParameters {
  /** Instruction shown above the camera preview */
  prompt: string;
  /** Variable name to receive the decoded value (used when the QR is not an asaps:// URI, or interpretAsapsUri is off) */
  saveTo: string;
  /** When true and the scanned code is a valid asaps:// URI (e.g. asaps://beat/<id>, asaps://variable/<name>/<value>, asaps://inventory/add/<item>), apply it directly instead of just saving to a variable. Non-asaps codes still save to the variable. */
  interpretAsapsUri?: boolean | undefined;
  /** Which camera to use */
  facing?: string | undefined;
  /** Optional regex patterns — only codes that match resolve. Leave empty to accept any code. */
  matchPatterns?: String[] | undefined;
  /** Authoring metadata only: beat IDs that printed asaps://beat/<id> QR codes for this beat jump to. NOT a runtime route (the scanned code carries the jump) — these are declared in the QR generator so the flowchart can draw the otherwise-invisible jumps as dashed edges. No generic inspector control; managed by the QR generator panel. */
  qrJumpTargets?: String[] | undefined;
  /** Small helper text shown near the scan target */
  helperText?: string | undefined;
  /** Cancel/skip button label */
  cancelButtonText?: string | undefined;
  /** Who speaks this beat's text (for TTS voice and optional display) */
  speaker?: string | undefined;
  /** Show speaker name to the interactor */
  showSpeaker?: boolean | undefined;
  /** Target beat after a code is scanned (or the player cancels) */
  connection: Connection;
  /** Annotate the screen HUDs when this beat is entered. The beat is held inert until the interactor acknowledges, so they can't click past the explanation. */
  explainHuds?: boolean | undefined;
  /** Keep this beat's shape on every device (fixed-frame island, decision C 2026-08-31). When true, a mobile/cover player letterboxes this beat at its authored aspect instead of cover-cropping it — nothing is cut off, at the cost of bars. Use for compositions designed as a frame (title cards, illustrated spreads, precisely staged scenes). Default false: the beat crops like the rest of the story. */
  fixedFrame?: boolean | undefined;
}

/**
 * AR Scene - Augmented-reality scene with marker tracking. The player aims the camera at a printed marker; overlay anchors (text, image, tappable cards) attach to the marker. Each anchor's tap routes through an asaps:// URI or target beat id, so authors get treasure-hunt / pick-the-clue mechanics without scripting.
 * Category: visible
 * Connection Type: multiple
 */
export interface ArBeatParameters {
  /** Instruction shown above the AR view */
  prompt?: string | undefined;
  /** How anchors are placed in the scene. Phase 1: only 'marker' is implemented (image-target tracking via MindAR). 'world' and 'face' are reserved for Phase 2. */
  trackingMode?: string | undefined;
  /** Asset ID of a pre-compiled .mind file produced by the MindAR compiler (https://hiukim.github.io/mind-ar-js-doc/tools/compile/). Used as the image target the camera tracks. */
  markerAssetId?: string | undefined;
  /** Overlay anchors attached to the marker. Each anchor has a label, optional sprite, and an onTap target (asaps:// URI or beat id). */
  anchors?: Object[] | undefined;
  /** Cancel button label */
  cancelButtonText?: string | undefined;
  /** Target beat when the player skips, when permission is denied, or when no anchor is tapped. Shown in the flowchart as a 'Skip / no anchor' link. */
  fallbackTarget?: string | undefined;
  /** Who speaks this beat's text */
  speaker?: string | undefined;
  /** Show speaker name to the interactor */
  showSpeaker?: boolean | undefined;
  /** Annotate the screen HUDs when this beat is entered. The beat is held inert until the interactor acknowledges, so they can't click past the explanation. */
  explainHuds?: boolean | undefined;
  /** Keep this beat's shape on every device (fixed-frame island, decision C 2026-08-31). When true, a mobile/cover player letterboxes this beat at its authored aspect instead of cover-cropping it — nothing is cut off, at the cost of bars. Use for compositions designed as a frame (title cards, illustrated spreads, precisely staged scenes). Default false: the beat crops like the rest of the story. */
  fixedFrame?: boolean | undefined;
}

/**
 * Web View - Embed a live external web page. The player interacts until they hit the Done button, navigate to an exit URL pattern, or post a result back from the page.
 * Category: visible
 * Connection Type: single
 */
export interface WebViewParameters {
  /** URL to embed. NOTE: many public sites block iframe embedding (X-Frame-Options / CSP frame-ancestors). Electron desktop bypasses this; the web/PW preview cannot. */
  url: string;
  /** Optional instruction shown above the embedded page */
  prompt?: string | undefined;
  /** Optional regex — when the embedded page navigates to a URL matching this pattern, the beat advances automatically. Iframe origin restrictions may prevent detecting cross-origin navigation; Electron <webview> can observe it. */
  exitUrlPattern?: string | undefined;
  /** Story variable names to inject into the URL as a hash fragment (e.g. #userName=Alice). Lets the embedded page read story state without an API call. */
  passContext?: String[] | undefined;
  /** Variable to receive a value posted from the page via postMessage({asaps:'result', value: ...}). Empty = ignore postMessage. */
  saveTo?: string | undefined;
  /** Label for the manual exit button */
  doneButtonText?: string | undefined;
  /** Who speaks this beat's text */
  speaker?: string | undefined;
  /** Show speaker name to the interactor */
  showSpeaker?: boolean | undefined;
  /** Target beat after the player exits the web view */
  connection: Connection;
  /** Annotate the screen HUDs when this beat is entered. The beat is held inert until the interactor acknowledges, so they can't click past the explanation. */
  explainHuds?: boolean | undefined;
  /** Keep this beat's shape on every device (fixed-frame island, decision C 2026-08-31). When true, a mobile/cover player letterboxes this beat at its authored aspect instead of cover-cropping it — nothing is cut off, at the cost of bars. Use for compositions designed as a frame (title cards, illustrated spreads, precisely staged scenes). Default false: the beat crops like the rest of the story. */
  fixedFrame?: boolean | undefined;
}

/**
 * Hyper Text - Text with clickable hyperlinked words that branch to different beats
 * Category: visible
 * Connection Type: multiple
 */
export interface HyperTextParameters {
  /** Main text content with hyperlinked words */
  text: string;
  /** Array of { word: string, targetBeatId: string, style?: object } */
  hyperlinks: Object[];
  /** Whether user can click multiple links */
  allowMultipleClicks?: boolean | undefined;
  /** Color for hyperlinked text */
  highlightColor?: string | undefined;
  /** Color when hovering over hyperlinks */
  hoverColor?: string | undefined;
  /** Who speaks this beat's text (for TTS voice and optional display) */
  speaker?: string | undefined;
  /** Show speaker name to the interactor */
  showSpeaker?: boolean | undefined;
  /** Annotate the screen HUDs when this beat is entered. The beat is held inert until the interactor acknowledges, so they can't click past the explanation. */
  explainHuds?: boolean | undefined;
  /** Keep this beat's shape on every device (fixed-frame island, decision C 2026-08-31). When true, a mobile/cover player letterboxes this beat at its authored aspect instead of cover-cropping it — nothing is cut off, at the cost of bars. Use for compositions designed as a frame (title cards, illustrated spreads, precisely staged scenes). Default false: the beat crops like the rest of the story. */
  fixedFrame?: boolean | undefined;
}

/**
 * Online Content - Fetch and display real-time data from web APIs or AI queries
 * Category: visible
 * Connection Type: single
 */
export interface OnlineContentParameters {
  /** Soft responsive layout intent for slot-mode rendering (per-slot preferredLines / anchor / gap). Visual-Editor managed; NEVER serialized as baked locations[] — a beat carrying slotIntent and no locations[] stays responsive (slot mode). Absent → pure flow. */
  slotIntent?: Object | undefined;
  /** Responsive motion intent for slot-mode rendering (P3-anim). Per-slot enter/exit/emphasis presets resolved against the slot's responsive box — survives reflow/orientation. Distinct from the legacy `animations` (AnimationPath[] over absolute x/y). Absent → no animation. P3-anim-1 supports the 'fade' enter preset; further presets land per the P3-anim phasing in project_responsive_layout_system memory. */
  slotAnimations?: Object | undefined;
  /** Data source type: 'api' for direct API calls, 'ai-query' for AI-powered search */
  sourceType: string;
  /** API URL to fetch (supports ${variable} interpolation) */
  apiUrl?: string | undefined;
  /** Query parameters for the API */
  apiParams?: Object | undefined;
  /** JSONPath to extract data (e.g., $.current.temp_c) */
  jsonPath?: string | undefined;
  /** Query for AI to search and summarize (supports ${variable} interpolation) */
  query?: string | undefined;
  /** Title displayed above the content (auto-derived from query if not set) */
  title?: string | undefined;
  /** Maximum word count for AI-generated content */
  maxWords?: number | undefined;
  /** Template for displaying result (use {{data}} placeholder) */
  displayTemplate?: string | undefined;
  /** Continue button text */
  buttonText?: string | undefined;
  /** Message to show if fetch fails */
  errorMessage?: string | undefined;
  /** Target beat when button is clicked */
  connection: Connection;
  /** Annotate the screen HUDs when this beat is entered. The beat is held inert until the interactor acknowledges, so they can't click past the explanation. */
  explainHuds?: boolean | undefined;
  /** Keep this beat's shape on every device (fixed-frame island, decision C 2026-08-31). When true, a mobile/cover player letterboxes this beat at its authored aspect instead of cover-cropping it — nothing is cut off, at the cost of bars. Use for compositions designed as a frame (title cards, illustrated spreads, precisely staged scenes). Default false: the beat crops like the rest of the story. */
  fixedFrame?: boolean | undefined;
}

/**
 * AI Condition - AI-driven branching that analyzes player state to determine path
 * Category: invisible
 * Connection Type: multiple
 */
export interface AiConditionParameters {
  /** Prompt describing what the AI should evaluate */
  prompt: string;
  /** Categories for AI to choose from */
  categories: Object[];
  /** Include player variables in evaluation */
  evaluateVariables?: boolean | undefined;
  /** Include player inventory in evaluation */
  evaluateInventory?: boolean | undefined;
  /** Include beat history in evaluation */
  evaluateHistory?: boolean | undefined;
  /** Include counters in evaluation */
  evaluateCounters?: boolean | undefined;
  /** Include rich choice history in evaluation (what choices were made) */
  evaluateChoiceHistory?: boolean | undefined;
  /** Fallback target if AI can't decide (used when no category matches). Shown in the flowchart as a 'Fallback' link. */
  fallbackTarget?: string | undefined;
  /** Maximum response time in ms */
  timeout?: number | undefined;
}

/**
 * AI Dialog Tree - Generate personalized dialog trees at runtime using AI
 * Category: visible
 * Connection Type: multiple
 */
export interface AiDialogTreeParameters {
  /** Scene description for context */
  scenario: string;
  /** NPC name the player is talking to */
  npcName: string;
  /** How the NPC behaves in THIS scene — mood, attitude, what they want right now (e.g. "in a hurry, suspicious of the player, hiding that the shop is closing"). Who the NPC is (identity, background, personality) belongs in the character's description: set npcName to a defined character's id and the runtime sends that description to the AI on every turn. Do NOT repeat the character's description here. Only for a free-text npcName (no defined character) describe the NPC here as well. */
  npcPersonality?: string | undefined;
  /** Include player variables in context */
  includeVariables?: boolean | undefined;
  /** Include player inventory in context */
  includeInventory?: boolean | undefined;
  /** Include visited beats in context */
  includeVisitedBeats?: boolean | undefined;
  /** Include rich choice history in context (what choices were made) */
  includeChoiceHistory?: boolean | undefined;
  /** Maximum conversation turns */
  maxTurns?: number | undefined;
  /** How long each NPC line in the generated tree is. 'short' (default) = one to three short sentences with at most one question; 'medium' = two to four sentences; 'none' = no rule beyond keeping the tree compact. */
  replyLength?: string | undefined;
  /** Cap on player choices per dialog node AFTER the opening turn (the opening turn may offer one more). Tree size — and generation TIME the player waits — grow exponentially with branching: at 5 turns, 3 choices per turn is a 40+ node tree (about 2 minutes to generate on any model), while 2 halves it and 5-turn depth with cap 2 is the sweet spot for a personal conversation. Unset = the model chooses (2-3). Generating stories SHOULD set this (2 is a good default) on any aiDialogTree with maxTurns 4+. */
  maxChoicesPerTurn?: number | undefined;
  /** How the dialog renders. 'stacked' keeps the NPC text on top with choices below (visual-novel). 'conversation' lays text on one side and choices on the other. 'chat-scroll' is a scrollable chat history. 'chat-bubble' shows one bubble at a time. 'custom' reads slotIntent anchors. Lives in the LEFT-side VE settings panel. */
  layoutTemplate?: string | undefined;
  /** Show character avatars beside the lines in the chat layouts (chat-scroll, chat-bubble) */
  showAvatars?: boolean | undefined;
  /** Exit targets for conversation outcomes */
  exitTargets: Object[];
  /** Extra instructions for the AI that writes the dialog tree — what to reference, what to avoid, the tone (e.g. "Reference the player's earlier choices; inform without preaching"). Never shown to the player. */
  systemInstructions?: string | undefined;
  /** Delay before showing choices */
  choiceDelay?: number | undefined;
  /** Annotate the screen HUDs when this beat is entered. The beat is held inert until the interactor acknowledges, so they can't click past the explanation. */
  explainHuds?: boolean | undefined;
  /** Keep this beat's shape on every device (fixed-frame island, decision C 2026-08-31). When true, a mobile/cover player letterboxes this beat at its authored aspect instead of cover-cropping it — nothing is cut off, at the cost of bars. Use for compositions designed as a frame (title cards, illustrated spreads, precisely staged scenes). Default false: the beat crops like the rest of the story. */
  fixedFrame?: boolean | undefined;
}

/**
 * AI Summary - Generate a narrative summary of the player's journey
 * Category: visible
 * Connection Type: single
 */
export interface AiSummaryParameters {
  /** Soft responsive layout intent for slot-mode rendering (per-slot preferredLines / anchor / gap). Visual-Editor managed; NEVER serialized as baked locations[] — a beat carrying slotIntent and no locations[] stays responsive (slot mode). Absent → pure flow. */
  slotIntent?: Object | undefined;
  /** Responsive motion intent for slot-mode rendering (P3-anim). Per-slot enter/exit/emphasis presets resolved against the slot's responsive box — survives reflow/orientation. Distinct from the legacy `animations` (AnimationPath[] over absolute x/y). Absent → no animation. P3-anim-1 supports the 'fade' enter preset; further presets land per the P3-anim phasing in project_responsive_layout_system memory. */
  slotAnimations?: Object | undefined;
  /** Custom instructions for summary style */
  prompt?: string | undefined;
  /** Include player variables in summary */
  includeVariables?: boolean | undefined;
  /** Include player inventory in summary */
  includeInventory?: boolean | undefined;
  /** Include visited beats in summary */
  includeVisitedBeats?: boolean | undefined;
  /** Include rich choice history in summary (what choices were made) */
  includeChoiceHistory?: boolean | undefined;
  /** Include final counter values */
  includeCounters?: boolean | undefined;
  /** Summary style */
  summaryStyle?: string | undefined;
  /** Summary length */
  maxLength?: string | undefined;
  /** Title above summary */
  title?: string | undefined;
  /** Show restart button */
  showRestart?: boolean | undefined;
  /** Show credits button */
  showCredits?: boolean | undefined;
  /** Beat the Restart button leads to (state is reset first when resetOnRestart): usually the title screen or the project's start beat, or any other beat. REQUIRED while showRestart is on. Shown in the flowchart as a ↺ Restart link. This — not a connection — is an ending summary's restart: connections are where a checkpoint summary continues. */
  restartTarget?: string | undefined;
  /** Alias of restartTarget — accepted because AI generation commonly emits this name. Both shapes resolve to the restart target. */
  connection?: Connection | undefined;
  /** Reset state on restart. Items marked keepOnRestart (variables, character counters) or keepVariantOnRestart (characters) survive; the built-in ${playthrough} counts the runs */
  resetOnRestart?: boolean | undefined;
  /** Clear all variables */
  resetVariables?: boolean | undefined;
  /** Clear story counters and every character's counters (back to their starting values) */
  resetCounters?: boolean | undefined;
  /** Clear inventory */
  resetInventory?: boolean | undefined;
  /** Clear all timers */
  resetTimers?: boolean | undefined;
  /** Clear fictional time */
  resetFictionalTime?: boolean | undefined;
  /** Clear visited beat tracking */
  resetVisitedTracking?: boolean | undefined;
  /** Reset the characters: feelings (mood, sentiments, emotions), the active variant (drawn again or back to the default), when their HUD appears, and character variables. Untick to let characters remember the last playthrough while the rest resets. Anything marked keepOnRestart / keepVariantOnRestart survives either way */
  resetCharacters?: boolean | undefined;
  /** Clear beat history */
  resetHistory?: boolean | undefined;
  /** Text for restart button */
  restartText?: string | undefined;
  /** Text for credits button */
  creditsText?: string | undefined;
  /** Title text for the credits page */
  creditsPageTitle?: string | undefined;
  /** Body text for the credits page (auto-populated from metadata if empty) */
  creditsPageBody?: string | undefined;
  /** Text for the close button on credits page */
  creditsCloseText?: string | undefined;
  /** Annotate the screen HUDs when this beat is entered. The beat is held inert until the interactor acknowledges, so they can't click past the explanation. */
  explainHuds?: boolean | undefined;
  /** Keep this beat's shape on every device (fixed-frame island, decision C 2026-08-31). When true, a mobile/cover player letterboxes this beat at its authored aspect instead of cover-cropping it — nothing is cut off, at the cost of bars. Use for compositions designed as a frame (title cards, illustrated spreads, precisely staged scenes). Default false: the beat crops like the rest of the story. */
  fixedFrame?: boolean | undefined;
}

/**
 * AI Info Text - Generate contextual 1-2 sentence info text using AI at runtime
 * Category: visible
 * Connection Type: single
 */
export interface AiInfoTextParameters {
  /** Soft responsive layout intent for slot-mode rendering (per-slot preferredLines / anchor / gap). Visual-Editor managed; NEVER serialized as baked locations[] — a beat carrying slotIntent and no locations[] stays responsive (slot mode). Absent → pure flow. */
  slotIntent?: Object | undefined;
  /** Responsive motion intent for slot-mode rendering (P3-anim). Per-slot enter/exit/emphasis presets resolved against the slot's responsive box — survives reflow/orientation. Distinct from the legacy `animations` (AnimationPath[] over absolute x/y). Absent → no animation. P3-anim-1 supports the 'fade' enter preset; further presets land per the P3-anim phasing in project_responsive_layout_system memory. */
  slotAnimations?: Object | undefined;
  /** Context/instruction for AI (e.g., "A merchant's reply when the player can't afford the item") */
  prompt: string;
  /** Specific variables to include in AI context (leave empty for all) */
  contextVariables?: String[] | undefined;
  /** Include player variables in context */
  includeVariables?: boolean | undefined;
  /** Include player inventory in context */
  includeInventory?: boolean | undefined;
  /** Include visited beats in context */
  includeHistory?: boolean | undefined;
  /** Include counters in context */
  includeCounters?: boolean | undefined;
  /** Include rich choice history in context (what choices were made) */
  includeChoiceHistory?: boolean | undefined;
  /** Maximum sentences to generate */
  maxSentences?: number | undefined;
  /** Text to show if AI is unavailable */
  fallbackText: string;
  /** Continue button text */
  buttonText?: string | undefined;
  /** Target beat when button is clicked */
  connection: Connection;
  /** Annotate the screen HUDs when this beat is entered. The beat is held inert until the interactor acknowledges, so they can't click past the explanation. */
  explainHuds?: boolean | undefined;
  /** Keep this beat's shape on every device (fixed-frame island, decision C 2026-08-31). When true, a mobile/cover player letterboxes this beat at its authored aspect instead of cover-cropping it — nothing is cut off, at the cost of bars. Use for compositions designed as a frame (title cards, illustrated spreads, precisely staged scenes). Default false: the beat crops like the rest of the story. */
  fixedFrame?: boolean | undefined;
}

/**
 * AI Duration Screen - Generate text using AI with automatic duration based on reading speed
 * Category: visible
 * Connection Type: single
 */
export interface AiDurScreenParameters {
  /** Context/instruction for AI (e.g., "Describe the atmosphere as the player enters the dark cave") */
  prompt: string;
  /** Specific variables to include in AI context (leave empty for all) */
  contextVariables?: String[] | undefined;
  /** Include player variables in context */
  includeVariables?: boolean | undefined;
  /** Include player inventory in context */
  includeInventory?: boolean | undefined;
  /** Include visited beats in context */
  includeHistory?: boolean | undefined;
  /** Include counters in context */
  includeCounters?: boolean | undefined;
  /** Include rich choice history in context (what choices were made) */
  includeChoiceHistory?: boolean | undefined;
  /** Maximum sentences to generate */
  maxSentences?: number | undefined;
  /** Text to show if AI is unavailable */
  fallbackText: string;
  /** Reading speed in words per minute (average adult: 200-250) */
  wordsPerMinute?: number | undefined;
  /** Minimum display duration in SECONDS. Legacy ms values (> 60) are auto-migrated to seconds on load. */
  minDuration?: number | undefined;
  /** Maximum display duration in SECONDS. Raised from the old 15s — a single dense paragraph (~55 words) needs ~25s, which the old ceiling clipped. Legacy ms values (> 60) are auto-migrated to seconds on load. */
  maxDuration?: number | undefined;
  /** Target beat after duration expires */
  connection?: Connection | undefined;
  /** Annotate the screen HUDs when this beat is entered. The beat is held inert until the interactor acknowledges, so they can't click past the explanation. */
  explainHuds?: boolean | undefined;
  /** Keep this beat's shape on every device (fixed-frame island, decision C 2026-08-31). When true, a mobile/cover player letterboxes this beat at its authored aspect instead of cover-cropping it — nothing is cut off, at the cost of bars. Use for compositions designed as a frame (title cards, illustrated spreads, precisely staged scenes). Default false: the beat crops like the rest of the story. */
  fixedFrame?: boolean | undefined;
}

/**
 * AI Conversation - Real-time AI conversation with author-defined steering rules. Each NPC response is generated fresh based on full conversation history and active directions.
 * Category: visible
 * Connection Type: multiple
 */
export interface AiConversationParameters {
  /** How the conversation is shown. 'Chat' = a scrolling messaging-app panel (reflows, best for responsive/mobile). 'Dialog' = one exchange at a time in a positioned NPC dialog box with a text input below it, like a Dialog Tree — supports fixed-canvas placement. */
  presentation?: string | undefined;
  /** Scene description for the conversation */
  scenario: string;
  /** Name of the NPC the player is talking to */
  npcName: string;
  /** How the NPC behaves in THIS scene — mood, attitude, what they want right now (e.g. "in a hurry, suspicious of the player, hiding that the shop is closing"). Who the NPC is (identity, background, personality) belongs in the character's description: set npcName to a defined character's id and the runtime sends that description to the AI on every turn. Do NOT repeat the character's description here. Only for a free-text npcName (no defined character) describe the NPC here as well. */
  npcPersonality?: string | undefined;
  /** NPC's opening line (if empty, AI generates one) If this beat is the interactor's first meeting with the NPC, introduce them HERE (name, what they are, one vivid detail) — scenario and npcPersonality are never shown to the interactor. */
  openingLine?: string | undefined;
  /** Conversation directions: trigger + action pairs that steer the conversation dynamically */
  directions?: Object[] | undefined;
  /** Maximum conversation turns before fallback exit */
  maxTurns?: number | undefined;
  /** How long the NPC's replies are. 'short' (default) = one to three short sentences and one question at a time, the way people talk; 'medium' = a short paragraph of up to about five sentences; 'none' = no rule, the model decides (often several paragraphs). Use 'short' for natural conversation; choose 'medium' for an NPC who explains or tells stories. */
  replyLength?: string | undefined;
  /** Beat to go to when max turns are reached — the bare beat id as a string (e.g. "beat_12"), not a { target } object. Also used if the AI is not set up or fails, so a story can always leave the conversation. */
  fallbackExitTarget?: Connection | undefined;
  /** Instruction for the NPC's closing line when Max Turns is reached (e.g. "apologise that time is up and suggest meeting again next week"). The NPC says it before the story moves to the fallback exit, so the conversation ends instead of stopping mid-exchange. Empty = no closing line. Direction exits have their own actionExitMessage. */
  fallbackExitMessage?: string | undefined;
  /** Include player variables in AI context */
  includeVariables?: boolean | undefined;
  /** Include player inventory in AI context */
  includeInventory?: boolean | undefined;
  /** Include visited beats in AI context */
  includeVisitedBeats?: boolean | undefined;
  /** Include rich choice history in AI context */
  includeChoiceHistory?: boolean | undefined;
  /** Show a microphone button for voice input. OFF by default and NOT something to turn on when generating a story: it only works after the author has set up a speech-to-text server (header STT menu). Leave it unset. */
  enableVoiceInput?: boolean | undefined;
  /** Language for speech recognition (BCP 47, e.g., 'en-US') */
  language?: string | undefined;
  /** Custom system instructions for the AI */
  systemInstructions?: string | undefined;
  /** Annotate the screen HUDs when this beat is entered. The beat is held inert until the interactor acknowledges, so they can't click past the explanation. */
  explainHuds?: boolean | undefined;
  /** Keep this beat's shape on every device (fixed-frame island, decision C 2026-08-31). When true, a mobile/cover player letterboxes this beat at its authored aspect instead of cover-cropping it — nothing is cut off, at the cost of bars. Use for compositions designed as a frame (title cards, illustrated spreads, precisely staged scenes). Default false: the beat crops like the rest of the story. */
  fixedFrame?: boolean | undefined;
}

// ============================================
// Beat Type Union and Maps
// ============================================

/**
 * Union type of all valid beat type names
 */
export type BeatType =
  | 'titleScreen'
  | 'infoText'
  | 'explanation'
  | 'dialogTree'
  | 'multiChoice'
  | 'chooseCharacter'
  | 'freeLayout'
  | 'movementChoice'
  | 'pickProp'
  | 'videoBeat'
  | 'endScreen'
  | 'panorama'
  | 'setVariable'
  | 'setGpsLocation'
  | 'conditionBeat'
  | 'durScreen'
  | 'randomTarget'
  | 'setTimer'
  | 'addRemoveInventory'
  | 'updateAffect'
  | 'gpsLocation'
  | 'indoorLocation'
  | 'inputText'
  | 'inputImage'
  | 'keypad'
  | 'qrScan'
  | 'arBeat'
  | 'webView'
  | 'hyperText'
  | 'onlineContent'
  | 'aiCondition'
  | 'aiDialogTree'
  | 'aiSummary'
  | 'aiInfoText'
  | 'aiDurScreen'
  | 'aiConversation';

/**
 * Map of beat type name to its parameter interface
 */
export interface BeatParameterMap {
  'titleScreen': TitleScreenParameters;
  'infoText': InfoTextParameters;
  'explanation': ExplanationParameters;
  'dialogTree': DialogTreeParameters;
  'multiChoice': MultiChoiceParameters;
  'chooseCharacter': ChooseCharacterParameters;
  'freeLayout': FreeLayoutParameters;
  'movementChoice': MovementChoiceParameters;
  'pickProp': PickPropParameters;
  'videoBeat': VideoBeatParameters;
  'endScreen': EndScreenParameters;
  'panorama': PanoramaParameters;
  'setVariable': SetVariableParameters;
  'setGpsLocation': SetGpsLocationParameters;
  'conditionBeat': ConditionBeatParameters;
  'durScreen': DurScreenParameters;
  'randomTarget': RandomTargetParameters;
  'setTimer': SetTimerParameters;
  'addRemoveInventory': AddRemoveInventoryParameters;
  'updateAffect': UpdateAffectParameters;
  'gpsLocation': GpsLocationParameters;
  'indoorLocation': IndoorLocationParameters;
  'inputText': InputTextParameters;
  'inputImage': InputImageParameters;
  'keypad': KeypadParameters;
  'qrScan': QrScanParameters;
  'arBeat': ArBeatParameters;
  'webView': WebViewParameters;
  'hyperText': HyperTextParameters;
  'onlineContent': OnlineContentParameters;
  'aiCondition': AiConditionParameters;
  'aiDialogTree': AiDialogTreeParameters;
  'aiSummary': AiSummaryParameters;
  'aiInfoText': AiInfoTextParameters;
  'aiDurScreen': AiDurScreenParameters;
  'aiConversation': AiConversationParameters;
}

// ============================================
// Helper Types
// ============================================

/**
 * Get the parameter type for a specific beat type
 */
export type ParametersFor<T extends BeatType> = BeatParameterMap[T];

/**
 * Type-safe beat configuration object
 */
export interface TypedBeatConfig<T extends BeatType> {
  id: string;
  type: T;
  parameters: ParametersFor<T>;
}

