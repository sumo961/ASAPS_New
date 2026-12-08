#!/usr/bin/env node

/**
 * ASAPS MCP Server for Claude Desktop
 *
 * Model Context Protocol server that enables Claude Desktop to directly
 * create and inject stories into a running ASAPS Builder instance.
 *
 * Unlike the AI-powered MCP server, this one requires NO API keys.
 * Claude Desktop does all the reasoning - this server just provides:
 * - Beat schema documentation
 * - Example stories
 * - Story injection endpoint
 *
 * Architecture:
 * Claude Desktop <-> MCP Server <-> ASAPS Builder (localhost:3001)
 */

import { Server } from '@modelcontextprotocol/sdk/server/index.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import {
  CallToolRequestSchema,
  ListToolsRequestSchema,
  Tool,
} from '@modelcontextprotocol/sdk/types.js';

// Configuration
const ASAPS_API_URL = process.env.ASAPS_API_URL || 'http://localhost:3001';

// =====================================================================
// SYNC SOURCE: packages/core/src/prompts/affectPrompt.ts
//
// This server doesn't depend on @asaps/core (it's standalone for
// portability), so this affect-prompt content is duplicated here. The
// canonical source is packages/core/src/prompts/affectPrompt.ts — when it
// changes, mirror the change into this block; the copy should stay
// byte-identical to it.
//
// This is the LAST hand-mirrored prompt copy. Everything else this server
// needs it fetches live from the running Builder (/api/schema/beats), which
// is why it can't drift on beat types the way the retired mcp-server did.
// =====================================================================

function buildAffectPromptSection(
  depth: 'auto' | 'sparse' | 'standard' | 'rich' = 'auto'
): string {
  const parts: string[] = [];
  parts.push(LAYER2_FOUNDATIONS);
  if (depth !== 'sparse') {
    parts.push(AFFECT_CATALOG);
    parts.push(EFFECTS_CONDITIONS_REFERENCE);
    parts.push(DOSSIER_POLICY_HEURISTIC);
  }
  parts.push(buildDepthDialGuidance(depth));
  return parts.join('\n\n');
}

const LAYER2_FOUNDATIONS = `## Characters Are Runtime Entities (foundation)

A character is not just a name in dialogue — every \`Character.id\` is a
stable runtime entity the engine tracks across the whole story. Treat ids
as canonical: rename via \`displayName\`, never via \`id\`. The engine
resolves operators (mood, sentiment, emotion, trait, goal, characterVariant)
against the canonical id, so once a character has an id, all references
across beats, choices, conditions, and effects use that same id.

The \`'player'\` ref is a sentinel. Use it as the sentiment-target for
"feelings toward the player" or as the holder of a generic
\`requires.character\` check, even when the player has no \`Character\`
record. Project-level state (counters, variables, inventory) can live
either at story-scope (no \`character\` field) or scoped to a specific
character via \`character: '<id>'\` — character-scoped state isolates
per-character flags so two NPCs each track their own counter independently.`;

const AFFECT_CATALOG = `## Affect Catalog (mood, emotion, sentiment, trait, goal, variant)

Every character carries six runtime affect slots that you can author
initial values for and modify via Effects, then read back via Conditions:

**Mood** — 2D vector \`{ valence, arousal }\` ∈ [-1, 1] each. Russell's
circumplex: positive valence = pleasant, positive arousal = activated.
Set initial mood on the character; nudge via \`nudgeMood\` Effect; check
with \`mood\` Condition (axis: 'valence' | 'arousal'). Optional on-stage
HUD renders the live mood pad.

**Sentiments** — directed emotional memories: \`{ toEntityRef, emotion,
strength }\`. Strength clamped to [-1, 1]. Self-directed sentiments
(target = the holder character) read as \`self-shame\`, \`self-trust\`,
etc. — useful for guilt / self-esteem arcs. Author initial sentiments
on the character; modify via \`addSentiment\` Effect; check with
\`sentiment\` Condition.

**Emotion levels** — runtime intensity per emotion (\`fear\`, \`joy\`,
\`pride\`, etc.) ∈ [0, 1], decaying per beat. Default palette is Ekman 6
+ pride/shame/interest, but the project's palette is editable. Fire via
\`fireEmotion\` Effect (auto-nudges mood by palette weights); check with
\`emotion\` Condition.

**Traits** — static Big Five bag per character: \`openness\`,
\`conscientiousness\`, \`extraversion\`, \`agreeableness\`,
\`neuroticism\` ∈ [0, 1] each. Traits modulate emotion deltas at runtime
(high-neuroticism characters feel fear more strongly, etc.). Check with
\`trait\` Condition. Use the 10 archetype presets when appropriate
(narcissist, anxious-introvert, conscientious-leader, free-spirit,
recluse, hothead, peacekeeper, stoic, trickster, balanced).

**Goals** — authored objectives \`{ id, name, description?, priority?,
satisfaction? }\`. Optional satisfaction predicates auto-flip status;
runtime fires GAMYGDALA-style emotions on status changes (pride+joy on
\`met\`, shame+sadness on \`failed\`, scaled by priority and modulated by
traits). Check with \`goal\` Condition; flip via \`setGoalStatus\` Effect.

**Variants** — partial overlays on a Character record (alternate
persona / portrait / displayName / mood seed / trait values). Same id,
same beats, only the affect slice swaps. Use for "play as introvert /
extrovert" branches, or for character development arcs that need an
atomic before/after switch (an awakening, a revelation, a death of
innocence). Switch via \`setCharacterVariant\` Effect; check with
\`characterVariant\` Condition.
A switch in mid-story KEEPS what the character has lived through and
applies the change on top: their mood moves by the difference between
the variant's initialMood and the previous persona's, and each sentiment
the variant seeds moves by its difference (added if the character had
none); sentiments the variant does not list stay as they are. So give a
transition variant only the feelings that should shift, at the level
they should shift TO relative to the base (base trust 0.3, variant trust
0.1 = "trust drops by 0.2" — whatever trust the player built). Add
\`"suppressSeed": true\` to switch persona (name, portrait, traits)
without touching feelings.
A variant whose identity is interpersonal (hostile, cooperative,
withdrawn, leading…) should also carry a \`stance\` — its position on the
interpersonal circumplex: \`"stance": { "warmth": -1..1, "dominance": -1..1 }\`
(cold↔warm, submissive↔dominant). Keep the variant's Big Five consistent
with its stance: extraversion tracks friendly dominance and agreeableness
tracks warm submissiveness — shift the BASE character's values by roughly
0.35 × (dominance+warmth)/1.41 for extraversion and
0.35 × (warmth−dominance)/1.41 for agreeableness, so a hostile variant of
a shy character stays recognizably shy.
Characters whose variants are dispositions for REPLAY VARIETY (the
"different client every session" training/rehearsal pattern) should set
\`"variantSelectionPolicy": "random"\` on the character — the runtime then
draws a variant at random at every story start, and each restart can meet
a different disposition. Narrative variants picked by the player or by an
authored \`setCharacterVariant\` Effect keep the default fixed behavior
(set \`defaultVariantId\` instead).
A character's HUD (meters, mood frame) appears when the player first MEETS
them — the first beat or dialog line whose speaker is their displayName (or
links them via characterRef), that places them on stage, or whose AI
conversation partner they are — not at story start. So write their actual
name as the speaker of their lines, never a generic label. To show it from
the beginning instead, set \`"hudReveal": "fromStart"\` on the character
(the player's own character does this by default).`;

const EFFECTS_CONDITIONS_REFERENCE = `## Affect-Aware Effects & Conditions

Effects and Conditions both target the affect slots. Use them on choices,
in standalone \`updateAffect\` beats, on \`conditionBeat\` branches, and
on per-beat \`requires\` annotations.

**Affect-related Effect types:** \`nudgeMood\` (valenceDelta,
arousalDelta), \`fireEmotion\` (emotion, emotionDelta), \`addSentiment\`
(sentimentTarget, sentimentEmotion, strengthDelta), \`addReflection\`
(reflectionText, reflectionSalience? — Mode B only), \`setGoalStatus\`
(goalId, goalStatus), \`setCharacterVariant\` (variantId), and the new
\`bookmarkAffectState\` (bookmarkName, scope?).

**Affect-related Condition operators:** \`mood\`, \`emotion\`, \`sentiment\`,
\`trait\`, \`goal\`, \`characterVariant\`. The first three accept a
\`baseline\` field that switches comparison mode:

  - \`'literal'\` (default) — current value vs. \`value\` (legacy threshold).
  - \`'initial'\` — \`(current - story-start value)\` vs. \`value\`. The
    runtime captures initial values on first-touch *and* at seed time, so
    off-neutral seeded characters get the right baseline. Use this to
    phrase "trust toward player has grown by ≥ 0.3 since the story began."
  - \`{ bookmark: 'name' }\` — \`(current - bookmarked value)\` vs. \`value\`.
    Pair with a \`bookmarkAffectState\` Effect placed at the moment the
    snapshot should be taken (an act break, a reunion scene, a confrontation).

**Authoring rhythm**: prefer **multi-row Effect bundles** on choices and
\`updateAffect\` beats — a single empathetic-max-support choice typically
emits 5-9 effect rows (mood nudge + emotion fires + sentiment shifts +
counter increments). Don't try to express affect change with a single
nudge; the layered effect is closer to how feelings actually work.

**Templates** are starting points, not contracts. Eight effect templates
ship by default (empathetic-max, empathetic-partial, pushy-dismissive,
silent-failed, boundary-respecting, validating, defensive-overreach,
recovery-quiet). Twenty-eight condition templates ship covering both
threshold and delta-from-initial flavours. Authors apply a template,
then fine-tune individual values.

**State requirements** (\`requires\` on any beat) and the \`Update Affect\`
beat both accept the same Effect / Condition shapes — the editor is the
same as a choice's effects.

### 🚨 SYMMETRY RULE: Effects and Conditions must match

If you author affect Effects, you MUST also use affect Conditions to
read them — otherwise the affect data is decorative and the player's
emotional choices don't actually shape the story. Concretely:

  - **If you author ≥ 3 affect Effects (\`nudgeMood\`, \`fireEmotion\`,
    \`addSentiment\`, \`setGoalStatus\`) targeting a character, at least
    one downstream conditionBeat MUST branch on that character's affect
    — not on a derived flag.** Don't author \`addSentiment\` on every
    choice and then check \`hasComfortedMara: true\`. Branch directly on
    \`sentiment\` toward the player.
  - **Use \`baseline: 'initial'\` for "X has grown / improved / changed"
    semantics.** Off-neutral seeded characters (Mara starting at
    \`valence: -0.55\`) need delta-from-initial comparisons, not literal
    thresholds, or the condition fires for the wrong reason.
  - **Pair every \`bookmarkAffectState\` Effect with at least one later
    condition referencing that bookmark** — otherwise the bookmark is
    dead code. If you can't think of what to compare against the
    bookmark, you don't need the bookmark.
  - **And the reverse: every condition with \`baseline: { bookmark: "X" }\`
    MUST have an upstream \`bookmarkAffectState\` Effect with
    \`bookmarkName: "X"\` reachable on every path that leads to the
    condition.** Orphan bookmark references are a silent bug — the
    runtime resolves the missing snapshot to 0, so the condition
    becomes a literal threshold against zero, not what the author
    intended. Names must match exactly. Use a clear naming convention
    (\`act1_end\`, \`reunion_scene\`, \`first_betrayal\`) and reuse the
    same name in the Effect and the Condition.

### Worked example: trust-evolution branch

The player's choices nudge Mara's trust toward the player up or down
across the story. After three acts, you want to branch on whether the
relationship grew. Author it like this:

\`\`\`json
{
  "id": "beat_choice_act1",
  "type": "dialogTree",
  "parameters": {
    "dialogTree": {
      "choices": [
        {
          "text": "Stay quiet and listen.",
          "target": "beat_act2_open",
          "effects": [
            { "type": "nudgeMood", "target": "mara", "valenceDelta": 0.15, "arousalDelta": -0.10 },
            { "type": "fireEmotion", "target": "mara", "emotion": "joy", "emotionDelta": 0.20 },
            { "type": "addSentiment", "target": "mara", "sentimentTarget": "player",
              "sentimentEmotion": "trust", "strengthDelta": 0.30 }
          ]
        }
      ]
    }
  }
}
\`\`\`

Then **before the ending**, branch on whether trust actually grew:

\`\`\`json
{
  "id": "beat_check_trust",
  "type": "conditionBeat",
  "parameters": {
    "condition": {
      "type": "sentiment",
      "character": "mara",
      "sentimentTarget": "player",
      "sentimentEmotion": "trust",
      "operator": ">=",
      "value": 0.3,
      "baseline": "initial"
    },
    "trueConnection": { "target": "beat_warm_ending" },
    "falseConnection": { "target": "beat_distant_ending" }
  }
}
\`\`\`

Note \`baseline: "initial"\` — value 0.3 reads as "trust has grown by
≥ 0.3 from where Mara started", not "trust is now ≥ 0.3 absolute". For
a character seeded with \`initialSentiments: [{toEntityRef: 'player',
emotion: 'trust', strength: -0.2}]\`, the literal threshold would
require the player to win Mara back from negative AND get her to
positive 0.3 — almost unattainable. The delta version means "you moved
her by 0.3 in either direction" — the actual story question.

The same \`sentiment\` condition also works as a **per-choice gate** — put it
in a choice's \`conditions\` array and the reply is hidden until the feeling
exists, no extra beat needed. Use it for lines the player should only be
able to say once a character trusts (or fears) them:

\`\`\`json
{ "id": "c_confide", "text": "Tell me what really happened that night.",
  "dialogNode": { "id": "n_confide", "speaker": "Mara", "text": "…" },
  "conditions": [{ "type": "sentiment", "character": "mara", "sentimentTarget": "player",
                   "sentimentEmotion": "trust", "operator": ">=", "value": 0.3 }] }
\`\`\`

Prefer this over a separate conditionBeat when the gate belongs to ONE reply;
keep the conditionBeat for branching the whole story. Any story with a
feeling-gated choice should give that character a visible meter (a counter
bound to the sentiment) so the player can see the door opening. The meter
appears once the player meets the character (see hudReveal).

### Worked example: bookmarks are TWO-STEP

\`baseline: 'initial'\` is automatic — the runtime captures it for you.
Bookmarks are NOT automatic. They are a strict two-step authoring
protocol. **You must emit the Effect first, then you can reference the
bookmark in a Condition.** Skipping step 1 makes step 2 silently
broken.

**Step 1: Take the bookmark at the act break.** Emit a
\`bookmarkAffectState\` Effect on the *first beat* of the new act, OR
on a transition beat between acts. The simplest place: an
\`updateAffect\` beat sitting between Act 1 and Act 2 whose only job is
to snapshot state.

\`\`\`json
{
  "id": "beat_act1_to_act2",
  "type": "updateAffect",
  "parameters": {
    "effects": [
      {
        "type": "bookmarkAffectState",
        "target": "",
        "bookmarkName": "act1_end",
        "scope": "all"
      }
    ]
  }
}
\`\`\`

Or inline on the choice that exits Act 1:

\`\`\`json
{
  "text": "Walk away.",
  "target": "beat_act2_open",
  "effects": [
    { "type": "nudgeMood", "target": "mara", "valenceDelta": -0.10 },
    { "type": "bookmarkAffectState", "target": "", "bookmarkName": "act1_end", "scope": "all" }
  ]
}
\`\`\`

**Step 2: Reference the bookmark in a later Condition.** Use the SAME
name (\`act1_end\`) in \`baseline: { bookmark: "..." }\`:

\`\`\`json
{
  "id": "beat_check_growth",
  "type": "conditionBeat",
  "parameters": {
    "condition": {
      "type": "sentiment",
      "character": "mara",
      "sentimentTarget": "player",
      "sentimentEmotion": "trust",
      "operator": ">=",
      "value": 0.2,
      "baseline": { "bookmark": "act1_end" }
    },
    "trueConnection": { "target": "beat_warm_finale" },
    "falseConnection": { "target": "beat_distant_finale" }
  }
}
\`\`\`

This reads as: "Has Mara's trust toward the player grown by ≥ 0.2
since the act-1 bookmark?" — the actual question for an act-3 finale.

**Common mistake to avoid**: authoring a Condition with
\`baseline: { bookmark: "act1_end" }\` *without* an upstream
\`bookmarkAffectState\` Effect with the same name. That's the orphan
bug — the runtime resolves the missing snapshot to 0, the condition
fires for the wrong reason, and your "growth gate" becomes random.
**Whenever you write \`bookmark: "X"\` in a Condition, audit the beats
upstream and confirm an Effect with \`bookmarkName: "X"\` is reachable
on every path that leads to it.**`;

const DOSSIER_POLICY_HEURISTIC = `## Dossier Policy Selection

Each character has a \`dossierPolicy\` field that controls how AI-runtime
beats (\`aiDialogTree\`, \`aiConversation\`, \`aiSummary\`) see them:

  - \`'reAnchor'\` (default — pick this for most characters) — every turn,
    the dossier rebuilds from structured state (mood + sentiments + goal
    statuses + active variant). No drift; the character's "personality"
    is the structured data. Cheap, deterministic, recommended unless you
    have a specific reason otherwise.
  - \`'reflection'\` — accumulates per-turn reflections (short narrative
    notes about what just happened) into a 32-entry FIFO ring with
    salience-aware eviction. The dossier reads recent reflections so the
    character grows / remembers. More expensive (token cost grows over
    play length); use only when the character is *meant* to evolve across
    the story (a mentor figure who learns from the player, a redemption
    arc, a character with explicit memory of past choices).

**Default to \`reAnchor\`. Use \`reflection\` only when the prompt mentions
character development, growth, evolution, or memory.** Pair \`reflection\`
characters with \`addReflection\` Effects on key emotional beats so the
memory has content to draw on.`;

function buildDepthDialGuidance(depth: 'auto' | 'sparse' | 'standard' | 'rich'): string {
  const explicitMode = depth !== 'auto'
    ? `\n\n**Active depth: \`${depth}\`** — emit at this tier regardless of prompt content.`
    : '';

  return `## Affect Depth Dial${explicitMode}

Three deployment tiers, distinguished by how much of the affect system the
generated story uses. **In \`auto\` mode (default), read the user prompt
and pick the tier yourself.** Authors override via the \`affectDepth\`
parameter when they want to force a tier.

### Sparse — pick when the prompt is:
- a puzzle / quiz / educational module
- a strictly linear or trivially branching narrative
- explicitly minimal ("a simple story about…")
- a system test / template / placeholder

**At sparse**: characters are speakers and inventory holders. Skip
\`initialMood\`, \`traits\`, \`goals\`, \`variants\`, and dossier-policy
overrides. Use only the classic Condition operators (counter, variable,
inventory, visitedBeat). No \`nudgeMood\` / \`fireEmotion\` /
\`addSentiment\` Effects. No \`updateAffect\` beats. Lean and structural.

### Standard — pick when the prompt is:
- most narrative prompts that don't explicitly call for either extreme
- "tell a story about…" without a specifically minimal framing
- has emotionally salient moments (a friend in trouble, a confrontation,
  a small kindness, a lie that lands or doesn't)

**At standard**: deploy mood seeds for major characters (\`initialMood\`
on 2-4 emotionally salient characters; the rest stay neutral).
\`addSentiment\` Effects on key relationship moments. \`fireEmotion\`
Effects on emotionally significant choices. Use \`mood\` and
\`sentiment\` Conditions on at least one branch — typically near a
mid-story decision or before an ending. Skip \`traits\` and \`variants\`
unless the prompt explicitly calls for personality / multiple personas.
Keep \`dossierPolicy\` at default \`reAnchor\` for everyone.

### Rich — pick when the prompt mentions:
- character development, growth, or arcs
- emotional drama, mental health, relationships at the foreground
- multiple personas / playable identities (gender, archetype,
  background) for the protagonist
- "interactive drama" / "explorable story" framing

**At rich**: deploy the full system.

- **\`traits\` is REQUIRED** on every character who appears in more than
  one beat — at least 3 of the 5 Big Five dimensions populated. Map the
  character description to traits explicitly ("disciplined, settled life"
  → high conscientiousness; "depressive silences" → high neuroticism;
  "funny, brilliant, restless" → high openness + extraversion). Use an
  archetype preset (anxious-introvert, conscientious-leader, recluse,
  hothead, etc.) when one fits, or hand-tune. Without traits, runtime
  emotion-modulation is uniform across the cast and the rich tier
  collapses into decorated-standard.
- **\`goals\`** with priorities for major characters.
- **\`variants\` REQUIRED when you bookmark a character transition.** If
  you emit a \`bookmarkAffectState\` whose name describes a character's
  state change (e.g. \`after_disclosure\`, \`after_depressive\`,
  \`post_betrayal\`), you must also define a variant on that character
  with a visibly distinct displayName, shifted initialMood, and at least
  one shifted initialSentiment — and a \`setCharacterVariant\` Effect at
  the transition. The bookmark is the runtime snapshot; the variant is
  the authorial shift the player sees. Other variants (multiple
  personas, archetype switches) remain optional. When a variant's
  identity is interpersonal, give it a \`stance\` (see the Variants
  catalog entry) and keep its extraversion/agreeableness consistent
  with it; for rehearsal/training stories where the character should
  show up differently every playthrough, author 3-4 disposition
  variants and set \`variantSelectionPolicy: "random"\` on the character.
- **\`dossierPolicy: 'reflection'\`** on characters meant to evolve,
  paired with \`addReflection\` Effects on important moments.
- **Effect templates** (empathetic-max, boundary-respecting, etc.) as
  the basis for choice effects. Multi-row effect bundles on emotionally
  significant choices.

**Conditions must match the Effects** — see the SYMMETRY RULE above.
A rich-tier story without affect-aware conditionBeats is just decorated
flag-flow; the player's emotional choices have no narrative consequence.
Required at rich:
  - At least one conditionBeat per major emotional thread MUST branch
    on \`sentiment\` / \`mood\` / \`emotion\` / \`goal\`, not on a flag
    derived from those effects.
  - Use \`baseline: 'initial'\` ("X has improved since story start") on
    at least one of those conditions — this is *the* idiom for
    relationship-evolution stories. Threshold-style is the wrong tool
    for off-neutral seeded characters.
  - For multi-act stories: emit a \`bookmarkAffectState\` Effect at
    each act-break beat (e.g. \`bookmarkName: "act1_end"\`) AND
    reference at least one of those bookmarks via
    \`baseline: { bookmark: "..." }\` in a later condition. A bookmark
    without a referencing condition is dead code — don't author it.

### Across all tiers
- Ids and the \`player\` sentinel work the same way (Layer 2 foundations
  always apply).
- Character-scoped state (\`character: '<id>'\` on counters / variables /
  inventory) is available at every tier — use when state should be
  per-character rather than story-global.
- The non-affect parts of the story (beat structure, choice text,
  narrative voice) are not reduced at sparse — only the affect overlay is.`;
}

// =====================================================================
// END SYNC SOURCE block
// =====================================================================

/**
 * HTTP client for ASAPS Builder API
 */
async function fetchAPI(endpoint: string, options: RequestInit = {}): Promise<any> {
  const url = `${ASAPS_API_URL}${endpoint}`;
  console.error(`[ASAPS MCP Desktop] Fetching: ${url}`);

  try {
    const response = await fetch(url, {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        ...options.headers,
      },
    });

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`HTTP ${response.status}: ${errorText}`);
    }

    return await response.json();
  } catch (error) {
    if (error instanceof Error && error.message.includes('fetch failed')) {
      throw new Error(
        `Cannot connect to ASAPS Builder at ${ASAPS_API_URL}. ` +
        'Make sure the Builder is running with API server enabled.'
      );
    }
    throw error;
  }
}

// ============================================================================
// Tool Definitions
// ============================================================================

/**
 * Check if ASAPS Builder is running and accessible
 */
const checkConnectionTool: Tool = {
  name: 'asaps_check_connection',
  description:
    'Check if the ASAPS Builder is running and accessible. ' +
    'Call this first to verify the connection before creating stories.',
  inputSchema: {
    type: 'object',
    properties: {},
    required: [],
  },
};

/**
 * Get comprehensive beat type schema
 */
const getBeatSchemaTool: Tool = {
  name: 'asaps_get_beat_schema',
  description:
    'Get the complete schema for all ASAPS beat types. ' +
    'This tells you what beat types are available, their parameters, ' +
    'and how to structure story data. Visible beats support an optional "speaker" parameter ' +
    '(character displayName) to attribute text to a character. Call this before creating a story.',
  inputSchema: {
    type: 'object',
    properties: {},
    required: [],
  },
};

/**
 * Get an example story structure
 */
const getExampleStoryTool: Tool = {
  name: 'asaps_get_example_story',
  description:
    'Get an example story structure showing the correct format ' +
    'for beats, connections, characters, and metadata. Includes character definitions ' +
    'with speaker assignments on beats. Use this as a template.',
  inputSchema: {
    type: 'object',
    properties: {},
    required: [],
  },
};

/**
 * Get available visual themes
 */
const getThemesTool: Tool = {
  name: 'asaps_get_themes',
  description:
    'Get information about available visual themes. ' +
    'Themes control the visual presentation (colors, fonts, text animation). ' +
    'Use this to recommend the best theme for a story based on its genre.',
  inputSchema: {
    type: 'object',
    properties: {},
    required: [],
  },
};

/**
 * Inject a complete story into ASAPS Builder
 */
const injectStoryTool: Tool = {
  name: 'asaps_inject_story',
  description:
    'Inject a complete interactive story into the running ASAPS Builder. ' +
    'The story will immediately appear in the visual editor. ' +
    'Use the beat schema and example to structure your story correctly.',
  inputSchema: {
    type: 'object',
    properties: {
      metadata: {
        type: 'object',
        description: 'Story metadata',
        properties: {
          title: { type: 'string', description: 'Story title' },
          author: { type: 'string', description: 'Author name' },
          description: { type: 'string', description: 'Story description' },
        },
        required: ['title'],
      },
      beats: {
        type: 'array',
        description: 'Array of beat objects. Each beat needs: id, type, name, parameters, x, y. Visible beats can include a "speaker" parameter (character displayName) to attribute text.',
        items: {
          type: 'object',
          properties: {
            id: { type: 'string', description: 'Unique beat ID (e.g., "beat_0", "beat_1")' },
            type: {
              type: 'string',
              description: 'Beat type (titleScreen, infoText, dialogTree, movementChoice, pickProp, endScreen, etc.)',
            },
            name: { type: 'string', description: 'Display name in editor' },
            parameters: {
              type: 'object',
              description: 'Beat-specific parameters (varies by type). Any visible beat may also carry, rarely, ' +
                '"look": its own look over the theme, for a scene that must feel different (a dream in pale colours, a letter in a ' +
                'handwriting font, an alarm in red) — every field optional: stageColor, textColor (CSS colours); textBox { backgroundColor, ' +
                'opacity (0-100), borderColor, borderWidth, borderRadius, padding (px), visibility: "all" | "hideText" | "hideAll", ' +
                'framePicture: "off" (a plain box where the theme draws the text box with a picture) }; button { backgroundColor, textColor, ' +
                'borderColor, borderRadius }; fonts { titleFont, textFont, buttonFont (font names), titleFontSize, textFontSize, ' +
                'buttonFontSize (px) }; speechBubbles: "on" | "off" (spoken lines as speech bubbles pointing at the speaker, or in the text box, ' +
                'over the project\'s choice); replyBubble: "on" | "off" (a Dialog Tree\'s replies in one bubble at the player\'s character (at the bottom of the stage, pointing out of the picture, when the player is not shown), or as buttons); ' +
                'speechBubbleWidth (0.1-0.6) and replyBubbleWidth (0.12-0.7): how far the text in a speech bubble / the reply bubble runs before it ' +
                'wraps, as a share of the stage\'s width (omit for automatic). ' +
                'Set only the fields that change; most beats have none. "textBoxBorder": "show" | "hide" ' +
                'draws or hides this beat\'s text-box border.',
            },
            x: { type: 'number', description: 'X position in editor (use ~300px spacing)' },
            y: { type: 'number', description: 'Y position in editor (use ~200px spacing)' },
          },
          required: ['id', 'type', 'parameters'],
        },
      },
      connections: {
        type: 'array',
        description: 'Array of connections between beats',
        items: {
          type: 'object',
          properties: {
            source: { type: 'string', description: 'Source beat ID' },
            target: { type: 'string', description: 'Target beat ID' },
            label: { type: 'string', description: 'Optional connection label' },
          },
          required: ['source', 'target'],
        },
      },
      characters: {
        type: 'array',
        description:
          'Optional array of character definitions. Each character has an id, name, displayName, and role. ' +
          'The displayName is used as the "speaker" value on beats to attribute text to that character. ' +
          '"Narrator" is the default speaker when none is specified. ' +
          'The player character (role: "player") represents the interactor.',
        items: {
          type: 'object',
          properties: {
            id: { type: 'string', description: 'Unique character ID (e.g., "char_player")' },
            name: { type: 'string', description: 'Internal name' },
            displayName: { type: 'string', description: 'Display name shown in-game and used as speaker value on beats' },
            role: { type: 'string', description: 'Character role: "player", "npc", or "companion"' },
            color: { type: 'string', description: 'Theme color, e.g. "#e0795b" (name color; an inner voice\'s thought box)' },
            innerVoice: {
              type: 'boolean',
              description:
                'true for a voice in the player character\'s head (an inner critic, an old belief, a second thought), not someone talking out loud. ' +
                'Its dialog lines show as thoughts (italic, dashed box in its color, marked "inner voice") and stack under the line being answered until the player replies, with "Reply to <name>" above the choices. ' +
                'Give each inner voice its own color; write their lines as continue steps after the out-loud line they react to.',
            },
            counters: {
              type: 'array',
              description:
                'Counters for this character. A counter either stores a number you change with effects, ' +
                'or carries a "source" and becomes a READ-ONLY display of how the character feels — ' +
                'nothing writes to it, the affect effects move the feeling underneath and the meter follows. ' +
                'Use a bound counter when the quantity IS a feeling (trust, suspicion, respect); use a plain ' +
                'one for gold, ammunition, clues found. Call asaps_get_affect_guide for the full system.',
              items: {
                type: 'object',
                properties: {
                  name: { type: 'string', description: 'Internal name (e.g. "trust")' },
                  displayName: { type: 'string', description: 'Label shown on the meter (e.g. "Trust")' },
                  keepOnRestart: { type: 'boolean', description: 'true: an ending\'s Restart keeps this counter\'s value instead of resetting it (carry-over between playthroughs).' },
                  keepOnRestore: { type: 'boolean', description: 'true: a restoreSnapshot effect leaves this counter at its current value instead of bringing back the saved one (what survives a time loop\'s rewind).' },
                  value: { type: 'number', description: 'Starting value. Ignored when "source" is set.' },
                  min: {
                    type: 'number',
                    description:
                      'Range floor. The bar grows from ZERO wherever zero falls in min..max, so use a ' +
                      'negative min only when the feeling has a real opposite (trust/distrust) — the bar ' +
                      'then grows outward from the centre. Fear has no opposite: leave min at 0.',
                  },
                  max: { type: 'number', description: 'Range ceiling (commonly 100)' },
                  visible: { type: 'boolean', description: 'Whether the interactor can see it at all' },
                  showLevelMeter: { type: 'boolean', description: 'Draw a bar. Set false with numericFormat "band" for words only.' },
                  numericFormat: {
                    type: 'string',
                    description: '"value" | "fraction" | "percentage" | "band" ("band" shows the phrase from bands instead of a number)',
                    enum: ['value', 'fraction', 'percentage', 'band'],
                  },
                  color: { type: 'string', description: 'Bar colour (hex)' },
                  source: {
                    type: 'object',
                    description:
                      'Makes this counter a live window onto affect state instead of a stored number. ' +
                      'Omit for an ordinary counter.',
                    properties: {
                      kind: {
                        type: 'string',
                        description:
                          '"sentiment" = a directed feeling (needs toEntityRef + emotion); ' +
                          '"emotion" = an intensity the character feels (needs emotion); ' +
                          '"mood" = one axis of their mood (needs axis).',
                        enum: ['sentiment', 'emotion', 'mood'],
                      },
                      toEntityRef: { type: 'string', description: 'Who the feeling points at, e.g. "player" (sentiment only)' },
                      emotion: { type: 'string', description: 'Emotion name, lowercase, e.g. "trust" (sentiment/emotion)' },
                      axis: { type: 'string', description: 'Mood axis (mood only)', enum: ['valence', 'arousal'] },
                      fromCharacterRef: { type: 'string', description: "Whose feeling, if not this character's own" },
                    },
                    required: ['kind'],
                  },
                  bands: {
                    type: 'array',
                    description:
                      'Named ranges shown as a word instead of a number (with numericFormat "band"). ' +
                      'Give a bipolar ladder a band covering ZERO — sentiments start at zero, and a ladder ' +
                      'without one opens the story calling someone "wary" before anything has happened.',
                    items: {
                      type: 'object',
                      properties: {
                        from: { type: 'number', description: 'Inclusive lower bound' },
                        label: { type: 'string', description: 'Phrase shown at or above this value' },
                      },
                      required: ['from', 'label'],
                    },
                  },
                },
                required: ['name'],
              },
            },
            inventory: { type: 'array', description: 'Starting inventory items', items: { type: 'object' } },
            traits: {
              type: 'object',
              description:
                'Big Five personality, each 0..1 (0.5 = average): openness, conscientiousness, extraversion, ' +
                'agreeableness, neuroticism. Feeds the character dossier the LLM sees, so it shapes how the ' +
                'character behaves in AI conversation beats — not decoration.',
            },
            initialMood: {
              type: 'object',
              description: 'Mood at story start: { "valence": -1..1 (unpleasant..pleasant), "arousal": -1..1 (calm..activated) }',
            },
            initialSentiments: {
              type: 'array',
              description:
                'Directed feelings the character starts with. Without these every character meets the whole ' +
                'cast at exactly neutral, which leaves any bound meter pinned at its origin on beat one.',
              items: {
                type: 'object',
                properties: {
                  toEntityRef: { type: 'string', description: 'Who it points at, e.g. "player"' },
                  emotion: { type: 'string', description: 'Emotion name, lowercase' },
                  strength: { type: 'number', description: 'Strength -1..1 (negative = the opposite feeling)' },
                },
                required: ['toEntityRef', 'emotion', 'strength'],
              },
            },
            meterFrame: {
              type: 'object',
              description:
                'The HUD panel that draws this character\'s visible counters. A visible meter needs one or it ' +
                'renders nowhere. Typical: { "dockMode": "screen", "screenPosition": "screen-top-left" }.',
            },
            keepVariantOnRestart: {
              type: 'boolean',
              description:
                'true: an ending\'s Restart keeps the variant in play (a persona the player chose stays theirs on replay) ' +
                'instead of making the story-start choice again.',
            },
            hudReveal: {
              type: 'string',
              enum: ['onAppearance', 'fromStart', 'onVariantChosen'],
              description:
                'When this character\'s HUD appears. onAppearance (default; fromStart for the player\'s own ' +
                'character): once the player meets them — a beat or dialog line with their displayName as ' +
                'speaker, placing them on stage, or making them the AI conversation partner. fromStart: from ' +
                'the first beat after the title. onVariantChosen: once a variant is chosen or drawn (player-picks-a-persona stories).',
            },
          },
        },
      },
      variables: {
        type: 'array',
        description:
          'Story variables to declare (Story Data ▸ Variables): [{ "name", "initialValue", "description"? }]. ' +
          'Story counters need no declaration (they start at 0; see storyCounters for another start); counters shown as a ' +
          'character\'s meter belong on that character.',
        items: {
          type: 'object',
          properties: {
            name: { type: 'string' },
            initialValue: { description: 'Starting value (string, number or boolean)' },
            keepOnRestart: { type: 'boolean', description: 'true: survives an ending\'s Restart instead of going back to initialValue. The built-in ${playthrough} (run count 1, 2, …) needs no declaration.' },
            keepOnRestore: { type: 'boolean', description: 'true: a restoreSnapshot effect leaves this variable at its current value (what a time traveller still knows after the rewind). A time loop needs something kept, or it can never end.' },
            description: { type: 'string' },
          },
          required: ['name'],
        },
      },
      storyCounters: {
        type: 'array',
        description:
          'Settings for STORY counters (counters that belong to no character): [{ "name", "initialValue"?, "keepOnRestore"? }]. ' +
          'Only needed for a counter that starts at something other than 0, or that must survive a restoreSnapshot; ' +
          'every other story counter needs no entry.',
        items: {
          type: 'object',
          properties: {
            name: { type: 'string' },
            initialValue: { type: 'number', description: 'The value the counter starts at (default 0), also after an ending\'s reset. Use it instead of a Set Counter beat at the start.' },
            keepOnRestore: { type: 'boolean', description: 'true: a restoreSnapshot effect leaves this counter at its current value (e.g. a time loop\'s lap count).' },
          },
          required: ['name'],
        },
      },
      clusters: {
        type: 'array',
        description: 'Clusters that group beats (beats name them in their "cluster" field): [{ "id", "name" }].',
        items: { type: 'object', properties: { id: { type: 'string' }, name: { type: 'string' } }, required: ['id'] },
      },
      suggestedTheme: {
        type: 'object',
        description: 'Recommended visual theme for this story. Use asaps_get_themes to see available themes.',
        properties: {
          themeId: {
            type: 'string',
            description: 'Theme ID. Default "builtin-ink-and-brass" (ASAPS\'s own look: literary dark, brass buttons) — ' +
              'keep it unless the story clearly calls for another: "builtin-editorial" (light, print-like: documentary / museum), ' +
              '"builtin-cinematic" (near-black, graded: thriller / noir), "builtin-playful" (bright, rounded: walks / family), ' +
              '"builtin-high-contrast" (accessibility-first), or only when that style is explicitly requested ' +
              '"builtin-visual-novel" (Ren\'Py), "builtin-twine" (Twine hypertext), "builtin-point-and-click" (retro LucasArts).',
          },
          reason: {
            type: 'string',
            description: 'Brief explanation of why this theme fits the story',
          },
        },
        required: ['themeId', 'reason'],
      },
    },
    required: ['metadata', 'beats'],
  },
};

/**
 * Get the affect-system author guide (v0.9.46+).
 *
 * Returns the same affect-prompt content the in-app generation uses,
 * scaled by an `affectDepth` parameter. Call this once per generation
 * session to learn how to author rich-character / affect annotations
 * (mood, sentiments, emotions, traits, goals, variants, dossier
 * policies, baseline-relative conditions, bookmarks). The depth
 * parameter controls how much detail you get — 'auto' is the default
 * and includes everything for you to pick from based on the user's
 * story prompt; explicit tiers force the prompt to focus on that depth.
 */
const getAffectGuideTool: Tool = {
  name: 'asaps_get_affect_guide',
  description:
    'Get the canonical author-guide for the rich-character / affect system. ' +
    'Returns Markdown content covering: characters as runtime entities, ' +
    'mood / emotion / sentiment / trait / goal / variant slots, affect-aware ' +
    'Effects and Conditions, baseline-relative comparisons, bookmarks, ' +
    'dossier policies, and the depth-dial guidance for picking how much affect ' +
    'to deploy. Call this when generating a story so you know how to author ' +
    'character interiority correctly. The "depth" parameter scales the guide: ' +
    '"sparse" returns just the foundations and depth-dial; "standard" / "rich" ' +
    'return the full system; "auto" (default) returns everything for you to pick from.',
  inputSchema: {
    type: 'object',
    properties: {
      depth: {
        type: 'string',
        description:
          'Optional depth filter. "auto" (default) returns the full guide; ' +
          '"sparse" returns only foundations + depth-dial; "standard" or "rich" ' +
          'return the same full guide with the matching tier marked active.',
        enum: ['auto', 'sparse', 'standard', 'rich'],
      },
    },
    required: [],
  },
};

// All tools
const tools: Tool[] = [
  checkConnectionTool,
  getBeatSchemaTool,
  getExampleStoryTool,
  getThemesTool,
  getAffectGuideTool,
  injectStoryTool,
];

// ============================================================================
// Tool Handlers
// ============================================================================

async function handleCheckConnection(): Promise<any> {
  try {
    const health = await fetchAPI('/health');
    return {
      success: true,
      connected: true,
      status: health.status,
      websocket: health.websocket,
      message: 'ASAPS Builder is running and ready to receive stories.',
      apiUrl: ASAPS_API_URL,
    };
  } catch (error) {
    return {
      success: false,
      connected: false,
      error: error instanceof Error ? error.message : 'Unknown error',
      message:
        'Cannot connect to ASAPS Builder. Please start the builder with API server enabled:\n' +
        '  cd packages/builder && npm run api:start',
      apiUrl: ASAPS_API_URL,
    };
  }
}

async function handleGetBeatSchema(): Promise<any> {
  try {
    const schema = await fetchAPI('/api/schema/beats');
    return {
      success: true,
      schema,
      message:
        'Beat schema retrieved. Use these beat types and parameters to create your story.',
    };
  } catch (error) {
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error',
      message: 'Failed to get beat schema. Is ASAPS Builder running?',
    };
  }
}

async function handleGetExampleStory(): Promise<any> {
  try {
    const example = await fetchAPI('/api/schema/example');
    return {
      success: true,
      example,
      message:
        'Example story retrieved. Use this as a template for your story structure.',
    };
  } catch (error) {
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error',
      message: 'Failed to get example story. Is ASAPS Builder running?',
    };
  }
}

async function handleGetThemes(): Promise<any> {
  // Theme information is static - no need to fetch from API
  const themes = {
    defaultTheme: 'builtin-ink-and-brass',
    themes: [
      {
        id: 'builtin-ink-and-brass',
        name: 'Ink & Brass',
        description: 'The default look: literary dark — ink stage, slate text box, warm off-white text, brass pill buttons',
        bestFor: ['almost any story — drama, literary, mystery, horror, sci-fi, fantasy'],
      },
      {
        id: 'builtin-editorial',
        name: 'Clean Editorial',
        description: 'Light, print-inspired look',
        bestFor: ['documentary', 'museum and heritage', 'educational'],
      },
      {
        id: 'builtin-cinematic',
        name: 'Dark Cinematic',
        description: 'Near-black, colour-graded look with a tungsten accent',
        bestFor: ['thriller', 'noir', 'film-like pacing'],
      },
      {
        id: 'builtin-playful',
        name: 'Playful',
        description: 'Bright, rounded, sticker-like look',
        bestFor: ['walks', 'family stories', 'younger players'],
      },
      {
        id: 'builtin-high-contrast',
        name: 'High Contrast',
        description: 'WCAG-first black/white/yellow look, larger type, no motion',
        bestFor: ['stories where accessibility is a stated requirement'],
      },
      {
        id: 'builtin-visual-novel',
        name: 'Visual Novel',
        description: 'Period pastiche of Ren\'Py visual novels (name-plate dialog box)',
        bestFor: ['only when an anime / visual-novel style is explicitly requested'],
      },
      {
        id: 'builtin-twine',
        name: 'Text Adventure',
        description: 'Period pastiche of Twine/SugarCube (frameless text, link-style choices)',
        bestFor: ['only when a Twine-style hypertext piece is explicitly requested'],
      },
      {
        id: 'builtin-point-and-click',
        name: 'Point & Click Adventure',
        description: 'Period pastiche of LucasArts/Sierra (pixel look, visible hotspots)',
        bestFor: ['only when a retro adventure-game style is explicitly requested'],
      },
    ],
    usage: 'Include a suggestedTheme object with themeId and reason. Use builtin-ink-and-brass unless the story clearly calls for another theme; genre alone is not a reason to pick a period pastiche.',
    translationSupport: {
      description:
        'Write the story in one language. Authors add further languages in the ASAPS Builder after import ' +
        '(Translate), which keeps translations in sync with later edits. Put player-visible labels in ' +
        '"displayName" on pickProp props and "displayText" on movementChoice choices so they translate cleanly.',
    },
  };

  return {
    success: true,
    ...themes,
    message:
      'Theme information retrieved. Default is builtin-ink-and-brass; include your choice in the suggestedTheme field when injecting.',
  };
}

/**
 * Return the affect-system author guide. Hands Claude Desktop the same
 * Markdown content the in-app generation embeds in its system prompt,
 * so the connected Claude Desktop instance can author rich-character /
 * affect annotations correctly when generating stories. Depth filter
 * matches the canonical module's semantics — see affectPromptForDesktop
 * below.
 */
async function handleGetAffectGuide(args: any): Promise<any> {
  const depth = (args?.depth ?? 'auto') as 'auto' | 'sparse' | 'standard' | 'rich';
  const guide = buildAffectPromptSection(depth);
  return {
    depth,
    guide,
    message:
      'Affect-system author guide. Read this carefully before authoring a ' +
      'story so that character interiority (mood, traits, goals, etc.) is ' +
      'deployed correctly. The guide includes a depth-dial section that ' +
      'tells you how to pick a deployment tier from the user\'s prompt.',
  };
}

async function handleInjectStory(args: any): Promise<any> {
  const { metadata, beats, connections, characters, suggestedTheme, variables, storyCounters, clusters } = args;

  // Log injection attempt with timestamp for debugging duplicates
  const injectionTimestamp = new Date().toISOString();
  console.error(`[ASAPS MCP Desktop] handleInjectStory called at ${injectionTimestamp}`);
  console.error(`[ASAPS MCP Desktop] Story title: "${metadata?.title}", beats: ${beats?.length || 0}`);

  // Validate required fields
  if (!metadata?.title) {
    return {
      success: false,
      error: 'metadata.title is required',
      message: 'Please provide a title for your story.',
    };
  }

  if (!beats || !Array.isArray(beats) || beats.length === 0) {
    return {
      success: false,
      error: 'beats array is required and must not be empty',
      message: 'Please provide at least one beat for your story.',
    };
  }

  // Validate beat structure
  for (let i = 0; i < beats.length; i++) {
    const beat = beats[i];
    if (!beat.id) {
      return {
        success: false,
        error: `Beat at index ${i} is missing required field: id`,
        message: 'Every beat needs a unique ID (e.g., "beat_0", "beat_1").',
      };
    }
    if (!beat.type) {
      return {
        success: false,
        error: `Beat "${beat.id}" is missing required field: type`,
        message: 'Every beat needs a type (e.g., "titleScreen", "infoText").',
      };
    }
  }

  try {
    console.error(`[ASAPS MCP Desktop] Sending POST to /api/stories/inject...`);
    if (suggestedTheme) {
      console.error(`[ASAPS MCP Desktop] Including suggestedTheme: ${suggestedTheme.themeId}`);
    }
    const result = await fetchAPI('/api/stories/inject', {
      method: 'POST',
      body: JSON.stringify({
        metadata,
        beats,
        connections: connections || [],
        characters: characters || [],
        suggestedTheme: suggestedTheme || undefined,
        variables: variables || undefined,
        storyCounters: storyCounters || undefined,
        clusters: clusters || undefined,
      }),
    });

    console.error(`[ASAPS MCP Desktop] Injection API response:`, JSON.stringify(result));

    return {
      success: true,
      data: result,
      message:
        `Story "${metadata.title}" successfully injected into ASAPS Builder! ` +
        `Created ${beats.length} beats and ${connections?.length || 0} connections` +
        '. Check the Builder window to see your story.',
    };
  } catch (error) {
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error',
      message:
        'Failed to inject story. Make sure ASAPS Builder is running ' +
        'and the API server is enabled.',
    };
  }
}

// ============================================================================
// Main Server
// ============================================================================

async function main() {
  console.error('[ASAPS MCP Desktop] Starting server...');
  console.error(`[ASAPS MCP Desktop] API URL: ${ASAPS_API_URL}`);

  const server = new Server(
    {
      name: 'asaps-desktop',
      version: '1.0.0',
    },
    {
      capabilities: {
        tools: {},
      },
    }
  );

  // List available tools
  server.setRequestHandler(ListToolsRequestSchema, async () => {
    console.error('[ASAPS MCP Desktop] Listing tools');
    return { tools };
  });

  // Execute tools
  server.setRequestHandler(CallToolRequestSchema, async (request) => {
    const { name, arguments: args } = request.params;

    console.error(`[ASAPS MCP Desktop] Executing: ${name}`);
    if (args && Object.keys(args).length > 0) {
      console.error(`[ASAPS MCP Desktop] Args: ${JSON.stringify(args, null, 2)}`);
    }

    try {
      let result: any;

      switch (name) {
        case 'asaps_check_connection':
          result = await handleCheckConnection();
          break;

        case 'asaps_get_beat_schema':
          result = await handleGetBeatSchema();
          break;

        case 'asaps_get_example_story':
          result = await handleGetExampleStory();
          break;

        case 'asaps_get_themes':
          result = await handleGetThemes();
          break;

        case 'asaps_get_affect_guide':
          result = await handleGetAffectGuide(args);
          break;

        case 'asaps_inject_story':
          result = await handleInjectStory(args);
          break;

        default:
          throw new Error(`Unknown tool: ${name}`);
      }

      console.error(`[ASAPS MCP Desktop] Result: ${result.success ? 'success' : 'failed'}`);

      return {
        content: [
          {
            type: 'text',
            text: JSON.stringify(result, null, 2),
          },
        ],
      };
    } catch (error) {
      console.error(`[ASAPS MCP Desktop] Error:`, error);

      return {
        content: [
          {
            type: 'text',
            text: JSON.stringify({
              success: false,
              error: error instanceof Error ? error.message : String(error),
            }, null, 2),
          },
        ],
        isError: true,
      };
    }
  });

  // Start server
  const transport = new StdioServerTransport();
  await server.connect(transport);

  console.error('[ASAPS MCP Desktop] Server running');
}

main().catch((error) => {
  console.error('[ASAPS MCP Desktop] Fatal error:', error);
  process.exit(1);
});
