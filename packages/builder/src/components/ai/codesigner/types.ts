/**
 * Co-Designer shared types — the structured change-proposal contract
 * (track D of the AI-on-existing-stories plan).
 *
 * The model NEVER applies anything. It emits a ChangeProposalSet inside a
 * fenced block; the pop-out renders it with per-item checkboxes; the
 * selected proposals travel to the main window, which validates each one
 * against live state and applies it through the existing undoable
 * commands. Authorial intent stays with the author at every step.
 */

/** One concrete, self-contained change the model proposes. */
export type ChangeProposal =
  | {
      kind: 'editText';
      /** Beat to edit (must be a real beat id from the digest). */
      beatId: string;
      /** Parameter name carrying the text (e.g. 'text', 'buttonText', 'question'). */
      param: string;
      newValue: string;
      /** One-line why, shown to the author. */
      note?: string;
    }
  | {
      kind: 'updateParams';
      beatId: string;
      /** Partial parameter patch, canonical schema shapes. */
      params: Record<string, unknown>;
      note?: string;
    }
  | {
      kind: 'addBeat';
      beatType: string;
      name: string;
      parameters?: Record<string, unknown>;
      /** Optional wiring: connect an existing beat to the new one, and/or the new one onward. */
      connectFrom?: string;
      connectTo?: string;
      connectLabel?: string;
      note?: string;
    }
  | {
      kind: 'addNote';
      beatId: string;
      /** Design note appended to the beat's notes field (visible in the Inspector). */
      note: string;
    }
  | {
      /** FULL replacement of one option's effects (what picking it does).
       *  Options: a choice, prop, hotspot, or dialog node/choice — by id. */
      kind: 'setChoiceEffects';
      beatId: string;
      choiceId: string;
      effects: Array<Record<string, unknown>>;
      note?: string;
    }
  | {
      /** FULL replacement of the effects on a beat's own link (a linear beat's
       *  Continue) — run when the player moves on. targetId picks the link
       *  when the beat has several. */
      kind: 'setLinkEffects';
      beatId: string;
      targetId?: string;
      effects: Array<Record<string, unknown>>;
      note?: string;
    }
  | {
      /** FULL replacement of one option's visibility conditions ([] = always shown). */
      kind: 'setChoiceConditions';
      beatId: string;
      choiceId: string;
      conditions: Array<Record<string, unknown>>;
      note?: string;
    }
  | {
      /** Declare a story variable in Project Settings (name, starting value).
       *  Story COUNTERS need no declaration — the first counter effect makes them. */
      kind: 'defineVariable';
      name: string;
      defaultValue: string | number | boolean;
      description?: string;
      /** Survives an ending's Restart instead of going back to defaultValue. */
      keepOnRestart?: boolean;
      /** Keeps its current value when a restoreSnapshot brings back the variables. */
      keepOnRestore?: boolean;
      note?: string;
    }
  | {
      /** Add or update a cast role in Project Settings (docs/Character-Roles-Design.md). */
      kind: 'defineRole';
      id: string;
      name?: string;
      description?: string;
      candidates: string[];
      selection?: 'cast' | 'random' | 'fixed';
      defaultCharacterId?: string;
      recastable?: boolean;
      keepOnRestart?: boolean;
      note?: string;
    }
  | {
      /** Rewrite one option's player-facing label (choice / prop / hotspot / dialog node or choice); wiring kept. */
      kind: 'editChoiceText';
      beatId: string;
      choiceId: string;
      text: string;
      note?: string;
    }
  | {
      /** Add one option: to a choices[] beat, or to a dialog node (root unless parentId). */
      kind: 'addChoice';
      beatId: string;
      /** Dialog only: node id — or a choice id that continues into a node. */
      parentId?: string;
      choice: {
        id?: string;
        text: string;
        target?: string;
        effects?: Array<Record<string, unknown>>;
        conditions?: Array<Record<string, unknown>>;
        dialogNode?: Record<string, unknown>;
      };
      note?: string;
    }
  | {
      /** A NEW VERSION of a beat, side by side: the new beat is added, every
       *  link INTO the old beat moves to it, and the old one stays, renamed
       *  "… (replaced)", for the author to compare and delete. */
      kind: 'replaceBeat';
      beatId: string;
      /** Defaults to the old beat's type (e.g. dialogTree → aiConversation is allowed). */
      beatType?: string;
      /** Defaults to the old beat's name. */
      name?: string;
      /** Complete parameters of the new version (e.g. a whole dialogTree). */
      parameters: Record<string, unknown>;
      note?: string;
    }
  | {
      /** FULL replacement of a beat's entry requirements (the gate; [] removes it). */
      kind: 'setRequirements';
      beatId: string;
      requires: Array<Record<string, unknown>>;
      requiresMode?: 'all' | 'any';
      note?: string;
    }
  | {
      kind: 'updateCharacter';
      /** Character id, ref name, or display name as shown in the digest. */
      characterId: string;
      updates: {
        displayName?: string;
        description?: string;
        color?: string;
        /** Base Big Five personality ([0,1] per axis) — replaces the bag. */
        traits?: Record<string, number>;
        /** Draw a disposition variant at each playthrough vs. use the default. */
        variantSelectionPolicy?: 'fixed' | 'random';
        hudReveal?: 'onAppearance' | 'fromStart' | 'onVariantChosen';
        /** An ending's Restart keeps the variant in play (a persona the player chose). */
        keepVariantOnRestart?: boolean;
        /** FULL replacement of the character's disposition/persona variants.
         *  A variant carrying a `stance` has its extraversion/agreeableness
         *  re-derived from the base traits + stance at apply time, keeping
         *  the interpersonal-circumplex model consistent. */
        variants?: CoDesignerVariant[];
      };
      note?: string;
    };

/** Variant shape the Co-Designer may propose (subset of CharacterVariant). */
export interface CoDesignerVariant {
  id: string;
  name?: string;
  characterDescription?: string;
  traits?: Record<string, number>;
  initialMood?: { valence: number; arousal: number };
  /** Interpersonal-circumplex position, each axis [-1, 1]. */
  stance?: { warmth: number; dominance: number };
}

export interface ChangeProposalSet {
  /** Short title for the batch, e.g. "Make Marcus more sinister". */
  title: string;
  /** Optional one-paragraph rationale shown above the list. */
  rationale?: string;
  proposals: ChangeProposal[];
}

/** Per-proposal outcome reported back from the main window. */
export interface ProposalApplyResult {
  /** Index into the APPLIED (selected) proposals array. */
  index: number;
  ok: boolean;
  /** Human-readable summary ("Set text on beat_12" / "beat_99 not found"). */
  detail: string;
}

/** Cross-window messages between the main builder and the Co-Designer pop-out. */
export type CoDesignerWireMessage =
  | { type: 'PING' }
  | {
      type: 'APPLY_PROPOSALS';
      payload: {
        proposals: ChangeProposal[];
        title?: string;
        /** Project the conversation's snapshot came from — the main window
         *  REFUSES the batch when this doesn't match the open project
         *  (stale-snapshot safety guard). */
        projectId?: string;
        /** The rest of the batch the author left unticked — recorded as
         *  declined in the project's AI edits ledger. */
        declined?: ChangeProposal[];
      };
    }
  /** Pop-out → main: the conversation was persisted; main mirrors it onto the project. */
  | { type: 'SESSION_SAVED'; payload: { session: import('./coDesignerSessionStore').CoDesignerSession } }
  /** Pop-out → main: the author dismissed a whole batch without applying (ledger: rejected). */
  | { type: 'DISMISS_PROPOSALS'; payload: { proposals: ChangeProposal[]; title?: string; projectId?: string } }
  | { type: 'APPLY_RESULT'; payload: { results: ProposalApplyResult[] } }
  /** Pop-out → main: rebuild the digest and rewrite the localStorage snapshot. */
  | { type: 'REQUEST_CONTEXT' }
  /** Main → pop-out: a fresh snapshot is in localStorage — re-read it. */
  | { type: 'CONTEXT_UPDATED' }
  /** Pop-out → main: fetch CURRENT values for a proposal batch (old→new diff). */
  | { type: 'PREVIEW_PROPOSALS'; payload: { requestId: string; proposals: ChangeProposal[]; projectId?: string } }
  /** Main → pop-out: current values per proposal index (null = nothing to diff, e.g. addBeat). */
  | { type: 'PROPOSAL_PREVIEW'; payload: { requestId: string; entries: Array<{ index: number; current: string | null; error?: string }> } }
  /** Pop-out → main: the model wants a beat's FULL content (digest was truncated). */
  | { type: 'GET_BEAT_CONTENT'; payload: { requestId: string; beatId: string } }
  /** Main → pop-out: full serialized content for the requested beat (or an error). */
  | { type: 'BEAT_CONTENT'; payload: { requestId: string; beatId: string; content?: string; error?: string } };
