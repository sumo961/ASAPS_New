# Unity Export: Options

**Status:** discussion note, 2026-12-08 (after v0.9.168). Nothing is built or decided.
An earlier discussion of Unity export took place but was not written down; this note starts from where the project is today.

## Position

Unity export should be a narrative-logic export, not a visual one: ASAPS decides what happens and what is said, and Unity draws it.

## What has changed since the idea first came up

- **One format.** A story is ASML 2.0 JSON, with a schema for every beat type (`beat-definitions/core-beats.json`).
- **One link walk.** Core can list every link and branch of a story without a renderer (`packages/core/src/analysis/analysisLinks.ts`, `utils/storyLinks.ts`).
- **An engine mirror without a screen.** The path simulator (`StateSimulationAnalyzer.ts`) plays a story's gates, conditions and effects headlessly, which is what a Unity runtime has to do too.
- **An audience.** The game-design class (survey at v0.9.146) was Unity-minded. They would want to write and test branching in ASAPS and build the world in Unity.

## The four kinds of export

| Kind | What Unity gets | Cost | Main weakness |
|---|---|---|---|
| Yarn Spinner or Ink file | The branching, text, choices, variables and conditions, played by a runtime Unity developers already use | Small: a text generator over the link walk | Lossy and one-way; no timers, feelings, layouts or AI beats |
| Story JSON plus our engine run inside Unity through an embedded JavaScript runtime | The full story logic, one engine, no drift | Medium, if the runtime copes with our code | An extra runtime dependency in every game |
| Story JSON plus a C# rewrite of the engine | The full story logic as a native Unity package | Large, and permanent: a second engine to keep in step | Drift between the two engines |
| The exported web player in a WebView | The story exactly as in the Preview | Very small | Sits on top of the game instead of inside it |

## Recommendation

Two steps:

1. **Yarn Spinner export first.** A beat becomes a node, a link becomes a jump, choices become options, and variables and conditions map directly. What Yarn has no word for (background, sound, timer) goes out as custom commands the developer can handle or ignore. This gives the class something usable quickly and tells us what they miss.
2. **Then the full logic export**, as a Unity package that plays the story headlessly: it raises events ("show this line", "offer these choices", "variable changed") and takes choices back. Try the embedded-JavaScript route before considering a C# rewrite, because one engine is worth a lot.

The visual layout is not carried across. A Unity developer will want their own screen, and a faithful copy of ours would be the most expensive part and the least wanted.

AI beats (AI Conversation, AI Dialog Tree) stay out of the first version of either step, since they need a key and a network path on the Unity side.

## Not yet checked

- Whether a JavaScript runtime for Unity runs our core bundle as it is.
- How such a runtime behaves on iOS.
- How much of a typical ASAPS story survives the Yarn mapping (which beat types and effects have no Yarn equivalent, measured on real projects).
- Yarn Spinner versus Ink as the first target: Yarn is assumed here because of its Unity integration; not compared in detail.

## Open question

In the projects in mind, is ASAPS only the dialogue and branching layer inside a larger Unity game, or should a whole ASAPS story run in Unity, with its timers, inventory and feelings? The first points to the Yarn export alone; the second needs step 2.
