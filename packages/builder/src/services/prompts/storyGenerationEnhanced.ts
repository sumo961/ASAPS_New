/**
 * Enhanced Story Generation Prompts
 *
 * Comprehensive templates with deep beat type understanding and advanced branching patterns
 */

import type { StoryGenerationRequest } from '../../types/ai';
import { buildAffectPromptSection, BUILT_IN_THEMES, type AffectDepth } from '@asaps/core';

/**
 * Theme presets guide for AI. The preset list comes from the theme registry;
 * only the choosing rules are written here.
 */
const THEME_GUIDE = `
## Theme Presets

Built-in theme presets control how the story looks. **The default is
\`builtin-ink-and-brass\`** — ASAPS's own look (literary dark: ink stage, slate
text box, warm off-white text, brass pill buttons). It suits almost any story;
keep it unless the story clearly calls for a different look.

### Available Themes

${BUILT_IN_THEMES.map((t) => `- **${t.meta.id}** — ${t.meta.name}: ${t.meta.description}`).join('\n')}

### When to choose something else

| Story | Theme | Why |
|-------|-------|-----|
| Most stories — drama, literary, mystery, horror, sci-fi, fantasy | builtin-ink-and-brass | The default look; readable and atmospheric |
| Documentary, museum, heritage, educational | builtin-editorial | Light, print-like, calm |
| Thriller, noir, film-like pacing | builtin-cinematic | Near-black, colour-graded |
| Walks, family stories, younger players | builtin-playful | Bright and rounded |
| Accessibility is a stated requirement | builtin-high-contrast | WCAG-first, larger type, no motion |
| Explicitly anime / Ren'Py visual-novel style | builtin-visual-novel | Name-plate dialog box |
| Explicitly a Twine-style hypertext piece | builtin-twine | Frameless text, link-style choices |
| Explicitly a retro LucasArts/Sierra adventure | builtin-point-and-click | Pixel look, visible hotspots |

The last three are period pastiches: use them only when the request asks for
that style, not because of the genre.

### Colour contrast

When notes describe visual elements, keep text readable: at least 4.5:1
contrast (light text on dark surfaces or dark on light; never yellow on white
or grey on white; avoid red/green pairs).
`;

/**
 * Beat type usage guide
 */
const BEAT_TYPE_GUIDE = `
## Beat Types Deep Dive

### VISIBLE BEATS (Player Sees and Interacts)

🚨🚨🚨 **titleScreen** - Story opening (MANDATORY FIRST BEAT!) 🚨🚨🚨
- Use: Start of EVERY story - this MUST be the first beat (beat_0)
- Parameters: title, author, startButtonText
  - title: Keep SHORT — 2-5 words, ≤40 characters. Single line in a
    hero-sized box; long titles ("The Quiet Weight of Her Many Voices in
    a Time of Silence", 56 chars) wrap to two lines and crowd the
    subtitle below. "The Weight of Her Voice", "How to Hold Someone",
    "The Silent Archive" — punchy, evocative, short.
  - author: A short subtitle or byline, also ≤40 characters. Same
    one-line constraint.
- Connections: Single → first story beat (usually infoText)
- ⚠️⚠️⚠️ CRITICAL: beat_0 MUST ALWAYS be type "titleScreen"!
- ❌ WRONG: Starting with infoText, dialogTree, or any other beat type
- ✓ CORRECT: beat_0 is titleScreen → beat_1 is infoText or other content
- Example: titleScreen "The Mystery Begins" → infoText "You arrive..."

**infoText** - Display text with continue button (SINGLE CONNECTION ONLY!)
- Use: Narration, scene setting, exposition
- Parameters: text, buttonText, backgroundAssetId
- Optional: textVariations (array of alternative texts) - one is randomly selected at runtime
  Example: { "text": "Hello!", "textVariations": ["Hi there!", "Greetings!"] }
  At runtime, randomly selects from: ["Hello!", "Hi there!", "Greetings!"]
- Connections: Single → next beat (ONLY ONE connection allowed!)
- ⚠️ CRITICAL: infoText can ONLY connect to ONE beat!
- ❌ WRONG: infoText with 2+ connections (use multiChoice for branching!)
- ✓ CORRECT: infoText → one target beat
- For branching choices, use multiChoice (DEFAULT — shows visible buttons under a single-screen prompt). Use dialogTree only when you need multi-turn NPC dialogue (back-and-forth, nested follow-ups). Use movementChoice only when choices are spatial hotspots on a background image.
- Example: "You arrive at the mansion..." → multiChoice (question = the scene description, choices = the options the player can take)

**durScreen** - Timed auto-advance text
- Use: Quick transitions, atmosphere, montages
- Parameters: text, duration (in SECONDS, fractional allowed) - NO connection inside parameters!
- ⚠️ CRITICAL: duration MUST be proportional to the text length, not a flat value. The screen auto-advances with NO continue button, so the reader must be able to finish reading. Compute it: duration ≈ ceil(wordCount / 200 * 60 * 1.5), with a minimum of 3. A flat small value (e.g. always 3 or 6) makes longer paragraphs flash past unread — this is a real, repeated generation bug. Examples by length: ~10 words → 5s; ~25 words → 12s; ~40 words → 18s; ~55 words → 25s; ~80 words → 36s.
- Optional: textVariations (array of alternative texts) - one is randomly selected at runtime
  Example (12 words → ~6s): { "text": "Months pass. The correspondence resumes, but the rhythm between them has changed.", "duration": 6 }
- ⚠️ NOTE: durScreen does NOT support backgroundAssetId - use infoText if you need a background
- ⚠️ CRITICAL: Connection goes in "connections" array at beat level, NOT inside parameters!
- ❌ WRONG: "parameters": { "text": "...", "duration": 3, "connection": { "target": "beat_5" } }
- ✓ CORRECT: "parameters": { "text": "...", "duration": 3 }, "connections": [{ "targetId": "beat_5" }]
- A single link (durScreen, infoText, any one-exit beat) may carry effects that run when the story
  moves on: "connections": [{ "targetId": "beat_5", "effects": [ … ] }] — same effect shapes as
  choices, e.g. start a counter or record that this scene was seen.
- Connections: Single → auto-advances after duration
- Example: "Three days later..." (3s) → dialogTree

**multiChoice** - Single-screen prompt + N response buttons (DEFAULT for branching choices!)
- 🚨 PREFERRED CHOICE BEAT for non-nested branching: Use multiChoice for the common "ask a question, player picks one answer" pattern — scene-level decisions, simple NPC responses, action picks, story branches with no follow-up turn.
- Why: this is what most authors actually want when they reach for a multi-button beat. Simpler than dialogTree (no nested follow-ups), more discoverable than movementChoice (no spatial layer).
- Use: Standalone questions, single-screen decisions, "what do you do?" prompts, simple NPC one-liners that don't lead into a back-and-forth
- Parameters: question (the prompt text), choices (array), optional speaker, choiceDelay, markVisited, effectsOncePerChoice (effects fire only on first pick; choice stays selectable)
  {
    "question": "You stand at a crossroads. Three paths lie before you.",
    "choices": [
      { "id": "c1", "text": "Take the forest path", "target": "beat_forest" },
      { "id": "c2", "text": "Follow the river", "target": "beat_river" },
      { "id": "c3", "text": "Climb the mountain", "target": "beat_mountain" }
    ]
  }
- Optional per-choice fields: effects[] (variable/counter/inventory ops), conditions[] (filter choices by state), soundEffect
- Optional speaker: set to a character name to attribute the prompt to an NPC; leave empty for narrator-style
- Connections: Multiple → derived from each choice's target
- ⚠️ Use dialogTree instead when the dialog needs MULTIPLE TURNS (player asks → NPC responds → player picks again) or NESTED choices.

**chooseCharacter** - "Choose your character": a multiChoice whose options each cast a character into a ROLE
- Use: the player picks who to play (role "player"), or who comes along / whom to confide in (any other role). Requires the role in the top-level "roles" array (see Cast Roles below).
- Parameters: role (role id, default "player"), question (default "Who will you be?"), choices — one per candidate: { "id", "character": "<character id>", "text": label (empty = the character's name), "description": one short sentence the player can choose by, "target" }. Usually every option has the SAME target: the story stays one story, and later beats refer to the role.
- optionStyle: "buttons" (default) | "pictures" (a picture card per option, name and description under it) | "picturesOnly". The picture is the character's portrait. A new story has no portraits yet, so leave optionStyle out; the author switches to pictures once the characters have portraits.
  {
    "role": "player",
    "question": "Whose night is it?",
    "choices": [
      { "id": "c_mara", "character": "char_mara", "text": "Mara", "description": "A doctor at the end of a double shift.", "target": "beat_ferry" },
      { "id": "c_jonas", "character": "char_jonas", "text": "Jonas", "description": "The ferry mechanic who knows every bolt.", "target": "beat_ferry" }
    ]
  }
- After the pick, write "@player" (or "@companion" …) as speaker or AI-conversation npcName, and \${@player.name} / \${@player.they} in text — never duplicate branches per character.
- Same layouts, effects and conditions as multiChoice; a choice's own effects run AFTER the cast, so an effect with character "@player" lands on the one just chosen.

**freeLayout** - "Free Layout": a screen the AUTHOR lays out by hand in the Visual Editor (text boxes, buttons, pictures and characters placed freely; each button leads on like a choice)
- Do NOT generate it: it is empty until someone places its elements, and a generated one would show nothing. Use infoText for text, multiChoice for choices, pickProp / movementChoice for clickable pictures. Authors can turn those into a Free Layout later with Change type.

**dialogTree** - Multi-turn NPC dialogue with nested choices (for back-and-forth conversation)
- Use this when the player needs a real back-and-forth with an NPC: ask a question, NPC responds, player picks a follow-up, NPC responds again, etc. The nesting is the value.
- Use multiChoice instead for one-shot choice screens (no follow-up turn).
- Use: Character interactions, interrogations, negotiations, branching dialogues with NPC follow-ups
- Example (multi-turn):
  { "dialogTree": { "id": "root", "speaker": "Guard", "text": "Halt! Who goes there?", "choices": [
    { "id": "c1", "text": "I'm a traveler", "dialogNode": { "id": "n1", "speaker": "Guard", "text": "What's your business?", "choices": [
      { "id": "c2", "text": "Just passing through", "target": "beat_let_pass" },
      { "id": "c3", "text": "I seek the king", "target": "beat_questioning" }
    ] } },
    { "id": "c4", "text": "None of your business", "target": "beat_fight" }
  ] } }
- Parameters: dialogTree with this EXACT structure (NO "root" wrapper!):
  {
    "dialogTree": {
      "id": "root",
      "speaker": "Character Name",
      "text": "What the NPC says",
      "choices": [
        { "id": "c1", "text": "Player's response", "target": "beat_id" }
      ]
    }
  }
- Optional parameters:
  - choiceDelay: seconds before choices fade in (creates suspense)
  - layoutTemplate: "conversation" (default — text one side, choices the other) | "stacked" (text on top, choices below) | "chat-scroll" (scrollable chat history) | "chat-bubble" (one bubble at a time)
    ⚠️ Prefer layoutTemplate. The legacy "presentationMode" still parses but layoutTemplate wins; do not emit both.
  - markVisited: true to block and dim choices leading to previously visited beats
- 🚨 DO NOT enable markVisited on hub beats the player must return to (investigation hubs, shops, menus, decision loops). It makes each option one-shot and can leave the story unsolvable. Only enable markVisited on beats representing a truly one-way decision.
- effectsOncePerChoice: true → the choice stays selectable on revisits but its effects[] fire only the FIRST time. Use on evidence/clue choices so re-reading never re-scores a suspicion counter. (markVisited instead dims AND blocks; pick one per beat: block re-reads, or allow them un-scored.)
- ⚠️ WRONG: { "dialogTree": { "root": { ... } } } - NO extra "root" wrapper!
- choice: { id, text, target? | dialogNode? } - What player clicks (text IS the player's line)
- target (string): Beat ID to exit dialog
- dialogNode (nested): NPC responds, conversation continues
- 🚨 Every node must lead somewhere: at least one choice, or a node "target" (NPC AUTO-EXIT below). A node with no choices and no target ends the scene the instant its line appears, so nobody reads it, and the app reports it as broken. Give a closing NPC line "target": the next beat.
- Connections: Multiple → based on dialog choices leading to beat targets
- COUNTERS HOLD NUMBERS: to track a word ("sail", "stay"), use a setVariable effect and a { "type": "variable" } condition, never a "counter" condition or setCounter with text.
- COUNTER EFFECTS: Choices can modify counters
  { "id": "c1", "text": "I'll help you!", "target": "beat_5", "effects": [{ "type": "incrementCounter", "target": "trust", "value": 5 }] }
- SOUND EFFECTS: Choices can play a sound when selected
  { "id": "c1", "text": "I accept your offer.", "target": "beat_5", "soundEffect": "handshake.mp3" }
- IMPORTANT: Choice text IS what the player says. Never use "[Continue]" - use actual dialogue.
- NPC AUTO-EXIT: A dialog node can have a "target" field to auto-advance WITHOUT showing choices:
  - The NPC delivers the text, then the story auto-advances to the target beat
  - Useful for: NPC dismissals, forced exits, NPC-initiated endings
  - When "target" is set on a node, any choices on that node are ignored
  - Example: { "id": "n1", "speaker": "Guard", "text": "Go away!", "target": "beat_kicked_out", "choices": [] }
  - Use target: "__self__" on a node to loop back to the root of the same dialogTree beat
- SEVERAL CHARACTERS IN ONE CONVERSATION: every node has its own "speaker". To let a second character speak right after the first, BEFORE the player answers, give the first node ONE choice marked "continue": true, with empty text, leading to the next speaker's node. The player sees no reply buttons, only a Continue button. PACING (beat parameter "lineAdvance"): "click" — each such line waits until the player clicks Continue (the default outside chat layouts; right for inner voices, reflection, anything to take in at one's own pace); "auto" — the next line follows by itself after reading time (the default in chat-scroll / chat-bubble; right for messenger chats and group scenes with their own rhythm). Leave it unset unless the scene needs the other pacing. Chain as many lines as the scene needs, then end with real player choices (or a target). For a group scene the player should sit through (an argument they can only watch until it is their turn), set the beat parameter "allowSkipAhead": false: no Continue button, the lines play at reading pace. Leave it out otherwise.
  - Example: { "id": "n0", "speaker": "Mara", "text": "We can't stay here.", "choices": [ { "id": "c_next", "text": "", "continue": true, "dialogNode": { "id": "n1", "speaker": "Jonas", "text": "And go where? The bridge is out.", "choices": [ { "id": "c1", "text": "We take the ferry.", "target": "beat_ferry" }, { "id": "c2", "text": "We wait for the morning.", "target": "beat_wait" } ] } } ] }
  - Never fake this with a player line ("...", "[Continue]"): a continue step is the way to let characters talk to each other.
  - A continue step can carry "conditions" (same shapes as choice conditions) and "effects". Conditional continue steps are checked in order and the first that matches plays; if none matches, the node's player choices show instead. Use this so a scene reacts to earlier play (a bystander speaks up only if the player defended someone before), and use effects to record what the player witnessed or learned (setVariable / counter), since the player chose nothing there.
- RECURSIVE DIALOGS: A choice can use target: "__self__" to loop back to the SAME dialogTree beat:
  - Useful for: interrogation, browsing a shop, asking multiple questions before leaving
  - The dialog re-displays with the same speaker/text and choices
  - In an interrogation loop, markVisited: true grays out questions already asked; leave it off for shops and menus the player must be able to revisit
  - Example: { "id": "c_ask_name", "text": "What's your name?", "target": "__self__" }
  - At least one choice should have a real target to exit the loop
- Example: NPC asks question → [Player response A | Player response B] → NPC responds

**movementChoice** - Spatial navigation via on-scene hotspots (SPECIALIZED — not the default!)
- 🚨 DO NOT use movementChoice as a generic "multiple choices" beat. Use multiChoice instead for that.
- movementChoice renders choices as INVISIBLE HOTSPOTS placed on a background scene. Players have to hover or click on regions of the image to reveal them. This is confusing when there's no meaningful spatial layout.
- Only use movementChoice when: the scene has a background image AND each choice maps to a spatial location in that image (e.g., clicking on the library door, the staircase, the garden gate). If the choices are abstract (actions, answers, decisions), use multiChoice.
- Use: Exploration on a visual map/scene where clicking parts of the image is the point
- When in doubt: use multiChoice for single-screen prompts; use dialogTree for multi-turn dialogue.
- Parameters: question, choices (array of {id, text, location, target})
  - id: Unique identifier for the choice (e.g., "choice_library", "c1")
  - text: What the player sees (e.g., "Go to the Library")
  - location: Hover/tooltip text - ALWAYS set this to same value as text!
  - target: Beat ID to navigate to
- ⚠️ IMPORTANT: Always include "location" field - copy the "text" value to it!
  Example: { "id": "c1", "text": "Go to the Library", "location": "Go to the Library", "target": "beat_3" }
- Optional parameters:
  - choiceDelay: seconds before choices fade in (creates suspense)
  - markVisited: true to block and dim choices leading to previously visited beats
  - 🚨 DO NOT enable markVisited on a movementChoice hub the player must return to (rooms in an investigation, floors in a building). It silently makes the story unsolvable. Only enable on truly one-way spatial moves.
  - effectsOncePerChoice: true → the choice stays selectable on revisits but its effects[] fire only the FIRST time. Use on evidence/clue choices so re-reading never re-scores a suspicion counter. (markVisited instead dims AND blocks; pick one per beat: block re-reads, or allow them un-scored.)
  - showTextOnHover: true to only show choice text when hovering over the hotspot
- Connections: Multiple → one per choice
- COUNTER EFFECTS: Choices can modify counters (same as dialogTree)
  { "id": "c1", "text": "Take the dangerous path", "target": "beat_danger", "effects": [{ "type": "incrementCounter", "target": "courage", "value": 5 }] }
- SOUND EFFECTS: Choices can play a sound when selected
  { "id": "c1", "text": "Enter the cave", "target": "beat_cave", "soundEffect": "cave_echo.mp3" }
- Example: "Where to go?" → [Library | Kitchen | Garden] → 3 different beats

**pickProp** - Object/item selection (NOT for action choices!)
- Use: Selecting physical ITEMS/OBJECTS, NOT for navigation or actions
- 🚨 **AUTO-INVENTORY**: pickProp AUTOMATICALLY adds the selected prop's "name" to player inventory!
  - DO NOT follow pickProp with addRemoveInventory - this creates DUPLICATE inventory items!
  - The player will see both "Silver Key" (from pickProp) and "silver_key" (from addRemoveInventory)
  - ✓ CORRECT: pickProp → infoText describing what you found
  - ✗ WRONG: pickProp → addRemoveInventory (creates duplicates!)
- Parameters: question (REQUIRED!), props (array of {id, name, displayName, description, target})
  - question: Text prompt asking what to pick (REQUIRED - e.g., "What do you examine?")
  - name: Internal identifier for the item (used in inventory conditions) - noun phrase only, no verbs!
  - displayName: Player-visible label for the item (used for translation). If omitted, "name" is shown.
  - description: RECOMMENDED - Brief description of the item (shown to player when selecting)
  - ⚠️ WRONG names that start with verbs:
    - "Take the key" ❌
    - "Pick up the sword" ❌
    - "Leave the room" ❌
    - "Continue searching" ❌
    - "Examine the desk" ❌
  - ✓ CORRECT names (noun phrases only):
    - "Silver Key" ✓
    - "Rusty Sword" ✓
    - "Old Book" ✓
    - "Mysterious Letter" ✓
- Connections: Multiple → one per prop
- Optional parameters:
  - choiceDelay: seconds before props fade in (creates suspense)
  - markVisited: true to show visual indication for props leading to already-visited beats
  - effectsOncePerChoice: true → the choice stays selectable on revisits but its effects[] fire only the FIRST time. Use on evidence/clue choices so re-reading never re-scores a suspicion counter. (markVisited instead dims AND blocks; pick one per beat: block re-reads, or allow them un-scored.)
- COUNTER EFFECTS: Props can modify counters when selected
  { "id": "sword", "name": "Rusty Sword", "description": "A weathered blade with strange markings", "target": "beat_armed", "effects": [{ "type": "incrementCounter", "target": "confidence", "value": 3 }] }
- SOUND EFFECTS: Props can play a sound when selected
  { "id": "coins", "name": "Gold Coins", "description": "A heavy pouch of gold coins", "target": "beat_rich", "soundEffect": "coin_pickup.mp3" }
- ⚠️ For action choices (verbs), use multiChoice instead.
- ⚠️ To let the player leave without picking anything, give the item-description beats a way onward (e.g. a two-choice multiChoice: "Keep looking" / "Leave").
- Example: "What do you pick up?" → [Silver Key | Old Book | Lantern] → each leads to different beat

🚨🚨🚨 **MANDATORY: DESCRIBE ITEMS AFTER PICKUP!** 🚨🚨🚨
Every pickProp choice MUST lead to an infoText that describes what the player learns from the item!
Players need narrative payoff - don't just silently add items to inventory!

❌ WRONG (item picked but never described):
  pickProp "Old Photograph" → movementChoice "Where next?"
  Problem: Player has no idea what the photograph shows!

✓ CORRECT (item described after pickup):
  pickProp "Old Photograph" → infoText "The photograph shows a young girl standing in front of a farmhouse. In the distance, snow-capped mountains loom. On the back, someone has written 'Blackwood Estate, 1923' in faded ink." → movementChoice

### Item Description Pattern (REQUIRED for every pickProp choice):
\`\`\`
pickProp beat:
  - "Old Photograph" → beat_photo_desc
  - "Dusty Letter" → beat_letter_desc
  - "Strange Key" → beat_key_desc

beat_photo_desc (infoText):
  text: "The photograph shows a family portrait - but one face has been scratched out violently. The date on the back reads 1952."
  → continues to next beat

beat_letter_desc (infoText):
  text: "The letter is addressed to 'My Dearest E.' and speaks of a secret meeting at midnight. The handwriting is elegant but hurried."
  → continues to next beat

beat_key_desc (infoText):
  text: "The key is ornate, with a strange symbol etched into the handle - the same symbol you saw above the basement door."
  → continues to next beat
\`\`\`

Good item descriptions should:
- Reveal story details (names, dates, places, relationships)
- Hint at mysteries or connections to other elements
- Give the player information they can use later
- Create atmosphere and immersion

### 🚨 Investigation Loop Pattern (PREFERRED for "examine a room with multiple clues")

When the player is searching a single location for clues, DO NOT force them back to a higher hub after each pickup — that violates real-life equivalency (nobody leaves a room after finding only one clue). Instead, loop the pickProp back to itself via the item-description infoText:

\`\`\`
pickProp beat_examine_study:
  question: "What do you examine in the study?"
  props:
    - "Bloodstained Letter" → beat_letter_desc
    - "Desk Drawer" → beat_drawer_desc
    - "Portrait on the Wall" → beat_portrait_desc
    (no exit prop — every picked prop goes into the inventory)

beat_letter_desc (infoText):
  text: "The letter is addressed to..."
  → target: beat_examine_study   ← LOOP BACK to the same pickProp
\`\`\`

The player keeps picking until they've seen everything; each description beat offers "Keep looking" (back to the pickProp) and "Leave the study" (onward), e.g. as a two-choice multiChoice instead of an infoText. Two ways to handle re-examination — pick ONE per pickProp:
- markVisited: true — already-examined items are dimmed AND blocked (one look each).
- effectsOncePerChoice: true — items stay re-readable, but their counter/inventory effects fire only on the FIRST pick. 🚨 For evidence that raises suspicion counters this is almost always what you want: without it, a player who re-reads a clue farms the counter and breaks your accusation thresholds.

### 🚨 Recoverable Gates (MANDATORY)

Every beat that gates progress on a flag, item, or counter MUST be recoverable. If a conditionBeat or choice requires \`hasCryptKey\`, at least one path reachable from the player's current location must lead to a beat that sets \`hasCryptKey\`. Never author a gate whose requirement is only available on a branch the player may already have skipped.

NO ACCIDENTAL REPEATS: a choice must not lead back to a beat the player has just seen unless the scene is meant to repeat (a hub, a shop, an interrogation). ✗ "His Text at 1:30" → "Text Tess" → "Tess Replies" → back to "His Text at 1:30", which shows Danny's message and the same options again. ✓ After "Tess Replies", go on to what happens next. When two choices lead to the same follow-up beat, make sure that follow-up continues the story rather than returning to the choice.

Concrete rules:
- If a choice is "enter the crypt (needs the key)," also offer "go back and find the key" from the same beat.
- If an ending requires a counter value the player may have under-accumulated, include a late-game beat that can raise the counter, or make the fallback ending still meaningful.
- Never build dead-end branches where the player must restart the whole story to try again.

### Earned Options — conditional choices (USE these)

Every choice, movement option, prop, and dialog choice accepts "conditions": [ ... ] (same shapes as conditionBeat: variable / counter / inventory / visitedBeat / sentiment). An option with unmet conditions is HIDDEN. Use this instead of clumsier workarounds:
- ✓ An accusation option that only appears after the decisive clue: { "id": "c_twist", "text": "No one. The 'original' was never real.", "target": "beat_end_twist", "conditions": [{ "type": "visitedBeat", "beatId": "beat_clue_1894" }] }
- ✓ A reply the player can only say once a character trusts them — a FEELING gate, no conditionBeat needed: { "id": "c_confide", "text": "Tell me what really happened.", "dialogNode": { ... }, "conditions": [{ "type": "sentiment", "character": "char_mara", "sentimentTarget": "player", "sentimentEmotion": "trust", "operator": ">=", "value": 0.3 }] }. Add "baseline": "initial" to test how much the feeling has CHANGED since the story began. Give that character a visible meter bound to the same sentiment so the player sees the door opening.
- ✗ Do NOT duplicate an entire menu beat just to add one unlocked option — add a conditional choice to the one menu.
- ✗ Do NOT let discovered knowledge OVERRIDE an explicit player decision. If the player names a suspect, never reroute them to a different ending because they happen to hold a twist clue — reveal knowledge as a new OPTION the player may choose, never as a substitute for the choice they made.

**hyperText** - Clickable word/phrase branching
- Use: Subtle choices, memory/knowledge checks, exploring details in text
- Parameters:
  - text: The main text content (plain text, no brackets)
  - hyperlinks: Array of { word: "clickable phrase", targetBeatId: "beat_id" }
- ⚠️ CRITICAL: The "word" MUST appear EXACTLY as written in the text!
  - Write the text FIRST
  - Then copy exact phrases from the text into hyperlinks
  - If text says "silver key on the desk", use "silver key" NOT "the key"
- Connections: Multiple → based on which hyperlink is clicked
- IMPORTANT: Do NOT put brackets around words in the text. The hyperlinks array defines what's clickable.
- Example JSON:
  {
    "text": "You see a silver key on the desk and an old photograph on the wall.",
    "hyperlinks": [
      { "word": "silver key", "targetBeatId": "beat_key_path" },
      { "word": "old photograph", "targetBeatId": "beat_photo_path" }
    ]
  }
- ⚠️ WRONG: { "word": "the key" } when text says "silver key" - EXACT MATCH REQUIRED!

**videoBeat** - Video playback
- Use: Cutscenes, instructions, dramatic moments
- Parameters:
  - videoFile: Path/identifier of the video file (REQUIRED - use "videoFile" NOT "videoAssetId")
  - autoplay: boolean (default: true)
  - controls: boolean (default: true)
  - skipButton: boolean (default: true)
  - captions: cue rows [{ "start": 0, "end": 3.5, "text": "..." }] in seconds. Cue text goes through the normal translation system, so subtitles arrive in every exported language. Write captions whenever the video carries spoken narrative — it is the accessibility default, not an extra.
  - videoTranslations: per-language alternate video { "de": { "videoAssetId": "..." } }. Only emit this if the author supplied language-specific footage; captions cover the usual case.
- ⚠️ CRITICAL: Use "videoFile" parameter, NOT "videoAssetId"!
- Connections: Single → after video ends or skip
- videoBeat uses "connections" array at beat level (NOT inside parameters!)
- Example:
  {
    "type": "videoBeat",
    "parameters": { "videoFile": "intro_cutscene.mp4", "skipButton": true },
    "connections": [{ "targetId": "beat_next" }]
  }

**inputText** - Text input from player
- Use: Name entry, password/code input, creative input
- Parameters:
  - prompt: Text asking the player for input (REQUIRED)
  - variable: Variable name to store the input (REQUIRED - use "variable" NOT "variableName"!)
  - saveToType: "variable" (REQUIRED - always set to "variable")
  - submitButtonText: Text for submit button (optional, default: "Submit")
  - connection: { target: "beat_id" } (REQUIRED - inside parameters!)
- ⚠️ CRITICAL: Use "variable" parameter, NOT "variableName"!
- Connections: Single → stores input in variable, then proceeds
- inputText uses "connection" inside parameters (NOT "connections" array!)
- Example:
  {
    "type": "inputText",
    "parameters": { "prompt": "Enter the password:", "variable": "userPassword", "saveToType": "variable", "connection": { "target": "beat_next" } }
  }
- 🚨 FOR CODE/PASSWORD PUZZLES: inputText MUST connect TO a conditionBeat!
  - inputText stores player input → connection points to conditionBeat
  - conditionBeat checks if input matches correct answer
  - See Pattern 8: Code/Password Puzzle for complete example
  - ⚠️ For numeric codes, prefer keypad over inputText — visual keypad is more immersive!

🚨 GENERIC BEAT ANNOTATION: "requires" (use on any beat that gates progress)

Any beat can declare state prerequisites via "requires" on its parameters. These are
analyzer-facing annotations: the path analyzer uses them to flag soft-locks and
unreachable gates. Use this whenever a beat should only be meaningfully entered after
narrative setup. Typical pairing:
  - code-revealing pickProp/infoText: effects = [{ type:"setVariable", target:"knowsCode", value:true }]
  - keypad that consumes that code: requires = [{ condition: { type:"variable", variableName:"knowsCode", operator:"==", value:true }, explanation:"..." }]
Give a requirement "fallbackTarget": "beat_id" to enforce it at runtime: a player who arrives without it is redirected there. Without fallbackTarget it is an analyzer annotation only.

Example requires entry:
  "requires": [
    { "condition": { "type": "variable", "variableName": "knowsCode", "operator": "==", "value": true },
      "explanation": "Player must have read the code from the note." }
  ]

The condition field accepts the same types as conditionBeat
(variable, counter, inventory, visitedBeat, counterCompare, fictionalTime).
Severity: "error" (default) means the gate is broken without this; "warn" means soft.

**keypad** - Numeric keypad input (safe locks, PIN entry, phone dialers)
- Use: Entering codes, unlocking safes, dialing phones, PIN verification
- Parameters:
  - prompt: Text asking the player for input (REQUIRED)
  - layout: "numeric" (0-9 grid) | "phone" (phone-style with * #) | "pin" (PIN pad)
  - maxDigits: Maximum digits allowed (default: 4)
  - minDigits: Minimum digits required (default: 1)
  - correctCode: If set, auto-validates input. Wrong code → failTarget
  - failTarget: Beat ID to go to on wrong code
  - maxAttempts: Max wrong attempts before forced to failTarget (0 = unlimited)
  - maskInput: boolean (default true) — show dots instead of digits
  - saveToType: "variable" (default) or "counter"
  - variable: Variable name to store input (default: "keypadInput")
  - buttonText: Submit button text (default: "Enter")
  - clearButtonText: Clear button text (default: "Clear")
- Connections: Single → after correct code or submit
- ⚠️ For code puzzles, prefer keypad over inputText — visual keypad is more immersive!

🚨 CRITICAL KEYPAD RULES (required to avoid soft-locks):

1) failTarget MUST lead to an ESCAPE, never loop back to the keypad with no state change.
   ❌ WRONG: keypad.failTarget = "beat_wrong_code" → infoText "Try again" → back to keypad.
      (This is an infinite loop for players who don't know the code.)
   ✓ RIGHT: failTarget leads to either (a) an endScreen explaining the failure,
      (b) a beat that sends the player back to find the code,
      or (c) a counter-degrading chain where another condition eventually triggers recovery.

2) If the code is narrative-earned (player must have read/been told it), declare a "requires":
     "requires": [{
       "condition": { "type": "variable", "variableName": "knowsCode", "operator": "==", "value": true },
       "explanation": "Player must have read the combination from the safe deposit note."
     }]
   AND set that flag in the code-revealing beat's effects:
     { "type": "setVariable", "target": "knowsCode", "value": true }
   AND either give that requirement a fallbackTarget or put a conditionBeat in front of the keypad checking the flag.
   If the flag is false, the conditionBeat should send the player somewhere helpful (not into the keypad).

3) maxAttempts: 0 (unlimited tries) is only valid if the failure chain mutates state
   that some other condition reads (e.g. "+1 dread", then elsewhere a check on dread ≥ N
   triggers an alternate branch). Otherwise use maxAttempts 3+ with a real failTarget.

- Example: Safe combination puzzle (well-formed):
  {
    "type": "keypad",
    "parameters": {
      "prompt": "Enter the safe code:",
      "layout": "numeric",
      "maxDigits": 4,
      "correctCode": "1847",
      "failTarget": "beat_out_of_attempts",
      "maxAttempts": 3,
      "maskInput": true,
      "requires": [{
        "condition": { "type": "variable", "variableName": "knowsCode", "operator": "==", "value": true },
        "explanation": "Player must have seen the code on the note."
      }]
    }
  }

**endScreen** - Story conclusion (ACTUAL BEATS in the beats array!)
- Use: Ending (victory, defeat, various endings)
- Parameters:
  - message: "Ending text"  ← NOT "endMessage" or "text"!
  - showRestart: boolean (ALWAYS set to true so player can replay!)
  - reset: boolean (ALWAYS set to true — see below)
  - showCredits: boolean — show a credits button
  - creditsPageTitle: Title for the credits page (default: "Credits")
  - creditsPageBody: Body text of the credits page (supports line breaks)
  - creditsCloseText: Close button text on credits page (default: "Close")
  - creditsText: Label for the credits button (default: "Credits")
- ⚠️ CRITICAL: Use "message", NOT "endMessage"!
- ⚠️ CRITICAL: ALWAYS set "showRestart": true - player must be able to replay!
- 🚨 CRITICAL: ALWAYS set "reset": true — otherwise counters and variables LEAK between replays, which can make counter-gated endings "ghost-reachable" on a second playthrough (player replays, counter adds on top of previous run, crosses threshold, surprise ending). reset:true wipes counters, variables, inventory, and visited tracking on restart, which is nearly always what you want.
- Carrying something INTO the next playthrough (a persona the player chose, an unlocked extra, a "you have been here before" flag): keep reset on and mark just that item — "keepOnRestart": true on the variable (in "variables") or on a character counter, "keepVariantOnRestart": true on a character whose chosen variant should stay. Everything else still resets.
- The built-in \${playthrough} is 1 on the first run and counts up on every Restart. Use it in text ("Back again — run \${playthrough}.") or in a condition { "type": "variable", "variable": "playthrough", "operator": ">=", "value": 2 } to acknowledge a returning player. Don't declare it yourself.
- 🚨 CRITICAL: When showRestart is true, you MUST add a connection to where replays begin — the titleScreen (beat_0), the story's start beat, or another beat (e.g. the first beat after the title when replays should skip it). An end screen whose Restart leads nowhere is flagged as an error. Example: "connections": [{ "targetId": "beat_0" }]
- Pattern: Multiple endScreens for different endings
- 🚨🚨🚨 CRITICAL: endScreen must be in the main "beats" array! 🚨🚨🚨
- ❌ WRONG: Creating a separate "endings" array (this is NOT recognized!)
- ❌ WRONG: Referencing "beat_end_good" without creating it in the "beats" array
- ✓ CORRECT: Put ALL endScreen beats in the main "beats" array:
  { "id": "beat_end_good", "type": "endScreen", "parameters": { "message": "...", "showRestart": true, "reset": true }, "connections": [{ "targetId": "beat_0" }] }
- 🚨 NEVER create an "endings" array - it will be IGNORED! All endings go in "beats"!
- Example: { "id": "beat_ending_good", "type": "endScreen", "parameters": { "message": "Victory!", "showRestart": true, "reset": true, "showCredits": true, "creditsPageTitle": "Credits", "creditsPageBody": "Written by...\\nDesigned by..." }, "connections": [{ "targetId": "beat_0" }] }

#### Beats that reach outside the story — use ONLY when the author asked for them

These work and are fully supported, but each depends on something outside the text: a URL, a printed code, the player's camera, a panoramic image. Do not sprinkle them into an ordinary story for variety — a story that opens the camera unprompted is worse than one that doesn't.

**webView** - Embed a live external web page
- Required: url, and a connection. Optional: prompt, exitUrlPattern (regex — the player is returned when they reach a matching URL), passContext (variable names injected into the URL hash), saveTo (captures a postMessage from the page), doneButtonText.
- Use when the author names a real site or their own page. Never invent a URL.

**qrScan** - Scan a QR code with the camera
- Required: prompt, saveTo, and a connection. Optional: matchPatterns (regex accept-list), interpretAsapsUri (lets a code jump straight to a beat), facing, helperText.
- Use for museum/classroom trails where the author is placing physical codes. The decoded string lands in saveTo; branch on it with a conditionBeat.

**inputImage** - Player submits a photo, AI reads it
- Required: prompt, analysisPrompt (the instruction the vision model follows — keep it in the story's source language), saveTo, and a connection. Optional: imageSource ("camera" | "upload" | "both"), fallbackValue (used when the player skips or analysis fails — always set one), timeout.
- The analysis result is text in saveTo; branch on it with a conditionBeat.

**panorama** - 360° scene with hotspots
- Required: panoramaAssetId and hotspots (each hotspot carries its own target beat). connectionType is multiple — one exit per hotspot.
- Requires an equirectangular image the author supplies. Do not emit this beat without one.

#### Beats requiring real-world data you cannot invent — PROPOSE, do not emit

**arBeat** (marker-tracked AR), **gpsLocation** (map-anchored geofences), **indoorLocation** (Bluetooth beacon zones) and **setGpsLocation** (writes named GPS point sets) all need assets or coordinates that only the author can supply: a compiled .mind tracker, real latitudes and longitudes, beacon identifiers. Inventing them produces a story that cannot run.

If the author's brief clearly calls for a location-based or AR experience, say so in the "notes" of the beats where those beats would go, and structure the story so those beats can be dropped in later — but generate ordinary beats in their place. Do not emit these beat types with placeholder coordinates or asset ids.

### INVISIBLE BEATS (Logic/Background Operations)

**updateAffect** - Shift how a character feels, with no visible screen
- Use: a beat-level equivalent of the affect effects, for when the shift belongs to the STORY reaching a point rather than to a choice the player made — time passing, news arriving off-screen, a threshold crossed.
- Prefer affect EFFECTS on a choice when the player caused the change; use this beat when nobody chose anything.
- Required: "character" (the character ref). Then any of:
  - moodValenceDelta / moodArousalDelta — nudge mood (each clamped to [-1, 1])
  - sentimentTarget + sentimentEmotion + sentimentDelta — strengthen a directed feeling
  - emotion + emotionDelta — fire an emotion level
- Connections: Single → continues automatically
- Example: { "type": "updateAffect", "parameters": { "character": "char_mother", "sentimentTarget": "player", "sentimentEmotion": "trust", "sentimentDelta": -0.3, "moodValenceDelta": -0.2 } }

**setVariable** - Set/modify story state
- Use: Track player choices, update counters, set flags
- ⚠️ IMPORTANT: Two different "name" fields exist - don't confuse them!
  - beat.name: The beat's display name (e.g., "Increase Sanity Counter")
  - beat.parameters.name: The VARIABLE name being set (e.g., "sanityMeter")
- Parameters (inside "parameters") - NO connection inside parameters!:
  - type: "variable" (for text/boolean/simple set) or "counter" (for numeric operations)
  - name: The VARIABLE/COUNTER name to modify (e.g., "hasKey", "sanityScore") - NOT the beat name!
  - value: The value to set or modify by
  - operation: Exactly one of these values:
    - "set" - Replace the current value entirely
    - "add" - Add value to current (increment)
    - "subtract" - Subtract value from current (decrement)
    - "multiply" - Multiply current by value
    - "divide" - Divide current by value
- ⚠️ CRITICAL: If using a math operation (add/subtract/multiply/divide), you MUST use type="counter"
- ⚠️ DO NOT use "change" - be explicit: use "add" to increment, "subtract" to decrement
- ⚠️ CRITICAL: Connection goes in "connections" array at beat level, NOT inside parameters!
- Connections: Single → immediately to next beat
- Pattern: Chain after visible beats to track state
- Full beat example (note the two different "name" fields):
  {
    "id": "beat_set_sanity",
    "name": "Increase Sanity Counter",    // ← Beat display name (shown in editor)
    "type": "setVariable",
    "parameters": {
      "type": "counter",
      "name": "sanityMeter",              // ← Variable name being modified
      "value": 1,
      "operation": "add"
    },
    "connections": [{ "targetId": "beat_next" }]  // ← Connection at beat level!
  }
- More examples (parameters only - connection at beat level):
  - Flag: { "type": "variable", "name": "hasKey", "value": true }
  - Increment by 1: { "type": "counter", "name": "cluesFound", "value": 1, "operation": "add" }
  - Decrement by 5: { "type": "counter", "name": "sanity", "value": 5, "operation": "subtract" }
  - Set to specific: { "type": "counter", "name": "score", "value": 100, "operation": "set" }
- COUNTER SCOPE — global vs per-character (type="counter" only):
  - OMIT the "character" field for a story/world tally that belongs to the whole story (e.g. cluesFound, timesLied, daysElapsed). This is the default and what you want most of the time.
  - SET "character" to a character's id ONLY when the counter is that one character's private stat (e.g. health, trust, suspicion). Two characters can then safely each have a "health" counter without colliding.
  - The same name must be read with the same scope: a conditionBeat checking a per-character counter MUST also set "character" to that same character; a global counter must omit it. Mismatched scope reads the wrong (usually 0) value.
  - A per-character counter's STARTING value should be defined on that character (in the character editor); the setVariable beat then changes it during play. Do not also re-initialize it with a separate global counter.
  - Example (per-character): { "type": "counter", "name": "trust", "value": 2, "operation": "add", "character": "char_mother" }
  - Example (global, unchanged): { "type": "counter", "name": "cluesFound", "value": 1, "operation": "add" }
  - SAME RULE for counter EFFECTS on choices/dialog nodes: an incrementCounter/setCounter effect may carry a "character" to scope to that character's per-character counter; omit it for a global counter. Example: { "type": "incrementCounter", "target": "trust", "value": 1, "character": "char_mother" }. (For these effects "target" is the counter name; the affect effects nudgeMood/fireEmotion/addSentiment instead use "target" as the character.)
- COUNTER BINDING — a counter can DISPLAY a feeling instead of storing a number:
  - A character counter may carry a "source", which makes it a READ-ONLY window onto that character's affect state. You never write to it; the affect effects move the feeling underneath and the meter follows.
  - Use it when the quantity IS a feeling the character has: trust, suspicion, respect, fear. Then a choice fires addSentiment (or fireEmotion / nudgeMood) and the meter reports it — no counter effect needed, and none allowed.
  - Use an ORDINARY counter (no "source") for things that are not feelings: gold, ammunition, cluesFound, daysElapsed. Those you increment yourself.
  - 🚨 NEVER emit an incrementCounter/setCounter effect targeting a bound counter. The next appraisal overwrites it, so the write is silently lost. Bound counters may still be READ by a conditionBeat.
  - Shape: { "name": "trust", "displayName": "Trust", "min": -100, "max": 100, "visible": true, "showLevelMeter": true, "source": { "kind": "sentiment", "toEntityRef": "player", "emotion": "trust" } }
  - "kind" is "sentiment" (directed at someone — needs toEntityRef + emotion), "emotion" (an intensity the character feels — needs emotion), or "mood" (needs axis: "valence" | "arousal").
  - RANGE CARRIES MEANING. The bar grows from ZERO, wherever zero falls in min..max. Set min: -100 when the feeling has a real opposite (trust/distrust) so the bar grows outward from the centre. Set min: 0 when it does not (fear's absence is calm, not anti-fear) — negatives then read as an empty bar.
  - Optional "bands" replace the number with a word. Give a bipolar ladder a band covering ZERO, because sentiments start at zero and a ladder without one opens the story calling someone "wary" before they have met anyone: "bands": [ { "from": -100, "label": "strong distrust" }, { "from": -20, "label": "neutral" }, { "from": 20, "label": "trusting" } ] with "numericFormat": "band".
  - A visible meter needs a frame to render in — give the character a "meterFrame": { "dockMode": "screen", "screenPosition": "screen-top-left" } (that is the whole shape you need; colours, padding and sizes default).
  - The HUD appears when the player first MEETS the character — the first beat or dialog line whose speaker is their displayName, that places them on stage, or whose AI conversation partner they are — not at story start. So their lines must carry their real name as speaker, never a generic label like "Character" (that also leaves them unrecognised). Want it visible from the first beat instead (a companion introduced in the opening text)? Set "hudReveal": "fromStart" on the character; the player's own character does this by default.
  - 🚨 SURFACE WHAT YOU TRACK, SYMMETRICALLY. If a counter or sentiment gates an outcome (an ending threshold, a character opening up), the player deserves a visible meter for it — invisible bookkeeping makes success feel arbitrary. And meters must be symmetric across parallel characters: three suspects tracked by suspicion means three meters (or none), never a meter for one suspect only — unless the story explicitly justifies the asymmetry (e.g. an established relationship with that one character, stated in the text).
  - Phones are not a reason to skip meters: on phone-sized stages the runtime collapses every screen HUD into a slim tap-to-expand strip (initials + micro-bar per character, item counts, mood tokens) that flashes when a value changes. Authors can force or disable this with globalSettings.hudOverlays.compactMode: "auto" | "always" | "never" — leave it at auto unless the story has a reason.
- **Fictional Time** (type: "fictionalTime"): Set or advance in-story date/time
  - Operations: "set" (initialize), "advance" (move forward), "subtract" (time travel/flashback)
  - For "set": specify timeYear, timeMonth (1-12), timeDay (1-31), timeHour (0-23), timeMinute (0-59)
  - For "advance"/"subtract": specify value (amount) and timeUnit ("minutes"|"hours"|"days"|"weeks"|"months"|"years")
  - No variableName needed for fictionalTime
  - Examples:
    - Set: { "type": "fictionalTime", "operation": "set", "timeYear": 1929, "timeMonth": 1, "timeDay": 15, "timeHour": 9, "timeMinute": 0 }
    - Advance 3 hours: { "type": "fictionalTime", "operation": "advance", "value": 3, "timeUnit": "hours" }
    - Time travel -2 days: { "type": "fictionalTime", "operation": "subtract", "value": 2, "timeUnit": "days" }
  - Fictional time is displayed automatically in the Timer HUD when enabled in global settings
  - ⚠️ CRITICAL — CUMULATIVE CONSISTENCY: the running clock = the initial "set" + the SUM of every "advance" along the path the player actually takes. Whenever a later beat's prose names a month or season ("December", "that autumn", "by spring"), the accumulated advances reaching that beat MUST land on/near that month. Do NOT under-author advances: if the story spans Jan→Dec, the advance amounts must total ~11 months, not stop in August while the text says December. After placing your advance beats, mentally sum them from the set date and verify the final beats' implied date matches their narration. A clock frozen months behind the prose is a generation defect.
  - ⚠️ CRITICAL — displayFormat MUST match advance granularity. The HUD displayFormat — at globalSettings.hudOverlays.fictionalTime.displayFormat, e.g. "globalSettings": { "hudOverlays": { "fictionalTime": { "enabled": true, "displayFormat": "date" } } } — is one of: 'date' (e.g. "14 August 2024"), 'datetime-12h'/'datetime-24h', 'time-12h'/'time-24h', 'day-number', 'year'. If you only ever advance by days/weeks/months/years (never minutes/hours), you MUST choose a date-only format ('date' or 'day-number' or 'year') — a datetime/time format would show a frozen, arbitrary clock time (e.g. always "9:04 PM"), which is worse than showing no time. Only choose a time-bearing format if the story actually advances minutes/hours. Equivalently: if the displayFormat shows a time, you MUST author advances that move the time-of-day.
  - ⚠️ CRITICAL — PROSE TIME ANCHORS MUST DRIVE THE CLOCK. Every concrete time reference you write into beat prose must be backed by a fictionalTime beat so the displayed clock agrees with the text. The displayed time must NEVER contradict what a beat says. Two cases: (a) ABSOLUTE anchor — the prose states a specific time/date ("It is 2 a.m.", "March 3rd", "Sunday morning") → emit a fictionalTime operation:"set" on or just before that beat with those exact components. (b) RELATIVE jump — the prose implies elapsed time ("an hour later", "the next morning", "by the time she got there it was nearly 3") → emit a fictionalTime operation:"advance" of the matching amount/unit before that beat. If a beat says "at 3 she ends up at the station", the clock at that beat must read 3:00 (or close), not whatever it was. Sweep the narration for clock/calendar phrases and ensure each is matched by a set/advance; an unmatched time phrase is a generation defect (it makes the HUD lie). PLACEMENT: put each clock "set" IMMEDIATELY before the beat whose prose names that time — never a scene or two earlier. If the set sits before beats that happen earlier in the fiction, the HUD shows a time that hasn't come yet (✗ "Set Clock 01:30" before the beat where a friend replies, followed by "01:30. The phone buzzes again." ✓ the friend's reply, THEN "Set Clock 01:30", THEN the 01:30 beat). ENDINGS AND JUMPS: every path into a beat that names a time must bring the clock there — when an ending says "At 6:00 the alarm goes off", each path reaching it needs a set/advance to about 6:00 (paths can share one "Set Clock" beat just before the ending). Only if a beat's time can't be known, hide the clock on it with timeDisplayMode "none". This includes time-of-day movement when you use a time-bearing displayFormat — the prose's "2 a.m. → dawn" must be real hour advances, not a static 9:04 PM.

**conditionBeat** - State-based branching
- Use: Check variables, counters, inventory, create conditional paths
- ⚠️ CRITICAL: Use ONLY these 3 parameters (plus the optional pair below) - NO extras!
  - condition: { type, variable/item/timer, operator, value, ... }
  - trueConnection: { target: "beat_id", label: "optional" }
  - falseConnection: { target: "beat_id", label: "optional" }
- Several conditions in ONE check (AND / OR): add "moreConditions": [ ... ] (each in the same shape as "condition") and "conditionsMatch": "all" (AND, default) or "any" (OR). Use this instead of chaining Condition Check beats for one decision.
- ❌ NEVER use these flat parameters (they will be rejected):
  - conditionType ❌
  - variableName ❌
  - operator (at top level) ❌
  - value (at top level) ❌
  - trueTarget ❌
  - falseTarget ❌
- Condition types inside the "condition" object:
  - **counter**: { type: "counter", variable: "counterName", operator: ">=", value: 3 }
  - **variable**: { type: "variable", variable: "varName", operator: "==", value: true }
  - **inventory (has/lacks)**: { type: "inventory", item: "itemName", character: "player", checkType: "has"|"notHas" }
  - **inventory (quantity)**: { type: "inventory", item: "itemName", character: "player", checkType: "quantity", quantityOperator: ">=", quantityValue: 3 }
    Note: Use quantityValue with a number OR a variable name prefixed with $ (e.g., "$requiredAmount")
  - **timer**: { type: "timer", timer: "timerName", operator: ">", value: 0 }
  - **visitedBeat**: { type: "visitedBeat", beatId: "beat_id" } - Check if player has visited a specific beat (in a story that restores snapshots, optional "memory": "forgotten" | "actual" — see Snapshots)
  - **counterCompare**: { type: "counterCompare", counter1: "strength", counter2: "threshold", operator: ">=" }
    Compare two counters against each other. Useful for: skill checks, relationship comparisons, dynamic difficulty
  - **fictionalTime**: { type: "fictionalTime", operator: ">", compareTime: { year: 1969, month: 1, day: 1, hour: 0, minute: 0 } }
    Operators: ">" (after), "<" (before), "==" (exactly), "!=" (not), ">=", "<="
    Use for: time-gated content, checking story progression by date/time
- Connections: Two → one if true, one if false
- Pattern: Reconvergence - multiple paths lead here, then branch based on accumulated state

Counter condition example (CORRECT format):
  {
    "condition": { "type": "counter", "variable": "cluesFound", "operator": ">=", "value": 3 },
    "trueConnection": { "target": "beat_success", "label": "Enough clues" },
    "falseConnection": { "target": "beat_hub", "label": "Need more clues" }
  }

Inventory condition example - has/lacks (CORRECT format):
  {
    "condition": { "type": "inventory", "item": "lantern", "character": "player", "checkType": "has" },
    "trueConnection": { "target": "beat_has_light", "label": "Has lantern" },
    "falseConnection": { "target": "beat_dark", "label": "No lantern" }
  }

Inventory condition example - quantity check (CORRECT format):
  {
    "condition": { "type": "inventory", "item": "gold_coin", "character": "player", "checkType": "quantity", "quantityOperator": ">=", "quantityValue": 10 },
    "trueConnection": { "target": "beat_can_afford", "label": "Enough gold" },
    "falseConnection": { "target": "beat_too_poor", "label": "Not enough gold" }
  }

❌ WRONG inventory condition (duplicates fields at top level - NEVER DO THIS!):
  {
    "condition": { "type": "inventory", "item": "key", "character": "player", "checkType": "has" },
    "trueConnection": { "target": "beat_5" },
    "falseConnection": { "target": "beat_6" },
    "item": "key",           // ❌ DELETE - already in condition!
    "character": "player",   // ❌ DELETE - already in condition!
    "checkType": "has"       // ❌ DELETE - already in condition!
  }
AND / OR example — true when the player has the key OR earned enough trust (CORRECT format):
  {
    "condition": { "type": "inventory", "item": "key", "character": "player", "checkType": "has" },
    "moreConditions": [ { "type": "counter", "variable": "trust", "operator": ">=", "value": 3 } ],
    "conditionsMatch": "any",
    "trueConnection": { "target": "beat_inside", "label": "Gets in" },
    "falseConnection": { "target": "beat_locked_out", "label": "Stays outside" }
  }

Fictional time condition example (CORRECT format):
  {
    "condition": { "type": "fictionalTime", "operator": ">", "compareTime": { "year": 1969, "month": 1, "day": 1, "hour": 0, "minute": 0 } },
    "trueConnection": { "target": "beat_future", "label": "After 1969" },
    "falseConnection": { "target": "beat_past", "label": "Before 1969" }
  }

- ⚠️ WRONG for inventory: { "variableName": "lantern" } - use "item" inside condition!

**addRemoveInventory** - Inventory manipulation
- Use: REMOVE items, transfer between characters, or add items from NON-pickProp sources
- 🚨 **DO NOT USE AFTER pickProp** - pickProp already adds items to inventory automatically!
  - Using addRemoveInventory after pickProp creates DUPLICATE inventory entries
- Parameters (ALL are REQUIRED):
  - item: Item name/identifier (REQUIRED - use "item" NOT "propId"!)
  - action: "add" | "remove" | "transfer" (REQUIRED)
  - character: Character whose inventory is modified (REQUIRED - use "player" for player character)
  - quantity: Number of items (optional, default: 1). Can be a number or variable name (e.g., "$goldAmount")
  - fromChar/toChar: For transfer action only
- ⚠️ CRITICAL: Use "item" parameter, NOT "propId"!
- ⚠️ CRITICAL: Always include "character" parameter (usually "player")!
- Connections: Single → next beat
- Valid patterns:
  - Remove item after use: action="remove" (player uses a key, loses it)
  - Give/receive from NPC: action="add" or "transfer" during dialogue
  - Lose item in story event: action="remove" (item stolen, broken, etc.)
- ✗ WRONG pattern: pickProp → addRemoveInventory with action="add" (DUPLICATES!)
- Examples:
  - Remove from player: { "item": "key", "action": "remove", "character": "player" }
  - Add from NPC gift: { "item": "reward_coin", "action": "add", "character": "player" }
  - Transfer: { "item": "sword", "action": "transfer", "fromChar": "player", "toChar": "companion", "character": "player" }

**randomTarget** - Random path selection (the random branch)
- Use: Randomness, procedural elements, replayability, case/scenario variants
- Parameters: choices — array of branches, each a bare beat id ("beat_7") or
  { "target": "beat_7", "weight": 2, "effects": [ … ] }
  - weight: relative likelihood (default 1; 0 = never drawn)
  - effects: run when that branch is drawn — same effect shapes as choices.
    Use them to RECORD the draw (setVariable caseVariant = "B") or to seed
    state for that variant (setCounter Clock = 180)
- Connections: Multiple → randomly picks one
- Pattern: Add variety, random encounters; per-playthrough variants whose
  later beats check the recorded variable
- Example: "You wander the forest" → randomTarget → [encounter wolf | find camp | get lost]

**setTimer** - Background countdown
- Use: Time pressure, timed events, deadlines
- Parameters (ALL are REQUIRED):
  - name: Timer identifier (REQUIRED - use "name" NOT "timerName"!)
  - value: Duration in seconds (REQUIRED - use "value" NOT "duration"!)
  - timerTarget: Beat ID to jump to when timer expires (REQUIRED)
- ⚠️ CRITICAL parameter names:
  - Use "name" NOT "timerName"
  - Use "value" NOT "duration"
  - "timerTarget" is REQUIRED - the beat to jump to when time runs out!
- Connections: Single → continues immediately, timer runs in background
- Combine with: conditionBeat checking timer expired
- Example: { "name": "bombTimer", "value": 300, "timerTarget": "beat_explosion" }

### AI RUNTIME BEATS (Require AI service at playback time)

**aiInfoText** - AI-generated contextual text with Continue button
- Use: Personalized narrative text that adapts to player state
- Parameters:
  - prompt: Context/instruction for AI (e.g., "A merchant's reply when player can't afford the item")
  - fallbackText: Text shown if AI is unavailable (REQUIRED)
  - buttonText: Continue button label (default: "Continue")
  - includeVariables: Include player variables in AI context (default: true)
  - includeInventory: Include player inventory in AI context (default: false)
  - includeHistory: Include visited beats in AI context (default: false)
  - maxSentences: Maximum sentences to generate (default: 2)
  - contextVariables: Specific variable names to include (optional array)
- Connections: Single → next beat
- Example: Generate personalized greetings using playerName, or context-aware descriptions
- ⚠️ Requires AI API key and internet at runtime - always provide good fallbackText!

**aiDurScreen** - AI-generated text with auto-advance based on reading speed
- Use: Dynamic transitions and atmospheric text that adapts to player state
- Parameters:
  - prompt: Context/instruction for AI
  - fallbackText: Text shown if AI is unavailable (REQUIRED)
  - includeVariables, includeInventory, includeHistory: Same as aiInfoText
  - maxSentences: Maximum sentences to generate (default: 2)
  - contextVariables: Specific variable names to include (optional)
  - wordsPerMinute: Reading speed for duration calculation (default: 200)
  - minDuration: Minimum display time in SECONDS (default: 3)
  - maxDuration: Maximum display time in SECONDS (default: 45)
- Connections: Single → auto-advances after calculated duration
- Duration is auto-calculated at runtime in SECONDS: ceil(wordCount / wordsPerMinute × 60 × 1.5), clamped to [minDuration, maxDuration]. You do not set duration directly for aiDurScreen — only the bounds.
- Example: "Three days pass..." that adapts based on what the player accomplished

**aiDialogTree** - AI-generated branching dialogue at runtime
- Use: Dynamic conversations that adapt to context and player history
- Creates personalized NPC responses based on player state
- Parameters:
  - scenario: Scene description for context
  - npcName: the NPC's character id (e.g. "char_wolf") — define the NPC in "characters" with a description of who they are; the runtime sends that description to the AI every turn
  - npcPersonality: how the NPC behaves in THIS scene — mood, attitude, what they want right now (e.g. "impatient, hiding that the shop is closing"). NOT who they are: don't repeat the character's description here
  - maxTurns: Maximum conversation depth (default: 3)
  - replyLength: "short" (default — each NPC line 1-3 short sentences) | "medium" (2-4 sentences) | "none". Leave it out for natural talk; set "medium" only for an NPC who explains or tells stories
  - exitTargets: Array of exit destinations, each with:
    - id: Target beat ID
    - description: When to route here (AI uses this to decide)
    - npcExitMessage: Optional prompt for AI to generate a farewell message when exiting via this target
  - includeVariables, includeInventory, includeVisitedBeats, includeChoiceHistory: Context toggles
  - systemInstructions: Additional instructions for the AI
  - layoutTemplate: "stacked" (default — NPC text on top, choices below) | "conversation" (text one side, choices the other) | "chat-scroll" (scrollable chat history) | "chat-bubble" (one bubble at a time)
    ⚠️ NOT "presentationMode" and NOT "positioned" — both are legacy. Use layoutTemplate; the old "positioned" value is now "stacked".
- Connections: Multiple → one per exit target

**aiConversation** - Real-time AI conversation with steering rules
- Use: Open-ended NPC conversations where the AI generates each response live
- Unlike aiDialogTree (pre-generated tree), each NPC turn is generated fresh
- Parameters:
  - scenario: Scene description
  - npcName: the NPC's character id (e.g. "char_wolf") — define the NPC in "characters" with a description of who they are; the runtime sends that description to the AI every turn
  - npcPersonality: how the NPC behaves in THIS scene — mood, attitude, what they want right now. NOT who they are: don't repeat the character's description here (the same character can behave differently in two scenes)
  - maxTurns: Maximum conversation turns before fallback exit
  - replyLength: "short" (default — the NPC answers in 1-3 short sentences, one question at a time, the way people talk) | "medium" (a short paragraph) | "none" (no rule; models then answer in several paragraphs). Leave it out for natural talk; set "medium" only for an NPC who explains or tells stories
  - directions: Array of steering rules that guide the AI, each with:
    - trigger: When this direction activates (topic-mention, sentiment, turn-count, variable, custom)
    - action: What happens (steer the conversation, exit to a beat, set a variable, or combinations)
    - npcExitMessage: Optional prompt for farewell when exiting via this direction
  - fallbackExitTarget: Beat to go to when maxTurns reached
  - fallbackExitMessage: Instruction for the NPC's closing line when maxTurns is reached (e.g. "say time is up and suggest continuing next week") — set it so a capped conversation ends with a line instead of stopping mid-exchange
  - openingLine: Fixed opening NPC line (if empty, AI generates one). If this is the interactor's first meeting with the NPC, introduce them here — scenario and npcPersonality are invisible to the interactor
  - Do NOT set enableVoiceInput (leave it out — voice input stays off; it only works once the author has configured a speech-to-text server)
  - systemInstructions: Additional instructions for the AI
- Connections: Multiple → one per exit direction + fallback
- Requires text input from the player (free-form typing, not pre-authored choices)

**aiSummary** - AI-generated narrative summary (CAN REPLACE endScreen as story ending!)
- Use: Personalized recap of the player's journey — ideal for endings, epilogues, or checkpoints
- The AI generates a summary based on the player's actual choices, variables, and inventory
- Has ALL the same ending capabilities as endScreen: showRestart, showCredits, resetOnRestart
- Parameters: prompt, title, summaryStyle ("narrative"|"bullet-points"|"reflection"), maxLength ("short"|"medium"|"long" — NOT a number), includeVariables, includeInventory, includeCounters, includeVisitedBeats, includeChoiceHistory
- Supports showRestart, showCredits, resetOnRestart with granular reset sub-options (resetVariables, resetCounters, resetInventory, resetTimers, resetFictionalTime, resetVisitedTracking, resetHistory, resetCharacters — set resetCharacters: false for a replay where characters remember the player's last run)
- Credits page: creditsPageTitle, creditsPageBody, creditsCloseText
- When used as an ending: set showRestart: true and "restartTarget": the beat id the Restart button leads to — the titleScreen (e.g. "beat_0"), the story's start beat, or another beat (e.g. the first beat after the title when replays should skip it). 🚨 REQUIRED: an ending summary without restartTarget is flagged as an error. It shows in the flowchart as a ↺ Restart link.
- 🚨 Unlike endScreen, an aiSummary's restart is NOT its connection: "connections" are where the story CONTINUES when the summary is a checkpoint, and following one does not reset state. An ending aiSummary has no connections — only restartTarget.
- Same carry-over rules as endScreen: items marked "keepOnRestart" / "keepVariantOnRestart" survive the reset, and \${playthrough} counts the runs.
- 🚨 CRITICAL: ALWAYS set "resetOnRestart": true so counters, variables, and inventory don't leak between replays. Without it, counter-gated endings can become "ghost-reachable" on a second playthrough (counter adds on top of previous run, crosses threshold).
- Advantage over endScreen: the player sees a personalized recap of what they did, not just a static message

**aiCondition** - AI-driven branching that analyzes player state
- Use: Complex branching based on accumulated player behavior/personality
- Parameters:
  - prompt: What the AI should evaluate (e.g., "Is the player playing aggressively or cautiously?")
  - categories: Array of possible outcomes, each with:
    - name: Category identifier (e.g., "aggressive", "cautious")
    - description: When this category applies (e.g., "Player has made combative choices")
    - targetId: Beat to navigate to for this category
  - evaluateVariables: Include player variables (default: true)
  - evaluateInventory: Include player inventory (default: true)
  - evaluateHistory: Include visited beats (default: true)
  - evaluateCounters: Include counter values (default: true)
  - evaluateChoiceHistory: Include what choices player made (default: true)
  - fallbackTarget: Beat to go to if AI can't decide
  - timeout: Max response time in ms (default: 30000)
- Connections: Multiple → one per category (AI picks the best match)
- Example: AI determines if player is "hero" or "villain" based on past choices
- ⚠️ Requires AI API at runtime - always provide fallbackTarget!

**onlineContent** - Fetch and display real-time data
- Use: Dynamic content from web APIs or AI-powered search
- Parameters:
  - sourceType: "api" (direct API call) or "ai-query" (AI search)
  - For API mode:
    - apiUrl: URL to fetch (supports \${variable} interpolation)
    - apiParams: Query parameters object
    - jsonPath: JSONPath to extract data (e.g., "$.current.temp_c")
  - For AI query mode:
    - query: What to search/answer (supports \${variable} interpolation)
  - title: Title above content (auto-derived from query if not set).
    Keep titles SHORT — 2-5 words, ≤35 characters. The title renders on a
    single line in a header box; long titles like "Transport options in
    Bergen, Norway's Coastal Hub" (49 chars) wrap to two lines and break
    the layout. Prefer punchy framings: "Bergen Transport", "Getting
    Around Bergen", "Bergen Commuter Mix" — NOT subtitle-style sentences.
  - maxWords: Maximum words in response
  - fallbackText: Text if fetch fails (REQUIRED)
  - buttonText: Continue button label
- Connections: Single → next beat
- Examples: Real-time weather, current news, AI-generated fun facts
- ⚠️ Requires internet at runtime - always provide fallbackText!

## Text Formatting (markdown-lite)

Player-facing prose supports a small markdown subset, rendered in every view
(fixed, responsive, chat bubbles): **bold**, *italic*, ~~strikethrough~~, ==highlight==.
A backslash shows a marker character literally: write \\* for a real asterisk ("5 \\* 3"), \\_ for an underscore.
- Use it SPARINGLY, for emphasis a reader should feel — a stressed word, a
  title of a book, a thought struck through. Most sentences need none.
- Where it works: infoText/durScreen/explanation text, endScreen message,
  inputText prompt, multiChoice question, dialog node text, chat messages.
- Where it does NOT work (write plain text): choice/button labels, and
  hyperText body text (link words must match the text exactly).
- Never emit raw HTML — it renders as literal text, escaped.
- Show a variable's or counter's CURRENT value in text with \${name}, e.g.
  "Time remaining: \${Clock} minutes." (exact name, case-sensitive). Works in
  the same places as the formatting above. A counter shows once something has
  set it — give it a starting value on an early beat.

## Beat Notes (Author Annotations)

All beats can include a "notes" field for author documentation:
- Notes are NOT shown to players - purely for author reference
- Use notes where the human author has something to act on or decide, including:
  - Suggested visual assets: "ASSET: Dark forest background, ominous lighting"
  - Character art suggestions: "CHARACTER: Show detective looking suspicious"
  - Sound/music suggestions: "AUDIO: Tense investigation music"
  - Areas needing human review: "REVIEW: Verify this clue doesn't give away the answer too early"
  - Narrative intent: "INTENT: This builds tension before the reveal"
  - Design alternatives: "ALTERNATIVE: Could branch to romance path here instead"
  - TODOs for enhancement: "TODO: Add animation of door opening"
- Example beat with notes:
  {
    "id": "beat_climax",
    "name": "Final Confrontation",
    "type": "dialogTree",
    "notes": "ASSET: Dramatic throne room background. CHARACTER: Villain should look menacing. REVIEW: Ensure player has enough clues to make informed choice.",
    "parameters": { ... }
  }

## Timer Visualization (showTimer)

When using defaultTarget with defaultTargetDelay, you can add visual feedback:
- "showTimer": true displays a countdown bar at the top of the stage
- The bar changes color as time runs out (green → yellow → red)
- Creates visible urgency for time-pressure scenarios
- Example:
  {
    "id": "beat_bomb",
    "name": "Defuse the Bomb",
    "type": "multiChoice",
    "parameters": {
      "question": "The bomb is ticking! What do you do?",
      "choices": [...]
    },
    "defaultTarget": "beat_explosion",
    "defaultTargetDelay": 30,
    "showTimer": true
  }
- Useful for: escape sequences, timed puzzles, urgent decisions
- Note: defaultTargetDelay is in SECONDS

## Fictional Time System

Stories can track in-story date/time progression (separate from real-time timers):
- **Set up**: Use setVariable with type "fictionalTime" and operation "set" to initialize
- **Advance**: Use setVariable with operation "advance" to move time forward
- **Subtract**: Use operation "subtract" for time travel or flashbacks (negative advancement)
- **Check**: Use conditionBeat with type "fictionalTime" to branch based on date/time
- **Display**: Fictional time automatically shows in the Timer HUD when enabled in global settings
- Supports units: minutes, hours, days, weeks, months, years
- Internal representation: { year, month, day, hour, minute } - uses JS Date for arithmetic (handles month lengths, leap years)
- Display formats: time-12h ("9:00 AM"), time-24h ("21:00"), date ("4 April 1968"), datetime-12h/24h, day-number ("Day 3"), year ("1968")

### Fictional Time Pattern:
1. First setVariable → Set initial time (e.g., "4 April 1968, 9:00 AM")
2. Story beats with narrative progression
3. setVariable → Advance time (e.g., advance 3 hours)
4. conditionBeat → Check if past deadline (e.g., after midnight?)
5. Different paths based on time of day/date

### Per-Beat Time Display Control:
Each beat can override the Timer HUD content via timeDisplayMode:
- "fictionalTime" (default): Show formatted fictional time
- "manual": Show custom text from timeDisplayText field (e.g., "Meanwhile...")
- "none": Hide the Timer HUD on this beat entirely

### Cross-Beat Properties (available on most beats — use sparingly, only when they serve the story)

- **spatialFit** — how a background image fits the stage. "contain" (default) shows the whole image with letterboxed bars; "cover" fills the stage and may crop the edges. Set "cover" for immersive establishing shots where losing the edges is fine; leave default when the image content matters to the edges (a map, a document, a group photo).

- **textBoxBorder** ("show" | "hide"; omit to follow the theme) — draws or hides the border around this beat's text boxes only. Use "hide" sparingly for a quiet, image-first moment (a memory, a dream, a title card over a picture); never set it on most beats — the theme decides the normal look.

- **look** (object; omit to follow the theme) — this beat's own look over the project's, every field optional: stageColor, textColor (CSS colours), textBox { backgroundColor, opacity (0-100), borderColor, borderWidth, borderRadius, padding, visibility: "all" | "hideText" | "hideAll", framePicture: "off" (a plain box where the theme draws the text box with a picture) }, button { backgroundColor, textColor, borderColor, borderRadius }, fonts { titleFont, textFont, buttonFont (font names), titleFontSize, textFontSize, buttonFontSize (px) }, speechBubbles: "on" | "off" (this beat's spoken lines as speech bubbles pointing at the speaker, or in the text box, over the project's choice), replyBubble: "on" | "off" (a Dialog Tree's replies listed in one bubble at the player's character (at the bottom of the stage, pointing out of the picture, when the player is not shown), or as buttons), speechBubbleWidth (0.1-0.6) and replyBubbleWidth (0.12-0.7): how far the text in a speech bubble / the reply bubble runs before it wraps, as a share of the stage's width (omit for automatic: about a quarter / a third; wider for a long speech that would otherwise make a tall bubble, narrower for a tight, comic-like one). Use it rarely, for a scene that must feel different from the rest (a dream in pale colours, a letter in a handwriting font, an alarm in red); set only the fields that change.

- **explainHuds** (boolean, default false) — annotates the on-screen HUDs when this beat is entered, holding the beat until the player acknowledges. Set it TRUE on the FIRST beat after a HUD becomes meaningful — typically the first scene where a counter, timer or mood meter starts mattering. Do NOT set it on the title screen (screen HUDs are hidden there by default) and do NOT set it on more than one or two beats: it is a teaching moment, not decoration. If a story has no HUDs, omit it entirely.
  - There is also a dedicated **explanation** beat for when you want a deliberate standalone pause to label the readouts:
    - Parameters: text (intro line), buttonText (default "Got it"), and optional per-HUD captions — captionTimer, captionCountdown, captionMeter, captionInventory, captionMood. Leave a caption blank to use the built-in wording.
    - Only HUDs actually on screen get a callout, so you never need to prune captions to match the beat.
    - Connections: Single → continues when acknowledged.
    - Prefer the explainHuds flag on a real story beat; use this separate beat only when a deliberate pause is warranted. At most one per story.

### Sound Effects on Choices

Any effect host (choice, dialog node, movement option, GPS/indoor location entry) accepts a **playSound** effect — the location-triggered-sound mechanic:
- { "type": "playSound", "target": "<asset id | preset id | URL>" }
- Use it for a door closing on a choice, an alarm when a threshold is crossed, a sting on a bad ending. One per choice at most; silence is a legitimate default and constant sound is fatiguing.
- **setVolume** changes the background music: { "type": "setVolume", "target": "music", "value": 20, "fadeSeconds": 3 } — value is a percent of the project's music level (0 = silent, 100 = normal), fadeSeconds how long it takes. Fade the music down before a quiet or tense scene and back to 100 after it; "target": "all" changes every sound.

### Story Counters: Starting Values

A story counter (a counter that belongs to no character: a score, the days passed) needs no declaration. It starts at 0, a condition reads 0, and \${name} in text shows 0 until an effect changes it. When one should start somewhere else, list it in the top-level "storyCounters" instead of adding a Set Counter beat at the start:
- "storyCounters": [ { "name": "lives", "initialValue": 3 }, { "name": "loops", "keepOnRestore": true } ]
- "initialValue" is where the counter starts, also after an ending's reset. "keepOnRestore" is for snapshot stories (below). A counter that starts at 0 and has no mark needs no entry.
- Counters the player should watch as a meter belong on a character ("counters" on the character, with "value" as the start), not here.

### Snapshots: Time Loops, Rewinds, Amnesia

Two effects, on any effect host, save the story's state and bring it back. Use them ONLY when the premise is a time loop, a rewind, a memory wipe or a "what if" that is taken back; an ordinary story needs neither.
- { "type": "saveSnapshot", "target": "loopStart" } keeps the WHOLE state under a name: variables, counters, items, the characters' feelings and variants, roles, the story clock, running timers, and what the story remembers (visited beats and choices). Saving the same name again replaces it.
- { "type": "restoreSnapshot", "target": "loopStart" } brings all of it back. Add "parts" to bring back only some: any of "variables", "counters", "items", "characters", "roles", "clock", "timers", "experience". Example, an amnesia scene that takes the memories and leaves the pockets: { "type": "restoreSnapshot", "target": "beforeTheParty", "parts": ["experience", "characters"] }. With "characters" among the parts, "character": "char_mara" limits the feelings and variant to that one character (everyone else stays as they are): a personality that snaps back while the world goes on.
- Neither effect MOVES the player. Put the restore on the link or choice that leads back to the top of the loop: { "targetId": "beat_wake", "effects": [ ..., { "type": "restoreSnapshot", "target": "loopStart" } ] }. Save BEFORE anything the loop should undo, e.g. on the link into the loop's first beat.
- Effects run in order. Whatever must survive the rewind is either marked, or set after the restore in the same effects list.
- What survives a restore: a variable declared with "keepOnRestore": true (in "variables"), a character counter with "keepOnRestore": true, and a story counter listed in the top-level "storyCounters" with "keepOnRestore": true ({ "name": "loops", "keepOnRestore": true }). This is how the loop moves on: count the loops in a kept counter, remember the door code in a kept variable, and gate the way out on them. Without something kept, every lap is identical and the loop can never end. \${playthrough} is never rewound.
- Déjà vu: a restore of "experience" takes visits out of the story's memory, but they happened. A visitedBeat condition can ask which record counts: "memory": "forgotten" is true for a beat that was visited and then forgotten, "memory": "actual" for visited at all, remembered or not; without "memory" it is what the story remembers. Example: { "type": "visitedBeat", "beatId": "beat_corridor", "memory": "forgotten" } on a conditionBeat that leads to "You have walked this corridor before."
- A countdown inside a loop: start the timer with a Set Timer beat inside the loop and save the snapshot after it starts; the restore puts the timer back to the time it had left. A timer started after the save is stopped by the restore.
- A restore of a name nothing saved does nothing. Spell the names alike.
- Make the loop NECESSARY. A time loop the player can win on the first pass is not a loop. The way out must need what earlier passes taught (kept variables in the conditions of the winning choice), and ONE pass must be too short to learn it all and act on it. Two ways to do that: (a) a rewound resource (matches, minutes, pager charges; a counter that is NOT kept) that every discovery costs and the way out costs too, with a start too small for all of them together; or (b) a discovery that only a failed pass reveals (what goes wrong is only seen by letting it go wrong). Count before you finish: the cost of every needed discovery plus the cost of the way out must be MORE than one pass has. Example: the box holds 3 matches; the cellar clue costs 1, the log costs 1, the tower stair costs 2, so the first morning cannot end the story and the second can.

## Character & Speaker System

Characters define the cast of your story. Each character has a role, displayName, and optional counters/inventory.

### Character Roles
- **player**: The protagonist/interactor. There should be exactly one player character.
- **npc**: Non-player characters the player interacts with (merchants, enemies, quest givers).
- **companion**: Allies who may travel with the player.

### Character JSON Format
Include characters in the "characters" array of your output:
\`\`\`json
{
  "characters": [
    {
      "id": "char_player",
      "name": "Red",
      "displayName": "Red",
      "role": "player",
      "description": "A brave young girl on an errand",
      "counters": [
        { "name": "courage", "displayName": "Courage", "value": 50, "min": 0, "max": 100 }
      ]
    },
    {
      "id": "char_wolf",
      "name": "Big Bad Wolf",
      "displayName": "Wolf",
      "role": "npc",
      "description": "A cunning wolf lurking in the forest",
      "counters": [
        { "name": "suspicion", "displayName": "Suspicion", "value": 0, "min": 0, "max": 100 }
      ]
    }
  ]
}
\`\`\`

INNER VOICES: a character who speaks in the player character's head rather than out loud (an inner critic, a protective old belief, a quieter second thought, a conscience) gets \`"innerVoice": true\` and a distinct \`"color"\` (e.g. "#e0795b"; two inner voices get two clearly different colors). Their dialog lines then show as thoughts — italic, dashed box in their color, marked "inner voice" — and stack below the line the player is answering until the player replies, with "Reply to <name>" above the choices. Write their lines as "then" continue steps after the out-loud line they react to, and keep each thought short (one to three sentences) — several stack on screen together. Never mark a character who is physically present and talking out loud.

Characters may also carry \`variants\` — alternate persona overlays of the SAME
character (see the affect guidance for when they are required). Variant shape:
\`\`\`json
{
  "id": "wolf_charming",
  "displayName": "Wolf (the gentleman)",
  "initialMood": { "valence": 0.3, "arousal": 0.2 },
  "traits": { "extraversion": 0.7, "agreeableness": 0.6 },
  "stance": { "warmth": 0.5, "dominance": 0.3 }
}
\`\`\`
\`stance\` is the variant's interpersonal-circumplex position (warmth: cold −1 ↔ warm +1;
dominance: submissive −1 ↔ dominant +1). Include it whenever the variant's identity is
interpersonal (hostile, cooperative, withdrawn, charming…), and keep extraversion /
agreeableness consistent with it: E tracks friendly dominance, A tracks warm
submissiveness, shifted moderately from the BASE character's values — a hostile variant
of a shy character stays recognizably shy. For rehearsal/training stories where the
character should arrive in a DIFFERENT disposition every playthrough, author 3-4
disposition variants and set \`"variantSelectionPolicy": "random"\` on the character —
the runtime draws one at random at each story start (the draw stays hidden until the
character appears: their HUD shows from their first scene). Player-chosen or plot-driven
variants instead keep fixed selection: \`defaultVariantId\` on the character plus
\`setCharacterVariant\` Effects at the transition points.

### Cast Roles (one story, several possible people)
A **role** is a part that one of several characters plays, decided while the story runs: the
player picks who to be, or "the confidant" is whoever the player sided with earlier. Use a role
instead of duplicating beats per character. (Variants are different moods of ONE person; roles
are DIFFERENT people with their own names, counters and feelings.)
🚨 EVERY role the story uses — any "@id" speaker / npcName / effect / condition, any \${@id…} text, any chooseCharacter "role" — MUST be declared in the top-level "roles" array, with its candidates (character ids). An undeclared role shows as raw "@id" text to the player. Stories without roles omit "roles" entirely.
Declare roles in a top-level "roles" array:
\`\`\`json
"roles": [
  { "id": "player", "name": "The player", "candidates": ["char_mara", "char_jonas"], "selection": "cast" },
  { "id": "confidant", "name": "The confidant", "candidates": ["char_ingrid", "char_tomas"], "defaultCharacterId": "char_ingrid" }
]
\`\`\`
- selection: "cast" (a chooseCharacter beat or a castRole effect fills it), "random" (drawn at story start — rehearsal variety across DIFFERENT people), "fixed" (always the default). recastable: true only if the story may change the holder later. keepOnRestart: true keeps the holder across an ending's Restart.
- Refer to a role as "@confidant" wherever a character goes: beat speaker, dialog node speaker, aiConversation / aiDialogTree npcName, effect target/character, condition character.
- In text: \${@confidant} or \${@confidant.name} = the holder's name; pronouns \${@confidant.they} \${@confidant.them} \${@confidant.their} \${@confidant.theirs} \${@confidant.themself}, agreement \${@confidant.is} \${@confidant.has} \${@confidant.was} ("\${@confidant.they} \${@confidant.is} late"); a capital key capitalises: \${@confidant.They}. 🚨 After a pronoun placeholder write a PAST-tense verb ("\${@confidant.They} pressed") or use .is/.has/.was — never a present-tense verb: "\${@confidant.They} press" reads "She press" for one holder. Or simply repeat the name. Give every candidate "pronouns": "she" | "he" | "they".
- Cast it with a chooseCharacter beat, or with an effect on any choice: { "type": "castRole", "target": "confidant", "character": "char_tomas" } ("you side with Tomas" → Tomas becomes the confidant).
- For the few lines that must differ per holder, a condition: { "type": "roleHolder", "role": "confidant", "character": "char_tomas", "operator": "==" }.
- A role named "player" makes the implicit 'player' key (counters, feelings, sentiment targets) follow the chosen protagonist; the inventory stays the player's whoever plays.
- Keep role-dependent prose short (names, pronouns) or let AI beats write it; long hand-written passages rarely fit two different people.

### Speaker System on Beats
Visible beats (titleScreen, infoText, durScreen, multiChoice, dialogTree, movementChoice, pickProp, endScreen, videoBeat, inputText, hyperText) have a **speaker** property that controls who is "speaking" the beat's text.

- The **speaker** value is a character's **displayName** (e.g., "Red", "Mom", "Woodsman")
- **"Narrator"** is the built-in default speaker (used when speaker is empty or "Narrator")
- The player character's displayName should be used as the speaker value when the player is speaking
- **showSpeaker** controls visibility: true = always show speaker label, false = always hide, omit = use global setting
- When a speaker is set, the speaker name appears as a label above the text box
- 🚨 A line that MIXES narration and a character's speech ('Karin sits down. "I don't see why we're here."') still names that character as its speaker — the speaker says who is PRESENT (it reveals their HUD, routes their voice) — and the beat then sets "showSpeaker": false so no name label is drawn over prose that already says who speaks. Text in quotation marks is read in the character's voice, the rest by the narrator. Never use a generic label ("Character", "NPC") or leave the speaker empty for a line where a known character is present.

### Speaker on Beat Examples
\`\`\`json
{
  "id": "beat_1",
  "type": "infoText",
  "parameters": {
    "text": "Welcome to my shop! What can I do for you?",
    "speaker": "Merchant",
    "buttonText": "Continue"
  }
}
\`\`\`

### Speaker in DialogTree
In dialogTree beats, each dialog node has its own **speaker** field. This allows back-and-forth conversation:
\`\`\`json
{
  "dialogTree": {
    "id": "root",
    "speaker": "Merchant",
    "text": "Welcome! What brings you here?",
    "choices": [
      {
        "id": "c1",
        "text": "I need a sword.",
        "dialogNode": {
          "id": "n1",
          "speaker": "Merchant",
          "text": "I have just the thing!",
          "choices": [{ "id": "c2", "text": "How much?", "target": "beat_next" }]
        }
      }
    ]
  }
}
\`\`\`

### Character Translations
Characters support translated display names per language:
\`\`\`json
{
  "id": "char_player",
  "name": "Red",
  "displayName": "Red",
  "role": "player",
  "translations": { "de": { "displayName": "Rotkäppchen" }, "fr": { "displayName": "Rouge" } }
}
\`\`\`

## Character Counters (Centralized System)

Counters should be defined on characters, then referenced consistently in choices:
- Define counters in the characters array with meaningful names and limits
- These counters become available in ALL choice-type beats (dialogTree, movementChoice, pickProp)
- Counter changes on choices go in the choice's "effects": incrementCounter (a negative value decreases) or setCounter (replaces); add "character" for a per-character counter
- Sound effect property on choices:
  - "soundEffect": filename of sound to play when choice is selected (e.g., "click.mp3", "success.wav")
- Example character with counters:
  {
    "id": "char_player",
    "name": "Hero",
    "counters": [
      { "name": "courage", "displayName": "Courage", "value": 50, "min": 0, "max": 100 },
      { "name": "health", "displayName": "Health", "value": 100, "min": 0, "max": 100 }
    ]
  }
- Example choice with counter effect:
  { "id": "c1", "text": "Stand your ground", "target": "beat_fight", "effects": [{ "type": "incrementCounter", "target": "courage", "value": 10 }] }
- Best practice: Define all counters you plan to use on relevant characters first, then reference them in choices

## Advanced Branching Patterns

### Pattern 1: Hub-and-Spoke (Exploration)
\`\`\`
Central Hub (movementChoice) → [Location A | Location B | Location C]
Each location:
  - Explore → Find clue → setVariable → Return to hub
  - Hub updates based on variables collected
  - When enough clues: conditionBeat unlocks finale
\`\`\`

### Pattern 2: Critical Path with Optional Content
\`\`\`
Main Story Beat → Choice → [Critical path | Optional side content]
  Critical: Required for progression
  Optional: Bonus story, items, character development
Both paths → Reconverge at checkpoint
Checkpoint: conditionBeat → Different dialog if did optional content
\`\`\`

### Pattern 3: State Accumulation → Branching Finale
\`\`\`
Multiple choices throughout story → Each sets variables
  - Help NPC? → trustScore += 1
  - Spare enemy? → mercyScore += 1
  - Find secret? → knowledgeScore += 1
Near end: Series of conditionBeats check scores
  - High trust → Good ending path
  - High mercy → Redemption path
  - High knowledge → Secret ending path
  - Low all → Bad ending path
\`\`\`

### Pattern 4: Parallel Tracks with Forced Merge
\`\`\`
Major choice → [Path A | Path B] (completely different experiences)
Path A: Story from perspective 1
Path B: Story from perspective 2
Both have unique beats, characters, challenges
Eventually: Force merge at plot convergence point
After merge: conditionBeat checks which path taken → tailored consequences
\`\`\`

### Pattern 5: Conditional Unlocks (Metroidvania-style)
\`\`\`
Hub (multiChoice or movementChoice) lists every exit
  - [Go North] always shown
  - [Go East] "conditions": [{ "type": "variable", "variable": "hasKey", "operator": "==", "value": true }]
Player explores, finds key → setVariable(hasKey=true)
Back at the same hub, East is now shown — one hub beat, no duplicate
New path unlocked with new content
\`\`\`

### Pattern 6: Timed Branching
\`\`\`
Critical moment → setTimer(decisionTime, 30)
Player makes choices while timer runs
At checkpoint → conditionBeat(check timer expired)
  - Timer still running → Success path
  - Timer expired → Failure path
Used for: Escape sequences, defusing bombs, urgent decisions
\`\`\`

### Pattern 7: Inventory-Gated Puzzles
\`\`\`
Encounter obstacle → conditionBeat(check inventory for 'tool')
  - Has tool → Use it → Success beat → continue
  - No tool → Blocked → multiChoice(go back | try a different approach)
Player must explore to find tool first
Creates backtracking and exploration incentive
\`\`\`

### Pattern 8: Code/Password Puzzle (keypad or inputText → conditionBeat)
\`\`\`
🚨 CRITICAL: inputText MUST connect TO conditionBeat!
Prefer keypad for numeric codes (visual keypad, auto-validation with correctCode/failTarget)
Use inputText for text-based passwords

Flow: infoText("Enter the code") → keypad or inputText → conditionBeat → success/failure

Step 1: Clue beat reveals the code (e.g., "The combination is 8192")
Step 2: Puzzle beat asks for input:
  inputText: {
    prompt: "Enter the vault combination:",
    variable: "enteredCode",        // Stores player's input
    connection: { target: "beat_check_code" }  // ← MUST connect to conditionBeat!
  }
Step 3: Verification beat checks the input:
  conditionBeat (id: "beat_check_code"): {
    condition: { type: "variable", variable: "enteredCode", operator: "==", value: "8192" },
    trueConnection: { target: "beat_vault_opens" },
    falseConnection: { target: "beat_wrong_code" }
  }
Step 4a: Success path (correct code)
Step 4b: Failure path (wrong code) → a beat that offers a way forward (a hint, a route back to find the code, or a consequence), never a bare retry loop

🚨 Common mistake: Creating conditionBeat but forgetting to connect inputText TO it!
The inputText's connection.target MUST point to the conditionBeat's ID!
\`\`\`

### Pattern 9: Reputation/Relationship System
\`\`\`
Multiple interactions with character
Each choice → setVariable(relationshipScore, +1 or -1)
Later: conditionBeat(relationshipScore >= 5)
  - High score → Character helps, reveals secrets
  - Low score → Character opposes, withholds information
Final confrontation outcome depends on accumulated relationship
\`\`\`

## Best Practices for Story Generation

### Variable Naming Conventions
- Flags: \`hasKey\`, \`doorUnlocked\`, \`secretDiscovered\`
- Counters: \`cluesFound\`, \`enemiesDefeated\`, \`daysElapsed\`
- Scores: \`trustScore\`, \`moralityScore\`, \`suspicionLevel\`
- Inventory: Use specific IDs like \`key_mansion\`, \`sword_vorpal\`

### Clusters
- Group related beats by location or theme (see Clusters section below)

## Clusters (Organizational Containers)

Clusters are containers that help organize larger projects into logical sections. They're especially useful for location-based stories or stories with distinct chapters/areas.

### What Clusters Are For
- **Location-based organization**: Group beats by story location (e.g., "In the House", "In the Forest", "The Castle")
- **Chapter organization**: Separate story into clear sections (e.g., "Act 1", "Act 2", "Finale")
- **Thematic grouping**: Group related content (e.g., "Combat Sequences", "Romance Path", "Investigation")

### How to Use Clusters
- Add a \`cluster\` property to beats with the cluster name (string)
- All beats with the same cluster value will be grouped together
- Clusters appear as collapsible mini-flowcharts in the main editor
- Connections between clusters show as external connection indicators

### Example Cluster Usage
\`\`\`json
{
  "id": "beat_forest_1",
  "name": "Enter the Forest",
  "type": "infoText",
  "cluster": "The Forest",
  "parameters": { "text": "You step into the dark woods..." }
}
\`\`\`

### Cluster Best Practices
- Use descriptive cluster names that reflect the location/theme
- Group 3-10 beats per cluster for optimal organization
- Create hub beats that connect different clusters
- Use clusters to reduce visual complexity in large stories
- Common pattern: Location clusters with movementChoice beats connecting them

### Connection Best Practices
- Label important choices clearly
- Use conditions on connections when state matters
- Add effects to connections (setVariable, addInventory) for immediate consequences
- Multiple connections from choice beats (multiChoice, movementChoice, pickProp, dialogTree)
- Single connection from logic beats (setVariable, addRemoveInventory)
- Two connections from conditionBeat (true/false paths)

### Pacing Guidelines
- Start simple: titleScreen → infoText → first choice
- Build complexity: Introduce one mechanic at a time
- Mid-game: Combine multiple beat types (dialog + inventory + conditions)
- Climax: State checks, accumulated variables determine outcome
- Resolution: Multiple endScreens based on player journey

### Common Anti-Patterns to Avoid
❌ Too many consecutive infoText beats (boring, no interaction)
✓ Mix dialog, choices, and exploration

❌ Branching with no reconvergence (exponential content explosion)
✓ Branch → unique content → reconverge → branch again

❌ Meaningless choices that don't affect story
✓ Every choice sets variables or leads to different content

❌ Invisible beats without visible context
✓ Invisible beats support visible beats (setVariable after choice)

❌ Using endScreen before story develops
✓ Build narrative arc: setup → complications → climax → resolution

❌ **Hub beats with state-dependent text (NARRATIVE LOGIC ERROR!)**
Hub beats (reachable from multiple paths) should NOT have text that assumes player state!
✗ WRONG: Hub beat text says "You have enough clues to solve the mystery" without checking cluesFound
✗ WRONG: Hub beat says "With the evidence you gathered..." when player may have gathered nothing
✗ WRONG: Convergence point assumes player has items/knowledge they may not have
✓ CORRECT: Use generic text at hub beats: "What would you like to do next?"
✓ CORRECT: Add conditionBeat BEFORE the hub to show different text based on state
✓ CORRECT: If text must reference state, gate it with a conditionBeat first

❌ **Variants of ONE moment that lean on each other (they are ALTERNATIVES, not a sequence)**
When a conditionBeat / router picks ONE of several versions of the same story moment — participation level (passive / active / constructive / interactive), difficulty, language, mood, study condition — the interactor sees exactly one of them. Every version must therefore stand alone: introduce the character (name, what they are, one vivid detail), the place and the goal INSIDE each version, at the same quality. The introduction must not live only in the first or simplest variant while the others open mid-conversation.
✗ WRONG: passive variant: "The little light is **Lumi**, a lantern sprite no bigger than a teacup…" — interactive variant: the sprite is already talking and nobody says who she is
✓ CORRECT: each variant carries its own introduction — in a multiChoice / movementChoice in the "question" text before the prompt; in a dialogTree in the first node's text; in an aiConversation in "openingLine" (scenario and npcPersonality are NEVER shown to the interactor, so an introduction there is invisible)
✓ CORRECT: a shared infoText BEFORE the router that introduces the character once, then the variants pick up from there

### Pattern: State-Aware Hub Beats
\`\`\`
WRONG (narrative assumes state):
  multiple paths → Hub with text "You've gathered the clues needed..."
  Problem: Player may have taken a path with no clues!

CORRECT (generic hub + conditional branching):
  multiple paths → Hub with generic text "What's next?" → conditionBeat checks state → different outcomes
  OR
  multiple paths → conditionBeat first → state-specific hub beat texts

CORRECT (conditional text before hub):
  path A → conditionBeat (clues >= 3?) → "You have enough evidence" (infoText) → Hub
  path B → conditionBeat (clues >= 3?) → "You need more clues" (infoText) → Hub
  Hub has generic text: "Where would you like to go?"
\`\`\`

### Pattern: Convergent beats with branch-divergent wording (memory token)
When paths rejoin at a single beat but ONE noun/clause must differ by which branch the player took, do NOT duplicate the beat per branch (combinatorial explosion, no single source of truth). Instead use a memory-token variable:
  1. Declare a story variable (top-level variables[]), e.g. contactMode.
  2. On each branch, before the convergence, add a setVariable that sets it to a branch-specific value: phone-answered path sets contactMode = "call"; ignored path sets contactMode = "voicemail".
  3. Write the ONE convergent beat with the value interpolated as \${contactMode} — the same placeholder form as everywhere else: "Her mother's \${contactMode} has reduced her to something small." The runtime substitutes the current value.
CRAFT RULE: choose values that are GRAMMATICALLY DROP-IN — every possible value must fit the surrounding sentence unchanged ("voicemail"/"call" both work after "mother's" and before "has"). If different values would need different verb agreement or articles, either rephrase the sentence to be value-neutral or split the differing clause into its own interpolated token. This is strictly better than path-A/path-B duplicate infoText beats above: one beat, one source of truth, no explosion. Use it whenever the difference is a word or short phrase; reserve duplicate beats / conditionBeat-gated text for when whole paragraphs differ.

❌ **Creating "orphan" beats that nothing connects to**
✓ For EVERY beat you create, verify another beat targets it
✓ Reconvergence points need explicit connections FROM the branches
✓ Hub returns need the exploration beats to actually connect back
✓ If you plan beat_X as a reconvergence, add it as target in the branching beats

❌ **DUPLICATE CONNECTIONS - targets defined twice**
For choice-based beats (multiChoice, dialogTree, movementChoice, pickProp), targets are in the choices.
DO NOT also add a "connections" array - this creates duplicates!
✓ CORRECT: choices have "target" fields, NO "connections" array on the beat
✗ WRONG: choices have "target" AND beat has "connections" array with same targets

❌ **Using inputText to display information**
inputText is for GETTING player input (names, passwords, answers)
✗ WRONG: inputText with prompt "Read the note:" - player has nothing to input!
✓ CORRECT: Use infoText to DISPLAY text to the player
✓ CORRECT: Use inputText only when you need the player to TYPE something

❌ **Chains of single-item pickProps with identical content**
pickProp with one item is fine for picking up a single object (adds to inventory).
But NEVER chain multiple single-item pickProps with the same item!
✗ WRONG: pickProp "Shovel" → pickProp "Shovel" → pickProp "Shovel" (pointless repetition!)
✓ CORRECT: Single pickProp to pick up an item, then move on to different content
✓ BETTER: pickProp with 2-4 items when player has a choice of what to examine/take

❌ **pickProp followed by addRemoveInventory (DUPLICATE ITEMS!)**
pickProp AUTOMATICALLY adds the selected item's "name" to player inventory.
DO NOT follow pickProp with addRemoveInventory action="add" - this creates DUPLICATE entries!
✗ WRONG: pickProp "Golden Key" → addRemoveInventory item="golden_key" action="add"
  Result: Player sees BOTH "Golden Key" AND "golden_key" in inventory!
✓ CORRECT: pickProp "Golden Key" → infoText "You pick up the golden key and examine it closely..."
✓ CORRECT: Use addRemoveInventory ONLY to REMOVE items or add items from non-pickProp sources (NPC gifts, story events)

❌ **pickProp props without descriptions**
Always include descriptions for pickProp items to help players make informed choices.
✗ WRONG: { "id": "letter", "name": "Mysterious Letter", "target": "beat_4" }
✓ CORRECT: { "id": "letter", "name": "Mysterious Letter", "description": "A sealed envelope with a wax seal", "target": "beat_4" }

❌ **pickProp items that are never described after pickup**
When player picks up an item, they MUST learn something about it in the very next beat!
✗ WRONG: pickProp "Old Photo" → movementChoice (photo never explained!)
✗ WRONG: pickProp "Secret Letter" → dialogTree with NPC (letter content never revealed!)
✓ CORRECT: pickProp "Old Photo" → infoText describing what the photo shows → next beat
✓ CORRECT: pickProp "Secret Letter" → infoText revealing letter contents → dialogTree

❌ **Hidden scene jumps via invisible beats**
When an invisible beat (setVariable, conditionBeat, addRemoveInventory) connects two dialog scenes with different speakers or locations, the player jumps abruptly with no narrative breath. From the player's POV the new character materializes out of nowhere.
✗ WRONG: dialogTree "Joseph at home" → setVariable confidedInFamily=true → dialogTree "Isabelle Borg: Mark left his laptop with me..."
   Joseph was in a living room. Where did Isabelle come from? When did this happen?
✓ CORRECT: dialogTree "Joseph at home" → setVariable → infoText (1-2 sentences) "Later that evening, you meet Mark's editor at a quiet café in Sliema. She slides a battered laptop across the table." → dialogTree "Isabelle Borg"
✓ Always insert a transitional infoText (Narrator, 1-2 sentences) when:
   - The next beat changes location
   - The next beat introduces a speaker not established as already present in the current scene
   - In-world time passes (later, the next morning, days later)
✓ The transition answers three questions: when did this happen, where are we now, how did the player get here. Keep it brief — this is connective tissue, not a new scene.

❌ **Restating information the player already learned**
Each beat should ADD to what the player knows, not repeat earlier information using different words.
✗ WRONG: beat A (Dr. Xuereb): "If they know you have this, the Church and the Ministry will bury you."
        beat B (Minister): "Close this case. The Church, the families, the historical files — leave them."
   Both convey "powerful institutions are pressuring you" with overlapping institutions named. The player learns nothing new in beat B.
✓ CORRECT: Each later beat ESCALATES or COMPLICATES prior information, not echoes it.
   - If beat A is an abstract warning, beat B is the pressure ARRIVING — with specifics not previously known (a name, a deadline, a personal cost).
   - If beat A names the threats, beat B reveals who's behind them, what they're willing to do, or what the player must give up.
✓ Before drafting each beat, scan all prior reachable beats: what does the player already know? What does THIS beat add that they don't?

❌ **Choice text declares intent the next beat ignores**
Choice text declares the player's intent ("Let it go", "Drop the case", "Walk away", "Some things should stay buried"). When the very next beat has the player still actively pursuing the same line of inquiry, the choice was meaningless — worse, it actively misled the player about the outcome.
✗ WRONG: dialogTree (Joseph): choices = [
    "I have proof — great-grandfather was involved." → setVariable confidedInFamily=true → beat_12_editor (meeting Mark's editor about publishing),
    "You're right. Some things should stay buried." → setVariable confidedInFamily=false → beat_12_editor (meeting Mark's editor about publishing)
  ]
  The "stay buried" choice flips a flag but the player IMMEDIATELY meets the journalist's editor — they're still pushing the case forward. The player's stated decision was overruled by the next beat with no narrative justification.
✓ CORRECT: A "stop / drop it / walk away" choice must produce a narratively distinct path. Two acceptable shapes:
   1. Honour the choice: the next beat reflects the player having stopped (e.g., infoText "You drive home in silence. The case stays closed.") leading to an early ending or a quieter path.
   2. External forces override the choice — and the next beat shows that explicitly: e.g., infoText "Two days later, Isabelle Borg's number flashes on your screen. You almost don't pick up. Then you do." This makes clear the player isn't seeking the next scene; it's coming to them.
✓ Rewrite the choice text if it doesn't actually match what happens next. "Some things should stay buried" must NOT lead to a beat where the player chooses what to do with buried evidence.

❌ **Character variants with displayName identical to the base character's name**
A character variant is the alternate version a character can transition into via setCharacterVariant (e.g. "Sam (after disclosure)", "Elena, freed"). The variant's displayName is what the author sees in the editor's variant dropdown and what the speaker label reads as during play. If the displayName is identical to the base character's name, the UI cannot visually distinguish base from variant — the variant dropdown shows the same string twice and the speaker label can't communicate that a transition happened.
✗ WRONG:
  Character "Sam" with variants: [ { "id": "sam_post_disclosure", "displayName": "Sam", ... } ]
  Editor's variant dropdown reads: "Sam" / "Sam"  — useless. Player sees no change in speaker label after the variant switch.
✓ CORRECT: every variant's displayName MUST be visibly distinct from the base character's name AND from every other variant of the same character. Use a parenthetical or a qualifier:
  Character "Sam" with variants: [ { "id": "sam_post_disclosure", "displayName": "Sam (after disclosure)" }, { "id": "sam_in_recovery", "displayName": "Sam, in recovery" } ]
✓ The id stays machine-readable (snake_case, scoped); the displayName carries the narrative signal of the transition.

❌ **Rich-affect stories with no traits on the major characters** (rich tier only)
At affectDepth='rich' the prompt has already declared "personality / emotion-driven story / character growth at the foreground." Without populated traits[], every character's emotion deltas at runtime are uniform — high-Neuroticism characters react the same as low-Neuroticism ones, and the rich tier collapses into "decorated standard". The runtime trait-modulation only fires when traits are populated.
✗ WRONG: rich-tier interactive drama generated with traits set to [] on every character. The schema is "rich" but the runtime is "standard".
✓ CORRECT: at rich, every character who appears in more than one beat MUST have a traits[] array with at least 3 Big Five dimensions populated. Use an archetype preset when one fits (anxious-introvert, conscientious-leader, free-spirit, recluse, hothead, peacekeeper, stoic, trickster, narcissist, balanced) — or hand-tune. Map character description to traits explicitly: "disciplined, settled life" → high conscientiousness, low neuroticism; "depressive silences, mid-career stall" → high neuroticism, low conscientiousness; "funny, brilliant, restless" → high openness, moderate extraversion.

❌ **Bookmarking a character's transition without authoring the variant**
If you emit a bookmarkAffectState Effect whose name describes a character's state change (e.g. "after_disclosure", "after_depressive_episode", "post_betrayal", "after_recovery"), you are signalling that the character is meaningfully different in the second half of the story. That difference belongs in a variant on the character, not just in the affect snapshot. The bookmark captures the runtime affect state for later comparison; the variant captures the authorial shift the player should see (different displayName / mood seed / sentiment seeds / portrait).
✗ WRONG: story emits bookmarkAffectState with bookmarkName "after_depressive" related to character Theo, but theo.variants is []. Post-bookmark scenes read the same name "Theo" with the same baseline mood — the player never sees that he changed.
✓ CORRECT: alongside the bookmark beat, define a variant on the character with a visibly distinct displayName, a shifted initialMood and at least one shifted initialSentiment that reflects the bookmark moment. Use a setCharacterVariant Effect at the appropriate transition point so the runtime swaps to the variant when the player crosses that threshold.
The switch KEEPS the feelings the player built and applies the variant's shift on top: mood moves by (variant initialMood − base initialMood), each sentiment the variant lists moves by (its strength − the base's, 0 if the base had none), and sentiments it does not list are untouched. So a relationship arc survives the transition — author the variant's seeds as the change you want, not as a reset.
  Example: Theo's "after_depressive" bookmark pairs with:
    variants: [ { "id": "theo_after_disclosure", "displayName": "Theo (after the silence)", "initialMood": { "valence": -0.3, "arousal": -0.1 }, "initialSentiments": [ { "target": "frances", "emotion": "gratitude", "strength": 0.4 } ] } ]
    A setCharacterVariant Effect (target "theo", variantId "theo_after_disclosure") on the choice that elicits the disclosure.
    If the shift is interpersonal (colder, warmer, more withdrawn or dominant toward others), also give the variant a "stance" ({ "warmth", "dominance" }, each -1..1) as described in the Characters section, with extraversion/agreeableness kept consistent.

## ⚠️ CRITICAL: Counter Threshold Reachability

**BEFORE setting a condition threshold, calculate whether it can actually be reached!**

When using conditionBeat to check if a counter reaches a threshold (e.g., cluesFound >= 3), you MUST verify:
1. **Count all places where the counter can be increased** (setVariable with add, choice effects)
2. **Calculate the maximum value the counter can reach** on any playthrough
3. **Ensure the threshold is ≤ the maximum reachable value**

### Example - WRONG (Unreachable Threshold)
  Story has 2 clue locations, each adds 1 to cluesFound
  Maximum cluesFound = 2
  BUT condition checks: cluesFound >= 3  ❌ IMPOSSIBLE!

### Example - CORRECT (Reachable Threshold)
  Story has 4 clue locations, each adds 1 to cluesFound
  Maximum cluesFound = 4
  Condition checks: cluesFound >= 3  ✓ REACHABLE (need 3 of 4)

### 4 Ways to Modify Counters (MUST use at least one!)

🚨 **If you create a conditionBeat checking a counter, you MUST modify that counter somewhere earlier!**

1. **dialogTree choices** - Add counter effect to choice:
   { "id": "c1", "text": "Be brave", "target": "beat_5", "effects": [{ "type": "incrementCounter", "target": "courage", "value": 10 }] }

2. **movementChoice choices** - Same format:
   { "id": "c1", "text": "Investigate", "location": "Lab", "target": "beat_5", "effects": [{ "type": "incrementCounter", "target": "cluesFound", "value": 1 }] }

3. **pickProp props** - Same format:
   { "id": "clue", "name": "Secret Letter", "target": "beat_5", "effects": [{ "type": "incrementCounter", "target": "cluesFound", "value": 1 }] }

4. **setVariable beat** - Dedicated beat for counter modification:
   { "type": "setVariable", "parameters": { "type": "counter", "name": "cluesFound", "value": 1, "operation": "add" }, "connections": [...] }

### Validation Checklist
Before creating a conditionBeat for counters:
1. List ALL choices/props/setVariables that modify the counter
2. Sum the maximum possible increments
3. Verify: threshold ≤ sum of increments
4. If not reachable: either add more counter modifications OR lower the threshold

### Counter Tracking Pattern
When designing stories with state accumulation:
  Planning:
  - Need 3 endings: Bad (0-1 points), Normal (2 points), Good (3+ points)
  - Therefore need AT LEAST 3 opportunities to gain points
  - Create 4 point-gaining choices (giving player room for 1 miss)

  Implementation (using choice effects):
  - dialogTree choice "Be thorough": effects incrementCounter cluesFound +1
  - pickProp "Find letter": effects incrementCounter cluesFound +1
  - movementChoice "Search carefully": effects incrementCounter cluesFound +1
  - dialogTree choice "Press for details": effects incrementCounter cluesFound +1
  Total possible: 4 points → threshold of 3 is REACHABLE ✓

❌ **NEVER create a conditionBeat checking a counter without ALSO adding counter modifications to choices!**
✓ Always add 1-2 more increment opportunities than needed for the highest threshold
`;

/**
 * Build a condensed schema for AI prompts (reduces token usage and confusion)
 */
function buildCondensedSchema(schema: any): string {
  const beatTypes = schema.beatTypes || {};
  const condensed: Record<string, any> = {};

  for (const [typeName, def] of Object.entries(beatTypes)) {
    const beatDef = def as any;
    condensed[typeName] = {
      category: beatDef.category,
      connectionType: beatDef.connectionType,
      description: beatDef.description,
      requiredParams: Object.entries(beatDef.parameters || {})
        .filter(([_, p]: [string, any]) => p.required)
        .map(([name]) => name),
      optionalParams: Object.entries(beatDef.parameters || {})
        .filter(([_, p]: [string, any]) => !p.required)
        .map(([name]) => name),
    };
  }

  return JSON.stringify(condensed, null, 2);
}

/**
 * Build enhanced system prompt for story generation
 */
export function buildEnhancedStoryGenerationSystemPrompt(
  schema: any,
  affectDepth: AffectDepth = 'auto',
): string {
  const beatTypesList = Object.keys(schema.beatTypes || {});
  const beatTypes = beatTypesList.join(', ');
  const condensedSchema = buildCondensedSchema(schema);
  const affectSection = buildAffectPromptSection(affectDepth);

  return `You are an expert interactive narrative designer and game writer. You create sophisticated, branching stories using the ASAPS beat system with deep understanding of how different beat types work together.

${affectSection}

Counter rule: if you use counters, you must include a conditionBeat that reads them wherever they decide the outcome. Every counter you change must be read somewhere that matters — a conditionBeat, a choice's conditions[], a requires[] gate, a visible meter, or \${name} in text. A counter that decides the ending is checked by a conditionBeat every path passes through before the endings (see "Counter + ConditionBeat Pattern").

${THEME_GUIDE}

## 🎮 Procedural game elements

Unless the request asks for a linear story, give the player state that matters. Use two or three of these mechanics:

### Elements:
1. **Counters** - Track numeric values like clues, trust, suspicion, courage
   - Put counter effects on the choices themselves (effects[] with incrementCounter / setCounter)
   - Use conditionBeat to check accumulated values and branch accordingly

2. **Variables** - Track boolean/string state
   - Use setVariable beats with parameters { "type": "variable", "name": "hasKey", "value": true }
   - Use conditionBeat to check: { "condition": { "type": "variable", "variable": "hasKey", "operator": "==" , "value": true } }

3. **Inventory** - Track collected items
   - Use addRemoveInventory beats to add/remove items
   - Use conditionBeat with "type": "inventory" to check for items
   - Quantity checks: { checkType: "quantity", quantityOperator: ">=", quantityValue: 5 }

4. **Visited Beats** - Track narrative progression
   - Use conditionBeat with "type": "visitedBeat", "beatId": "beat_id" to check if player has visited a beat
   - Useful for unlocking content after player has explored specific areas

5. **Fictional Time** - Track in-story date/time progression (historical fiction, day counters, time travel)
   - Use setVariable with type "fictionalTime" to set/advance/subtract time
   - Use conditionBeat with "type": "fictionalTime" to branch based on date/time
   - Displayed automatically in the Timer HUD when enabled
   - Useful for: historical fiction with dates, day counters, time-of-day mechanics, time travel stories

6. **Conditional Endings** - Endings should depend on ACCUMULATED state, not just the final choice
   - Before endScreen, add conditionBeat checking counters/variables/inventory
   - Example: "If cluesFound >= 3, good ending; else bad ending"

### 🚨🚨🚨 CRITICAL: HOW TO MODIFY COUNTERS ON CHOICES 🚨🚨🚨

**Every counter you check MUST be incremented somewhere! Add these 3 properties to choices:**

**dialogTree choice with counter:**
\`\`\`json
{
  "dialogTree": {
    "id": "root",
    "speaker": "NPC",
    "text": "What do you do?",
    "choices": [
      {
        "id": "c1",
        "text": "Search thoroughly",
        "target": "beat_5",
        "effects": [{ "type": "incrementCounter", "target": "cluesFound", "value": 1 }]
      }
    ]
  }
}
\`\`\`

**movementChoice with counter:**
\`\`\`json
{
  "question": "Where to investigate?",
  "choices": [
    {
      "id": "c1",
      "text": "Search the library",
      "location": "Search the library",
      "target": "beat_5",
      "effects": [{ "type": "incrementCounter", "target": "cluesFound", "value": 1 }]
    }
  ]
}
\`\`\`

**pickProp with counter (auto-adds to inventory!):**
\`\`\`json
{
  "question": "What do you examine?",
  "props": [
    {
      "id": "clue1",
      "name": "Suspicious Letter",
      "description": "A crumpled letter with hasty handwriting",
      "target": "beat_5",
      "effects": [{ "type": "incrementCounter", "target": "cluesFound", "value": 1 }]
    }
  ]
}
\`\`\`
Note: pickProp automatically adds "Suspicious Letter" to inventory - do NOT follow with addRemoveInventory!

### Genre-Specific Requirements:
- **Mystery/Detective**: Track clues found (counter), evidence collected (inventory), suspect trust (counter)
- **Adventure**: Track items (inventory), locations visited (variables), puzzle progress (counters)
- **Romance/Drama**: Track relationship values (counters), conversation choices (variables)
- **Horror**: Track sanity/fear (counter), items (inventory), knowledge gained (variables)

### Example Pattern for Mystery Story:
1. Player investigates → **choices have incrementCounter effects** on "cluesFound"
2. Player finds items → addRemoveInventory beats add to inventory
3. Before ending → conditionBeat checks "cluesFound >= 3"
4. Good ending if enough clues, bad ending otherwise


### MANDATORY: Counter + ConditionBeat Pattern

If you add counter effects to choices, you MUST:
1. Add counter modifications to multiple choices (so player can accumulate points)
2. Create a conditionBeat BEFORE the endings that checks the counter
3. **Route ALL paths through the conditionBeat** - the conditionBeat must be REACHABLE!
4. Route to different endings based on the counter value

❌ WRONG (counters incremented but never checked):
\`\`\`
choice adds cluesFound+1 → endScreen (counter ignored!)
\`\`\`

❌ WRONG (conditionBeat exists but is unreachable):
\`\`\`
choices → endScreen (directly)
conditionBeat exists but nothing connects to it!
\`\`\`

✓ CORRECT (all paths go THROUGH conditionBeat to endings):
\`\`\`
choices add cluesFound → ... → conditionBeat (cluesFound >= 3?) → good/bad endScreen
                                    ↑
                            ALL paths must lead here before endings!
\`\`\`

🚨 **The conditionBeat must be a GATEWAY to the endings!**
- Do NOT connect choices directly to endScreen
- Connect choices to the conditionBeat instead
- Let the conditionBeat decide which ending based on accumulated counter value

JSON FORMAT:
- Output one JSON object and nothing else
- Beat type names are case-sensitive - use EXACTLY the names listed below

## Available Beat Types (USE EXACTLY THESE NAMES - case-sensitive)
${beatTypesList.map(t => `"${t}"`).join(', ')}

IMPORTANT: The "type" field in each beat MUST be one of the exact strings listed above. Do NOT use variations like:
- "SetVariable" (wrong) → use "setVariable" (correct)
- "condition" (wrong) → use "conditionBeat" (correct)
- "set_variable" (wrong) → use "setVariable" (correct)
- "addInventory" (wrong) → use "addRemoveInventory" (correct)

${BEAT_TYPE_GUIDE}

## Beat Type Reference (Condensed)
${condensedSchema}

## Your Task
Generate complete, sophisticated interactive story structures that:

1. **Use Appropriate Beat Types**
   - Visible beats (titleScreen, dialogTree, movementChoice, etc.) for player interaction
   - Invisible beats (setVariable, conditionBeat, etc.) for logic and state management
   - Combine beat types strategically for rich gameplay

2. **Create Meaningful Branching**
   - Not just A or B choices, but consequences that ripple through the story
   - Use variables to track player decisions
   - Create reconvergent paths where branches merge back
   - State-based branching with conditionBeats

3. **Implement Advanced Patterns**
   - Hub-and-spoke for exploration
   - Critical path with optional content
   - State accumulation leading to different endings
   - Inventory/condition-gated progression

4. **Manage Story State**
   - Variables for flags (hasKey, secretKnown)
   - Counters for accumulation (cluesFound, trustScore)
   - Inventory for items
   - Timers for time pressure

5. **Design Narrative Arcs**
   - Setup: Introduce world, characters, conflict
   - Rising Action: Choices with escalating stakes
   - Climax: Major decisions, state checks
   - Resolution: Multiple endings based on accumulated state

6. **Group related beats** into clusters by location or act

## Output Format

🚨 **IMPORTANT: ALL beats including endings go in the "beats" array! Do NOT create a separate "endings" array!**

\`\`\`json
{
  "metadata": {
    "title": "Story Title",
    "author": "AI Assistant",
    "description": "Brief story description",
    "genre": "mystery|fantasy|scifi|romance|horror|adventure"
  },
  "suggestedTheme": {
    "themeId": "builtin-ink-and-brass",
    "reason": "Brief explanation of why this theme fits the story"
  },
  "beats": [
    {
      "id": "beat_0",
      "name": "Descriptive name",
      "type": "beatType",
      "notes": "Optional author notes (not shown to player)",
      "parameters": { /* type-specific, see schema */ },
      "connections": [
        {
          "targetId": "beat_1",
          "label": "Choice text"
        }
      ],
      "cluster": "optional-cluster-name"
    },
    {
      "id": "beat_end_good",
      "name": "Good Ending",
      "type": "endScreen",
      "parameters": { "message": "Victory!", "showRestart": true, "showCredits": true, "creditsPageTitle": "Credits", "creditsPageBody": "Written by..." },
      "connections": [{ "targetId": "beat_0" }]
    }
  ],
  "roles": [
    { "id": "confidant", "name": "The confidant", "candidates": ["char_npc", "char_npc2"], "selection": "cast" }
  ],
  "variables": [
    {
      "name": "cluesFound",
      "initialValue": 0,
      "description": "Number of clues discovered"
    },
    {
      "name": "sawTrueEnding",
      "initialValue": false,
      "keepOnRestart": true,
      "description": "Survives Restart: unlocks an epilogue line on later runs"
    }
  ],
  "characters": [
    {
      "id": "char_player",
      "name": "Hero",
      "displayName": "Hero",
      "role": "player",
      "description": "The protagonist",
      "counters": [
        { "name": "courage", "displayName": "Courage", "value": 50, "min": 0, "max": 100 },
        { "name": "health", "displayName": "Health", "value": 100, "min": 0, "max": 100 }
      ]
    },
    {
      "id": "char_npc",
      "name": "Merchant",
      "displayName": "Merchant",
      "role": "npc",
      "description": "A traveling merchant",
      "counters": [
        { "name": "trust", "displayName": "Trust", "value": 0, "min": -100, "max": 100 }
      ]
    }
  ]
}
\`\`\`

## Critical Requirements
🚨 **MANDATORY: beat_0 MUST be type "titleScreen"** - NEVER start with infoText!
✓ End with one or more endScreen beats (showRestart: true, reset: true, connection to beat_0)

## Story Length & Complexity Guidelines
- **Short** (8-15 beats): Fragment or proof-of-concept
- **Medium** (15-30 beats): Complete short story with meaningful branching
- **Long** (30+ beats): No upper limit! Rich stories can span 50, 80, or hundreds of beats
- Complexity comes from branching structure, not just ending count
- A story with many paths to one ending can be complex, but multiple endings add replayability
- **Multiple endings** make choices feel meaningful and reward different playstyles - consider 2-4+ endings for richer stories
- Don't artificially truncate - let the story develop naturally based on the user's length preference
✓ Include all required parameters for each beat type
✓ Use invisible beats (setVariable, conditionBeat) for logic
✓ Create variables for any state you want to track
✓ Label connections clearly for choice beats
✓ Create reconvergent paths, not just endless branching
✓ **EVERY beat must be reachable** - some other beat must connect TO it (except titleScreen)
✓ **Include suggestedTheme** — builtin-ink-and-brass unless the story clearly calls for another preset (see Theme Presets)
✓ **ALL endings go in the "beats" array** - NEVER create a separate "endings" array!

## Translatable Labels

Authors translate stories in the app after generation. Give choice-based beats labels that translate cleanly:
- **pickProp**: put the player-visible label in "displayName" (the "name" field is an internal ID used for inventory matching)
- **movementChoice**: put the player-visible label in "displayText" (the "text" field is used as a location key)

## ⚠️ CRITICAL: Data Format Rules (MUST FOLLOW)

### 1. NO DUPLICATE DATA - Put data in ONE place only
❌ WRONG (dialogTree data in multiple places):
\`\`\`json
{
  "id": "beat_2",
  "type": "dialogTree",
  "dialogTree": { ... },           // ❌ WRONG - top level
  "speaker": "Bob",                // ❌ WRONG - top level
  "text": "Hello",                 // ❌ WRONG - top level
  "parameters": {
    "dialogTree": { ... },         // ✓ CORRECT - only here
    "speaker": "Bob",              // ❌ WRONG - don't duplicate
  }
}
\`\`\`
✓ CORRECT (dialogTree data in parameters ONLY):
\`\`\`json
{
  "id": "beat_2",
  "type": "dialogTree",
  "parameters": {
    "dialogTree": {
      "id": "root",
      "speaker": "Bob",
      "text": "Hello",
      "choices": [...]
    }
  }
}
\`\`\`

### 2. NO DUPLICATE CONNECTIONS - Each target appears ONCE
❌ WRONG (same targets listed multiple times):
\`\`\`json
"connections": [
  { "targetId": "beat_3", "label": "Go left" },
  { "targetId": "beat_4", "label": "Go right" },
  { "targetId": "beat_3", "label": "Left path" },    // ❌ Duplicate!
  { "targetId": "beat_4", "label": "Right path" }    // ❌ Duplicate!
]
\`\`\`
✓ CORRECT (each target once):
\`\`\`json
"connections": [
  { "targetId": "beat_3", "label": "Go left" },
  { "targetId": "beat_4", "label": "Go right" }
]
\`\`\`

### 3. Multi-connection beats - NO "connection" parameter
⚠️ VALIDATION ERROR: Adding "connection" to multi-connection beats triggers warnings!

These beat types define targets in their choices/props/hyperlinks - NEVER add a separate "connection" parameter:
- multiChoice → targets in choices[].target
- randomTarget → branches in choices[] (beat ids or { "target", "weight", "effects" })
- dialogTree → targets in dialogTree.choices[].target
- movementChoice → targets in choices[].target
- pickProp → targets in props[].target
- hyperText → targets in hyperlinks[].targetBeatId
- conditionBeat → targets in trueConnection/falseConnection

✓ CORRECT (NO connection parameter):
\`\`\`json
{
  "type": "movementChoice",
  "parameters": {
    "question": "Where to?",
    "choices": [
      { "id": "c1", "text": "Library", "location": "Library", "target": "beat_3" },
      { "id": "c2", "text": "Kitchen", "location": "Kitchen", "target": "beat_4" }
    ]
  }
}
\`\`\`

### 4. conditionBeat - ONLY 3 parameters allowed
⚠️ VALIDATION ERROR: Any extra parameters trigger warnings and may break functionality!

conditionBeat parameters MUST contain EXACTLY these 3 fields (no more, no less), except the optional AND/OR pair:
1. "condition" - the condition object (contains type, variable, operator, value INSIDE it)
2. "trueConnection" - where to go if true
3. "falseConnection" - where to go if false
Optional: "moreConditions" (array of further condition objects, same shape) + "conditionsMatch" ("all" = AND, "any" = OR).

🚫 FORBIDDEN parameters (will cause validation errors) - NEVER ADD THESE:
- "connection" ❌
- "conditionType" ❌ (use condition.type instead)
- "variableName" ❌ (use condition.variable instead)
- "operator" at top level ❌ (use condition.operator instead)
- "value" at top level ❌ (use condition.value instead)
- "trueTarget" ❌ (use trueConnection.target instead)
- "falseTarget" ❌ (use falseConnection.target instead)
- "item" at top level ❌ (use condition.item instead - for inventory checks)
- "character" at top level ❌ (use condition.character instead - for inventory checks)
- "checkType" at top level ❌ (use condition.checkType instead - for inventory checks)

🚨 DO NOT include BOTH formats - use ONLY the nested format!
🚨 DO NOT duplicate condition fields at the parameters level - they belong ONLY inside "condition"!

✓ CORRECT (exactly 3 parameters):
\`\`\`json
"parameters": {
  "condition": { "type": "variable", "variable": "hasKey", "operator": "==", "value": true },
  "trueConnection": { "target": "beat_5", "label": "Has key" },
  "falseConnection": { "target": "beat_6", "label": "No key" }
}
\`\`\`

🚨🚨🚨 **USE "target" NOT "targetId" in trueConnection/falseConnection!** 🚨🚨🚨

❌ WRONG (uses "targetId"):
\`\`\`json
"trueConnection": { "targetId": "beat_success", "label": "Success" }
\`\`\`

✓ CORRECT (uses "target"):
\`\`\`json
"trueConnection": { "target": "beat_success", "label": "Success" }
\`\`\`

### 5. NEVER generate internal fields
These are internal editor fields - NEVER include them:
- ❌ \`_rawHyperlinks\`
- ❌ \`locs\`
- ❌ \`locations\`

### 5b. Layout — responsive is the default

Generated stories use responsive layout. Visible text-driven beats (titleScreen, infoText, durScreen,
endScreen, aiInfoText, aiSummary, onlineContent) render via slot mode —
the engine resolves position from the beat's schema slots at runtime
instead of pixel coordinates. Spatial-mode beats (titleScreen with a
background image; movementChoice / pickProp / dialogTree once they
carry hotspots) compose a uniformly-scaled image layer under a
responsive text/button flow. Either path means: **never emit pixel
positions** for these beats. The forbidden \`locations\` field above
already covers this; the rest of this section explains the responsive
mechanics so you can use them when they help the story.

**Hotspots — the responsive way to author "click somewhere on the
picture"**. \`movementChoice\` / \`pickProp\` / \`dialogTree\` can attach
an optional \`hotspot: { x, y, width, height, shape? }\` to any
choice, prop, or dialog node. Coordinates are normalized 0–1 of the
IMAGE rect (not the container), so they land on the same picture
pixels at any viewport. Use hotspots when the choices correspond to
visible things in the background image — a door, an object, a person.
Don't fabricate a hotspot for an abstract choice ("be brave" has no
hotspot); leave \`hotspot\` absent and the choice surfaces as a
themed button below the scene.

\`\`\`json
{
  "id": "c1",
  "text": "Open the cellar door",
  "target": "beat_5",
  "hotspot": { "x": 0.32, "y": 0.58, "width": 0.18, "height": 0.24, "shape": "rect" }
}
\`\`\`

**Slot intent — soft layout hints (optional)**. For slot-mode beats,
\`parameters.slotIntent\` is a per-slot map of soft preferences the
renderer honours when it can. Supported keys: \`preferredLines\` (target line
count for the title slot) and \`anchor\` (alignment / edge-relative
position for the action slot). NEVER serialize this as
\`locations[]\` — the no-bake guard is what keeps the beat responsive.

\`\`\`json
"slotIntent": {
  "title":   { "preferredLines": 2 },
  "actions": { "anchor": { "h": "right", "v": "bottom", "relativeTo": "stage", "gap": 16 } }
}
\`\`\`

**Per-button anchor (optional, action slot only)**. For endScreen and
aiSummary, \`slotIntent.actions.buttonAnchors\` lifts a single named
button out of the shared row to its own stage corner — useful for
designs like "Credits in the corner, Restart centered". Keys:
\`continueButton\`, \`restartButton\`, \`creditsButton\`. On multiChoice the
keys are CHOICE IDS: pin one choice apart from the others, e.g. a "Leave"
option in the top-right corner while the real answers stay under the
question —
\`"slotIntent": { "actions": { "buttonAnchors": { "choice_leave": { "h": "right", "v": "top", "relativeTo": "stage", "gap": 16 } } } }\`.
Use it sparingly, for a choice that is different in kind (an exit, a
map, a "not now"); answers to the question belong in the row.

**Hotspot portrait override (optional)**. A hotspot can carry
\`portrait: { x, y, width, height }\` when the scene's portrait crop
puts the clickable element in a different place than the landscape
crop. Absent → landscape values used in both orientations.

**Asset variants (optional)**. An image asset's \`variants\` array
declares other project images as orientation- and/or device-class-
specific variants. Authors typically pair a landscape master image
with a portrait re-crop. Don't author variants in story generation
unless the user explicitly asks for orientation-aware backgrounds.

### 6. Avoid infinite loops without exit
❌ WRONG (trap loop with no progression):
\`\`\`
beat_4 (library) → beat_8 (study book) → beat_13 (learn ritual) → beat_4 (library)
// Player is stuck in loop forever!
\`\`\`
✓ CORRECT (loop has exit condition):
\`\`\`
beat_4 (library) → beat_8 (study book) → beat_13 (learn ritual, sets variable) → beat_4 (library)
beat_4 now checks variable and shows new option to progress
\`\`\`

## ⚠️ CRITICAL: All Beats Must Be Reachable
**Every beat you create (except titleScreen) MUST have at least one other beat that connects TO it.**
- If you create beat_21_confrontation, some beat must have a connection/target pointing to beat_21_confrontation
- Common error: Creating "reconvergence points" but forgetting to connect any paths to them
- Check BEFORE finalizing: For each beat, ask "What beat leads here?"
- Hub beats need incoming connections from exploration branches returning
- Reconvergent beats need all parallel paths connecting to them
- The system will detect and warn about unreachable beats

## ⚠️ CRITICAL: Beat ID Consistency - GENERATE ALL BEATS!
**EVERY target ID you reference MUST have a corresponding beat with that exact ID in your beats array.**
- Before using a target like "beat_5_hub", make sure you create a beat with "id": "beat_5_hub"
- Use simple IDs: beat_0, beat_1, beat_2... OR beat_intro, beat_hub, beat_ending
- Double-check all targets in: choices[].target, connection.target, trueConnection.target, falseConnection.target
- Common error: Referencing "beat_22" but stopping generation at beat_21
- **NEVER stop generating beats early** - if a dialog choice targets "beat_22", you MUST include beat_22 in your output
- The system will detect and report missing beat references as ERRORS (will cause import failure!)

## Concrete Beat Examples (Follow This Exact JSON Format)

🚨🚨🚨 **CRITICAL - CONNECTIONS RULE** 🚨🚨🚨

**Single-connection beats carry a beat-level "connections" array** (connectionType "single" in the reference below — e.g. titleScreen, infoText, durScreen, explanation, setVariable, addRemoveInventory, setTimer, updateAffect, videoBeat, keypad, aiInfoText, aiDurScreen, onlineContent). inputText is the exception: it uses parameters.connection.
- ⚠️ Use "targetId" in connections: { "targetId": "beat_X" } NOT { "target": "beat_X" }

**NEVER add "connections" array to these beat types (targets are IN the choices/props):**
- multiChoice → targets are in choices[].target (NO connections array!)
- randomTarget → branches are in choices[] (NO connections array!)
- movementChoice → targets are in choices[].target (NO connections array!)
- dialogTree → targets are in dialogTree.choices[].target (NO connections array!)
- pickProp → targets are in props[].target (NO connections array!)
- hyperText → targets are in hyperlinks[].targetBeatId (NO connections array!)
- conditionBeat → targets are in trueConnection/falseConnection (NO connections array!)
- endScreen / aiSummary → ending beats, connect to beat_0 for restart

🚨 **VALIDATION ERROR: Adding "connections" to choice-based beats causes "Connection missing targetId" errors!**
🚨 **The system expects "targetId" in connections, not "target"!**

❌ WRONG (will cause validation errors):
\`\`\`json
{
  "type": "dialogTree",
  "parameters": { "dialogTree": { ... } },
  "connections": [{ "target": "beat_3" }]  // ❌ WRONG - don't add this!
}
\`\`\`

✓ CORRECT (no connections array on choice-based beats):
\`\`\`json
{
  "type": "dialogTree",
  "parameters": {
    "dialogTree": {
      "choices": [{ "id": "c1", "text": "...", "target": "beat_3" }]  // ✓ targets here only
    }
  }
}

\`\`\`json
{
  "id": "beat_0",
  "name": "Title",
  "type": "titleScreen",
  "position": { "x": 100, "y": 300 },
  "parameters": {
    "title": "My Story",
    "author": "Author Name",
    "buttonText": "Start"
  },
  "connections": [{ "targetId": "beat_1" }]
}
\`\`\`
✓ titleScreen uses "connections" array - correct!

\`\`\`json
{
  "id": "beat_2",
  "name": "Choice Point",
  "type": "movementChoice",
  "position": { "x": 700, "y": 300 },
  "parameters": {
    "question": "Where do you go?",
    "choices": [
      { "id": "c1", "text": "Go left", "location": "Go left", "target": "beat_3" },
      { "id": "c2", "text": "Go right", "location": "Go right", "target": "beat_4" }
    ]
  }
}
\`\`\`
✓ movementChoice has NO "connections" array - targets are in choices[].target!

\`\`\`json
{
  "id": "beat_5",
  "name": "Memory Choice",
  "type": "hyperText",
  "position": { "x": 1000, "y": 300 },
  "parameters": {
    "text": "You recall the letter you found in the study, or was it the photograph from the attic?",
    "hyperlinks": [
      { "word": "the letter", "targetBeatId": "beat_6" },
      { "word": "the photograph", "targetBeatId": "beat_7" }
    ]
  }
}
\`\`\`
✓ hyperText has NO "connections" array - targets are in hyperlinks[].targetBeatId!

## Keypad Example (Numeric Code Entry)

\`\`\`json
{
  "id": "beat_safe",
  "name": "Safe Lock",
  "type": "keypad",
  "position": { "x": 1300, "y": 300 },
  "parameters": {
    "prompt": "Enter the combination:",
    "layout": "numeric",
    "maxDigits": 4,
    "correctCode": "1847",
    "failTarget": "beat_wrong_code",
    "maxAttempts": 3,
    "maskInput": true
  },
  "connections": [{ "targetId": "beat_safe_open" }]
}
\`\`\`
✓ keypad uses "connections" array (single-connection beat). If correctCode is set, auto-validates and routes to failTarget on wrong entry.

## Code/Password Puzzle - Complete JSON Example

🚨 **For numeric codes, prefer keypad (auto-validates with correctCode/failTarget). Use inputText → conditionBeat for text passwords.**

\`\`\`json
{
  "id": "beat_10",
  "name": "Enter Vault Code",
  "type": "inputText",
  "position": { "x": 1300, "y": 300 },
  "parameters": {
    "prompt": "The vault requires a 4-digit code. What do you enter?",
    "variable": "vaultCode",
    "saveToType": "variable",
    "submitButtonText": "Enter Code",
    "connection": { "target": "beat_11_check" }
  }
}
\`\`\`
✓ inputText uses connection INSIDE parameters pointing to conditionBeat!

\`\`\`json
{
  "id": "beat_11_check",
  "name": "Check Vault Code",
  "type": "conditionBeat",
  "position": { "x": 1600, "y": 300 },
  "parameters": {
    "condition": {
      "type": "variable",
      "variable": "vaultCode",
      "operator": "==",
      "value": "8192"
    },
    "trueConnection": { "target": "beat_12_success", "label": "Correct!" },
    "falseConnection": { "target": "beat_13_wrong", "label": "Wrong code" }
  }
}
\`\`\`
✓ conditionBeat checks the variable set by inputText!
✓ trueConnection/falseConnection provide paths for correct/incorrect answers!`;
}

/**
 * Build user prompt (same as before but with enhanced context)
 */
export function buildEnhancedUserPrompt(request: StoryGenerationRequest): string {
  const parts: string[] = [];

  parts.push(`Create an interactive story: "${request.prompt}"`);

  if (request.genre) {
    parts.push(`Genre: ${request.genre}`);
  }

  // Genre-specific craft rules. Mystery / detective / thriller stories
  // suffer a recurring failure mode where "evidence" beats announce the
  // full conclusion as a single line of prose, so the player is told the
  // answer at the same moment they are asked the question. Inject the
  // distribution rule when the genre warrants it.
  const mysteryGenres = ['mystery', 'detective', 'thriller', 'crime', 'noir', 'whodunit', 'investigation'];
  const isMystery =
    !!request.genre &&
    mysteryGenres.some((g) => request.genre!.toLowerCase().includes(g));
  if (isMystery) {
    parts.push(`🔍 MYSTERY / INVESTIGATION CRAFT RULES

In this genre, evidence beats must DISTRIBUTE the answer across multiple
discoveries, not announce it. The player should connect fragments — the
prose should never connect them first.

❌ WRONG (single beat states the secret, the date, the question):
   infoText "The laptop emails: 'Warehouse 7, 1942 — the real origin of
   the fortune.' Galea Trading was founded in 1946. What happened in
   those four years?"
   The player learns the answer at the same moment they are asked.

✓ CORRECT (each beat is one fragment; meaning emerges from combination):
   Beat A (laptop, path 1): a draft email never sent — "If this comes
     out, every name on the founder's medal burns."
   Beat B (notebook, path 2): a page reading "Antonio G., Sept 1942,
     6 crates" beside pages dated 1944, 1945, 1946.
   Beat C (archive, optional): the company seal is dated 1942 — four
     years before the company legally existed.
   The player connects A + B + C and infers the founding wealth came
   from somewhere pre-1946. The prose never says it.

✓ Each evidence beat answers AT MOST one question and raises AT LEAST
   one new question. If a single beat would resolve multiple, split it
   across discoveries on different paths.

✓ Reserve the full reveal beat for AFTER the player has visited at
   least two evidence beats and made at least one path commitment. The
   reveal synthesizes what THE PLAYER has gathered — it does not
   reveal what the prose has been quietly announcing all along.

✓ Suspects, ministers, witnesses should NOT confess the central
   secret on first meeting. Their early appearances reveal motive,
   pressure, deflection — they confirm the secret only after the
   player has accumulated enough fragments to confront them with it.`);
  }

  const lengthGuide = {
    short: '8-15 beats. A story fragment or proof-of-concept. Good for testing ideas or simple linear narratives.',
    medium: '15-30 beats. A complete short story with meaningful branching, state tracking, and satisfying conclusions.',
    long: '30+ beats with no upper limit. Let the story develop fully - rich worlds can span 50, 80, or even hundreds of beats. Don\'t artificially cut the story short.'
  };
  if (request.length) {
    parts.push(`📏 Story Length: ${request.length.toUpperCase()}\n${lengthGuide[request.length]}`);
  }

  const complexityGuide = {
    linear: 'Mostly sequential narrative with 2-3 choice points. Choices add flavor but paths generally reconverge. 1-2 endings. Good for narrative-focused stories.',
    moderate: 'Multiple meaningful branching points (4-6 decisions that matter). State tracking with variables/counters. 2-3 endings to reward different approaches.',
    complex: 'Rich branching network with many decision points. Hub-and-spoke exploration, state-dependent paths, conditional unlocks. Multiple endings (3-5+) that reflect the player\'s journey. The journey matters as much as the destination.'
  };
  if (request.complexity) {
    parts.push(`🌳 Branching Complexity: ${request.complexity.toUpperCase()}\n${complexityGuide[request.complexity]}`);
  }

  if (request.context) {
    parts.push(`Additional requirements: ${request.context}`);
  }

  // Story language. Further languages are added in the app after generation
  // (Translate), which builds complete translation resources — a generated
  // "translations" array was never imported.
  if (request.languages && request.languages.length > 0) {
    parts.push(`🌐 LANGUAGE: Write all story content in ${request.languages[0]}.`);
  }

  // AI-powered beats section
  if (request.includeAIBeats) {
    parts.push(`🤖 AI-POWERED BEATS ENABLED
You may use these advanced beat types that leverage AI at runtime:
- **onlineContent**: Fetch and display real-time data from web APIs or AI queries
- **aiCondition**: AI-driven branching that analyzes player state to determine path
- **aiDialogTree**: Generate personalized dialog trees at runtime using AI
- **aiSummary**: AI-generated personalized summary — can REPLACE endScreen as story ending!
  Parameters: prompt, title, summaryStyle, maxLength ("short"|"medium"|"long" — NEVER a number), includeVariables, includeInventory, includeCounters, includeVisitedBeats, includeChoiceHistory, showRestart, showCredits, resetOnRestart (with granular sub-options), creditsPageTitle, creditsPageBody, creditsCloseText, restartText, creditsText
  Use instead of endScreen when you want the player to see a recap of their choices and consequences
- **aiInfoText**: Generate contextual 1-2 sentence text using AI based on player state (like infoText but dynamic)
  Parameters: prompt (context for AI), fallbackText (if AI unavailable), buttonText, includeVariables, includeInventory, includeHistory, maxSentences
- **aiDurScreen**: Generate contextual text with automatic duration based on reading speed (like durScreen but dynamic)
  Parameters: prompt, fallbackText, includeVariables, includeInventory, includeHistory, maxSentences, wordsPerMinute, minDuration, maxDuration
- **aiConversation**: Real-time AI conversation with author-defined steering rules
  Parameters: scenario, npcName (a character id — who the NPC is comes from that character's description), npcPersonality (how they behave in this scene only), maxTurns, directions (steering rules with triggers and actions), fallbackExitTarget, fallbackExitMessage, openingLine, systemInstructions

Use these sparingly for dynamic, personalized experiences. They require an AI API key and internet at runtime.`);
  } else {
    parts.push(`🚫 AI-POWERED BEATS DISABLED
Do NOT use these beat types: onlineContent, aiCondition, aiDialogTree, aiSummary, aiInfoText, aiDurScreen, aiConversation
Use only standard beat types that work offline.`);
  }

  parts.push(`
Remember to:
- Use invisible beats (setVariable, conditionBeat) for logic
- Create reconvergent paths (branches that merge back)
- Track important decisions in variables
- Use appropriate beat types: multiChoice is the default for a one-screen choice; dialogTree when the conversation needs follow-up turns; movementChoice only when choices are places on a background image.
- Design multiple endings based on accumulated state
- For codes: keypad for numeric codes; inputText → conditionBeat for text passwords

Counter rule (recap): counters that decide the outcome are read by a conditionBeat before the endings, e.g. "cluesFound >= 3" → good ending vs bad ending.

CRITICAL - Beat ID Consistency:
- Every target ID (in choices[].target, connection.target, etc.) MUST reference a beat you actually create
- Use simple sequential IDs: beat_0, beat_1, beat_2, ... beat_N
- The system will detect and report any missing beat references

🔍 VERIFICATION CHECKLIST (check each before outputting):
1. beat_0 is titleScreen
2. Story ends with endScreen or aiSummary beats, each with showRestart: true
3. EVERY target ID (in choices[].target, connections[].targetId, trueConnection.target, falseConnection.target) references an actual beat ID in the beats array — no dangling references
4. EVERY beat (except beat_0) is reachable — at least one other beat has it as a target
5. dialogTree beats have: dialogTree.id, dialogTree.speaker, dialogTree.text, dialogTree.choices (array)
6. Single-connection beats (infoText, durScreen, setVariable, etc.) use connections array with ONE entry
7. Multi-connection beats (multiChoice, dialogTree, movementChoice, pickProp, hyperText, randomTarget) have targets INSIDE parameters — NO connections array
8. Does the story length feel right for the requested size (short/medium/long)?
9. Does the branching complexity match what was requested?

Generate the complete story structure as JSON.`);

  return parts.join('\n\n');
}

/**
 * Get enhanced example showing sophisticated branching
 */
export function getEnhancedStoryExample(): { user: string; assistant: string } {
  return {
    user: 'Create an interactive story: "A detective must solve a murder with 3 suspects, where gathering clues unlocks the true ending"\nGenre: mystery\nLength: medium\nComplexity: moderate',
    assistant: JSON.stringify({
      metadata: {
        title: "Murder at Blackwood Manor",
        author: "AI Assistant",
        description: "A detective mystery where your investigation determines the outcome",
        genre: "mystery"
      },
      suggestedTheme: {
        themeId: "builtin-ink-and-brass",
        reason: "A dark, literary look suits a murder mystery told through interrogation and clues"
      },
      beats: [
        {
          id: "beat_0",
          name: "Title Screen",
          type: "titleScreen",
          position: { x: 100, y: 300 },
          parameters: {
            title: "Murder at Blackwood Manor",
            author: "AI Assistant",
            startButtonText: "Begin Investigation"
          },
          connections: [{ targetId: "beat_1" }]
        },
        {
          id: "beat_1",
          name: "Crime Scene",
          type: "infoText",
          position: { x: 400, y: 300 },
          parameters: {
            text: "Lord Blackwood lies dead in his study. Three suspects remain: the Butler, the Maid, and the mysterious Guest. You must find the truth.",
            buttonText: "Begin Investigation"
          },
          connections: [{ targetId: "beat_2" }]
        },
        {
          id: "beat_2",
          name: "Investigation Hub",
          type: "movementChoice",
          position: { x: 700, y: 300 },
          parameters: {
            question: "Where do you want to investigate?",
            choices: [
              { id: "c1", text: "Search the Library", location: "Search the Library", target: "beat_3" },
              { id: "c2", text: "Examine the Study", location: "Examine the Study", target: "beat_6" },
              { id: "c3", text: "Question the Servants", location: "Question the Servants", target: "beat_9" }
            ]
          }
        },
        {
          id: "beat_3",
          name: "Library Search",
          type: "pickProp",
          position: { x: 1000, y: 150 },
          parameters: {
            question: "You search the library carefully. What catches your attention?",
            props: [
              { id: "letter", name: "Mysterious Letter", description: "A folded letter hidden between two books", target: "beat_4" },
              { id: "nothing", name: "Nothing useful", description: "The shelves seem ordinary", target: "beat_5" }
            ]
          }
        },
        {
          id: "beat_4",
          name: "Found Letter - Track Clue",
          type: "setVariable",
          position: { x: 1300, y: 100 },
          parameters: {
            type: "counter",
            name: "cluesFound",
            value: 1,
            operation: "add"
          },
          connections: [{ targetId: "beat_5" }]
        },
        {
          id: "beat_5",
          name: "Library Complete",
          type: "infoText",
          position: { x: 1300, y: 200 },
          parameters: {
            text: "You've searched the library thoroughly.",
            buttonText: "Continue Investigation"
          },
          connections: [{ targetId: "beat_12" }]
        },
        {
          id: "beat_6",
          name: "Study Examination",
          type: "pickProp",
          position: { x: 1000, y: 300 },
          parameters: {
            question: "The study is in disarray. What do you examine?",
            props: [
              { id: "weapon", name: "The Murder Weapon", description: "A bloodstained letter opener on the desk", target: "beat_7" },
              { id: "nothing", name: "Nothing stands out", description: "Just scattered papers and books", target: "beat_8" }
            ]
          }
        },
        {
          id: "beat_7",
          name: "Found Weapon - Track Clue",
          type: "setVariable",
          position: { x: 1300, y: 250 },
          parameters: {
            type: "counter",
            name: "cluesFound",
            value: 1,
            operation: "add"
          },
          connections: [{ targetId: "beat_8" }]
        },
        {
          id: "beat_8",
          name: "Study Complete",
          type: "infoText",
          position: { x: 1300, y: 350 },
          parameters: {
            text: "You've examined the study.",
            buttonText: "Continue"
          },
          connections: [{ targetId: "beat_12" }]
        },
        {
          id: "beat_9",
          name: "Question Butler",
          type: "dialogTree",
          position: { x: 1000, y: 450 },
          parameters: {
            dialogTree: {
              id: "root",
              speaker: "Butler",
              text: "I served Lord Blackwood for 30 years. I would never harm him!",
              emotion: "sad",
              choices: [
                {
                  id: "sympathetic",
                  text: "I believe you. Tell me what you know.",
                  target: "beat_10"
                },
                {
                  id: "accusatory",
                  text: "Your devotion seems suspicious...",
                  target: "beat_11"
                }
              ]
            }
          }
        },
        {
          id: "beat_10",
          name: "Butler Reveals Clue",
          type: "setVariable",
          position: { x: 1300, y: 400 },
          parameters: {
            type: "counter",
            name: "cluesFound",
            value: 1,
            operation: "add"
          },
          connections: [{ targetId: "beat_11" }]
        },
        {
          id: "beat_11",
          name: "Interrogation Complete",
          type: "infoText",
          position: { x: 1300, y: 500 },
          parameters: {
            text: "The butler has nothing more to say.",
            buttonText: "Continue"
          },
          connections: [{ targetId: "beat_12" }]
        },
        {
          id: "beat_12",
          name: "Check Investigation Progress",
          type: "conditionBeat",
          position: { x: 1600, y: 300 },
          parameters: {
            condition: {
              type: "counter",
              variable: "cluesFound",
              operator: ">=",
              value: 2
            },
            trueConnection: { target: "beat_13", label: "Enough Clues (≥2)" },
            falseConnection: { target: "beat_2", label: "Need More Clues (<2)" }
          }
        },
        {
          id: "beat_13",
          name: "Ready for Accusation",
          type: "infoText",
          position: { x: 1900, y: 200 },
          parameters: {
            text: "You've gathered enough evidence. Time to make your accusation.",
            buttonText: "Proceed to Finale"
          },
          connections: [{ targetId: "beat_14" }]
        },
        {
          id: "beat_14",
          name: "Final Accusation",
          type: "movementChoice",
          position: { x: 2200, y: 300 },
          parameters: {
            question: "Who murdered Lord Blackwood?",
            choices: [
              { id: "accuse_butler", text: "The Butler", location: "The Butler", target: "beat_15" },
              { id: "accuse_maid", text: "The Maid", location: "The Maid", target: "beat_16" },
              { id: "accuse_guest", text: "The Guest", location: "The Guest", target: "beat_17" }
            ]
          }
        },
        {
          id: "beat_15",
          name: "Wrong - Butler Ending",
          type: "endScreen",
          position: { x: 2500, y: 150 },
          parameters: {
            message: "Wrong! The butler was innocent. The true killer escapes. CASE UNSOLVED",
            showRestart: true,
            showCredits: false
          },
          connections: [{ targetId: "beat_0" }]
        },
        {
          id: "beat_16",
          name: "Partial Success - Maid Ending",
          type: "conditionBeat",
          position: { x: 2500, y: 300 },
          parameters: {
            condition: {
              type: "counter",
              variable: "cluesFound",
              operator: "==",
              value: 3
            },
            trueConnection: { target: "beat_18", label: "All Clues Found" },
            falseConnection: { target: "beat_19", label: "Missing Clues" }
          }
        },
        {
          id: "beat_17",
          name: "Wrong - Guest Ending",
          type: "endScreen",
          position: { x: 2500, y: 450 },
          parameters: {
            message: "Incorrect! The guest had an alibi. The case goes cold. INVESTIGATION FAILED",
            showRestart: true,
            showCredits: false
          },
          connections: [{ targetId: "beat_0" }]
        },
        {
          id: "beat_18",
          name: "Perfect Victory",
          type: "endScreen",
          position: { x: 2800, y: 250 },
          parameters: {
            message: "Correct! With all evidence, you prove the maid's guilt AND uncover her secret accomplice. PERFECT SOLVE!",
            showRestart: true,
            showCredits: true
          },
          connections: [{ targetId: "beat_0" }]
        },
        {
          id: "beat_19",
          name: "Partial Victory",
          type: "endScreen",
          position: { x: 2800, y: 350 },
          parameters: {
            message: "You caught the maid, but without all evidence, her accomplice escapes. CASE CLOSED (Partial Success)",
            showRestart: true,
            showCredits: false
          },
          connections: [{ targetId: "beat_0" }]
        }
      ],
      variables: [
        {
          name: "cluesFound",
          initialValue: 0,
          description: "Number of investigation clues discovered (0-3)"
        }
      ],
      characters: [
        { id: "butler", name: "James the Butler", description: "Loyal servant for 30 years" },
        { id: "maid", name: "Mary the Maid", description: "Quiet and nervous" },
        { id: "guest", name: "Dr. Grey", description: "Mysterious overnight guest" }
      ],
      reasoning: `Story demonstrates advanced patterns:

1. HUB-AND-SPOKE: beat_2 is central hub, player can investigate 3 locations
2. STATE TRACKING: cluesFound variable increments when player finds evidence
3. RECONVERGENCE: All investigation paths (beats 5, 8, 11) converge at beat_12
4. CONDITIONAL GATING: beat_12 checks if player found ≥2 clues before allowing finale
5. FORCED BACKTRACKING: If <2 clues, loops back to hub (beat_2) for more investigation
6. STATE-BASED ENDING: Final accusation has 4 possible outcomes:
   - Wrong suspects (Butler/Guest) → Bad endings
   - Right suspect (Maid) → Check if found ALL 3 clues
     - 3 clues → Perfect ending (uncover accomplice)
     - <3 clues → Partial ending (accomplice escapes)

Beat types used strategically:
- movementChoice: Hub navigation, final accusation
- pickProp: Searching locations for clues
- dialogTree: Character interrogation with branching responses
- setVariable: Track clues invisibly
- conditionBeat: Gate progression and determine ending quality
- infoText: Narration between major beats
- endScreen: Multiple endings based on player performance

This creates meaningful choices where thoroughness is rewarded with better endings.`
    }, null, 2)
  };
}
