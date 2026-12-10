# ASAPS Modern User Guide

**Your Complete Guide to Building Interactive Narrative Systems**

*Last revised against v0.9.171*

---

## Welcome, Narrative System Builder!

You're about to embark on a fundamentally different kind of creative practice. If you're coming from traditional storytelling—writing novels, scripts, or even static games—prepare to shift your perspective. You're not here to tell a story. You're here to **build a system** that creates opportunities for others to experience narratives.

This distinction matters. Traditional authors communicate a fixed vision through a finished artifact. You, as a narrative system builder, create **incomplete works**—rich possibility spaces that your audience (we call them **interactors**) will explore and complete through their participation. Your job isn't to control every moment of the experience; it's to design a dynamic system where interesting things can happen.

As the creators of Tale of Tales put it:

> *"We are not story-tellers in the traditional sense of the word. In the sense that we know a story and we want to share it with you. Our work is more about exploring the narrative potential of a situation. We create only the situation. And the actual story emerges from playing, partially in the game, partially in the player's mind."*

Think of this guide as your companion in learning to think like a system builder. We'll start with the basics and work our way up to advanced techniques. No prior experience required—just bring your imagination and a willingness to think differently about narrative.

**What's Inside:**
- [Part 1: Getting Started](#part-1-getting-started) - Installing, a 15-minute tutorial, and [Common Hiccups](#common-hiccups)
- [Part 2: The Interface](#part-2-the-interface) - Your creative workspace explained
- [Part 3: Understanding Beats](#part-3-understanding-beats) - The building blocks of your system
- [Part 4: Characters & Assets](#part-4-characters--assets) - Bringing your world to life
- [Part 5: Visual Design](#part-5-visual-design) - Making it look gorgeous
- [Part 6: AI Features](#part-6-ai-features) - AI-assisted system building (including AI Conversation)
- [Part 7: Testing & Publishing](#part-7-testing--publishing) - Sharing your creation
- [Part 8: Advanced Techniques](#part-8-advanced-techniques) - Level up your skills
- [Part 9: Version Control & Collaboration](#part-9-version-control--collaboration) - Git integration and team workflows
- [Part 10: Search, Translation & Productivity](#part-10-search-translation--productivity) - Power-user tools
- [Appendix A: Beat Reference](#appendix-a-beat-reference) - Every beat type explained
- [Appendix B: Keyboard Shortcuts](#appendix-b-keyboard-shortcuts) - Work faster
- [Appendix C: Glossary](#appendix-c-glossary) - Definitions
- [Appendix D: FAQ](#appendix-d-faq) - Common questions answered

---

# Part 1: Getting Started

<a id="installing"></a>
## Installing ASAPS

ASAPS is a desktop app for macOS, Windows and Linux. It's free, and installing it takes a couple of minutes.

**1. Download it.** Go to the [latest release on GitHub](https://github.com/sumo961/ASAPS_New/releases/latest) and, under **Assets**, pick the file for your computer:

| Your computer | Download | Then |
|---|---|---|
| **Mac** (Intel or Apple Silicon) | `ASAPS-Builder-<version>-universal.dmg` | Open it and drag **ASAPS Builder** into **Applications**. Start it from there. |
| **Windows** (64-bit) | `ASAPS-Builder-Setup-<version>.exe` | Run it and follow the steps; you can choose where it goes. |
| **Linux** (64-bit, beta) | `ASAPS-Builder-<version>-amd64.deb` or `…-x86_64.AppImage` | On Ubuntu or Debian: `sudo apt install ./ASAPS-Builder-<version>-amd64.deb`. Elsewhere, make the AppImage executable and start it (on Ubuntu 24.04 and later, start it with `--no-sandbox`, or use the .deb). |

**2. Start it the first time.** On a Mac it opens like any other app. On Windows, the installer isn't signed by a known publisher yet, so Windows may show *"Windows protected your PC"*: click **More info**, then **Run anyway**. You only see this once.

**3. Pick where to start.** ASAPS opens with the project browser: an **Empty project**, one of the **templates** (finished little stories you can take apart), or a file someone sent you. If this is your first time, follow [Your First 15 Minutes](#first-15-minutes) below.

**4. Set up what you need — all of it optional.** Everything lives in **Tools → App Preferences…**:

- **Light or dark** — see [Light or dark](#dark-mode).
- **A font that's easier to read** — see [Reading font](#reading-font).
- **AI** — ASAPS works fully without AI. If you want the AI tools, add a provider and key ([Setting Up AI](#setting-up-ai)); if you never will, switch **Show AI features** off and the AI buttons go away ([Working without AI](#working-without-ai)).
- **Voices and speech input** — only needed if your story reads text aloud or listens to the player ([Text-to-Speech](#text-to-speech-tts)).

**Updates:** when a new version is out, ASAPS tells you as it starts and offers to download it; it's installed when you restart (or the next time you quit). **Help → Check for Updates…** checks right away. Your projects stay where they are. (On Linux, only the AppImage updates itself; with the .deb, install the new .deb.)


## What is ASAPS Modern?

ASAPS Modern (Advanced Story Authoring and Presentation System) is a web-based tool for creating **interactive digital narratives** (IDN)—dynamic systems where participants make choices that shape the experience. But let's be clear about what that means.

This is **not** "traditional storytelling with choices added on top." That's like saying film is "theater plus cameras." Interactive digital narrative is a specific form of expression with its own characteristics, opportunities, and design principles.

### The Paradigm Shift

In traditional narrative, you create a fixed artifact—a novel, a film, a script. The audience receives it.

In interactive digital narrative, you create a **dynamic system**. Your audience becomes **interactors** who don't just receive—they participate, plan, execute, and shape what happens. The narrative emerges from their engagement with your system.

This means:
- You're no longer an author—you're a **system builder**
- Your audience aren't passive viewers—they're **interactors**
- You don't create finished stories—you create **protostories** (systems containing potential narratives)
- The experience isn't consumed—it's **instantiated** through participation

### What ASAPS Modern Provides

- **A visual system-building interface** where you design without coding
- **Multimodal capabilities**: images, sounds, video, animations
- **Character systems** with states, meters, and inventories
- **Variables and conditions** to create responsive, dynamic experiences
- **AI assistance** to help generate content and suggestions

![Main Interface](images/01-main-interface.png)
*The ASAPS Modern interface: your system-building workspace*

<a id="first-15-minutes"></a>
## Your First 15 Minutes: A Small Story

The quickest way to learn ASAPS is to build something small from start to finish. In this tutorial you'll make **The Lighthouse**: a short story with a title, an opening, one decision and two endings. You'll use the four things you do all the time — add a beat, write in it, link it, and play it.

```
[Title Screen] → [Introduction] → [At the door] ─ Climb the stairs → [The lamp room] → [The End]
                                                └ Walk away ───────→ [Back in the village]
```

### Step 1: Start a new project (2 minutes)

**A hello on your first visit.** The first time ASAPS shows you its starter story, a small **Welcome to ASAPS** card sits at the bottom of the workspace. It says what a beat is and names the three things you'll do most: click a beat to change it, drag a beat type onto the flowchart and link it, and press **Preview**. **Got it** (or the ✕) puts it away for good on this computer, **Templates and other starts…** opens the *Start a new project* picker, and **User Guide** opens this guide. It only shows over the starter story while you haven't changed it.

Click **New** in the toolbar (or, in the project browser, **Empty project**). Name it *The Lighthouse*, leave **Responsive** selected and click **Create Project**.

Your project starts with three beats already linked: **Title Screen → Introduction → The End**. The End's **Play Again** button leads back to the title, so the starter already plays from beginning to end.

### Step 2: Give it a title (1 minute)

Click **Title Screen** in the flowchart. The **Properties** panel on the right shows its settings. Set:

- **Title**: *The Lighthouse*
- **Author**: your name
- **Button Text**: *Begin*

ASAPS saves your work on its own every half minute, and whenever you click **Save**. Until then, an **Unsaved** badge sits next to the project's name.

### Step 3: Write the opening (2 minutes)

Click **Introduction** and replace its **Text** with:

```
The storm has passed. The lighthouse on the rocks is dark,
and the keeper hasn't been seen in the village for three days.
You have walked out along the causeway to find out why.
```

### Step 4: Add a decision (3 minutes)

On the right of the flowchart is the **Beat Types** palette. Drag **Multi Choice** from it onto an empty spot of the flowchart, just below Introduction, and let go. The new beat is selected; in its Properties:

- Change **Name** to *At the door*.
- Change **Question** to *The door is open. What do you do?*
- Under **Choices**, click **+ Add** twice and write *Climb the stairs* and *Walk back to the village*.

A red box now says *Choice 1 needs a target*. That's a to-do list, not an error: the choices don't lead anywhere yet. You'll fix that in Step 6.

### Step 5: Add the two outcomes (2 minutes)

Drag two more beats from the palette:

- An **Info Text**. Name it *The lamp room* and give it a text, for example *At the top, the keeper is asleep beside the cold lamp. You light it. Far out at sea, a ship turns towards the harbour.*
- An **End Screen**. Name it *Back in the village* and set its **Message** to *You never learn what happened at the lighthouse.* Set **Restart leads to** to *Title Screen*, so **Play Again** starts the story over.

### Step 6: Link everything (3 minutes)

Every beat has a small dot on its right edge. Press on it, drag, and let go on the beat that should come next:

1. From **Introduction** onto **At the door**. (This replaces its old link to The End.)
2. From **At the door** onto **The lamp room**. A Multi Choice has several ways on, so a small menu asks which one: pick **Climb the stairs**.
3. From **At the door** onto **Back in the village**, and pick **Walk back to the village**.
4. From **The lamp room** onto **The End**.

The red box is gone. (Prefer menus? Each choice's **Select target beat…** picker does the same; type a few letters to find a beat. More in [Drawing a link](#drawing-links).)

Want to check a link from the other side? Click a beat: **Reached from** at the top of Properties lists every beat that leads to it.

### Step 7: Play it (2 minutes)

Click **Preview** (top right). A window opens with your story; click **Start Preview**. Read, click **Begin**, make the decision, reach an ending, and click **Play Again** to try the other way. Edit something while the Preview is open and **Restart** it to see the change.

### Step 8: Read it through and share it (1 minute)

- Click the **Script** tab above the flowchart: the whole story on one page, in reading order, and you can edit the words right there.
- To let someone play it, use **Export → Web page (HTML)…**: one file that opens in any browser, nothing to install.
- To keep a backup, or give the project to someone who has ASAPS, use **Export → Project file (.asaps)**.

**That's the whole loop:** add, write, link, play. Everything else in this guide adds to one of those four. Good next steps:

- [Conditions and effects](#conditional-choices) — choices that remember what the player did.
- [Characters](#characters) — speakers, portraits, moods and inventories.
- [The Visual Editor](#part-5-visual-design) — backgrounds, pictures and layout.
- The **templates** in the project browser — small finished stories to take apart.

<a id="common-hiccups"></a>
## Common Hiccups

Something not doing what you expected? These are the questions people ask most in their first weeks.

**I clicked a choice in the Preview and nothing happened.**
The choice doesn't lead anywhere yet. The Preview shows an amber notice naming it. Link it in the flowchart or pick its target in Properties. See [A choice that isn't linked yet](#unlinked-choices).

**There's a red "Please fix the following" box in Properties.**
It lists what the beat still needs, such as a choice without a target. Your story still plays; the box goes away once the list is done.

**I added a beat but the story never gets there.**
A beat is only reached through a link. Click it: if **Reached from** says *no links yet*, nothing leads to it. Draw a link to it from the beat before.

**My new beat vanished from the flowchart.**
It's probably just off-screen. Click it in the **Story Beats** list on the left to select it, or use the **fit view** button (the square) in the flowchart's bottom-left corner to see everything.

**I can't find the beat type I need.**
The palette shows the ten most-used beats first. Click **All beat types (36)** under them for the rest. AI beat types only appear while **Show AI features** is on in App Preferences.

**Did my work get saved?**
If there is no **Unsaved** pill beside the project's title, yes (right after a save the **Save** button also reads **Saved** for a moment). ASAPS saves on its own every half minute and when you click **Save**. Still, keep a backup now and then: **Export → Project file (.asaps)**. In the browser version, projects live in the browser's storage, which the browser can clear, so a backup matters even more there.

**I undid something by mistake.**
**Redo** (⌘/Ctrl+Shift+Z, or the arrow next to Undo) brings it back. Deleted a beat? **Tools → Recently deleted beats…** keeps them too.

**The "AI Not Configured" box takes up room.**
Either set up a provider ([Setting Up AI](#setting-up-ai)) or switch off **Show AI features** (or just **Beat suggestions**) in **Tools → App Preferences…**.

**The AI works at home but not on a work or school computer.**
Many organisations filter internet traffic, and some block AI services. ASAPS then can't reach the provider. Ask your IT department, or use a local model ([Setting Up AI](#setting-up-ai)).

**Windows says "Windows protected your PC" when I install.**
Click **More info**, then **Run anyway**. See [Installing ASAPS](#installing).

**A sound or video doesn't play.**
See the [FAQ](#appendix-d-faq) entry on audio and video formats.

**Beats lost their pictures or sounds after I opened a newer copy of my project.**
That was a fault in v0.9.118 to v0.9.166, fixed in v0.9.167. The files are still in the project: see [Swapping a Sound or Picture Everywhere](#replace-asset) to put them back.

**Version control (Git) is acting up.**
Push rejected, merge conflicts, missing assets after a clone: see [Common Hiccups & How to Fix Them](#common-hiccups--how-to-fix-them) in Part 9.

Still stuck? The [FAQ](#appendix-d-faq) has more, and **Help → Report a Bug…** sends us the details.

<a id="project-organization"></a>
## Finding Your Way Around Your Projects

ASAPS Modern keeps every project you've ever started in a single, friendly **Project Browser**, and it does its best to drop you back where you left off when you return.

### When you launch ASAPS

The app checks your local browser storage for the last project you had open:

- **In-session reloads** open it straight away — same flowchart, same selection, same place in your work.
- **Every project opens where you left it**: in the same editor (Flowchart, Visual Editor, Script or Knowledge Graph) and on the beat you had selected. A project you've never opened on this computer opens on the full flowchart, and so does one whose beat is gone (or can't be shown in the Visual Editor). This is remembered on this computer, not in the project file. If you've already used ASAPS at least once during this browser/Electron session, refresh and you land directly back in the editor.
- **On the first cold load of a session** (you just launched the browser, opened a new tab, or re-launched the Electron app), ASAPS still loads your last project so it's ready in the editor underneath, but it *also* pops open the Project Browser on top with a blue **CURRENTLY EDITING** banner offering a one-click **Continue editing →** button. Use it to dive straight back in, switch to a different project, or kick off something new.
- **If no last project is found** (first time opening the app, or you cleared browser storage), ASAPS creates a fresh untitled project so you have somewhere to start.

This is intentional: the first time you sit down at ASAPS each session, we want to surface your full project list — both as a reminder of what you've made and as a quick door into something different. Once you're working, we get out of your way.

> **Under the hood.** The session boundary is tracked by a `sessionStorage` flag (`asaps:session-started`) that lives only as long as the browser session is open. Closing the browser/tab and reopening = fresh session = Browser overlay reappears.

![The Project Browser overlay with the Continue-editing banner](images/45-project-browser.png)
*The Project Browser. The blue **CURRENTLY EDITING** banner at the top shows the project you have loaded; click **Continue editing →** to return to it. Below sits the **START A NEW PROJECT** row with four create paths (Empty project / Build from a prompt / Co-write with AI / Import), then the slim **TEMPLATES** row (expandable via **browse →** — see [Templates](#templates)), and below that the searchable, sortable list of every project saved on this machine. Project cards are compact: a title, a one-line badge row (beat count · layout mode · character count, dot-separated), an optional description, and a modified date — fields drop out gracefully when they're not meaningful (an untouched project just reads "empty project" in italics).*

### Electron start window vs web modal Browser

Depending on how you're running ASAPS, the Project Browser appears in one of two shapes — both surface the same content and create paths.

- **In the web build** (your browser), the Browser is an *in-editor modal*: the editor mounts behind it and the Browser overlays as a centered dialog with a backdrop. Click outside, hit Escape, or pick **Continue editing** to dismiss.
- **In the Electron desktop app**, app launch opens a *dedicated start window* — its own native window (1100×800, with macOS traffic-light buttons) titled **📁 ASAPS Builder** with the tagline *"Start a new project or continue where you left off"*. It's a full-page version of the same Browser, with a **LAST PROJECT** banner pointing at the project from your previous session. When you pick something (open a project, start an empty project, kick off Build from a prompt or Co-write with AI), the main process opens the editor with your intent and closes the start window. **Browse all projects…** inside the editor (Electron) reopens the same start window again — picks apply mid-session via IPC, the editor isn't recreated.

![The Electron start window — full-page Browser with the Last Project banner](images/47-start-window.png)
*The Electron start window. Same create paths, template row, and project grid as the in-editor Browser, just full-page in a window of its own. (Web build: this surface is reachable in dev at `/#/start-window` for visual reference, but the production web flow keeps the modal Browser.)*

### The 📁 Projects button

At any point, click the **📁 Projects** button in the top toolbar to open a quick dropdown showing the current project, your most recent projects (up to 5), and **Browse all projects…** (which opens the full Project Browser shown above — in Electron, the start window; in web, the modal).

The Projects button always reads "Projects" — your project's own name lives in the title field one row above, where you can also edit it directly. This separation keeps the toolbar predictable: the button is a *navigation* affordance, not a *naming* one.

> **No "+ New Project" entry in the dropdown anymore.** That used to live here; it's been promoted to a dedicated **+ New** button in the toolbar (right next to Projects) so a brand-new project is one click away regardless of where you are. The Projects dropdown is now purely for switching.

![The Projects dropdown showing current project and recents](images/44-projects-dropdown.png)
*The 📁 Projects dropdown. Current project, your most recent projects, and "Browse all projects…" — no creation actions, those live on the **+ New** toolbar button and inside the Browser itself.*

### The + New toolbar button

The blue **+ New** button sits between **📁 Projects** and **Undo/Redo** in the top toolbar. Click it to open a compact picker titled *"Start a new project"* with four cards:

- **📝 Empty project** — *"Pick layout up front, then start adding beats."* Opens the New Project dialog where you choose layout mode (Responsive / Static) and orientation, then drops you into a new project holding the same three-beat starter (Title Screen → Introduction → The End, with the End Screen's Restart leading back to the title and resetting the story), ready for you to rewrite and extend from the palette.
- **⚡ Build from a prompt** — *"Your prompt → AI drafts the rest."* Opens the Story Generator dialog. Disabled with a SOON badge when no AI provider is wired — set one up under **AI → Configure AI**.
- **✨ Co-write with AI** — *"Develop your idea in conversation."* Opens the Ideator pop-out so you can talk through your idea before the AI drafts anything. Also gated on having an AI provider configured.
- **🗂 Start from a template** — *"Worked examples you adapt."* Opens the template gallery. Using a template **always creates your own copy** as a new project — the template itself is never edited. See [Templates](#templates) below.

The picker deliberately does *not* include an Import card — importing a zip isn't a "new project" flow conceptually; it lives on the Browser and in the toolbar's **Open** dropdown.

If the current project has unsaved changes when you click **+ New**, nothing is lost: a named project is simply saved before the picker opens, and an untitled one you've worked in opens the **Unsaved Changes** dialog, which asks whether to **Save to Project**, **Discard** or **Cancel** first. After **Discard**, the picker opens, just as you asked. A starter story you haven't touched has nothing to keep, so the picker opens straight away. **Browse all projects…** in the 📁 Projects dropdown works the same way: straight to your projects from an untouched starter, and on to them after **Discard**.

### Starting a new project — five ways in

The full Project Browser opens with a **START A NEW PROJECT** row offering four cards, each tuned to a different starting point — plus a template row just below them:

| Card | When to pick it |
|------|-----------------|
| 📝 **Empty project** | You want a clean slate. Opens the New Project dialog where you pick layout mode (Responsive / Static) and orientation up front, then drops you into a brand-new project with the three-beat starter (Title Screen → Introduction → The End, whose Restart resets the story and returns to the title). Rewrite it and add beats from the palette to start building. |
| ⚡ **Build from a prompt** | You have a one-line idea and want the AI to draft a scaffold. Opens the Story Generator dialog. (Disabled with a SOON badge if no AI provider is configured — set one up under **AI → Configure AI**.) |
| ✨ **Co-write with AI** | You want a thoughtful conversation about the issue you're trying to explore before generating. Opens the Ideator pop-out; the session-end handoff feeds the Story Generator and the result lands as a new project. |
| 📥 **Open a file** | You have an existing `.asaps`, `.asapst`, or project zip. Pick it and it's added to your projects and opened — no separate "import" step to think about. Converting from other formats (ASML XML, Twine HTML) lives in the header's **Open** menu under *Import from other formats*. (Browser-only — the **+ New** toolbar button picker omits this card by design.) |

If any of the AI-powered cards reads SOON, that just means no AI provider is configured yet — open **AI → Configure AI** to set one up and the cards light up.

Directly **below the create cards** sits a fifth way in: the **template row** (see next section).

<a id="templates"></a>
### Templates — worked examples you adapt

Sometimes the fastest way to learn a technique is to open a project where it's already working. **Templates** are exactly that: complete, working example projects you instantiate and make your own.

You'll find them in two places:

- **The template row in the Project Browser**, right under the create cards. While your project library is small, templates show as full cards — title, description, a *"Good for learning"* note, and tags. Once your library grows past a few projects, the row collapses to a slim one-liner (**TEMPLATES** · template names · **browse →**) so it stays out of your way; click **browse →** to expand it again.
- **The "Start from a template" card** in the **+ New** picker, which opens the same gallery as a dialog.

Either way, clicking **Use template** creates *your own copy* of the template as a brand-new project in your library. ASAPS first asks what to call it and suggests the template's short title with *(my version)* — *The Last Ferry (my version)*, say. Keep that or type your own, then click **Create**. This is the golden rule of templates: **the template itself is never edited.** Experiment freely, gut it, rebuild it — the original stays pristine, and you can instantiate a fresh copy any time.

![The template gallery opened from the + New picker](images/48-template-gallery.png)
*The template gallery. Each entry carries a description, a "Good for learning" note saying what it teaches, and feature tags; the purple **AI** badge marks templates that need an AI provider to play. **Use template** always creates your own copy.*

**The `.asapst` file format.** Under the hood a template is a normal `.asaps` project zip flagged as a template — think of Word's `.dotx` document templates. Importing or double-clicking a `.asapst` file never opens it directly; it always instantiates a fresh copy as a new project. That makes templates safe to distribute: a lecturer can export a rehearsal scenario as a `.asapst`, share it with a class, and every student who imports it gets their own independent copy to work in.

**Make your own templates.** Use **Export → Template (.asapst)** (under *Share for editing*) to turn any project into a distributable template. See [Export Options](#part-7-testing--publishing) in Part 7.

**Bundled templates.** ASAPS ships with seven. Each plays through to an ending whose restart button (**Play Again**, or *Wake up again* in The Noon Bell) starts a clean new run from the title screen:

- **Rehearsal: The Difficult Client** — one client character with four dispositions (cooperative, hostile, avoidant, ambivalent) drawn at random each playthrough, built on the AI Conversation beat plus character variants. Play it twice and compare. The session ends when you, as the caseworker, close the appointment (an **Exit** direction: Karin answers in character and the story moves on to the Debrief), or after 12 turns with a closing line because the next client is waiting (the **Fallback Exit Target**) — both visible in the Inspector, so you can see how the way out is built when you adapt it. It carries a purple **AI** badge in the gallery because it needs an AI provider configured to play (see [Setting Up AI](#part-6-ai-features)).
- **The Last Ferry — choose your character** *(new in v0.9.113)* — a short ferry crossing in nine beats that shows [roles](#roles) at work: a [Choose Your Character](#choose-your-character) beat lets you play Mara or Jonas, backing one of the crew in an argument decides who becomes your confidant (Ingrid or Tomas), and the captain is drawn at random. Each scene is written once, for the role. Play it twice as different people and compare. Needs no AI provider.
- **Counters that read affect** *(new in v0.9.89)* — a character called Ada carrying four meters in one HUD frame: *Gold* (an ordinary counter you set by hand) beside *Trust*, *Fear* and *Spirits*, which are wired to her actual feelings. Three choices move her sentiment, her fear and her mood — and **none of them names a counter**. The meters simply report. It needs no AI provider, and the result beat loops back to the choice so you can push Trust below zero and watch the bar grow the other way from the centre. This is the working companion to [Counters that read affect](#counter-binding) in Part 4.
- **The Oil Lamp — a museum story** — one object seen three ways (as a made thing, a used thing, a taken thing). Shows the Clean Editorial look, a hub that dims paths you've already taken, and in-text hyperlinks. Text-first and asset-free.
- **23:47 — a chat thriller** — a stranger's phone on a night train and a thread you can't put down. Chat-bubble beats for scripted texting hand off to a live AI conversation and back, in the Dark Cinematic look. Needs an AI provider (purple **AI** badge).
- **Ordinary Wonders — a GPS walk** — a pocket expedition played outdoors: three targets scattered within 150 m of wherever you stand. The full GPS loop with no authored coordinates (capture your position, scatter walkable targets, a map, arrival geofences, skip exits), in the Playful look.
- **The Noon Bell — a time loop** — a lighthouse morning that starts over every time the noon bell rings. Shows [snapshots](#snapshots): the title's link saves the morning and the bell restores it. The matchbox **starts at** 3 and is full again each morning, while the count of mornings and what you have read are marked to survive the restore. A line of déjà vu appears only if you went to the cellar on a morning the story has rewound. Text only, 14 beats, no AI needed. Open Story Data ▸ Counters and the effects on the *Title* and *Noon* links to see the wiring.

### Drag-drop import

The Project Browser is also a giant drop target. Drag a `.asaps` zip from your desktop or downloads folder onto the Browser window — anywhere inside the modal works — and a blue dashed overlay reading *"Drop to open · .asaps · .asapst · zip — or an unzipped project folder"* confirms you've hit the right place. Release to import. Same conflict resolution flow as the toolbar Import button or the Import card. Once the import succeeds, the Browser dismisses itself so you can dive straight into the imported project. Dropping a `.asapst` template file works too — following template rules, it instantiates a fresh copy rather than importing the file in place.

**Dropped an unzipped folder? Also fine.** macOS Safari auto-extracts downloaded zips, so a shared project often arrives as a *folder* rather than a `.asaps.zip`. Drop the folder — ASAPS recognizes an unzipped project (it looks for the `project.json` inside, even one level down) and imports it exactly as if the zip had survived. On the desktop app, **File → Open Project Folder** pointed at such a folder does the same. Template folders keep their template behavior — the flag inside the file decides, not the name.

This is the fastest way to bring in a backup, a project a collaborator emailed you, or one of the sample projects shipped with ASAPS.

## The Big Picture: Systems, Not Scripts

Before we dive deeper, let's establish the mental models that will serve you well.

### You're Building Possibility Spaces

Traditional narratives are like rivers—they flow from beginning to end along a predetermined path. Interactive digital narratives are more like deltas, forests, or even ecosystems—they contain many possible paths, and the interactor determines which one gets traversed.

```
         [Choice A] → [Outcome A]
        /                        \
[Start] → [Choice B] → [Outcome B] → [Ending]
        \                        /
         [Choice C] → [Outcome C]
```

In ASAPS Modern, you see this structure in the **Flowchart view**. Each box is a "beat" (a potential moment in the experience), and the lines between them are "connections" (possible transitions).

Key insight: **You're not scripting what happens. You're defining what CAN happen.** The interactor's choices determine what actually occurs in any given session.

### Beats: The Building Blocks of Your System

Every potential moment in your experience is a **beat**. Beats come in two flavors:

**Visible Beats** - What the interactor encounters:
- Text screens, dialog choices, videos, title cards, etc.
- These are the "surface" of your system

**Logic Beats** - The machinery beneath:
- Setting variables, checking conditions, randomizing outcomes, etc.
- These create the dynamic, responsive behavior

The interactor never sees logic beats directly, but they're what make your system intelligent. They let you track whether the interactor found the key before trying the locked door, or whether their relationship with a character has deteriorated.

### State: Your System's Memory

Your system has memory, called **state**. This includes:

- **Variables** - Named values — true/false flags (hasKey, metWizard), numbers or text — each starting at the value you give it in [Story Data](#story-data)
- **Counters** - Numbers (gold, health, reputation)
- **Inventory** - Items characters carry
- **History** - Which beats have been visited

Logic beats read and write state. Visible beats can respond to state, customizing what they show. This is how a character might say "Good to see you again!" if you've met before, or "Who are you?" if you haven't.

**This is the heart of system building**: creating responsive structures where actions have consequences and the experience adapts to what the interactor does.

---

# Part 2: The Interface

Let's take a tour of your system-building workspace. Don't worry about memorizing everything—you'll learn by doing. This is just a map so you don't get lost.

## The Header Bar

The header spans the top of the screen in two rows. (It used to take three; since v0.9.146 the AI, version-control, voice, speech-input and language buttons share the title row, which leaves more of the screen for your story.)

**Row 1 -- Title, AI, Voices and Language:**
The ASAPS logo, version number (displayed as `v{version}.{buildNumber}`, e.g., v0.9.64.115), and a large text field where you can type or edit your project's title directly. Next to the title you'll see a small **layout-mode pill** — green *Responsive layout* or amber *Fixed canvas* — that reflects the project's authoring contract. Click it to jump to **Project Settings ▸ Project ▸ Layout Mode**, where you can switch (with a one-shot migrator preview). See [Responsive vs Fixed Layout](#responsive-vs-fixed-layout) for what the two modes actually mean.

When you've made changes that haven't been saved yet, an amber **● Unsaved** pill appears immediately to the right of the layout pill — a friendly nudge so you don't have to glance down at the Save button to know where you stand. This pill is the one place that says so; next to the **Save** button you only see **Saving…** while a save is running, or a message if a save didn't work.

The right side of the same row holds:

| Button | What it Does |
|--------|--------------|
| **AI** | Dropdown: Ideate with Ideator, Design with Co-Designer, Generate Story, AI changes, Create Beat from Description, Configure AI. Not there? It is hidden when **Show AI features** is off in App Preferences — see [Working without AI](#working-without-ai) |
| **VCS Status** | Git status, next to the AI button (only visible for directory projects under version control) |
| **TTS** | Text-to-Speech toggle and configuration (speaker icon: teal while reading aloud is on, grey and crossed out while it is off) |
| **STT** | Speech-to-Text toggle and configuration (microphone icon: rose while voice input is on, grey and crossed out while it is off) |
| **Source (English)** | Language selector for translations (far right) |

On a narrow window these buttons wrap onto a line of their own below the title, and their menus still open inside the window.

**Row 2 -- Main Controls:** (On a narrower window, around 1280 pixels wide, this row wraps: the right-hand group moves onto its own line below the left-hand one, so Debug and Preview are always reachable.)

| Left Side | What it Does |
|-----------|--------------|
| **📁 Projects** | Single button (folder icon). Click to drop down the current project, your most recent projects, and **Browse all projects…** (which opens the full Project Browser). Dropdown is for *switching* — creation lives on the + New button next door. |
| **+ New** | Direct create-project entry. Opens a compact picker with four cards (Empty project / Build from a prompt / Co-write with AI / Start from a template). Guarded by an unsaved-changes prompt so you don't lose work in flight. |
| **Undo/Redo** | Fix mistakes (Ctrl/Cmd+Z works too!) |
| **Save** | Save your project. The button turns green and reads **Saved** right after a save |
| **Open** | Dropdown: open ASAPS project files (`.asaps` / `.asapst` / zip — added to your projects and opened), merge a story into the current project, or *import from other formats* (ASML XML, Twine HTML — genuine conversions) |
| **Export** | Dropdown, organised by what the recipient does: **Publish for players** (a playable standalone HTML story), **Share for editing** (the complete project as one `.asaps` file — ASML 2.0, JSON, native — or a template `.asapst`), and a **Legacy** group for ASML 1.0 XML (frozen serialization; newer features are not included) |
| **Tools** | Dropdown: App Preferences… (settings for this computer, light or dark and the reading font among them), User Guide (opens this guide in your browser), Change with AI, Merge DialogTrees, Recently deleted beats… |

| Right Side | What it Does |
|------------|--------------|
| **Find & Change** | Find & replace, and AI bulk changes (Ctrl/Cmd+F) — see [Find & Change](#find-and-change) |
| **Characters** | Create and manage your cast, the story's list of [items](#project-items) and its [roles](#roles) |
| **Story Data** | The story's variables and counters, and the beats that set and test them — see [Story Data](#story-data) |
| **Assets** | Manage images, sounds, videos, fonts |
| **Project Settings** | Everything that travels with this project — stage, fonts, colours, HUDs (⌘/Ctrl+,). Where this guide says **Project Settings ▸ …**, it means this window — see [Project Settings](#global-settings) |
| **Debug** | Testing and troubleshooting tools |
| **Preview** | Test your system (green button; it reads **Preview Open** while the Preview Window is open) |

Only **Save** and **Preview** are filled with colour. The other buttons on the right are plain white with a small coloured icon, so look for their names.

<a id="dark-mode"></a>
**Light or dark.** Prefer a dark screen, or working late? Open **Tools → App Preferences…** and pick **Appearance: Light**, **Dark** or **As the system** (which follows your computer's own setting, also when it changes during the day). Every open ASAPS window switches at once, the Preview included. Your story keeps its own colours: the stage in the Visual Editor and in the Preview looks the same in both modes, so what you see is what your players get. Appearance is a setting of this computer, not of the project.

![The builder in dark mode: dark panels, menus and Properties around the Visual Editor, while the story's stage in the middle keeps its own colours](images/107-dark-mode-visual-editor.png)
*Dark mode darkens the builder around your story; the stage keeps the story's own colours.*

<a id="reading-font"></a>
**A font that's easier to read.** Letters that swim or swap places? In **Tools → App Preferences…**, just below Appearance, **Reading font** puts the builder's own screens — menus, panels, Properties, the flowchart — in one of three free fonts made for easier reading:

| Reading font | What it's like |
|---|---|
| **Lexend** | Plain, evenly spaced letters. |
| **Atkinson Hyperlegible** | Letters hard to confuse: I, l, 1, O, 0. |
| **OpenDyslexic** | Weighted bottoms keep b, d, p, q apart. |

Research hasn't found one font that's best for every reader with dyslexia — people differ — so try them and keep the one that feels easiest, or go back to **Standard**. Like Appearance, it's a setting of this computer, and every open ASAPS window follows it at once. It doesn't change your story: the stage in the Visual Editor and in the Preview keeps the story's fonts. To give your *players* one of these fonts, choose it in [Project Settings ▸ Look ▸ Fonts](#story-fonts).

## The Left Sidebar: Beat List

This is your system's table of contents. Every beat you create appears here.

**Key Features:**
- **Search Box** - Filter beats by name (useful when you have dozens!)
- **Add Cluster** - Organize related beats into folders
- **Beat List** - All your beats, draggable for reordering. Under each beat's name is its type in plain words (*Info Text*, *Dialog Tree*); search results add the beat's id (*Info Text · beat_1*)
- **Fold it away** - The **‹** button next to *Story Beats* folds the panel into a narrow strip of beat icons, so the flowchart gets the room. Click an icon to select that beat, or **›** to unfold the panel again

**Pro Tip:** Drag beats into clusters to keep things organized. A mystery might have clusters for "Act 1," "Investigation Scenes," "Suspect Interrogations," and "Endings."

## The Center: Canvas Views

This is where system building happens. The tabs above the canvas switch between three views: **Flowchart** (the structure), **Visual Editor** (how one beat looks; the tab appears when a visual beat is selected) and **Script** (all the words). Each one shows the same story, so a change in one is there in the others at once.

### Flowchart View (The Bird's Eye)

See your entire system structure as a graph. Beats appear as boxes, connections as arrows. This view is great for:
- Understanding overall structure
- Spotting dead ends and unreachable beats
- Reorganizing the possibility space
- Dragging in new beats from the palette
- Wiring beats together by [drawing links](#drawing-links)

![Flowchart View](images/01-main-interface.png)
*The Flowchart view shows your system's structure*

<a id="reading-the-arrows"></a>
**Reading the arrows.** Every way a player can leave a beat is drawn, and the line tells you what kind of link it is:

- **Solid grey** — an ordinary link or choice. A choice that only appears under certain conditions draws its conditions on the edge (dashed violet).
- **Green "True" and red "False"** — the two branches of a Condition Check.
- **Dashed red "Timer Target"** — where a Set Timer leads when its time runs out.
- **A colour per kind of beat** — a Pick Prop's props are green, a Dialog Tree's exits blue (all of them, also the ones from nested replies), Hypertext links cyan, and a Movement Choice's links dashed orange.
- **Dashed amber "requires: …"** — the way out a beat's requirement sends the player when it isn't met, with the start of its explanation. **Dashed purple "QR"** — a jump a scanned QR code can make.
- **Dashed teal "↺ Restart"** — where an End Screen's or AI Summary's **Play Again** button leads. Story state is reset along a restart link (if the beat's reset options say so), so it is treated as a fresh start, not a way on. The debug tools and the "Start as if…" presets count the end screen as an ending; they follow the Replay only to find what a second run can reach, and keep those paths apart (see [Path Analysis](#path-analysis)).
- **Dashed green "after N s"** — a beat's *default target*, drawn only when it can actually fire: on a timed auto-advance, or as **"default"** when it is the beat's only exit. A default target that could never act is not drawn.
- **Links a beat derives from one of its settings** — a keypad's **"Wrong code"**, an AI Condition's **"Fallback"**, an AR Scene's **"Skip / no anchor"** — appear as links like any other, even though you set them as fields in the Inspector.
- **Random Target branches** are labelled *Random 1*, *Random 2*… with their weight when it isn't 1 (for example *Random 2 (×3)*).

Each link is drawn once. When several choices (or props, or dialog exits) lead to the same beat, they share one line, labelled with the first one and how many more it stands for: *Mara (+1)*.

**Where does this beat lead?** In a busy flowchart, rest the pointer on a beat: its outgoing links are drawn thicker, on top, with bold labels, and every other link fades. Move the pointer away and everything goes back. Only the drawing changes, nothing in your story. (To see the links coming *in* to a beat, look at **Reached from** in the [Properties panel](#reached-from).)

**Who plays a role.** A beat that decides who plays a [role](#roles) — a Choose Your Character beat, or a choice with a **Cast Role** effect — carries a small **🎭 @role** badge (for example *🎭 @confidant*), so you can see at a glance where the story casts its people.

<a id="flowchart-start-mark"></a>
**Where the story starts.** Each box shows the beat's name and, under it, its type in plain words (*Title Screen*, *Multi Choice*). The beat your story starts at carries a green **▶ Start** tab on its top-left corner. To start somewhere else, right-click a beat and choose **Start the story here**; on the start beat itself the menu says *The story starts here*. It is the same setting as **Story starts at** in [Project Settings ▸ Project](#global-settings), it applies to the Preview and to exported stories, and it is one Undo step.

The small count strip above the canvas (**Beats · Clusters · Connections**) counts exactly these arrows: one per line the flowchart draws, restart links included. Two lines between the same two beats (a Condition Check's *If true* and *If false* leading to one beat) count as two; several choices that share one line count as one.

<a id="drawing-links"></a>
**Drawing a link.** You can wire beats right in the flowchart. Every beat has a small dot on its right edge: press on it, drag, and let go anywhere on the beat that should come next (or on a line inside an expanded Dialog Tree). You don't have to aim: the whole box counts, whatever lies on top of it, and close to a beat is enough (between two, the nearer one gets the link). While you drag, the beat the link will land on gets a blue outline, so you see the target before you let go.

- **A beat with one way on** — an Info Text, a Title Screen, a Duration Screen and the other single-link beats — is linked at once. If it already led somewhere, the new link replaces the old one; any effects you put on that link stay.
- **A beat with several ways on** asks which one. A small menu opens where you dropped the link — *"Link from Three ways of seeing to Leaving — which one?"* — listing the beat's outputs: its choices (numbered, with their text), a Condition Check's *If true* / *If false*, a timer's *Continue* / *When time runs out*, a keypad's *Right code* / *Too many tries*, a Dialog Tree's lines without a reply. Outputs that aren't linked yet come first, marked *not linked yet*; linked ones show where they lead now, and picking one moves it to the new beat. Use the mouse, or the arrow keys and **Enter**; **Escape** (or a click elsewhere) closes the menu without changing anything.
- **Let go over empty space** (no beat outlined) and ASAPS asks where the link should go. A menu opens right there — *"Link from Three ways of seeing to…"* — with three things to pick from:
  - **New beat ▸** opens a list of beat types: the palette's common ones first, then all the others by name. Pick one and the new beat is made where you dropped the link (inside a cluster, if you dropped it on an open one) and linked.
  - **Or link to a beat: type its name…** is a search field with your story's beats under it, handy when the beat you mean is out of sight. Typing narrows the list, and **Enter** takes the first beat found.
  - **Cancel** (or **Escape**, or a click elsewhere) leaves everything as it was.

  With the keyboard: the arrow keys move through the menu, **→** or **Enter** on *New beat* opens the types, **←** or **Escape** closes them again. If the beat you drag from has several ways on, ASAPS then asks which one, just as it does when you drop on a beat. (Cancel at that point and a new beat you just made stays where it is, not linked yet.) A link let go outside the flowchart (over a side panel, say) does nothing, and neither does one let go right where you picked it up.
- **Every drawn link is one Undo step** (a link to a new beat is two: Undo takes the link back first, then the new beat), and the Properties panel shows it straight away, exactly as if you had picked the target there.
- A few beat types keep their links in the Properties panel only: AI Condition categories, AR Scene anchors and AI Dialog Tree exits. Drag from one of those and ASAPS tells you so. A beat with nothing to link yet (a Multi Choice without choices, say) asks you to add a choice first.

![A link from "The case" let go over empty space: a menu with New beat (its list of beat types open beside it), a search field, the story's beats and Cancel](images/114-link-drop-menu.png)
*A link let go over empty space. **New beat** opens the list of beat types; below it, the story's beats to link to, with a search field.*

![Dragging a link from the Multi Choice "Three ways of seeing" onto "Leaving": a menu asks which of the four choices the link is for, each showing where it leads now](images/97-draw-link-menu.png)
*Drop a link from a beat with several choices and ASAPS asks which choice it is for. Each row shows where that choice leads now.*

**More room for the graph.** The zoom buttons in the flowchart's bottom-left corner end with a button that hides the **overview map** (the small map of the whole graph in the bottom-right corner) and brings it back. Together with folding away [Story Beats](#the-left-sidebar-beat-list) and the Beat Types palette, a big story can have most of the screen. ASAPS remembers these choices on this computer.

![A restart link in the flowchart: the End Screen's dashed teal ↺ Restart arrow leads back to the Title Screen](images/73-restart-link-flowchart.png)
*The End Screen's Restart button leads back to the Title Screen — drawn as a dashed teal **↺ Restart** link, next to the ordinary grey links.*

<a id="flowchart-multi-select"></a>
**Working with several beats at once.** Hold **Shift** and drag across empty canvas to draw a selection box, or **Ctrl/Cmd-click** beats to add them to the selection (click one again to take it out). Whatever you do next applies to the whole group:

- **Copy and paste** — **Ctrl/Cmd + C** (or right-click a selected beat → **Copy**) copies every selected beat. **Ctrl/Cmd + V** pastes the group in the middle of the flowchart, or right-click empty canvas → **Paste Beat** to drop it right there. The copies keep their arrangement, and links between the copied beats point to the copies, so a little scene you copy arrives already wired.
- **Duplicate** — **Ctrl/Cmd + D**, or right-click → **Duplicate N beats**.
- **Delete** — **Delete** (or right-click → **Delete N beats**) removes them all. From three beats on, or when links from other beats would break, ASAPS asks first and names them, how many of each kind, and how many lie outside the part of the flowchart you can see, so a selection you forgot about can't go unnoticed. **Undo** brings everything back.

A paste is a single Undo step, however many beats it brought in. Clicking beats in the flowchart doesn't move the view, so the next beat you meant to Ctrl/Cmd-click is still where you saw it.

<a id="recently-deleted-beats"></a>
**Recently deleted beats.** Beats you deleted stay on your computer for 30 days, whatever removed them: the Delete key, the Inspector's **Delete Beat**, an Undo, an AI change, or an [update from a copy](#update-from-copy). Even when Undo can no longer reach them, **Tools → Recently deleted beats…** lists them by when they went and what removed them (for example *Backspace key in the flowchart: 11 selected beats*). Tick the ones you want and click **Bring back**. They return as they were when last saved, under their own IDs, so links that still point at them work again. Bringing them back is one Undo step. The list belongs to this computer: a teammate's deletions are on theirs.

### Visual Editor (The Close-Up)

Design what a specific beat looks like on screen. Position characters, add backgrounds, place text boxes. This view is for:
- Setting backgrounds
- Positioning characters
- Creating hotspots (clickable areas)
- Designing UI elements
- Giving one beat its own colours, text box and fonts ([This beat's look](#this-beats-look))

When a **translation language** is active, the Visual Editor overlays translated text on top of the source text, so you can see how your layout looks in different languages without leaving the editor.

![Visual Editor](images/06-visual-editor.png)
*The Visual Editor lets you design how beats appear*

<a id="script-view"></a>
### Script View (The Page)

Sometimes you just want to write. The **Script** tab puts all of your story's text on one page, like a manuscript, so you can read it through and change words without opening beats one by one.

**Reading order.** The page starts at your story's first beat and follows the links: each branch is read to its end before the next one begins, and beats that no link reaches come last. Each beat appears as a card with its name and type, and shows only the text you write for players — titles, Info Text, questions, choices (the label players read), Dialog Tree lines, the words on a [Free Layout](#free-layout)'s text boxes and buttons, hotspot labels, an AI Conversation's opening line, credits. Matching keywords and AI prompts are left out: they're instructions, not prose.

**Dialog Trees read like a script.** Every line names who says it, and the player's answers are marked *→ Reply*. Replies are indented only where a line has more than one, so a long back-and-forth stays flat and readable; a *Then another character speaks* step simply shows the next line. In a very deep conversation the indent stops growing after six branchings, and the line's label shows how many branchings deep it is instead (for example *7 ›*).

**Write in place.** Click any text and type. A field is saved when you leave it, and each saved field is one Undo step, made exactly as if you had typed it in the Properties panel. Changed your mind while typing? **Escape** puts back what was there.

**Finding your way.**
- **Show** — *The whole story*, or just one cluster.
- **Beats without text** — tick it to list logic beats and other beats with nothing to read (they're hidden by default).
- The count on the right (for example *25 beats · 1,224 words*) covers what is shown.
- Click a beat's name to select it, for example to open it in the Properties panel. Select a beat somewhere else and the Script view scrolls to it.

![The Script view: "Show: The whole story", the "Beats without text" checkbox, the beat and word count, and the Save as Markdown / Update from Markdown buttons above two Dialog Tree beats. Grandma's lines are labelled with her name, and the player's two replies are marked → Reply](images/96-script-view.png)
*The Script view. Grandma's lines carry her name; the player's two possible answers are marked → Reply.*

<a id="script-markdown"></a>
#### Writing elsewhere: Save as Markdown / Update from Markdown

Prefer Obsidian, Google Docs, or your favourite text editor? Take the text with you and bring it back.

1. In the Script view, choose what to take (the whole story or one cluster) and click **Save as Markdown**. ASAPS saves a `.md` file named after your story.
2. Write in any editor. Change words freely, but leave the headings and the bold labels as they are.
3. Back in ASAPS, click **Update from Markdown…** and pick the file. A review lists every text that would change, the old version struck through with the new one below it. Click **Update N texts** to apply them, or **Cancel**.

The whole update is **one Undo step**, so if the result isn't what you wanted, Ctrl/Cmd+Z takes all of it back.

**What the file looks like.** Under the story's title, a hidden comment names the project. Each beat is a `##` heading with its id in a hidden comment (Obsidian's reading view doesn't show them), followed by its fields:

```markdown
# Red: A Modern Tale
<!-- asaps-project:… -->

## Choose Your Path
<!-- asaps:beat_choice_path -->

**Question:** What matters more right now?

**Choice 1:** Visit Grandma (family comes first)
```

A beat whose only text is its Text is written as plain paragraphs, without a label. Dialog Tree branches are nested quotes (`>`, one per branching level), because indented text would turn into code blocks in Markdown. ASAPS's own `**bold**`, `*italic*` and `\*` (a literal asterisk) are Markdown already and come through unchanged. A text line that would look like a heading, quote or label gets a backslash in front, which is taken off again on the way back.

**What Update from Markdown will and won't do.**
- It finds each beat by the id in its comment. If an editor dropped the comments (copying through Google Docs can), it finds the beat by its name instead, as long as no other beat has the same name.
- It only changes **text that's already in the story**. A beat whose lines no longer match — you added or removed a choice or a dialog line, or renamed a label — is listed under **Left as they are** and not touched; make those changes in the editor. Headings for beats the story doesn't have are listed under **Not in this story**: new beats aren't made from Markdown.
- It only reads a file back into **the project it came from**. Beat ids such as `beat_5` repeat from project to project, so a file saved from another project is refused rather than changing the wrong beats.
- If nothing changed, the review says so and there's nothing to apply.

> **Tip for groups:** one person can export a cluster, the team edits it together in a shared document, and the final text comes back in one reviewed step — while the structure stays safely in ASAPS.

## The Right Sidebar: Inspector

When you select a beat, the Inspector shows everything about it:

- **Name & Type** - What this beat is called and what kind it is
- **Speaker** - For beats with dialog or narration, the [Character combobox](#character-combobox) lets you pick a defined Character, type a free-text name, or leave it blank for the narrator
- **Content** - The beat's main content (text, choices, etc.)
- **Background Sound** - A sound that starts with the beat
- **Connections** - Where the experience can go next
- **Show Advanced Options** - At the bottom of the panel: effects, pacing, auto-advance and other settings you won't need every day

The Inspector changes based on what you've selected. Select a Dialog Tree and you'll see choice options. Select a Video Beat and you'll see playback settings.

Right under the **Properties** heading is the beat's type in plain words and its id, for example *Info Text · beat_1*. The id is what links, QR codes and the Debug tools call the beat; you rarely need to type it.

<a id="reached-from"></a>
**Reached from: the way in.** Under the beat's type and ID, **Reached from:** lists every beat that links here, one button each, with the link's words next to it (a choice's text, or *auto-advance* for a timer). Click a button to jump to that beat and edit the link there. A beat reached from many places shows six and a **+N more** button for the rest; a beat nothing links to yet says *no links yet*. Unless it's your story's first beat, that is a quick way to spot a scene players can't reach.

![The top of the Properties panel for the Multi Choice "On the stairs" (beat_confide): Reached from lists Halfway three times, once for each of its choices](images/104-properties-reached-from.png)
*"On the stairs" is reached from one beat, "Halfway", by each of its three choices.*

**Need more room to write?** The small expand button next to the **Properties** heading makes the panel wide (60 % of the window); click it again to make it narrow. Dragging the panel's edge also works, and leaves the wide setting from the width you dragged it to. ASAPS remembers wide or narrow on this computer.

![The top of the Properties panel: the Properties heading with the expand button on the right, the beat's type and ID, and the Change type… menu](images/98-properties-header-wide-change-type.png)
*The expand button widens the panel; **Change type…** turns the beat into another kind of beat.*

<a id="change-beat-type"></a>
**Change type… — turn a beat into another kind of beat.** Started with an Info Text and realised it should be a choice? Under the Properties heading, next to the beat's type and ID, the **Change type…** menu turns the beat into another type without rebuilding it. It works between **Info Text**, **Explanation**, **Duration Screen**, **End Screen**, **Multi Choice**, **Movement Choice**, **Pick Prop**, **Dialog Tree** and **Free Layout**.

- **What stays:** the beat's ID — so every link *to* it keeps working — and its name, place in the flowchart, cluster, speaker, background, sound, notes, and every setting both types have.
- **Between text beats** (Info Text, Explanation, Duration Screen, End Screen) the text and the onward link stay, effects included.
- **Between choice beats** (Multi Choice, Movement Choice, Pick Prop) every choice comes along with its target, effects, conditions and sound.
- **Text beat → choice beat:** the text becomes the question, and its link becomes the first choice (*Continue*). **Choice beat → text beat:** the question becomes the text, and the first choice's link becomes the beat's link.
- **Dialog Tree:** its first line becomes the text or question, and its replies the choices — and the other way round.
- **Into a [Free Layout](#free-layout):** ASAPS lays the screen out for you: a text box with the text or question across the stage, and a button for each choice at its foot (a text beat's link becomes one button, worded like the beat's button). Then open the Visual Editor and move things where you want them. **Out of a Free Layout:** its first text box becomes the text or question, and its buttons become the choices (or, for a text beat, the link). Any further text boxes can't come along, and the notice says so.

The change is **one Undo step**. The notice that confirms it (*"Hallway 3" is now Multi Choice · Undo*) also names anything the new type couldn't keep: the other choices when a choice beat becomes a text beat, the deeper part of a conversation, the Visual Editor layout when the kind of beat changes, or settings the new type doesn't have (only ones you had actually set). If you don't like what you see, Undo brings it all back.

Many fields carry a short grey note underneath that says what the setting does, and some empty text fields show an example of what to type. When a setting is new to you, that note is a good first stop. (Since v0.9.158 most of these notes are written in plain words for authors, so some read differently than before.)

**Background Sound.** Every beat has a **Background Sound** field: a sound or music that starts with the beat and loops until the player leaves it. **Add Background Sound** picks one, **Change** picks another, **✕** removes it. If the field says **Missing sound** (in amber), the sound is no longer in the project and players hear nothing here. **Change** picks one for this beat only; to put a sound back on every beat that used the lost one, click **open the Asset Manager** in the line underneath (see [Swapping a Sound or Picture Everywhere](#replace-asset)).

![The Properties panel of an Info Text beat called Boarding. Its Background Sound field reads Missing sound in amber, with a Change button and a red ✕ beside it. The line underneath says the sound is no longer in the project and players hear nothing here, and ends in an open the Asset Manager link.](images/115-missing-sound.png)
*A beat whose sound is gone: the field says Missing sound, and the line underneath links to the Asset Manager.*

**Preview as.** When the selected beat refers to a [role](#roles) — a speaker such as *@ The confidant*, or text like `${@confidant.name}` — a small **Preview as** bar appears at the top of the Inspector with one picker per role. It only changes what the Visual Editor shows while you write (and who the Preview starts with); the story itself is untouched.

<a id="beat-picker"></a>
**Links are always picked, never typed — and you can search.** Every setting that names another beat — a link's or choice's target, an AI Summary's *Restart at*, a Set Timer's expiry target, a Keypad's *Fail Target Beat*, an AR Scene's *Fallback beat*, an AI Condition's *Fallback Target*, a Dialog Tree line's next line, Hyper Text links, conditions and requirements, **Project Settings ▸ Project ▸ Story starts at**, the export's start beat — uses the same searchable beat picker. (Or skip the picker entirely and [draw the link in the flowchart](#drawing-links).)

- Click the picker (or just start typing on it) and a search field opens. Type a few words: every word has to appear in the beat's name, ID or type, so *hall multi* finds the Multi Choice called *Hallway 3*. Beats with the same name are easy to tell apart, because each row shows the beat's type.
- **Arrow keys** move through the list, **Enter** picks, **Escape** closes without changing anything.
- In a project with more than ten beats, the five beats you picked most recently are listed first under **Picked recently** while the search is empty.
- If a stored beat has since been deleted, the picker shows it as *(missing beat)* so you can spot and fix it.

![The beat picker open on an Info Text's Target Beat: "grandma dialog" typed in the search field, and three Dialog Tree beats listed, each with its type on the right](images/99-beat-picker-search.png)
*Type a few words to narrow the list; each row shows the beat's type.*

**Effects on a single link.** On a beat with one way on (an Info Text, a Title Screen…), the **Connections** section has a small **When the player continues (optional)** box under the target. Effects you add there — start a counter, record which route was taken, nudge a feeling — run as the player leaves the beat by that link. It's the same effect editor that choices use.

**Default target and Auto-Advance.** Under **Show Advanced Options**, the beat types that can auto-advance (Title Screen, Info Text, Dialog Tree, Movement Choice, Pick Prop, Hyper Text, Input Text, Video, Free Layout) offer **Auto-Advance Settings**: pick a **Default Target Beat** and an **Auto-Advance Delay (seconds)**, and the beat moves on by itself after that time if the player hasn't. On beat types that never auto-advance the section only appears when a default target is already stored, and says what it does there: it is used only when the beat has no other link.

![The Properties panel on the right, for the Dialog Tree "The argument" selected in the beat list](images/05-inspector-panel.png)
*The Inspector panel shows properties of the selected beat. The Speaker section uses a unified [Character combobox](#character-combobox) — pick a defined Character, type a free-text name, or leave blank for the narrator. The Dialog Tree Editor opens inline on dialog beats; click it to author choices, per-node speakers, and choice effects.*

## The Beat Palette (Right Side)

Your beat shopping catalog, docked to the right edge of the flowchart. Drag any beat type onto the canvas to add it to your system. Click the collapse arrow to hide it when you need more canvas space; the folded strip still shows an icon for every beat type.

**The ten beats most stories are made of come first.** The palette opens with a short list: **Title Screen**, **Info Text**, **Multi Choice**, **Dialog Tree**, **Free Layout**, **Movement Choice**, **Duration Screen**, **End Screen**, **Condition Check** and **Set Variable/Counter**. You can build a whole story from these. When you need something more, click **All beat types (36)** below them to open the full list; click it again to go back to the short one. ASAPS remembers your choice on this computer. (The number counts the beat types you can add; with **Show AI features** off it is smaller.)

![The Beat Types palette: Title Screen, Info Text, Multi Choice, Dialog Tree, Free Layout, Movement Choice, Duration Screen, End Screen, Condition Check and Set Variable/Counter, then the link "All beat types (36)"](images/105-beat-types-palette.png)
*The short list, with the full list one click away.*

The full list is organized into four top-level groups, each split into smaller sub-groups so you can scan for what you need. (When this guide says a beat is in, say, the palette's **Multi Choice → Spatial** group, it means this full list.)

- **Single Choice** — beats where the interactor reads, watches, or inputs something and then continues forward on a single path. Includes a **Display** sub-group (Title Screen, Info Text, AI Info Text, AI Summary, Online Content, **Web View**, End Screen) and an **Input** sub-group (Input Text, **Input Image**, Keypad, **QR Scan**, **AR Scene**).
- **Multi Choice** — beats where the interactor picks one of several paths. Includes **Buttons** (Multi Choice, **Choose Your Character**, Dialog Tree, AI Dialog Tree, Pick Prop, **Free Layout**), **Input** (AI Conversation), **Spatial** (Movement Choice, 360 Panorama, GPS Location, Indoor Location), and **In-text** (Hyper Text).
- **Timed** — beats that auto-advance after a duration with no user input required (Duration Screen, AI Duration Screen, Video Beat).
- **Logic** — invisible beats that branch or mutate state behind the scenes (Condition Check, AI Condition, Set Variable/Counter, Inventory Management, Random Target, **Set GPS Location**, Set Timer, Update Affect).

AI-powered variants sit immediately after their non-AI sibling so they're easy to find, marked with a small **AI** tag. (With **Show AI features** off in App Preferences, they're left out of the palette; see [Working without AI](#working-without-ai).) The device-aware beats — **QR Scan**, **AR Scene**, and **Web View** — are regular, fully supported beats: each one has been through a full hands-on verification round on real hardware (they graduated from their earlier experimental phase in v0.9.84–v0.9.85, and no beat on the palette carries an experimental flag anymore). They're documented in detail in [Part 3](#part-3-understanding-beats).

We'll explore every beat type in detail in [Part 3](#part-3-understanding-beats).

---

# Part 3: Understanding Beats

Beats are the atoms of your narrative system. Master them, and you can build anything.

## Visible Beats: What the Interactor Encounters

These are the beats the interactor sees and engages with directly.

### Title Screen

**Purpose:** The entrance to your experience.

Every IDN needs a title card. This beat displays:
- Title (big and bold)
- Subtitle (optional)
- Creator credit
- A "Start" button to begin

**When to Use:** Start your experience with a Title Screen. It sets the mood and gives interactors a moment to prepare.

**Pro Tip:** The title screen uses your visual editor settings—add a background image that captures your experience's essence!

---

### Info Text

**Purpose:** Deliver narrative text with a simple continue option.

This is your workhorse for narration. Write descriptive text, the interactor reads it, clicks "Continue," and moves on.

**Key Settings:**
- **Text** - Your narrative content
- **Button Text** - What the continue button says ("Continue...", "What next?", "Onward!")

**Formatting your text:** Narrative text fields support a small set of
formatting marks — write them inline or select text and use the **B** / *I* /
~~S~~ / **H** buttons above the field:

| You type | The player sees |
|----------|-----------------|
| `**text**` | **bold** |
| `*text*` | *italic* |
| `~~text~~` | ~~strikethrough~~ |
| `==text==` | highlighted |
| `\*` | a plain asterisk: `5 \* 3` shows 5 * 3 |

**Showing a marker character itself:** put a backslash in front of it —
`\*`, `\_`, `\~`, `\=` — and it shows as typed instead of starting
formatting; `\\` shows one backslash. (`\n` still means a line break.)
Forgot which? Hover the small `\* = *` hint at the end of the formatting bar.

This works in body text, end-screen messages, input prompts, chat
bubbles and choice buttons. Hyper Text bodies stay plain so link words
always match exactly. If you translate your story, the markers carry over — the words
inside them get translated, the marks stay.

**Showing state in text:** write `${name}` to show the current value of a story variable *or* a counter — *"You have ${gold} coins left"*, *"It is ${Clock}"*. (The older forms `$name$` and `{name}` work too; when a variable and a counter share a name, the variable wins.)

**When to Use:** Scene descriptions, internal monologue, time jumps, exposition.

**Example:**
```
The forest grew darker with each step.
Elena pulled her cloak tighter, wishing she'd
listened to the old woman's warning.
[Button: "Press deeper into the woods"]
```

### Explanation

**Purpose:** Teach the interactor what the readouts on screen actually mean.

A story with a timer, a countdown, character meters and an inventory panel is showing the interactor four things they've never seen before. This beat labels them — drawing a short caption beside each HUD that's *currently on screen*, then waiting for a "Got it".

The captions are drawn over the **real** HUD positions, worked out at that moment. Move a HUD to a different corner, add a second character's meters so the stack re-packs, and the callouts follow. This is the reason to use the beat rather than writing "your trust meter is in the top left" into an Info Text — that sentence goes stale the first time you rearrange anything, and silently.

**Key Settings:**
- **Text** - Intro line in the beat's own text box (default: *"Here's what you'll see on screen."*)
- **Button Text** - The acknowledge button (default: *"Got it"*)
- **Callout captions** - One optional field per HUD kind: **Timer**, **Countdown**, **Counters**, **Inventory**, **Mood**. Leave any blank and a sensible built-in caption is used — *"How long you have left"*, *"A character's values as they change"*, and so on. Write your own when the story's language matters ("Hours until the tide turns").

**Only HUDs that are actually visible get a callout.** You don't need to prune the captions to match a given beat — a caption for a HUD that isn't on screen is simply not drawn. The same beat can therefore sit in several stories, or early and late in one story, and explain whatever happens to be showing.

**When to Use:** Right after the first beat that turns a HUD on. Not the title screen — screen HUDs are hidden there by default, so there'd be nothing to point at.

#### Explaining without a separate beat

Every visible beat also carries an **Explain HUDs on entry** checkbox (Inspector → *Explanation*). Tick it and the callouts appear over that beat when it's first reached, with the beat held inert until the interactor acknowledges — they can't click a choice past the explanation. It's remembered for the playthrough, so revisiting the beat doesn't re-explain.

Use the checkbox when the explanation belongs *on* a real story beat — the first scene where trust starts to matter. Use the standalone beat when you want a deliberate pause with its own wording.

> **A note on scope.** This system explains **HUDs** — the ambient readouts round the edge of the screen that carry no label of their own. It deliberately doesn't annotate buttons, choices or input fields: those already say what they are, and you can explain them far better in the story's own voice than a floating callout can.

---

### Dialog Tree

**Purpose:** Branching conversations and multiple-choice decisions. This is where your system becomes truly interactive.

This is where interactivity shines. Present text and multiple choices, each potentially leading to different outcomes.

**Key Settings:**
- **Main Text** - The prompt or situation
- **Dialog Elements** - The choices (add as many as needed)
- **Layout** - How the dialog appears. It is set in the Visual Editor, under **Dialog Settings** in the left panel, with the rest of how the beat looks:
  - *Stacked* or *Conversation* - Traditional visual novel style
  - *Chat — scrolling history* - Messaging app style
  - *Chat — single bubble* - One speech bubble at a time
- **Show character avatars** and **NPC Response Delay (seconds)** - Chat layouts only, also under **Dialog Settings** in the Visual Editor: portraits next to the bubbles, and how long the typing indicator shows before a character's line (1.5 seconds unless you change it)

The pacing settings below sit under **Show Advanced Options** at the bottom of the Inspector.
- **Choice Delay (seconds)** - Hold the choices back for a moment so the line gets read first
- **Lines without a reply move on** - How lines the player doesn't answer (another character speaking next, a farewell) move on: **when the player clicks Continue**, or **by themselves after reading time**. The two chat layouts (*Chat — scrolling history*, *Chat — single bubble*) move on by themselves unless you change it; every other layout waits for Continue
- **Players can skip ahead** - Only when lines move on by themselves. On by default: a **Continue** button lets the player move on early. Turn it off and those lines play at reading pace (see [Several characters before the player answers](#then-another-character-speaks) below)

![The Dialog Tree's advanced options in the Inspector: Choice Delay 0, and "Lines without a reply move on" set to "when the player clicks Continue", with the hint that chats move on by themselves unless you change it.](images/94-dialog-line-advance.png)
*In a Dialog Tree that isn't a chat, lines without a reply wait for Continue, so **Players can skip ahead** stays hidden. Switch to **by themselves after reading time** and it appears below.*

**Each Choice Can Have:**
- **Text** - What the option says
- **Target** - Which beat to go to
- **Conditions** - Only show this choice when the story state matches (see *Earned options* below)

**When to Use:** Conversations, decision points, anywhere the interactor needs options.

**Long conversations stay readable.** For a long scene, open the editor in a large window with the ⤢ button. The editor indents a conversation only where it branches: a line with a single reply continues straight down, so even a long back-and-forth stays full width. Lines with several replies indent their answers for the first few branching levels. Deeper ones keep that indent and show **Level N** with a violet line, so you can still tell where you are.

Two buttons at the top of the editor, next to **AI Generate**, save you the clicking:
- **Last reply** opens the conversation down to its deepest line and puts the cursor in the last player reply, so you can change where a long scene ends without opening every exchange.
- **Expand all** / **Collapse all** opens or closes every exchange at once.

<a id="dialog-as-text"></a>
**A conversation as text.** **Export text** (next to **Last reply**) saves the whole conversation as a `.txt` file named after the beat — readable on its own, handy for checking a scene, sharing it, or keeping a copy. **Import text** turns such a text back into a Dialog Tree: paste it or choose the file, check what ASAPS found (lines, replies, anything it couldn't place), name the beat and choose **Create beat**. It always becomes a **new** beat with the open beat's settings; the beat you imported into stays exactly as it was, so you can compare and keep the one you want.

The text looks like a script, two spaces per level:

```
Friend: I saw what happened at lunch.
  > Me too. I should have done something.  {courage +1}
    Friend: Then let's talk to Vic together.  -> Talk to Vic
  > It's none of my business.  {if courage < 2}
    Friend: Or would that just make things worse?
    then Teacher: Everything all right here?
```

- `Name: line` — a character speaks; `> reply` — the player answers, with the answer indented under it; `then Name: line` — the next line follows without a reply.
- `-> Beat name` — where it leads (`-> (start)` goes back to the start of this dialog).
- `{if …}` — a condition, e.g. `{if courage < 2}`, `{if var met_vic == true}`, `{if has key}`, `{if not visited Talk to Vic}`.
- `{…}` — an effect, e.g. `{courage +1}`, `{courage = 3}`, `{set met_vic = true}`, `{give key}`, `{take key (Billie)}`. Other conditions and effects are written in their stored form, `{if {…}}` and `{effect {…}}` — leave those as they are.

Speaker looks, emotions, reply sounds and visibility aren't part of the text (the file says so at the top); add them again after importing.

<a id="conditional-choices"></a>
**Earned options — choices that appear only when they've been earned.** Directly under a choice's **Target** in the Inspector sits a small **Show only if…** editor (the same one Movement Choice destinations, Pick Prop props, and hotspots carry). Add a condition there and the choice is *hidden* until every condition holds — an inventory **item** the player has (or lacks), a **variable** value, a **counter** comparison, a **visited beat** (visited or not yet visited), a **role** (who plays a [role](#roles) — offered once your project has roles), or a **feeling** — how a character feels toward the player (or another character): pick who feels it, the emotion (*trust*, *fear*, any name from your emotion palette; leave it empty to sum all feelings), whom it is toward, and a strength between −1 and 1 (0.3 is mild, 0.6 strong). Tick *since start* to test how much the feeling has *changed* rather than where it stands. This is the tool for the "Ask about the mysterious symbol" option that should only exist once the player has actually found the note. Two habits make it pay off:

- **Prefer a conditional choice over a duplicated menu.** One dialog with an accusation choice gated on *visited beat: the decisive clue* beats two near-identical dialogs (one with the accusation, one without) that drift apart the moment you edit one of them.
- **Let discoveries unlock options, not decide them.** Finding the clue should make the accusation *possible*; the player still chooses whether to make it. Gating hides options — it never forces an outcome.

The flowchart draws a choice's conditions on its edge, so you can see at a glance which paths are gated.

**Layout on responsive stages.** In a responsive project the *Visual Editor's* left panel adds a **Layout Template** for dialog beats — *Stacked (Visual Novel)*, *Conversation (side-by-side)*, *Chat - Scrollable History*, *Chat - Single Bubble*, or *Custom (drag-place)*. Conversation puts the NPC text on one side and the choices on the other; it needs genuine side-by-side room, so below roughly 640 px of usable width (a phone held upright) the same beat quietly falls back to the stacked flow — nothing to configure, and your choices and effects are untouched. Long NPC speeches scroll inside their card instead of running off the bottom of the stage (on a phone a long list of replies scrolls too: while part of it is out of sight below, its bottom edge fades and shows a round **▾**, and tapping that scrolls on), and a narrow corner HUD indents the text beside it rather than pushing everything down.

<a id="chat-window"></a>
**Where the chat appears.** In the two chat layouts the conversation fills the whole stage unless you say otherwise. Open the beat in the Visual Editor: the NPC text box is now labelled **Chat window** (*The conversation appears here*). Move and resize it like any other element, on the canvas or with its X, Y, Width and Height fields, and the chat appears in exactly that area when the story plays — say, in a narrow column on the right, so the background stays visible beside it. It's one undo step, like any other move. For a messenger look, pick a **Chat frame picture** under **Display** in the Visual Editor's left panel — a phone, say. It covers the whole stage, with the chat running inside the Chat window; the Visual Editor shows it see-through so you can fit the Chat window into the picture's screen. In the story, the picture and the chat grow and shrink together with the stage.

**Per-Node Speakers (Multi-Character Conversations):** Every NPC node in a Dialog Tree has its own **NPC Speaker** field — a [Character combobox](#character-combobox) that lets each line of dialog come from a different character. A wolf-and-grandmother scene can flow Granny → Wolf → Granny just by setting different linked characters per node. When a node's speaker is linked to a defined Character, the speaker label and portrait update everywhere automatically — no need to keep the names in sync by hand. If your project has [roles](#roles), they're pinned at the top of the list (*@ The confidant*): the line is then spoken by whoever plays that role. In the editor each speaker gets their own colour, in the order they first speak in the tree, so the lines of a scene are easy to tell apart.

<a id="then-another-character-speaks"></a>
**Several characters before the player answers.** Characters can also talk to each other: Granny speaks, the Wolf answers, and only then does the player choose. Under a line that has no player responses yet, click **Then another character speaks**. A new line appears directly below, marked *then*, already set to a different character (when your project has more than one), and you can chain as many lines as the scene needs. Only the last line of the chain takes player responses — add them there (a line followed only by [lines with conditions](#lines-that-depend) takes them too). While playing, the player moves from line to line with **Continue**, so an inner voice or a hard moment can be read at the player's own pace. In the two chat layouts the next speaker follows by itself after the reading time (plus any speech) instead: the lines appear as bubbles one after another, with no reply from the player in between, the typing indicator shows before each next speaker for the beat's **NPC Response Delay**, and a **Continue** button lets fast readers skip ahead. **Lines without a reply move on** under **Show Advanced Options** switches any Dialog Tree between the two. For a scene that moves on by itself and that the player should sit through until it is their turn (an argument they can only watch), also turn off **Players can skip ahead**: the Continue button goes away, also on a farewell line that ends the dialog, and the lines play at reading pace. To take a line out of the chain, use its ✕: everything after it goes with it, and if it was the only line that could follow, the line above waits for player responses again.

<a id="inner-voices"></a>
**Inner voices.** Some characters don't speak out loud: they are thoughts in the player's head — an old belief that says *"What if tonight's the night?"*, a quieter voice that says *"You could stay home and still care."* Tick **Speaks as an inner voice** for such a character in **Characters** and give each one its own **Theme Color**. Their lines then read as thoughts: italic, in a dashed, see-through box in their colour, with *inner voice* next to the name. In the Stacked, Conversation and Custom layouts, when they come right after a character who spoke out loud (*Then another character speaks*), that line stays on screen, dimmed, and the inner voices stack below it, so the player sees what they are answering and every voice that weighs in. Earlier lines in the stack are smaller and show at most four lines (the whole text on hover) — the player has read them already. If the stack still doesn't fit, it scrolls just far enough to show the newest line, and the player can scroll up to reread. Above the replies a small **Reply to Danny** names the last character who spoke out loud (a line answered only with **Continue** doesn't get it) — also when an inner voice opens the next Dialog Tree right after a conversation. The stack clears when someone speaks out loud again or the player answers. In chat layouts inner voices get a dashed thought bubble, always with their name and *inner voice*; on a fixed canvas the line gets the thought box and the tag, without the stack. With [speech bubbles](#speech-bubbles) on, an inner voice thinks in a cloud instead, pointing at the voice if you placed it on the stage, or else at the player's character when they stand there. AI story generation and the Co-Designer know about inner voices too, so you can ask for one.

![A Dialog Tree in the Conversation layout during play: Danny's out-loud line, dimmed, on the left; below it two inner voices in dashed, italic boxes, "The Old Story · inner voice" in orange and "The Quiet Voice · inner voice" in blue; on the right "Reply to Danny" above the player's three replies.](images/95-inner-voices-stack.png)
*Danny asks for help, and two inner voices weigh in before the player answers him.*

<a id="lines-that-depend"></a>
**Lines that depend on the story — and lines that change it.** Each *then…* connector has a **Conditions & effects** button (once something is set, it shows counts instead, such as ◇ 1 ⚡ 2). Its conditions decide when that line plays (*This line plays only if…*: an item, a variable, a counter, a visited beat, a feeling or a role — the same choices as on player responses); its effects happen when the line plays (*When this line plays:* set a variable, change a counter, give an item, shift a feeling). Effects are how a story remembers what the player **witnessed or learned** even though they chose nothing: the bully mocks Tim in front of the player → set *witnessed_bullying*; Jonas mentions the code → set *knows_code*. (With **Effects fire only on first pick** turned on, a line's effects count once, just like a choice's.) Conditions let a scene **react to earlier play**:

- Under a line that already has player responses, **Or another character speaks, if…** adds a line that plays *instead of* the player answering when its conditions hold — a bystander steps in only if the player stood up for someone earlier. Its conditions panel opens straight away; add at least one condition, because a line without one always plays and the responses would never be offered (the editor warns you if so). Otherwise the player answers as usual; the editor says so above the responses (*Unless one of the lines below plays, the player answers*).
- Under a chain, **Or a different line, if…** adds an alternative next line. The lines are checked from the top and the first whose conditions hold plays; the connectors read *then, if …* / *otherwise, if …* / *otherwise*. A line without conditions always plays, so it goes last — the editor puts new alternatives above it and marks any line that could never play.
- If no condition holds and the line has no player responses, the conversation ends on that line: the player still reads it and clicks **Continue** (or the reading time moves it on, where lines move on by themselves), then the story follows the beat's own link onward.

In the Visual Editor, with **Show as** on *All choices*, the amber banner above the stage lists these lines with their conditions for the line you're looking at.

![A "then, if woodsman_nearby == true" connector with its Conditions & effects panel open: "This line plays only if…" holds the condition woodsman_nearby == true, "When this line plays:" sets rescued_by_woodsman to true, and below it the Woodsman's line "Leave the girl alone, wolf!"](images/85-dialog-line-conditions.png)
*The Woodsman steps in only when the story says he is nearby, and the story remembers that he did.*

<a id="speaker-looks"></a>
**How the speaker looks on a line.** When an NPC line's speaker is a character with [states](#character-states) (an *angry*, a *sad*, a *laughing* picture, made on the character's **States** tab), a small **Look** menu appears next to the speaker in the Dialog Tree editor. Pick a state and, from that line on, the speaker's figure on the stage shows it, and so does their speaker picture next to the text or in a chat layout (a state without a picture of its own leaves the usual portrait there). The look stays until another line changes it, and the next beat starts again from the looks you set up in the Visual Editor. *Look: unchanged* (it reads *Keep current look* once a state is picked) keeps whatever the speaker showed before. Earlier bubbles in a chat keep the picture they had, so the conversation reads like it played.

![The Dialog Tree editor with two lines of the Wolf: the first line's Look menu reads "Look: unchanged", and his second line, "Sweets? Then hand them over. NOW!", is set to Angry.](images/84-dialog-line-look.png)
*The Look menu sits next to the speaker of each NPC line. Here the Wolf turns angry on his second line.*

<a id="link-dont-label"></a>
**Link the speaker, then decide about the label.** The Dialog Tree's **Show Speaker Name** setting (in the Inspector's *Speaker* group: *Default (use global setting)*, *Always show* or *Always hide*) decides whether the per-node names appear as labels over the lines, and it is kept when you save and reopen the project. It only hides the *label* — the speaker link still does its work. So a good habit is *link, don't label*: always link each line to the character who is present, and set **Show Speaker Name** to *Always hide* when your prose already says who is talking (*Karin sits down. "I don't see why we're here."*). The link is what makes the character's [HUD appear](#hud-reveal) when they first show up and what gives the line their [TTS voice](#quoted-speech-voice).

**Arranging the choice buttons.** On a fixed canvas, the Visual Editor treats a dialog's choice buttons as one stack you can reorder by dragging and move up or down with its **Y** field; in either layout mode its **Show as** picker shows which choices a player in a particular state would actually see — see [Dialog-tree choices in the Visual Editor](#dialog-choices-visual-editor).

**NPC Auto-Exit:** Dialog nodes can have an **NPC Auto-Exit** target set. When a node has an auto-exit target, the NPC delivers their line and then automatically advances to the target beat without showing any choices. In the Dialog Tree Editor, nodes with an auto-exit show a green badge with the target beat name, and the choices list is hidden (since they are unreachable). Use this for NPC-initiated dismissals, forced exits, or transitions where the player has no say.

- Set auto-exit to a beat to advance there after the NPC speaks
- Set auto-exit to **Return to initial choices** (`__self__`) to loop back to the root of the dialog tree

The farewell line is never a frozen screen: a **Continue** button appears right away, and the beat's **Lines without a reply move on** setting decides the rest. Outside the chat layouts the story waits for that tap, so the player leaves the conversation in their own time. When lines move on by themselves (the default in the chat layouts), whichever comes first — the tap or the reading time (plus any speech) — moves the story on, so fast readers skip ahead and slow readers are never cut off. In chat layouts the Continue tap doesn't add a reply bubble from the player. When lines move on by themselves and **Players can skip ahead** is turned off, there is no Continue button and the story moves on after the reading time.

**Recursive Dialogs:** Set a choice's target to `__self__` to loop back to the root of the dialog tree. This is powerful for "hub" conversations where the interactor can ask multiple questions before leaving. Combined with **per-choice visited tracking**, choices the interactor has already picked can be visually dimmed or blocked.

<a id="revisit-policy"></a>
**What happens on a second visit?** Under **Show Advanced Options** at the bottom of the Inspector, every choice beat (Dialog Tree, Multi Choice, Movement Choice, Pick Prop) carries two checkboxes that decide how choices behave when the player comes back:

- **Block and dim visited choices** (`markVisited`) — choices leading to beats the player has already seen are dimmed and can't be picked again. Good for hubs where each question should be asked once.
- **Effects fire only on first pick** (`effectsOncePerChoice`) — choices stay selectable on revisits, but their effects (counters, inventory, affect) apply only the first time. This is the setting for evidence and clue beats: re-reading the letter is fine, re-scoring *suspicion +1* every time is not.

Leave both off and a choice is simply repeatable, effects and all — sometimes exactly what you want (a shop, a save point).

**Seeing the depth from the flowchart:** A dialog with nested exchanges — choices that open deeper dialog nodes inside the same beat — used to look identical to a one-liner on the graph. Now a multi-phase Dialog Tree node draws with a **stacked-card edge** and a row of **green dots** (one per exchange, capped at six); hover the dots for the count. The same count appears as a green **N phases** chip on the Dialog Tree Editor's header in the Inspector, where the actual structure lives. The node itself stays the same size no matter how deep the dialog goes.

**Choice Effects:** Each choice can trigger immediate side effects—set variables, modify counters, add/remove inventory, **nudge a character's mood**, **fire an emotion**, **add a sentiment**, **set a goal's status**, **switch a character's active variant**, **append a reflection** to a Mode B character's memory, **play a sound**, **set the music volume** (see below), or **cast a role** (decide who plays a [role](#roles) from here on). Open the **Effects** section on any choice and pick **+ Add Effect** (or **+ apply template…** for a preset bundle of affect-stack effects). The full list of affect-aware effects, the character-target dropdown that backs them, the inline labels and palette-backed comboboxes, the eight starter templates, and the live "what does this choice do?" summary are documented in [Affect-Aware Choice Effects](#choice-effects-affect) and [Easier authoring](#effects-easier-authoring).

<a id="set-music-volume"></a>
**Set Music Volume — let the soundtrack react.** Pick **Set Music Volume** in the effect dropdown and the row reads like a sentence: **Music** (or **All sound**) *to* **0** *% over* **2** *s*. The percentage is of the project's own level, so *0 %* is silent and *100 %* brings it back to normal; the seconds say how long the change takes (*0* = at once). The new level stays until another Set Music Volume changes it, also for music that starts later. A few ways to use it:

- **Fade out before a quiet moment** — *Music to 0 % over 3 s* on the choice that leads into the confession.
- **Duck it under a scene** — *Music to 30 %* while two characters talk, and *Music to 100 %* on the way out.
- **Hush everything** — *All sound to 0 %* for a sudden silence, then bring it back the same way.

Like every effect, it works on dialog lines, links and random branches as well as on choices.

---

### Multi Choice

**Purpose:** One question, several buttons — the simplest decision point.

Multi Choice is Dialog Tree without the nesting: an NPC line or a narrator's question on top, a row of response buttons below, each leading to its own beat. When a decision doesn't need a back-and-forth, this is the lighter beat to reach for. You'll find it in the palette's short list, right above Dialog Tree (and in the full list's **Multi Choice → Buttons** group).

**Key Settings:**
- **Question** - The prompt above the buttons (supports the same light formatting as Info Text)
- **Speaker** - Who's asking, via the [Character combobox](#character-combobox)
- **Choices** - Each with its text, target beat, optional *Show only if…* conditions ([Earned options](#conditional-choices)), and effects (effects appear under **Show Advanced Options**)
- **Choice Delay (seconds)** - Hold the buttons back for a moment so the question gets read first
- **Revisit behaviour** - the same *Block and dim visited choices* / *Effects fire only on first pick* pair as Dialog Tree — see [What happens on a second visit?](#revisit-policy)

In a responsive project the Visual Editor's left panel offers a **Layout Template** — *Stacked (prompt + buttons)*, *Conversation (side-by-side)*, *Chat - Single Bubble*, or *Custom (drag-place)*. Like Dialog Tree, a Conversation layout falls back to stacked on phone-width stages. Where a list of choices is longer than the room it has (on a phone, mostly), the list scrolls: its bottom edge fades and shows a round **▾** while more is out of sight below, and a tap on the ▾ scrolls on. To set one choice apart (say, a *Leave* button in a corner), pin it from the Elements tab; see [Per-button pins](#per-button-pins-action-slot).

<a id="unlinked-choices"></a>
**A choice that isn't linked yet.** Sketching a scene, you'll often play it before every choice leads somewhere. That's fine: picking a choice with no target simply does nothing. The choices stay on screen and the player can pick another one. The choice's effects don't run and it isn't counted as taken. In the Preview Window an amber notice says which choice still needs a target (*"Go to the mall" isn't linked to a beat yet, so nothing happens. Pick where it leads in the Properties panel of "Choose Your Path".*); it goes away at the next beat. Exported stories behave the same way, without the notice. This holds for Multi Choice, Choose Your Character, Movement Choice and the buttons on a [Free Layout](#free-layout). (Dialog Trees have their own rule: a line with no reply and no target ends the conversation. The player reads it and clicks **Continue**, then the story follows the beat's own link.)

**When to Use:** Quick decisions, quiz questions, "which way?" moments that don't need a conversation.

---

<a id="choose-your-character"></a>
### Choose Your Character

**Purpose:** The interactor picks who to be — or who comes along.

A Multi Choice whose buttons are people. Each choice names a character, and picking it puts that character into a [role](#roles): *the player* when the interactor chooses who to play, or any other role you set up ("who do you take with you?"). Each button shows the character's name with a short description underneath (or, if you like, the character's picture — see **Show options as** below), so the choice is made by who they are, not just what they're called. It sits in the palette's **Multi Choice → Buttons** group.

![The Choose Your Character screen in the Preview: "The last ferry across the strait leaves at midnight. Whose night is it?" above two buttons, Mara with "A doctor at the end of a double shift, going home to her father." underneath and Jonas with "A ferry mechanic on his night off, who hates being a passenger."](images/81-choose-your-character.png)
*Each button carries a description line. Everything after this beat follows the pick.*

**Key Settings:**
- **Role** - Which role the pick fills (from [Characters ▸ Roles](#roles); a new beat starts on the `player` role). Picking a role while the beat has no choices yet fills them in for you. **Add a choice for each character of this role** does the same on demand: one choice per character, labelled with their name and the first sentence of their description; choices you have already edited are kept.
- **Question** - The prompt above the buttons ("Who will you be?")
- **Choices** - Each with a **character**, a label (leave it empty to show the character's name), a **description**, and a target. Usually every choice goes to the same beat: the story stays one story, and later beats refer to the role. A choice without a target simply goes where the other choices go (only if no choice has a target yet does nothing happen — see [A choice that isn't linked yet](#unlinked-choices)). The Inspector flags a choice that has no character yet. *Show only if…* conditions work as in Multi Choice — a character can unlock on a second playthrough.
- **Show options as** (in the Visual Editor's left panel, under **Display**) - *Buttons* (the default), *Pictures with names* or *Pictures only*. With pictures, each choice is a card showing the character's portrait (the portrait of their current variant, if it has one), with the name and description under it, or the picture alone. *Pictures only* still gives the name to screen readers and shows it with the description when the pointer rests on a card. Once a picture style is chosen, each choice in the Inspector gets a small picture row showing what the card will use. **Other picture…** there uses any image instead of the portrait, for example a full-figure drawing (the button then reads **Change**); ✕ goes back to the portrait. A character without any picture gets a card with their initial and name.
- Layouts, effects, speaker and revisit settings are the same as [Multi Choice](#multi-choice). A choice's own effects run *after* the character is cast, so an effect aimed at *@ The player* lands on the person just chosen.

![A Choose Your Character screen with Show options as set to Pictures with names, from a Red Riding Hood story: under the question "A path through the woods, and two who walk it. Whose story is it?" two cards side by side, Red's portrait (a girl in a red pointed hat) above her name and "On her way to Grandmama's, with a basket and a red hat.", and the Wolf's portrait above his name and "Hungry, patient, and very polite."](images/83-choose-your-character-pictures.png)
*Pictures with names: each card shows the character's portrait, with the name and description under it. (This example is from a different story than the buttons above: a Red Riding Hood story in which the player chooses between Red and the Wolf.)*

In a fixed layout with hand-placed buttons, the description shows when the pointer rests on a button instead of as a second line (a placed button keeps its size). Picture cards fill the box you placed: a tall box is a card, and a box sized for a text button shows a small picture beside the name. **Reset Layout** in the Visual Editor lays the choices out as a row of cards.

**When to Use:** Story openings where the interactor picks a protagonist; any moment that decides who fills a part for the rest of the story.

---

<a id="free-layout"></a>
### Free Layout

**Purpose:** A screen you lay out by hand — words, buttons and pictures exactly where you want them.

Most beats arrange their text and buttons for you. A Free Layout hands you a blank stage instead: put a text box in the top corner, a signpost picture on the left, two buttons at the bottom, a character who can be clicked. It's the beat for title cards with a twist, comic-style panels, a map with clickable places, or any screen whose look matters as much as its words. You'll find it in the palette's short list, with the 🧩 icon (and in the full list's **Multi Choice → Buttons** group).

**Building the screen (Visual Editor).** Select the beat and open the **Visual Editor**. At the top of the **Elements** list, **Character**, **Prop**, **Text** and **Button** add an element to the stage; drag it into place and pull its corners to size it. The words go straight on the element: select a text box or a button, and type in its **Text** or **Button text** field in the left panel. A picture or character can be a button too: select it and tick **Clickable — works as a button**.

**A button's sound** is set here too: a selected button, or a picture or character once **Clickable** is ticked, has a **Click Sound** further down the left panel. Pick one of the presets (listen first with the speaker icon) or one of your project's sounds under **Custom**. Each button has one sound, and it plays when the player clicks it.

Changed your mind about a clickable picture? Untick **Clickable** and it's an ordinary picture again; tick it again later and it comes back as the same button, with where it led, its conditions and its effects. **Layer (Z-Index)** decides what sits in front when elements overlap. There is no **Lock position** on a Free Layout: nothing there is ever moved out of the way, so there's nothing to lock.

![The Visual Editor on a Free Layout beat: in the left panel the selected button's Button text "Take the stairs" and, below it, Click Sound with its presets; the stage with a text box "The lobby is empty. Where now?" and two buttons; and the Properties panel's Buttons list with where each button leads, its Show only if… and its Effects](images/101-free-layout-visual-editor.png)
*Write the words and pick the click sound in the Visual Editor (left); say where each button leads in the Properties panel (right).*

**Where the buttons lead (Properties panel).** Under **Buttons**, the Properties panel lists every button on the stage, named by its words (a clickable picture by its name). Each one has the same editors as a Multi Choice choice: where it **leads to** (the [searchable beat picker](#beat-picker)), **Show only if…** conditions (a button whose conditions don't match isn't shown — see [Earned options](#conditional-choices)) and **Effects**. (Its sound is the **Click Sound** you set in the Visual Editor.) You can also [draw the links in the flowchart](#drawing-links). Add or delete a button in the Visual Editor and the list follows at once. A button that isn't linked yet behaves like any [choice that isn't linked yet](#unlinked-choices): clicking it does nothing, and the screen stays up.

**Timers and "click anywhere".** A Free Layout has no timer of its own; it uses the same **Auto-Advance Settings** as other beats (under **Show Advanced Options**): a **Default Target Beat**, the **Auto-Advance Delay**, **Show countdown timer to player**, and, when the project's Countdown Meter is on, **Hide / Show countdown meter**. If the screen has no buttons and no timer, a click anywhere moves on to the beat chosen in **Next (click anywhere), go to** — handy for a full-screen picture or a chapter card.

**Second visits.** **Block and dim visited choices** dims buttons the player already picked, and **Effects fire only on first pick** lets a button's effects count only the first time — the same pair as on Multi Choice (see [What happens on a second visit?](#revisit-policy)). **Explain HUDs on entry** works as on other beats.

![The same Free Layout in the Preview: the countdown bar along the top, the text box "The lobby is empty. Where now?" and the two buttons "Take the stairs" and "Wait here" where the author placed them](images/103-free-layout-preview.png)
*In the Preview. The green bar at the top is the auto-advance countdown.*

**On different screens.** A Free Layout follows your project's [layout mode](#responsive-vs-fixed-layout):
- **Fixed canvas:** the stage is drawn exactly as you placed it and scaled to fit the player's window, like every hand-placed beat.
- **Responsive:** every element keeps its place and size as a share of the stage, so a button placed in the bottom-right corner stays in the bottom-right corner on a phone. The words (and the padding inside text boxes) shrink or grow with the stage, within reason, and a box grows taller when its words need more room. Nothing is moved out of the way: what you placed is where it shows. On a phone, short button words keep the buttons the same height — try your screen at the Preview's **Phone** sizes.

**Words everywhere.** The words on a Free Layout's text boxes and buttons appear in the [Script view](#script-view) (labelled with the element's name), travel out to Markdown and back, and are offered for [translation](#multi-language-translation) like any other text.

**Turning an existing beat into one.** Already wrote the scene as an Info Text, a Multi Choice or a Dialog Tree? [Change type…](#change-beat-type) turns it into a Free Layout with a text box and buttons laid out for you, ready to rearrange — and back again.

Free Layout screens are made by hand: AI story generation doesn't create them.

**When to Use:** Screens whose look carries the story: illustrated title or chapter cards, comic panels, clickable maps and scenes, a "who do you talk to?" screen where the characters themselves are the buttons.

---

### Movement Choice

**Purpose:** Location-based navigation.

Perfect for exploration! Display a scene and let interactors choose where to go. Each destination can have a name and optional image.

**Key Settings:**
- **Main Text** - Description of current location
- **Destinations** - Places the interactor can go, each with a target beat, optional conditions (a locked door that only opens once you hold the key — see [Earned options](#conditional-choices)), and optional effects
- **Revisit behaviour** - the same *Block and dim visited choices* / *Effects fire only on first pick* pair as Dialog Tree, under Show Advanced Options — see [What happens on a second visit?](#revisit-policy)

A destination with no target yet does nothing when picked, and the other destinations stay available — see [A choice that isn't linked yet](#unlinked-choices).

**When to Use:** Exploration games, room-by-room adventures, maps.

**Example:**
```
You stand in the castle's great hall.
Three doorways beckon.

[North: The Tower Stairs]
[East: The Kitchen]
[West: The Dungeon]
```

---

### Pick Prop

**Purpose:** Select an item from the scene.

Present objects the interactor can interact with. Great for investigation scenes or collecting items.

**Key Settings:**
- **Main Text** - Description of what they're looking at
- **Props** - Items to choose from, each with a target beat and optional conditions and effects
- **Display Mode** - Text list or graphical icons

**Examining the same clue twice.** Investigation scenes are where the [revisit checkboxes](#revisit-policy) earn their keep. With **Effects fire only on first pick** on, the player can re-read the ledger as often as they like, but the *suspicion +1* it carries is scored once. With **Block and dim visited choices** on, a prop already picked is dimmed and can't be taken again — the natural choice for items that go into the inventory. Both live under Show Advanced Options in the Inspector.

**When to Use:** Investigation scenes, inventory puzzles, examining objects.

---

### Duration Screen

**Purpose:** Timed text display.

Like Info Text, but advances automatically after a set time. Useful for dramatic pauses, cutscene-style moments, or keeping the pace moving.

**Key Settings:**
- **Text** - Content to display
- **Duration** - How long before auto-advancing (in seconds)
- **Show Timer** - Whether to display a countdown bar

**When to Use:** Tension building, dream sequences, "Meanwhile..." transitions.

---

### Video Beat

**Purpose:** Play video content.

Embed videos in your story—cutscenes, tutorials, animations, or any video content.

**Key Settings:**
- **Video Asset** - Which video to play
- **Autoplay** - Start immediately or wait for click
- **Controls** - Show playback controls
- **Skip Button** - Let interactors skip the video

**Captions (v0.9.83).** Open the beat in the Visual Editor and find the **Captions** section in the video settings (left properties panel). Each caption is a cue row — start time, end time, text — added with **+ Add caption**. You author the cues once, in your source language; the cue text rides through the standard translation pipeline like any other story text, and at play time the captions render as subtitles in whatever language the interactor has active, in the Preview Window and in HTML exports alike. A checkbox on the section turns captions off without deleting the cues.

**A different video per language (v0.9.83).** When your project has translation languages configured, the same video settings panel shows a **Language versions** section with one row per target language. Pick an alternate video asset for any language — say, a version with burned-in German narration — and that video plays when the interactor switches to that language. *"Languages without one use the video above"* — the default video is always the fallback, so you only override where you have localized footage. Language overrides ship in HTML exports and survive project import/export.

![Video Beat in the Visual Editor — the Captions checkbox with cue rows (start → end → text) and + Add caption](images/52-video-captions-editor.png)

<!-- TODO screenshot: the "Language versions" rows additionally appear here in projects with target languages configured (Project Settings ▸ Languages & culture) -->

**When to Use:** Cutscenes, intro sequences, tutorial segments.

---

### Input Text

**Purpose:** Free-form text entry from the interactor.

Let interactors type something—their character's name, a password, an answer to a riddle.

**Key Settings:**
- **Prompt** - What to ask
- **Placeholder** - Example text in the input field
- **Validation** - Require specific formats (email, numeric, alphanumeric)
- **Save To** - Store the input in a variable

**When to Use:** Character naming, puzzles, personalization.

---

### Input Image

**Purpose:** The player submits a photo, an AI vision model looks at it, and the AI's answer lands in a story variable.

This is the visual sibling of Input Text — same "collect input → store it in a variable" contract, with AI perception in the middle. The player takes a photo (the OS camera opens on phones) or picks an image file (on desktop), the configured AI provider analyzes it against your **AI Analysis Prompt**, and whatever the AI answers is stored in the variable you name. Ask the AI to describe the scene, verify the player really photographed something red, read text off a sign — the answer text becomes story state you can weave into later beats.

Input Image carries the purple **AI pill** on the palette (Single Choice → Input group) because it needs a vision-capable AI provider at runtime.

**Key Settings:**
- **Prompt** — Question or instruction shown to the player ("Take or choose a photo:")
- **AI Analysis Prompt** — Instruction for the AI describing what to extract from the image ("Describe what is shown in this image in one or two sentences."). Never shown to the player — and when your story is translated, this field intentionally stays in the source language, because it's an instruction to the AI, not player-facing text. (In the Preview Window, the language-aware AI adapter asks the model to *answer* in the active story language.)
- **Save To** — Variable name that receives the AI's answer text (default: `imageAnalysis`)
- **Image Source** — *Camera or upload* (default), *Camera (mobile)*, or *Upload only*
- **Button Text / Cancel Button Text** — Labels for the submit and skip buttons (defaults: *"Analyze"* / *"Skip"*)
- **Fallback Value** — Stored in the variable when AI is unavailable, fails, or the player skips
- **Timeout** — Maximum AI response time in ms before falling back (default: 30000)
- **Speaker / Show Speaker Name** — Standard speaker controls (the prompt can be read aloud via TTS)

**Your story never stalls.** Every failure mode — the player skips, no vision-capable provider is configured, the analysis times out, the API errors — resolves the same way: the **Fallback Value** is stored in the variable and the story advances to the connected beat. Design your fallback accordingly (an empty string, or a sentinel like `"no photo"` you can branch on).

**Branching on the result.** V1 deliberately keeps the beat single-path and free-text: it stores whatever the AI said and moves on. To branch on the answer, follow it with an **AI Condition** beat — "if the photo shows something red, go here; otherwise, go there" is an Input Image feeding an AI Condition.

**Provider support.** All current Claude models and recent OpenAI models (GPT-4o and later) are vision-capable out of the box. Local/Ollama setups work with vision models such as `llava`, `qwen2.5-vl`, or `gemma3`; if the configured local model is text-only, the beat falls back cleanly with the Fallback Value. You don't need to worry about phone photos being huge — the image is automatically downscaled before it's sent, so a 12 MB camera shot fits every provider's request limits.

**When to Use:** Scavenger hunts ("photograph something red" — the AI verifies it), personalization (the story weaves a description of the player's surroundings into the narration), photo puzzles (the AI reads text or symbols off the photographed object), classroom activities that send interactors into the real world.

---

### Keypad

**Purpose:** Numeric input via phone-style keypad or combination lock.

Present a keypad interface where interactors enter a code—a phone number, safe combination, PIN, or access code.

![Keypad Beat](images/12-keypad-beat.png)
*The Keypad beat configured as a phone dialer*

**Key Settings:**
- **Prompt Text** - Instruction shown above the keypad ("Dial the number", "Enter the code")
- **Layout** - Phone (1-9, *, 0, #), Numeric (1-9, ←, 0, ✓), or PIN (1-9, C, 0, ✓)
- **Min/Max Digits** - How many digits are required
- **Correct Code** - The code that triggers success (leave empty to accept any input)
- **Max Attempts** - How many tries before failure (0 = unlimited)
- **Mask Input** - Show `*` instead of digits (for PIN/password entry)
- **Save To** - Store the entered code in a variable or counter
- **Fail Target Beat** - Where to go when max attempts are exceeded

**When to Use:** Phone dialing puzzles, safe cracking, PIN entry, code doors, any numeric input scenario.

**Example:**
```
Prompt: "Enter the vault combination"
Layout: Numeric
Correct Code: 4815162342
Max Attempts: 3
Fail: "Alarm Triggered" beat
```

---

<a id="qr-scan-beat"></a>
### QR Scan

> **Fully verified (v0.9.84).** QR Scan has been through the complete manual verification protocol on desktop and iOS and is a regular, fully supported beat — the old experimental badge is gone. If you want to smoke-test scanning on your own hardware, a ready-to-import kit (`qr-scan-verification.asaps.zip` plus a printable code sheet) ships with ASAPS — see [Verification example kits](#verification-kits).

**Purpose:** Scan a real-world QR code and either route the story based on what's encoded, or store the decoded value in a variable.

This is your bridge into the physical world. Print stickers, hide codes around a room, scatter them across a museum — when the interactor scans one, the story responds. The beat opens the device camera, watches for a code, and then does one of two things depending on what's encoded:

- If the code is a valid **`asaps://` URI** (see [The asaps:// URI Scheme](#asaps-uri-scheme) below) and *Interpret asaps:// URIs* is on (it is, by default), the URI is applied directly: jump to a beat, set a variable, add an inventory item, or fire an event.
- Otherwise, the decoded value is saved into the variable you specified (default: `scannedCode`) and the beat advances to its connected target. Useful for capturing arbitrary codes — barcodes, ticket numbers, anything QR-encoded.

![QR Scan inspector with the live QR generator panel](images/46-qrscan-generator-panel.png)
*A QR Scan beat in the Inspector. Below the standard fields is the **📷 Generate QR for asaps:// link** panel — pick an action kind (jump-to-beat / set variable / inventory / event), choose a target, and a live QR code renders. Copy the URI or download a printable PNG without leaving the editor.*

**Key Settings:**
- **Prompt** — Instruction shown above the camera preview (default: *"Point your camera at the QR code"*)
- **Save To** — Variable that receives the decoded value when the code isn't an `asaps://` URI (default: `scannedCode`)
- **Interpret asaps:// URIs** — When on, ASAPS URI codes are applied directly; non-ASAPS codes still save to the variable above (default: on)
- **Camera** — Rear (environment) or Front (selfie)
- **Accept patterns (regex)** — Optional regex patterns; only codes matching at least one pattern resolve. Leave empty to accept any code.
- **Helper Text** — Small caption near the scan target (default: *"Align the code inside the frame"*)
- **Cancel button text** — Label for the skip / cancel button
- **Speaker / Show Speaker Name** — Standard speaker controls (the prompt can be read aloud via TTS)

**The built-in QR generator.** The QR Scan inspector includes a **📷 Generate QR for asaps:// link** panel that turns the editor into a printable-code maker. Pick an action (jump to beat, set variable, inventory add/remove, fire event), fill in the target, and a live QR code renders on the right with **Copy URI** and **Download PNG** buttons. The downloaded PNG is high-resolution — print it on a sticker, paste it on a museum label, or include it in a worksheet. Any QR Scan beat with *Interpret asaps:// URIs* on will respond to it.

**Permissions:** Camera access. If the interactor denies camera permission, the beat falls through to its connected target with a brief message ("Camera access is required to scan QR codes."). The preview window cannot exercise the camera fully — desktop/laptop browsers without a rear camera are a limited test environment — but you can verify the inspector and routing behaviour there, then preview on a real phone via HTML export.

**When to Use:** Scavenger hunts, escape rooms, museum installations, classroom worksheets, partnered installations where two devices coordinate, any moment your story wants to acknowledge a real-world object.

---

<a id="web-view-beat"></a>
### Web View

> **Fully verified (v0.9.84).** Web View has been through the complete manual verification protocol in both the browser and the desktop app and is a regular, fully supported beat — the old experimental badge is gone. Specific host sites can still refuse to be embedded (see the iframe-restrictions note below), so it's still smart to test your exact target page on the platform you plan to ship to. A ready-to-import kit (`web-view-verification.asaps.zip` plus deployable test pages) ships with ASAPS — see [Verification example kits](#verification-kits).

**Purpose:** Embed a live external web page inside your story.

Drop a real website into your narrative — a news article, a research paper, an interactive simulation, an external form. The interactor browses the page, then continues via a Done button, an auto-exit URL pattern, or a `postMessage` from the page itself.

**Key Settings:**
- **URL** — The page to embed (e.g., `https://example.com`)
- **Prompt** — Optional instruction shown above the embedded page
- **Auto-exit URL pattern (regex)** — When the embedded page navigates to a URL matching this pattern, the beat advances automatically. Useful for "the player must navigate to the contact form" flows. Heads-up: for cross-origin pages this only works in the **desktop app** (its native webview reports navigation events; browser iframes hide cross-origin navigation for security reasons — there, the player exits via the Done button instead).
- **Pass variables** — A list of story variable names; their current values are injected into the URL as a hash fragment (e.g., `#userName=Alice&playerAge=16`), so the embedded page can read story state without an API call.
- **Save To** — Variable that receives a value the embedded page sends back via `postMessage({ asaps: 'result', value: ... })`. Leave empty to ignore postMessage. Since v0.9.84 this one page protocol works everywhere — in browser iframes *and* in the desktop app's native webview — so a page you instrument once exits correctly on both platforms.
- **Done button text** — Label for the manual exit button (default: *"Done"*)
- **Speaker / Show Speaker Name** — Standard speaker controls

**A note on iframe restrictions.** Many public websites (Google, Facebook, banks, anything security-sensitive) refuse to be embedded in iframes via `X-Frame-Options` or CSP `frame-ancestors` headers. In the web Preview and the player runtime, those pages will refuse to load. The **Electron desktop build** uses a native `<webview>` element which bypasses these restrictions, so when you ship to desktop it just works — but it's a real difference between web and desktop preview, so test on the platform you plan to ship to. For pages you control (your own forms, your own dashboards), iframe-embedding works everywhere.

**Permissions:** Network access. The browser may also block cross-origin URLs in some hosting setups; if a hosted HTML export refuses to load the embedded page, check whether the host adds `Content-Security-Policy: frame-ancestors` headers.

**When to Use:** Citing real sources mid-story, embedded research material, real surveys, integrations with external tools (a calendar booking page, a payment flow, a research consent form), educational stories that incorporate live websites.

**Authoring in the Visual Editor (v0.9.84).** Web View is a first-class Visual Editor citizen: select the beat in the flowchart and open the **Visual Editor** tab to see the prompt and the page frame laid out exactly as the runtime will render them. In Responsive projects, the left panel's slot rows include a **"Web page frame"** row with a **Height** slider (20–95% of the stage in 5% steps, or **auto** — the default, where the prompt hugs its natural height and the frame takes the rest of the stage). While authoring, the frame shows a placeholder rather than loading the live URL.

![Web View beat in the Visual Editor — the "Web page frame" slot row expanded, with the Height slider set to auto](images/53-webview-frame-slot.png)

**Responsive and Fixed both supported.** Web View renders through ASAPS's slot system in Responsive projects (the iframe fills a dedicated `webview` slot) and respects baked pixel locations in Fixed-canvas projects — since v0.9.84 the fixed-canvas authoring chain is complete too: adding a Web View beat to a fixed project bakes a prompt plus a 900×480 page frame you can reposition and resize like any other element, and the layout migrator converts Web View beats when you switch modes. Either way, the Done button sits with the other action buttons at the bottom of the stage.

---

<a id="ar-scene-beat"></a>
### AR Scene

> **Fully verified (v0.9.85).** AR Scene has been through three field-verification rounds on real phone hardware and is a regular, fully supported beat — the old experimental badge is gone. As noted further down, world-tracking and face-tracking remain placeholder Phase 2 dropdown entries: author marker-based scenes today and treat the rest as roadmap. A ready-to-import kit (`ar-scene-verification.asaps.zip` with a printable marker and the compiled tracker already bundled) ships with ASAPS — see [Verification example kits](#verification-kits).

**Purpose:** An augmented-reality scene with image-marker tracking. The interactor aims their device camera at a printed marker; tappable anchors anchored to that marker appear when it's in view.

This is the closest ASAPS gets to physical-world storytelling. Print a marker image (a museum label, a flyer, a sticker on an object), compile it into a `.mind` file, upload it as an ASSET, and attach anchors — labelled cards or images — that route to different beats when tapped. Treasure hunts, museum installations, illustrated children's books where each page summons different content: AR Scene is the building block.

**Key Settings:**
- **Prompt** — Optional instruction shown above the AR view (default: *"Aim your camera at the marker"*)
- **Tracking Mode** — Currently only **Image marker (.mind target)** is implemented. *World tracking* and *Face tracking* are reserved for Phase 2 and appear in the dropdown but aren't yet functional — leave Tracking Mode on *marker* for now.
- **Marker (.mind file)** — Asset picker pointing to a pre-compiled `.mind` file (see *Creating a marker* below)
- **Anchors** — An array of overlay anchors attached to the marker. Each anchor carries:
  - **ID** — Stable identifier
  - **Label** — Text shown on the anchor card / tooltip
  - **Image** — Optional asset shown as a billboard at the anchor's position
  - **Anchored to** — Currently `marker:default` (pinned to the tracked marker)
  - **X / Y offset** — Local-space offset from the marker center (-1 to 1)
  - **Scale** — Size multiplier
  - **onTap** — Where to go when the interactor taps this anchor. Accepts a bare beat id OR an `asaps://` URI (see [The asaps:// URI Scheme](#asaps-uri-scheme)). The schema validator catches dangling references — if an `onTap` points at a beat that no longer exists, you'll see a warning at lint time.
- **Cancel button text** — Label for the skip button
- **Fallback target** — Where to go when the interactor skips, the camera permission is denied, or no anchor is tapped before they leave
- **Speaker / Show Speaker Name** — Standard speaker controls

**Creating a marker.** ASAPS uses the MindAR image-tracking library. To prepare a marker:

1. Pick or create a marker image — high-contrast, asymmetric photos or illustrations work best (logos with a lot of repeated structure are weaker matches).
2. Compile it into a `.mind` file using MindAR's free web tool: https://hiukim.github.io/mind-ar-js-doc/tools/compile/
3. Upload the resulting `.mind` file as an asset in the Asset Manager.
4. Point the AR Scene beat's **Marker** field at the uploaded `.mind` asset.

The MindAR library itself is lazy-loaded from a CDN at runtime — there's no build-time dependency, so projects without AR Scene beats don't pay for the AR tooling.

**Permissions:** Camera access. Falls through to **Fallback target** (or shows a brief message) if denied.

**When to Use:** Treasure hunts where marker stickers hide around a venue, museum installations where each label is a marker that summons related content, illustrated print materials where pointing the device at a page reveals dialogue or 3D models, classroom "scan-the-poster" experiences.

> **Heads-up — AR Scene is Phase 1.** Marker tracking works end-to-end; world-tracking and face-tracking dropdown options are placeholders for upcoming phases. The implementation also uses screen-space anchor cards while waiting for a marker to lock — pinch-zoom and 3D billboarding are coming later. For Phase 1, design your scenes around tappable cards rather than 3D models in space.

---

<a id="asaps-uri-scheme"></a>
### The asaps:// URI Scheme

QR codes, AR anchors, and (eventually) deep links all need a way to encode story-level intent into a string. ASAPS uses the **`asaps://` URI scheme** for this: a small grammar that says "jump to this beat", "set this variable", "add this to inventory", or "fire this event". One parser, one set of semantics, used everywhere a string can travel.

**The grammar:**

| URI | What it does |
|-----|--------------|
| `asaps://beat/<beatId>` | Jump directly to the named beat |
| `asaps://variable/<name>/<value>` | Set the variable `<name>` to `<value>`, then continue to the connected target |
| `asaps://inventory/add/<item>` | Add `<item>` to the player's inventory |
| `asaps://inventory/remove/<item>` | Remove `<item>` from the player's inventory |
| `asaps://event/<eventName>` | Record an event in the session timeline (useful for analytics-style traces) |

All segments are URL-encoded, so names containing spaces, slashes, or unusual characters are safe. Unknown verbs are ignored — if a QR code reads `asaps://something_we_dont_know`, the QR Scan beat falls back to saving the raw string to its variable.

**Where the URI scheme is used:**

- **QR Scan beats** — When *Interpret asaps:// URIs* is on, scanning a code containing an `asaps://` URI applies it directly. Non-ASAPS codes still save to the variable.
- **AR Scene anchor onTap** — Anchor onTap fields accept either a bare beat id (e.g. `beat_42`) or a full `asaps://` URI. Use the full form when you want side effects (e.g. *"tapping this anchor adds the clue to inventory AND jumps to the explanation beat"* — though for that you'd actually chain two beats; one URI does one action).
- **The QR generator panel** in the QR Scan inspector composes URIs for you — pick action kind + target + value, and the editor renders a live QR code with Copy URI and Download PNG buttons.

The scheme is designed to ride through any string-carrying channel — including future support for deep links on native iOS / Android, postMessage from embedded WebView pages, or anything else that can carry a string from the real world into your story.

---

### Hyper Text

**Purpose:** Clickable words within text.

Create text where specific words are clickable, each leading to different paths. Like a webpage, but for stories.

**Key Settings:**
- **Text** - Type or paste the full passage into the text area
- **Links** - In the **Preview - Select Text to Create Links** box below it, select a word or phrase and click **Create Link**, then choose the target beat. Each link can also get its own colour and underline style
- **Allow Multiple Clicks** - Whether the interactor can follow more than one link

**When to Use:** Subtle choices, exploration of details, non-linear reading.

**Example:** Write *"On the desk sat a letter, a photograph, and a strange key."*, then select *letter*, *photograph* and *strange key* one after another and link each to its own beat.

**Readable in every theme.** Unless you pick a link colour yourself, links are drawn in a colour from your theme (the button colours) that stands out clearly against whatever is behind the text — the text box, or the stage when the box is transparent — and fall back to the text colour, still underlined, when no theme colour does. So a dark stage or a "text-only choices" look no longer swallows your links.

---

### 360 Panorama

**Purpose:** Immersive panoramic exploration.

Drop the interactor into a 360-degree scene they can look around in. Place interactive hotspots at specific positions within the panorama for navigation or interaction.

**Key Settings:**
- **Panorama Image** - An equirectangular image for the 360-degree view
- **Hotspots** - Clickable points placed at pitch/yaw coordinates
- **Starting Orientation** - Where the camera faces initially
- **Field of View** - How wide the view is

**When to Use:** Virtual tours, immersive environments, location-based exploration, escape rooms.

---

### End Screen

**Purpose:** Story conclusion.

The final beat. Display an ending message with options to restart or view a dedicated credits page.

**Key Settings:**
- **Message** - Your ending message (defaults to "The End")
- **Show Restart** - Display a "Play Again" button. You can customize the button label with the **Restart Text** field.
- **Show Credits** - Display a "Credits" button that opens a scrollable credits page. Customize the button label with the **Credits Text** field.
- **Reset** - Off until you tick it. When enabled, clears story state when the interactor clicks "Play Again" (not when the End Screen first appears). You can choose exactly what gets reset (see below).
- **Restart leads to** - In the **Connections** section: the beat where a replay begins — usually your title screen or the start beat set in Project Settings, but any beat works (a "try the last chapter again" ending, say).

<a id="restart-target"></a>
**Every Restart says where replays begin.** While **Show Restart** is on, *Restart leads to* is required. If it's empty, the Inspector shows a red hint (*"The Restart button leads nowhere yet — pick where replays begin…"*) and, for an AI-generated story, the [review banner](#after-generation-the-review-banner) lists the beat too. (Older stories keep working — a Restart with no target still falls back to the first beat — but it's worth picking one deliberately.) In the flowchart the link appears as a dashed teal **↺ Restart** arrow. Turn **Show Restart** off and the End Screen is simply a final ending; nothing is flagged.

![End Screen Inspector: "Restart leads to (Required)" with the red hint that the Restart button leads nowhere yet](images/72-end-screen-restart-required.png)
*An End Screen whose Restart button leads nowhere yet. Pick a beat in the dropdown and the hint disappears.*

**Granular Reset Options:**

When the **Reset** toggle is turned on, a set of sub-options appears letting you control exactly which parts of the story state are cleared on restart. All are enabled by default, but you can uncheck any you want to preserve:

| Option | What It Clears |
|--------|---------------|
| **Variables** | All story variables — each goes back to the starting value it has in [Story Data ▸ Variables](#story-data) |
| **Counters** | All numeric counters (gold, health, etc.) — the story's and every character's, back to their starting values |
| **Inventory** | All items held by all characters; the items listed on the characters' Inventory tabs are then handed out again |
| **Timers** | All active timers |
| **Fictional Time** | The in-story date and time |
| **Visited Tracking** | Record of which beats and choices have been seen |
| **History** | The ordered log of beats visited during play, and the [message history](#message-history) |
| **Characters (feelings, variants)** | Each character's mood, sentiments and emotions, the variant in play (drawn again, or back to the default), and when their HUD appears — back to how you authored them |

This is especially useful for "New Game+" experiences where you want interactors to keep some progress. For example, you might reset variables and history but preserve inventory so the interactor carries their collected items into a second playthrough.

<a id="keep-across-restarts"></a>
**Keeping just some things across a restart.** Usually you want a clean reset *except* for one or two things: the character the player chose, an extra they unlocked, a "you've been here before" flag. Turn **Reset** on (an AI Summary's reset is on by default; an End Screen's starts off, so tick it) and mark only those:

- **A story variable** — [Story Data ▸ Variables](#story-data), tick **Keep across restarts** on it. Every other variable goes back to its starting value.
- **A character's counter** — Character Editor → **Counters** tab, tick **Keep across restarts** on that counter (next to *Show Level Meter* — it works whether or not the counter is shown).
- **Who plays a role** — [Characters ▸ Roles](#roles), tick **Keep across restarts** on the role. The person the player chose to be stays chosen on replay.
- **A character's chosen variant** — Character Editor → **Affect** tab → Variants, tick **Keep the chosen variant across restarts** (it appears as soon as the character has a variant). A persona the player picked stays theirs on replay, with that persona's starting feelings.

![The Variants section of a character with four variants: the "At story start" dropdown set to Pick randomly each playthrough, and below it the "Keep the chosen variant across restarts" checkbox](images/79-keep-variant-across-restarts.png)
*The Variants section: with **Keep the chosen variant across restarts** ticked, an ending's Restart keeps the persona in play instead of drawing a new one.*

These survive the Restart of any End Screen or AI Summary. The Preview's own **Restart** button and the player's **Menu → Restart** are a completely fresh start and keep nothing.

*Full or partial reset.* Each option resets its kind of state, characters included: **Counters** resets character counters too, and **Characters (feelings, variants)** resets how the characters feel and which variant is in play. Untick **Characters** for a replay where the characters remember the player — the plot starts over, the relationships don't. Whatever you marked *Keep across restarts* survives in every case.

**Counting playthroughs.** The built-in **playthrough** is 1 on the first run and goes up by one on every Restart from an ending (whether or not that ending resets anything). Show it in text with `${playthrough}` (*"Back again — run ${playthrough}."*), or test it in a condition (variable **playthrough** ≥ 2) to greet a returning player. You don't need to declare it. The analysis tools know it too: a story that tests **playthrough** is explored both as a first run and as a replay, so a returning-player branch isn't reported as unreachable.

Once **Reset** is on, the End Screen's Inspector says all this under *Restart leads to*: *"What survives the reset: variables, counters and character variants marked Keep across restarts. ${playthrough} counts the runs."*

![End Screen Inspector: Restart leads to the Title screen, with the note on what survives the reset below it, and no effects box](images/78-end-screen-what-survives.png)
*An End Screen's Connections section: where the replay begins, and what survives it. At about 1280 pixels wide the header toolbar wraps onto a second line, as here.*

*Why there's no effects box on an End Screen's Restart link:* effects there would run after the reset, so they could only set fixed values, never carry anything over. Links that already have effects still show them, with a note saying so.

**Customizable Credits Page:**

When **Show Credits** is enabled, the interactor sees a "Credits" button on the end screen. Clicking it opens a dedicated credits page with its own title, body text, and close button. You can configure:

- **Credits Page Title** - The heading at the top of the credits page (defaults to "Credits")
- **Credits Page Body** - The main content of your credits page. This is a multi-line text area where you can write anything you like -- team members, acknowledgments, tools used, special thanks, licensing info, etc. If you leave it empty, ASAPS automatically populates it with your project's title and author from the project metadata.
- **Credits Close Text** - The label on the button that returns to the end screen (defaults to "Close")

All three credits fields support **variable interpolation**, so you can include dynamic content like `${playerName}` in your credits text.

**When to Use:** Every ending your story has. Good stories often have multiple endings, and each one can have its own unique message, reset behavior, and credits content.

---

### Online Content

**Purpose:** Pull live content from the web.

Fetch real-time data from APIs or AI web searches, then display it. Make stories that react to the real world.

**Key Settings:**
- **Mode** - Direct API call or AI-powered search
- **Query/URL** - What to fetch
- **Display Template** - How to show the results
- **Error Message** - What the player sees if the fetch or AI search fails (default: *"Unable to fetch content."*)

**Fresh every time.** The answer is fetched while the story plays and shown to the player, but it's never saved back into your beat — so the text boxes you laid out in the Visual Editor stay exactly as you authored them. If the call fails (no connection, a rejected API key), the beat shows your **Error Message** in its text box rather than leftover text from an earlier run.

**When to Use:** Current events integration, dynamic content, web-aware narratives.

---

## Logic Beats: The Invisible Machinery

These beats work behind the scenes. Readers never see them directly, but they make your story smart.

### Set Variable/Counter

**Purpose:** Change story state.

Set a variable to true/false or modify a counter value. This is how your story remembers things.

**Examples:**
- Set `hasKey` to `true` when the player finds a key
- Add 10 to `gold` when they find treasure
- Set `reputation` to 50 at story start

<a id="typed-variables"></a>
**True/false and numbers stay what they are.** Give a variable its **Type** in [Story Data ▸ Variables](#story-data) and ASAPS keeps to it. A variable declared *true/false* gets a **true / false** picker instead of a text field, here and everywhere else you write or test it: choice conditions, the **Set Variable** choice effect, the [Condition Beat](#condition-beat), and beat [Requirements](#per-beat-requirements). A *number* variable gets a number field in choice conditions. Even a value typed as text — say `5` for a number variable, or `false` for a true/false one — is stored as the declared type, so `hasKey = false` matches a variable that starts out false. *Text* variables hold whatever you type, exactly as written. Counters always count: a **Change Counter** effect of +2 adds two, even in older stories where the amount was saved as text.

**Calculations (v0.9.71+).** Start the value with `=` (spreadsheet convention) and it's evaluated as an arithmetic expression at runtime:

```
= (var1 + var2) / 100
= score * 2 - penalty
= alice.trust + 5
```

- Supports `+ - * /`, parentheses, and unary minus
- Reference variables and counters by plain name (`score`) or any of the usual syntaxes (`${name}`, `$name$`, `{name}`); names resolve against variables first, then counters
- Character-scoped counters work as `owner.counter` — e.g. `alice.trust`
- Works for both variables and counters, on every operation (set, add, subtract, multiply, divide)

If evaluation fails (unknown name, division by zero, syntax error), the raw string is stored unchanged and a warning appears in the console — never a `NaN` in your story state. And it's fully opt-in: without the leading `=`, nothing is evaluated (`5+3` stays the literal text `5+3`), so existing stories behave exactly as before.

**Counters bound to affect state can't be assigned (v0.9.89).** If a counter has been wired to read a character's feelings (see [Counters that read affect](#counter-binding)), it still appears in the counter picker — labelled *"(mirrors affect state)"* — but greyed out, with the reason and the right substitute on hover: *"trust mirrors affect state — change it with an Add Sentiment effect."* Writing to one would simply be overwritten the next time the character reacts to something. Reading it in a Condition Check is untouched and works exactly as before.

**Flow:** Executes instantly, then moves to the target beat.

<a id="story-data"></a>
#### Story Data: every variable and counter in one place

As a story grows, it gets hard to remember which beat sets `hasKey` and which ones check it. **Story Data** keeps track for you. Click the **Story Data** button in the toolbar (beside **Characters**). The window has two tabs, **Variables** and **Counters**, each showing how many there are.

**The Variables tab** is your story's list of variables. Click **Add Variable** and fill in:

- **Name** — what you call it in beats, conditions and `${name}` text.
- **Type** — *Text*, *Number* or *True / false*. The type decides which kind of field you get wherever you set or test the variable; see [True/false and numbers stay what they are](#typed-variables).
- **Starts as** — the value the variable has when the story begins. It also goes back to this value when an ending's Restart resets variables. (Before v0.9.104 this value was ignored in play and variables started empty; stories that relied on that should check their starting values.)
- **Description** — a note to yourself about what the variable is for. Pickers list a variable by its name alone; rest the pointer on a picker with the variable chosen and the description shows as a tooltip.
- **Keep across restarts** — the variable keeps its value when the player restarts from an ending; see [Keeping just some things across a restart](#keep-across-restarts).
- **Keep when a snapshot is restored** — the variable keeps its value when a Restore Snapshot effect brings the variables back. Only matters in a story with [snapshots](#snapshots-survive).

A name, starting value or description takes effect when you leave the field or press Enter. Every change applies at once and can be undone with Undo. The bin button on the right removes a variable from the list.

![Story Data ▸ Variables: the variable wonderName, a Text variable with a description, set in "Name the wonder" and shown in "Journal entry"](images/111-story-data-variables.png)

You don't have to list a variable before using it: you can also name a new one in a Set Variable beat or a choice's effect. And one variable is built in: **playthrough** counts the runs (1, 2, …); use `${playthrough}` in text or test it in a condition.

**Where each variable is used.** Under every variable you'll find the beats that use it:

- **Set in** — beats that give it a value.
- **Tested in** — beats that check it in a condition.
- **Shown in** — beats that show it to the player, for example as `${name}` in text. This line only appears when there is such a beat.

Click a beat's name and the window closes and takes you to that beat. *nowhere yet* after **Set in** or **Tested in** is worth a second look: a variable that is tested but never set, or set but never tested, may be a leftover.

**Used in the story, not listed above.** Below the list, Story Data shows any variable your beats use that isn't in the list. These work as they are and start empty. Click **Add to the list** to give one a type, a starting value or *Keep across restarts*. If you see a name here that you didn't mean to use, it is often a misspelling of one of your listed variables, and its **Set in** and **Tested in** beats show you where to fix it.

**The Counters tab** shows counters in two groups:

- **Story counters** — numbers that belong to the story and not to a character: a score, the days passed. There is nothing to set up: a story counter exists as soon as a choice's effect, a condition or a Set Variable/Counter beat uses it, so this list fills itself as you write. Each counter has its **Set in** and **Tested in** beats, and two settings of its own:
  - **Starts at** — the value the counter has when the story begins, and again after an ending's Restart resets the counters. Leave it empty and the counter starts at 0. Type a number and leave the field (or press Enter). This saves you a Set Counter beat at the very start of the story.
  - **Keep when a snapshot is restored** — for stories with [snapshots](#snapshots-survive).

  A counter shows its starting value in text from the first beat: `${lives}` reads *5* (or *0*) before anything has changed it. A name that no beat uses as a counter stays as you typed it, so a misspelled `${lifes}` is easy to spot. (Before this, a story counter that nothing had changed yet showed as the raw `${name}`.)
- **Characters' counters** — trust, health, courage: the numbers a character carries, grouped by character, each with its starting value and the beats that use it. You can't edit them here; their names, starting values and meters are set on the character. **Edit in Characters** opens the Characters window (see [Character Counters](#character-counters-stats)). A counter that [follows a character's feelings](#counter-binding) says so in place of **Set in**, because it isn't set directly: choices change the feeling it shows.

![Story Data ▸ Counters: the story counter lives with Starts at set to 5 and the Keep when a snapshot is restored tick box, and below it the character Ada's counters, beginning with gold, which starts at 12](images/112-story-data-counters.png)

---

### Condition Beat

**Purpose:** Branch based on conditions.

Check something and go different directions based on the result. "If this, go here. Otherwise, go there."

**Can Check:**
- Variable values (is `hasKey` true?)
- Counter comparisons (is `gold > 100`?)
- Inventory contents (does player have "Sword"?)
- Timer time left (does the countdown have more than 30 seconds left?)
- Fictional time (is it past midnight in the story?)
- Whether the player has visited a beat
- **Character affect** (added in v0.9.43): mood, emotion intensity, trait value, sentiment toward another character, goal status, or which variant of a character is currently active
- **Location and sensors**: GPS proximity, indoor (beacon) proximity, or whether a device permission was granted

> **Fixed in v0.9.113:** a Condition Check on **Goal status**, **Active variant** or one of the location/sensor checks used to lose its settings when the story ran and always took the *false* branch. They now work as set up. If you built a workaround for that, it's worth a second look.

**Example Logic:**
```
IF hasKey = true
  → Go to "Enter the Tower"
ELSE
  → Go to "Locked Door"
```

**Several checks in one beat:** add them under **More conditions** and choose whether **all** must hold (AND) or **any** one is enough (OR) — see [Compound Conditions](#compound-conditions).

The full set of checks and their per-form fields is documented in [Condition Beats](#condition-beats) further down.

> **"Has the player visited beat X?"** Choose **Visited Beat** as the Condition Type and pick the beat. (It can also be added under **More conditions**, or as a [requirement](#condition-beats) on a beat.) In a story that restores [snapshots](#snapshots-memory), the check can also ask for a visit that was forgotten.

---

### Random Target

**Purpose:** Add unpredictability.

Connect multiple target beats, and the story randomly chooses one. Good for variety on replay.

**Key Settings:** Click **Add Branch** for each possible destination. Every branch has:
- **Target** - The beat this branch leads to
- **Weight** - How likely it is relative to the others (2 = twice as likely as 1; 0 = never drawn). The share of playthroughs each branch gets is shown under it ("33% of playthroughs")
- **When this branch is drawn (optional)** - Effects that run only when this branch comes up — set a variable, add to a counter, give an item, nudge a feeling. The same effect editor as a choice's effects

**When to Use:** Random encounters, varied responses, games of chance.

**Why branch effects matter:** they let luck *leave a mark*. A random encounter that sets `metTheStranger = true`, or a coin toss that nudges trust, is something later beats can react to — and because the branch is a real link in the flowchart, the analysis tools and "Start as if…" presets follow every branch, effects included.

---

### Set Timer

**Purpose:** Create timed events.

Start a countdown. When it expires, the story can jump to a specific beat.

**Key Settings:**
- **Timer Name** - Identifier for this timer
- **Duration** - How long until it triggers
- **Target Beat** - Where to go when time's up

**When to Use:** Time pressure, deadlines, real-time elements.

---

<a id="set-gps-location-beat"></a>
### Set GPS Location

**Purpose:** Write a named set of GPS points into story state — the foundation of dynamic, location-based storytelling.

This invisible beat (📍, Logic group, added in v0.9.83) stores geographic points under a **point set name**. On its own it changes nothing on screen; its power comes from binding: a **GPS Location** beat (the map beat in the Multi Choice → Spatial palette group) can reference the same name from one of its location entries (the entry's `pointName` property), and that single entry expands at play time into one geofence per stored point — each inheriting the entry's target beat, radius, and effects. Scatter points around the player, geofence them, react on arrival: that's the geocaching mechanic in three beats.

**Binding a GPS Location entry to a point set:** in the GPS Location beat's Inspector, each location entry has a **position source** toggle — **Fixed coordinates** (the usual latitude/longitude fields) or **Point set (dynamic)**. Choose *Point set (dynamic)* and enter the point set name; names written by the story's Set GPS Location beats are suggested as you type. The entry then expands at play time as described above. (Bound entries have no fixed coordinate, so they don't show a marker on the authoring map — the points only exist at play time.)

**Mode** (dropdown) — four ways to produce the points:

- **Capture current position** — pins the player's live GPS position when the beat runs. Set a **Fallback latitude / longitude** for when the sensor is unavailable or permission is denied.
- **Set explicit coordinates** — stores author-entered **Latitude** / **Longitude** (WGS84).
- **Randomly scatter points (at play time)** — generates **Number of points** points within **Scatter radius (m)** of a center. **Scatter around** picks the center: *The player's current position*, *Another point set*, or *Explicit coordinates*. The **Placement** dropdown decides where points may land:
  - *Uniform (offline, anywhere)* — pure math; works offline but points may land inside buildings or water.
  - *Walkable (streets & parks, via OpenStreetMap)* — snaps points onto real streets, footpaths, and parks using OpenStreetMap data (no API key). Needs a network connection at play time; falls back to uniform placement when coverage is thin or the lookup fails.

  Either way, when a **Point radius** is set, scattered points keep at least twice that radius away from the center (at most half the scatter radius), so no target counts as reached before the player has taken a step.
- **Place points on a map (authoring)** — preset mode. The **Points** editor in the Inspector is an embedded map (OpenStreetMap tiles): drag the blue center marker, set the radius, click **📍 Generate on streets & parks** to auto-place points on walkable ground, then curate by hand — drag a pin to nudge it, click a pin to remove it, click the map to add one. The curated points are baked into the beat and written verbatim at play time — no network or sensor needed, and you (a human) have reviewed every spot. *Walkable isn't automatically safe — that final check is yours.*

![Set GPS Location in preset mode — the embedded map curator with the dashed radius ring, center marker, generated points, and the Generate on streets & parks button](images/54-gps-point-curator.png)

**Other Key Settings:**
- **Point set name** — The name a GPS Location entry references (its *pointName*) to geofence these points
- **Point radius (m)** — Optional geofence radius stamped on each stored point; falls back to the GPS Location beat's radius when omitted

**Flow:** Executes instantly (capture and walkable-scatter may take a moment for the sensor/network), stores the points, then moves to the target beat. Point sets live in story state and ride through save/resume; any GPS Location beat later in the flow can geofence them by name.

**What the player sees while their position comes in.** Capture, and scatter around the player's current position, need a GPS fix, and even a good fix can take a few seconds. So the player is never left looking at a still screen:

1. **Finding your location…** appears the moment the beat starts reading the position.
2. **Placing the points on the map…** follows while *Walkable* placement looks up streets and parks.
3. If no position has come in after about 10 seconds and you set no fallback coordinates, the message becomes **Waiting for GPS…** ("Step outside or near a window. The story continues as soon as your position comes in."). Outdoors on a phone that was just unlocked, a first fix can take a while. The story carries on by itself once a position arrives. A **Continue without location** button lets the player skip the wait; the point set is then left empty and any GPS Location entry bound to it has nothing to show.

With fallback coordinates set, the fallback is used as soon as that first read comes back empty, with no waiting screen. If location permission is denied, the beat doesn't wait either. Like all player-facing messages, these follow the story's language (see [Multi-Language Translation](#multi-language-translation)).

**On the GPS Location map, too.** A GPS Location beat that triggers on arrival or departure shows **Finding your location…** while it checks that it may use the player's position. A slow first fix no longer counts as a refusal: the beat treats location as refused only when the player (or their device settings) actually turned it down. And if the map images can't load (no internet, or the map server refuses), the map says **Map unavailable offline — the pins and your position still work.** instead of staying plain grey; the note goes away once the map images load.

**When to Use:** Geocaching-style hunts ("three clues are hidden on streets near you — find one"), stories anchored to wherever the player happens to be standing, museum or campus routes you curate on a map in advance, dynamic meeting points.

**Testing without leaving your desk:** the Preview window's [Mock Sensors panel](#mock-sensors) lets you type or nudge a simulated player position and watch the geofences fire.

---

### Inventory Management

**Purpose:** Manage items.

Give characters items or take them away. Items can be transferred between characters too.

**Actions:**
- Add item to character's inventory
- Remove item from character
- Transfer item from one character to another

**Item — pick it, don't guess it.** To the story, "Sword" and "sword" are two different items, so a key picked up as *Rusty Key* won't open a door that checks for *rusty key*. The **Item** field helps you stay consistent: it lists the items your story already knows (the story's own [Items](#project-items) first, then those in your characters' [inventory lists](#character-inventory) and those other beats already use), so you can pick the one you mean. For an item that's new to the story, choose **+ New item...** and type its name. If a name you type differs from a known item only in capitals or spacing, a small note says so (*Another beat or character calls it "Sword". Use "Sword"*) — click **Use "Sword"** to switch to it.

**Item picture.** Click **Choose picture…** to pick (or upload) the picture the inventory shows for the item; **Change** swaps it and the small **×** removes it. Pick it once: the picture belongs to the item's name, so every other beat or effect that adds or hands over the same item shows it too. You need it for items that are new to the story. An item that already has a picture in the story's [Items](#project-items) or in a character's [inventory list](#character-inventory) (any character's, not only the one who holds it), or that is picked up through a [Pick Prop](#pick-prop) beat, keeps that picture: it wins over the one chosen here. The **Add Inventory** and **Remove Inventory** effects on choices, dialog lines and links have the same small **Picture** button.

![The Inspector for an Inventory Management beat: Action "Add to Inventory", Item "sweets", Quantity 1, Character "player", and Item picture showing Sweets.png with Change and × buttons.](images/87-inventory-item-picture.png)
*An Inventory Management beat that gives the player sweets, with the picture the inventory shows for them.*

![A player reply "Thank you, I will." whose effect is Add Inventory "present", with the present's picture and a Change button next to it.](images/86-effect-item-picture.png)
*The same choice on an Add Inventory effect: the reply gives the player a present, and its picture.*

**Character fields:** All three character slots (`Character`, `From character`, `To character`) use the [Character combobox](#character-combobox). **Player** is pinned at the top of the dropdown — picking it routes to the player's inventory and preserves the global single-inventory shortcut some authors rely on. Picking any defined Character stores a stable id link, so renaming a character later updates these references automatically.

**When to Use:** Finding loot, using consumables, trading, losing items.

---

### Update Affect

**Purpose:** Drift a character's mood, fire an emotion, strengthen a sentiment, flip a goal, switch a variant, append a reflection, or snapshot an affect bookmark — from a beat in the flow rather than from a player choice.

This is the logic-beat counterpart to the [affect-aware choice effects](#choice-effects-affect). Use it when the affect change isn't triggered by a player choice — e.g. *"on entering the haunted house, every NPC's fear rises"*, or *"at the end of Act 1, the player feels pride."*

**Authoring surface (v0.9.45+).** The Update Affect inspector renders the **same Effects editor as a player choice** — so everything you already know about choice effects works here unchanged: stack as many rows as you like, mix mood nudges with emotion fires and sentiment adds, drop in a `Bookmark Affect State` row to mark an act-break baseline future conditions can compare against, seed a coherent bundle from the **+ apply template…** dropdown, and watch the live "what does this beat do?" summary update under the rows as you tweak. See [Easier authoring: labels, palette suggestions, templates, and a live summary](#effects-easier-authoring) for the full walk-through — there's only one editor and one set of conventions to learn.

![Update Affect inspector showing the multi-row effects editor with live summary](images/42-update-affect-effects-editor.png)
*An Update Affect beat populated by the **Empathetic — full support** template: a mood nudge, two `Fire Emotion` rows (joy, fear), and two `Add Sentiment` rows (trust, self-shame). The italic teal block at the bottom — `→ the player: feels happier, calmer; joy spikes; fear softens; self-trust grows (+0.40); self-shame eases (−0.05)` — is the live plain-language summary, the same one you see on choice effects.*

**When to Use:** Atmosphere shifts, story-beat-level emotional pivots, the moment the player crosses a narrative threshold and *every* NPC reacts, an act-break "snapshot the world right now" so later acts can compare against the baseline. Also useful as a one-stop place to bundle several affect changes that are *consequences of* a setVariable or condition the engine just evaluated, rather than of any player choice.

> **Project-file note for v0.9.45.** The on-disk shape changed: new Update Affect beats save with an `<effects>` block (one `<effect>` element per row), matching how a choice's effects are serialised. Older projects that used the legacy single-row attributes (`moodValenceDelta="..."`, `sentimentTarget="..."`, `emotion="..."`, etc.) still load and run unchanged — the runtime falls back to the legacy fields when no `effects` array is present. The first time you open a legacy beat in the editor, its existing values are surfaced as Effect rows so you can see them in the new shape; saving the beat then persists the migrated form. Old projects you never re-touch keep their legacy `<UpdateAffect>` element verbatim.

---

### AI Condition

**Purpose:** AI-powered branching.

Let AI analyze the player's current state (variables, inventory, history) and choose the best next path. More flexible than fixed conditions.

**Key Settings:**
- **Evaluation Prompt** - What to consider
- **Categories** - Possible paths
- **Fallback** - Where to go if AI is uncertain

**When to Use:** Complex state evaluation, narrative judgment calls.

---

### AI Dialog Tree

**Purpose:** AI-generated conversations with pre-built branching.

Instead of scripting every possible response, let AI generate a contextually appropriate dialog tree at runtime. The AI produces a complete branching conversation with multiple choices, tailored to the player's current state.

**Key Settings:**
- **Scenario** - Scene description providing context
- **NPC Character** - Who the player is talking to. Uses the [Character combobox](#character-combobox) — pick a defined Character to link this beat to that character's identity. A linked character brings everything that makes them *them* — description, personality traits, mood, the active variant — to the AI on every turn (that's the character's [dossier](#character-affect)), so you write who they are once, in the Character Editor, and every AI beat with that NPC uses it. Free-text names still work.
- **In this scene** - How the NPC behaves *here*: their mood, attitude, what they want right now (*"in a hurry, suspicious of you"*). Who they are comes from the linked character, so this field only needs the scene-specific part — and it can stay empty. For a free-text NPC (no defined character), describe the whole person here, since this field is all the AI knows about them.
- **Exit Targets** - Named exits with descriptions telling the AI when to use each one
- **Max Turns** - Limit conversation length
- **Reply Length** - How long each of the NPC's lines is. **Short** (the default) keeps a line to one to three short sentences with at most one question, the way people talk. **Medium** allows two to four sentences. **No limit** leaves it to the AI, within a compact tree. Trees made before v0.9.168 use Short too, so their lines get a little shorter without any edit; choose Medium to get the old two-to-four-sentence lines back
- **Max choices per turn** - Cap on how many replies the player is offered per exchange (1–4), applied after the opening turn. Leave it empty and the model chooses (usually 2–3). This one number decides how long the player waits: a tree grows *exponentially* with branching, so five turns at three choices is a 40-plus-node tree (about two minutes to generate on any model), while two choices halves it. Five turns with a cap of two is the sweet spot for a personal conversation — set **2** on any AI Dialog Tree with four or more turns.
- **Layout** and **Show Avatars** - In the Visual Editor, under **Dialog Settings**: positioned, chat scroll or chat bubble, and character portraits beside the lines in the two chat layouts (on by default)
- **Context Toggles** - Include variables, inventory, visited beats, choice history
- **System Instructions** - Extra guidance for the AI that writes the tree: what to reference, what to avoid, the tone (*"Reference the player's earlier choices; inform without preaching"*). The player never sees it. (Generated stories could set this before v0.9.110, but the Inspector didn't show it — open such a beat now and you can read and edit what's there.)

**Which model answers?** In-story AI beats use the **Provider for in-story AI** and **Model for in-story AI** from AI settings when you've set them, and your main provider and model otherwise — see [Which Model for Which Job?](#which-model-for-which-job). The generated tree streams in as it is written, and every call logs its round-trip time to the browser console (`[PreviewWindow]` while previewing) so you can see what a change to the cap or the model actually buys.

**Exit Target Features:**
- **NPC Exit Message** - Each exit target can have an optional `npcExitMessage` prompt. When set, the AI generates a farewell line that directly acknowledges the player's last choice before transitioning. This makes exits feel natural rather than abrupt.
- **Exit Reason Tracking** - The AI includes an `exitReason` for each exit choice, explaining what the player said or expressed to satisfy the exit condition. This helps authors debug conversation flow.
- **Routing Plan** - The AI generates a `routingPlan` explaining its reasoning: how it mapped exit conditions to conversation branches and what player signals it looks for. This is logged in the session timeline for debugging.

**AI Prefetching:** The AI DialogTree supports background prefetching. When the story engine knows this beat is coming next, it generates the dialog tree in the background before the beat executes. This eliminates the loading delay the player would otherwise see, making AI conversations feel instantaneous.

**When to Use:** NPCs that feel alive, unlimited dialog, personalized responses.

---

### AI Conversation

**Purpose:** Real-time, free-form AI conversations with author-defined steering rules.

Unlike AI Dialog Tree (which pre-generates a branching tree), AI Conversation generates each NPC response live based on what the player actually types. The author controls the conversation through **directions** -- rules that steer the AI based on what the player says.

**Key Settings:**
- **Scenario** - Scene description
- **NPC Character** - The NPC the player is conversing with. Same [Character combobox](#character-combobox) as AI Dialog Tree — link to a defined Character to keep the identity stable (their description, traits and variants reach the AI every turn), or type a free-text name. Right under the field sits **✨ Develop character with AI…** — a shortcut that drafts a full character profile (personality, mood, speaking style, optional disposition variants) from this beat's scenario and **In this scene** notes, then links the accepted character to the beat. See [AI Character Development](#ai-character-development).
- **In this scene** - How the NPC behaves in this conversation: mood, attitude, what they want right now. Leave identity to the linked character; for a free-text NPC, describe them here too.
- **Opening Line** - Fixed first line (if empty, the AI generates one)
- **Max Turns** - Conversation length before fallback exit
- **Reply Length** - How long the NPC's replies are. People talk in short turns, and an AI left to itself often answers in several paragraphs. **Short** (the default) keeps a reply to one to three short sentences and one question at a time. **Medium** allows a short paragraph. **No limit** leaves the length to the AI. The AI reads your System Instructions after this rule, so if you ask for a particular length there, that normally wins. Conversations made before v0.9.168 use Short too, so their replies get shorter without any edit; choose No limit to get the old behaviour back
- **Fallback Exit Target** - Where the story goes when Max Turns runs out, or when no AI is available (no provider set up, or the request fails), so the player can always leave the conversation. Directions with an **Exit** action can leave earlier. When you link onward from an AI Conversation with the Co-Designer or the Inspector's beat suggestions, ASAPS fills this field for you if it is empty; an exit you have already set is kept. Older projects sometimes carried a plain onward link on an AI Conversation that the Inspector never showed; when you open such a project, that link moves into this field, so you can see it and the story plays exactly as before
- **Closing line when turns run out** - Optional instruction for the NPC's last line when Max Turns is reached (*"apologise that time is up and suggest meeting again next week"*), so the conversation ends gracefully instead of stopping mid-exchange
- **Enable Voice Input** - Show a microphone button for speech-to-text input. Off by default; AI-generated stories leave it off. The microphone is only there while STT is also switched on (header **STT** menu) — see [STT in AI Conversations](#stt-in-ai-conversations)
- **Context Toggles** - Include variables, inventory, visited beats, choice history
- **System Instructions** - Additional rules for the AI

![Max Turns set to 10 and, below it, Reply Length set to Short (1-3 sentences, like talk), with the note that people talk in short turns](images/118-aiconversation-reply-length.png)

**Presentation: Chat vs Dialog (v0.9.82).** AI Conversation can look like a messaging app *or* like a classic dialog scene — your pick, per beat. Select the beat in the flowchart and open its **Visual Editor** tab; the choice lives in the left panel's **Conversation Settings** section (deliberately *not* in the Inspector, because it's a visual-presentation decision):

- **Chat (scrolling panel)** — the default. A responsive, messaging-style scrolling conversation panel. Existing conversations keep this look unchanged.
- **Dialog (back-and-forth, positionable)** — a positioned NPC dialog box plus a free-text reply field (with the same microphone button when voice input is on), styled like a Dialog Tree. Because the dialog box and input are positioned elements, this mode is fully at home in **Fixed-canvas** projects — place them exactly where you want on the stage, with your theme's text-box styling and the beat's background behind them.

The Visual Editor preview is faithful in both modes: chat mode shows the real scrolling panel seeded with your opening line, dialog mode shows the positioned boxes, and switching between the two re-bakes or clears the positioned elements live.

![AI Conversation in the Visual Editor — the Conversation Settings section with the Presentation choice (Chat mode shown)](images/55-aiconversation-presentation.png)

**Conversation Directions:**

Directions are the heart of AI Conversation. Each direction has a **trigger** and an **action**:

**Trigger Types:**
| Trigger | What It Detects |
|---------|----------------|
| **Topic Mention** | Player mentions specific keywords |
| **Sentiment** | Player's emotional tone (positive, negative, angry, curious) |
| **Turn Count** | Conversation reaches a certain number of turns |
| **Variable** | A story variable has a specific value |
| **Custom** | Free-text description evaluated by AI |

**Action Types:**
| Action | What Happens |
|--------|-------------|
| **Steer** | Give the AI a steering instruction (e.g., "mention the hidden passage") |
| **Exit** | End the conversation and go to a target beat |
| **Set Variable** | Set a story variable based on the conversation |
| **Multi-Action** | Combine actions (e.g., steer + set variable, or exit + set variable) |

**Advanced Direction Features:**
- **Variable Guards** - Directions can require a variable before they activate: name it in **Requires Variable**, and add a **Required Value** if it must have a particular value rather than just be set (e.g., only trigger the "secret info" direction if `hasKey` is true). Tick **Is NOT** to turn the guard around: the direction then applies only *until* the variable is set (or has the Required Value). That suits a direction such as "the player does NOT mention wings → bring the conversation back to wings", which should stop once wings have come up: let the direction that hears about wings set a variable, and guard the nudge with that variable and **Is NOT**. (This is separate from **Negate (NOT)**, which turns the *trigger* around.) When one direction sets a variable and another requires it, a steering direction unlocked this way can act on the same player message, but a direction that **exits** waits for the player's next message. A chain such as "order complete, then confirmed" therefore always gives the NPC a turn to ask before the conversation ends
- **Once-Only** - Mark a direction to fire at most once per conversation
- **Negate Triggers** - Invert a trigger (fires when the condition is NOT met)
- **AI Value Extraction** - Instead of setting a static variable value, provide an extraction prompt and let the AI determine the value from the conversation context
- **Exit Messages** - When an exit direction fires, the NPC can deliver a farewell line that acknowledges what the player just said

![One direction in the Properties panel. Trigger Topic Mentioned with Negate (NOT) ticked and the keyword wings; Requires Variable wings, Required Value true, and Is NOT ticked; the action steers the conversation back to chicken wings](images/117-aiconversation-direction-guard.png)

*This direction nudges the conversation back to wings whenever the player talks about something else, and stops once the variable* `wings` *is "true".*

**When to Use:** Open-ended conversations, investigation scenes where the player can ask anything, therapy/counseling simulations, NPC shopkeepers, any scenario where pre-scripted branches feel too limiting.

**Example Setup:**
```
Scenario: "The player meets a merchant in a bazaar"
NPC: "Fatima" (a defined character: shrewd but fair, loves haggling)
In this scene: "slow day at the stall, eager to make a sale"

Directions:
  1. Topic "price, cost, expensive" → Steer: "offer a 10% discount"
  2. Sentiment "angry" → Steer: "apologize and offer a gift"
  3. Topic "secret, hidden, special" + requires secretContact=true
     → Exit to "Back Room" beat + set variable visitedBackRoom=true
  4. Turn count >= 5 → Exit to "Market Square" beat
```

---

### AI Summary

**Purpose:** Generate a story recap.

AI creates a personalized summary of the player's journey—their choices, discoveries, and path through the story.

**Styles:**
- **Narrative** - Prose summary
- **Bullet Points** - List of key events
- **Reflection** - Thoughtful commentary

**Ending or checkpoint?** An AI Summary with **Show Restart** on is an ending, and its **Restart at** picker says where the replay begins (the title screen, the project's start beat, or any beat) — required while the button is shown, flagged in red when missing, and drawn in the flowchart as a dashed teal **↺ Restart** link, just like an [End Screen's](#restart-target). Its reset options work the same way too. The separate **Continue to** link in the Connections section is only for a summary used as a mid-story checkpoint, not an ending.

**When to Use:** End-of-chapter recaps, endings that reference your journey, "Previously on..." moments.

---

# Part 4: Characters & Assets

A great experience needs a great cast and a rich world. Let's populate yours.

## Characters

![Character Manager](images/03-character-manager.png)
*The Character Manager panel*

### Why Characters Matter

Characters aren't just pretty faces. They're miniature systems in their own right:
- Multiple visual appearances (happy, sad, angry)
- Their own counters (health, trust, energy) — which you can either move by hand *or* bind to what the character actually feels
- Inventory they carry from beat to beat
- A personality (Big Five traits and an archetype) that quietly modulates how they react
- A 2D mood (valence × arousal) that can drift over the session
- Directed feelings — sentiments — toward the player and other characters
- Goals that the runtime tracks and that fire pride/joy or shame/sadness when met or failed
- Optional **variants** — alternate persona overlays sharing one stable id (introvert/extrovert Alex, masculine/feminine Sam) that the player can switch between

You can ignore all of this and ship a perfectly good story with just names and pictures. But if your AI-driven characters need to *feel like someone* — and especially if you want them to react differently depending on what the player has done — these are the dials.

### Creating a Character

1. Click **Characters** in the header
2. Click **Add Character**
3. Fill in the basics — the Basic tab opens with the portrait and the two names:
   - **Portrait** - Click the square to pick or upload the picture shown beside this character's lines
   - **Display Name** - What interactors see (e.g., "Elena Blackwood")
   - **Name** - How you and the AI refer to the character while writing — in the speaker picker, AI prompts and exports (e.g., "elena")
   - **Kind** - Player, NPC, or Companion (the Character Manager's filter lets you show *All kinds* or just one)
   - **Pronouns** - she/her, he/him, they/them or your own; used when the character plays a [role](#roles) and text says `${@role.they}`
   - **Description** - Notes for yourself
   - **Theme Color** - The character's colour: it marks them around the builder, and with [Use each character's Theme Color](#speaker-display) on, their name is drawn in it when they speak
   - **Speaks as an inner voice** - For a voice in the player's head rather than someone in the room: an inner critic, an old belief, a quieter second thought. See [Inner voices](#inner-voices)

   The character's fixed **ID** is shown in small print at the bottom of the Basic tab; conditions and saved games refer to it, so it never changes.

   The **States** and **Counters** tabs belong to the advanced mode: they appear when your Inspector is set to advanced, or as soon as the character uses them. In basic mode, **More: States, Counters…** at the end of the tab row reveals them.

Prefer to *describe* the person instead of filling in fields? The template picker that opens on **Add Character** includes a **✨ Generate with AI** card — write a plain-language brief and the AI drafts the whole profile for you. See [AI Character Development](#ai-character-development).

<a id="character-appearances"></a>
### Character States

Characters can have several looks, which ASAPS calls **states**:

1. In the character editor, open the **States** tab (in basic mode, click **More: States, Counters…** first)
2. Click **Add State**
3. Give it an internal name and a display name (e.g., "happy", "angry", "wounded")
4. Click **Select Image** to pick or upload its picture
5. Optionally click **Set as Default** on the state the character should start in

In your story, you can then show the character in different states. Elena can look happy when things go well and worried when they don't. In the Visual Editor you choose the state a character element shows; in a Dialog Tree each line can change it as the conversation goes (see [How the speaker looks on a line](#speaker-looks)).

![The character editor's States tab for the Wolf: two states, "friendly" (Friendly, marked Default) and "angry" (Angry), each with its picture, a Select Image button and, for the angry one, Set as Default.](images/89-character-states.png)
*The Wolf has two states. Friendly is his default; a dialog line can switch him to Angry.*

### Character Counters (Stats)

Track numeric values for each character:

1. Open a character in the Character Editor and click the **Counters** tab
2. Click **+ Add Counter**
3. Configure:
   - **Name** and **Display Name** — the internal key ("trust") and the label the interactor sees ("Trust"). The editor shows you the reference you'll use in conditions and calculations underneath, e.g. `ada.trust`.
   - **Initial** — the value the counter starts at
   - **Min / Max** — the range the meter spans (more on this below — it matters more than you'd think)
   - **Colour** and the **eye** toggle — how it looks, and whether it's visible at all
   - **Show Level Meter** — tick this to unfold the display controls: a horizontal/vertical **Orientation**, and **Show Value** with a format: `75`, `75/100`, `75%`, or *words* (see [Words instead of numbers](#counter-bands))
   - **Keep across restarts** — next to *Show Value*: the counter keeps its value when the player restarts from an ending, instead of going back to *Initial* (see [Keeping just some things across a restart](#keep-across-restarts))
   - **Keep when a snapshot is restored** — the counter keeps its value when a Restore Snapshot effect brings the counters back (see [What survives a restore](#snapshots-survive))

Counters are **scoped to the character**, so two characters can each have a `trust` without colliding. To change one during play, use a **Set Variable/Counter** beat with **Owner** set to that character, or a **Change Counter** / **Set Counter** effect on a choice.

<a id="meter-frame"></a>
#### Showing counters on stage — the Meter Frame

A counter that's only in the data does nothing for your interactor. The **Meter Frame** is the little panel that puts them on screen. Scroll to the bottom of the **Counters** tab, tick **Enable**, and choose:

- **Dock To** — *Character* (the frame floats beside the character's sprite, positioned by **Anchor Position**, on a fixed canvas and in the responsive layout alike) or *Screen Corner* (pinned to one of the four corners, with a small **HUD layout preview** showing how it will stack alongside any other overlays in that corner). The preview has a **Desktop / 📱 Phone** toggle: flip it to Phone to see the same corners packed against a phone-portrait stage. In a responsive story, this character's cards fold into the compact strip described below there. A fixed-canvas story laid out at desktop size keeps its cards on a phone and shrinks them with the rest of the stage.
- **Offset X / Y**, and a **Style** block: background, border colour and width, corner radius, padding, opacity.
- **Show Labels**, plus **Meter Width**, **Meter Height** and **Spacing** for the bars themselves.

The frame draws every counter whose eye toggle is on, in the order they're listed, and it carries a **header with the character's name and their colour dot** *(new in v0.9.89)*. That header matters as soon as you have two characters with meters: two frames docked in the same screen corner used to look like one character's counters duplicated, and since only one set responded to anything, the other looked broken. Now the HUD says whose meters it is.

<a id="hud-contents"></a>
**What a character's HUD can show.** Three things, and only these: the counters on this tab whose eye toggle is on (drawn in the Meter Frame), the character's inventory when its **Inventory Frame (HUD Overlay)** is enabled, and their mood when the [Mood HUD](#mood-hud--show-a-characters-mood-on-stage) is on. A character with none of them has an empty HUD: the Preview's Debug panel then says *nothing to show* next to their name, rather than *shown*.

Counters that belong to no character (*Global*, or *Story-global (no character)*, in the counter pickers) are story-wide, so no character's HUD shows them. If the player should watch a value, make it a counter on this tab, turn its eye on, and pick this character's counter when you change it. The other way round, a counter whose eye is on but which nothing in the story changes sits at its start value all game; Debug ▸ Problems names it (*Meter never changes*). The Player template's Health and Energy are the usual example: delete them or hide them if your story doesn't use them.

<a id="hud-reveal"></a>
**When the HUD appears — "Show HUD".** Right under the Meter Frame header sits a **Show HUD** dropdown that decides when *all* of this character's HUDs (meters, mood pad, inventory) come on screen:

- **When {name} first appears** *(the default for everyone but the player character)* — the HUD stays hidden until the first beat or dialog line that features the character: they speak it (speaker linked to or named as them), they are placed on stage, or they are the AI Conversation partner. A trust meter for someone the player hasn't met yet would give the game away; now it arrives with her.
- **From the start of the story** — the HUD is there from the first beat after the title screen. The player character's own HUD defaults to this.
- **When a variant is chosen (the player picks a persona)** — offered for characters with [variants](#variants--alternate-persona-overlays-for-one-character): the HUD waits until a variant is chosen or switched in.

![The Show HUD dropdown under the Meter Frame header on the Counters tab, set to "When … first appears", with its explanation below](images/74-show-hud-setting.png)

This is one reason to [link speakers](#link-dont-label) even when you hide their names: the link is how ASAPS knows who has appeared. Starting the Preview mid-story counts the beats already visited, so a character met earlier on that path shows their HUD straight away.

> **Will your interactor know what it is?** A bar labelled *Trust* in the corner is still a bar they've never seen before. The [Explanation beat](#explanation) labels the HUDs that are actually on screen, and every beat carries an *Explain HUDs on entry* checkbox that does the same thing in place — worth one beat early on.

<a id="counter-binding"></a>
#### On phones — the compact HUD strip

A stack of meter cards that looks fine on a desktop stage can cover a third of
a phone screen before the story gets a pixel. So on phone-sized stages (under
640 px wide — responsive stories on a phone, or a fixed story authored at phone
size) ASAPS collapses every screen-docked HUD in a corner into **one slim
strip**:

![Phone-portrait preview of a responsive story: the three suspicion meters folded into one strip, pulsing "Suspicion: Brandt +1" after a choice](images/65-compact-hud-strip.png)
*A responsive story at the Preview's Phone portrait size. A fixed-canvas story laid out at desktop size keeps its full cards there (see below).*

- meters become the character's initials plus a micro-bar (a `+2` marks
  further counters), inventories become an item count, mood tokens shrink to
  a small token;
- when a value changes while the strip is collapsed, the strip glows and shows
  the delta for a moment (*Brandt +1*, *+1 item*) — the "your accusation
  landed" moment is kept, just smaller;
- **tap the strip** to open that corner's full cards over the story; tap
  anywhere, move to the next beat, or just wait a few seconds and they fold
  again. The open panel reserves no space, so story text never reflows
  around it.

The strip only reserves its own height, so on a phone the text starts a few
lines lower instead of a few paragraphs lower. It is on by default for phones
only: **Project Settings ▸ Screen panels ▸ Compact HUD on phones** is set to *Auto —
collapse on phone-sized stages*, and also offers *Always — collapse on every
stage* (useful to check the strip on a desktop preview) and *Never — always
show full cards*. A fixed-layout story authored at 1024 px and shrunk onto a
phone keeps its full cards — the whole stage scales together there, and the
strip would scale down with it.

Beats with a spatial background (Movement Choice and Pick Prop hotspots over
an image) reserve space against screen HUDs too, the same way text beats do.

#### Counters that read affect — "a display, not a mechanic"

Here's the idea, and it's a genuinely useful one: **a counter doesn't have to be something you move. It can be a window onto something the character actually feels.**

Say you want a trust bar. Traditionally you'd hand-author every trust change: *this choice +10, that one −15*. That's honest work and sometimes exactly right — you know precisely what the number does. But ASAPS also models feelings properly: characters carry **sentiments** toward people, **emotion levels**, and a **mood** that drifts (see [The Affect Tab](#character-affect)). Until v0.9.89 those two systems couldn't meet. You could have a trust *bar* or modelled *trust*, never both.

Now you can **bind** a counter to affect state. The meter renders exactly as before — same bar, same colours, same frame — but its value is read live from the character's feelings instead of stored. You stop writing to it, and it starts reporting.

**Setting it up.** Every counter in the Counters tab has a **How does this change?** picker with four options, phrased about your fiction rather than the machinery:

| Option | What it gives you |
|---|---|
| **You set it at specific moments** | An ordinary counter. You decide exactly when it changes and by how much, using effects. This is the default and nothing about it has changed. |
| **It responds — a feeling toward someone** | Reads a **sentiment**. Pick the **Feeling** (free text — "trust", "respect", "fear"), who it's **Toward**, and optionally who it's **Held by**. Directed and two-sided: negative trust is distrust. |
| **It responds — an emotion they feel** | Reads an **emotion level** — an intensity from none to overwhelming. Fear has no opposite, so this one is always one-sided. The **Emotion** field auto-completes from the built-in emotion names (fear, anger, joy, shame…), and accepts anything else you type. |
| **It responds — their overall mood** | Reads one **Axis** of the character's mood: *Valence — unpleasant … pleasant* or *Arousal — calm … excited*. |

**Held by** is the quietly powerful one. Leave it as *(this character)* and the meter shows how *they* feel. Point it at someone else and you get the player-facing bar every social scene wants: *does the caseworker trust me?* — a meter that lives on the player but reads the caseworker's sentiment.

![Binding a counter to a sentiment](images/61-counter-source-sentiment.png)
*The Counters tab with Trust bound to a sentiment. Note that **Initial** greys out — a bound counter has no stored value to seed. The preview underneath answers the only question that matters: what will this bar actually do?*

<a id="counter-projection"></a>
#### The one rule: the bar starts at zero

This is the part worth reading twice, because it's the thing that surprises new authors.

Feelings inside ASAPS are signed and small: a sentiment runs from **−1 to +1**, a mood axis likewise. Counters are usually **0 to 100**. So something has to translate, and ASAPS uses exactly one rule, with no setting to get wrong:

> **The bar starts at zero — wherever zero happens to fall in your Min…Max — and grows toward the value.**

Which means your **Min** is not just a display bound. It's you telling ASAPS whether this feeling has an opposite:

- **`Min: 0, Max: 100`** — zero is the left edge, so the bar fills rightward from it. The familiar gauge. Negative feeling clamps to an empty bar, which is the honest reading of *"I'm not modelling distrust"*: nothing yet.
- **`Min: -100, Max: 100`** — zero is the **centre**, so the bar grows *outward* from the middle. Distrust now reads as distrust rather than as "a bit less trust". This is almost always what you want for a two-sided feeling like trust or respect.

Asymmetric ranges work too, and fall out of the same rule — `Min: -50, Max: 100` puts zero a third of the way in.

What ASAPS deliberately does *not* do is squash −1…+1 onto 0…100 so that neutral sits half-full. That would show a character who feels nothing as a half-filled bar, which reads as a partial score. Zero means empty, or centre. Always.

**The preview shows you all of this.** Under the source fields there's a live **Preview**: drag the strength slider and watch the readout — *strength −0.45 → **−45** / 100 → **wary*** — with the bar rendering the real geometry, growing leftward from the centre and turning red for the negative direction. It's interactive rather than live because at authoring time there's no running story to read a real sentiment from; dragging the slider is the honest equivalent, and it answers your actual question. If the bar surprises you here, it will surprise you in play — fix it now.

![The preview at a negative strength, with the band ladder below](images/62-counter-bands-and-negative-preview.png)
*Strength −0.45 projects to −45 on a −100…100 range, the bar grows leftward from the centre, and the readout says "wary". The band ladder that produced that word is directly underneath.*

**A gentle nudge about polarity.** If you name a sentiment after one of the built-in emotion names — *fear*, *anger*, *shame* — while Min is still below zero, an amber hint appears: *"fear usually has no opposite — 'negative fear' isn't a state. Set **Min** to 0 unless you really do mean the reverse feeling."* It's a suggestion, not a rule. Sentiments genuinely vary: *trust* is two-sided, *fear of the wolf* is not, and only you know which you meant. ASAPS never silently clamps a value you deliberately authored — the help belongs here, at authoring time, where you can see it and overrule it.

<a id="counter-bands"></a>
#### Words instead of numbers

A number is precise. A word is readable. Bands let you have the second without teaching your interactor the first.

Under the preview, a **Words instead of numbers** block lets you give the counter a ladder of thresholds — each one a value and a phrase. Set **Show Value** to the *words* format and the readout shows the phrase covering the current value instead of the digits: **−100** *strong distrust* · **−60** *wary* · **−20** *neutral* · **20** *trusting* · **60** *deep trust*.

Click **Suggest wording** and ASAPS seeds a ladder appropriate to the source *and* switches the value format to words for you. (If nothing changes on screen, check that **Show Value** is ticked — the format picker only shows when it is, and the *words* option stays greyed out, reading *"words — add them below"*, until at least one band exists.) Every row is editable and deletable; delete them all and you're back to a bare number. The suggestions are:

| Source | Suggested ladder |
|---|---|
| Two-sided sentiment (Min below 0) | strong distrust · wary · neutral · trusting · deep trust |
| One-sided — an emotion level, or any counter with Min 0 | none · slight · moderate · strong |
| Mood axis (Min below 0) | unpleasant · flat · pleasant |

Thresholds don't have to be written in order, and a value below every threshold falls back to the lowest phrase — the readout is never blank.

Nothing about bands is affect-specific — the runtime resolves them on any counter — but the band editor currently lives inside the binding block, so in practice you'll be adding them to bound counters. (A ladder you've already created survives if you switch that counter back to *You set it at specific moments*.)

**Why the suggested ladders include a "neutral" band.** Every point on the range always resolves to *some* word, so there's never a blank readout. The thing to watch is subtler: a ladder with no neutral band puts a judgemental word on the opening value, and that word is the first characterisation your interactor ever receives. Since sentiments start at exactly zero unless you seed them, "wary" at the top of the story asserts a suspicion nobody has earned yet. If you *have* seeded an opening stance — a guarded character who genuinely opens wary — delete the neutral band without a second thought. That's characterisation, and a useful one.

> **Band phrases translate.** Both the counter's display name and its band phrases are picked up by [translation](#multi-language-translation), so a meter reading *"wary"* in English reads *"misstänksam"* in a Swedish export. The thresholds themselves are numbers and stay as they are.

**Turning the label off.** With **Show Labels** on (the Meter Frame default), each meter shows its name on the left and the readout on the right above the bar. Turn Show Labels off and the name disappears while the readout moves inline, right beside the bar — so a compact frame can read simply `▓▓▓░░ wary`.

**Words with no bar at all.** Untick **Show Level Meter** while leaving **Show Value** on with the *words* format, and the meter drops the bar entirely — the frame shows just the name and the phrase, `Trust  wary`. Useful when the exact quantity is none of the interactor's business and only the shift in wording should register.

<a id="derived-counters-readonly"></a>
#### Bound counters are read-only

Once a counter reads affect state, assigning to it stops making sense: the next time the character appraises something, your written value is gone. You'd have found a bug, not a feature. So ASAPS refuses the write, visibly rather than silently:

- In **Set Variable/Counter** and in the **Change Counter** / **Set Counter** choice effects, a bound counter still appears in the picker — labelled *"Trust — Ada (mirrors affect state)"* — but greyed out and unselectable, with the reason on hover: *"trust mirrors affect state — change it with an Add Sentiment effect."* It names the substitute, too: an **Add Sentiment** effect for a sentiment binding, **Fire Emotion** for an emotion level, **Nudge Mood** for a mood axis.
- The **Input Text** beat's *save to counter* field drops bound counters from its suggestions, and warns you if you type one by hand.

They're shown disabled rather than hidden on purpose: an author who has just defined a counter and then can't find it in the picker would reasonably conclude the picker is broken.

**Reading them is completely fine.** A Condition Check can test a bound counter exactly like any other — `ada.trust > 40` works, and resolves to the live derived value. Only writing is blocked.

**And if you want direct control, you already have it.** Leave the source on *You set it at specific moments*. Authored and bound counters are equal citizens, they can sit side by side in the same frame — *Gold: 42* next to *Trust: ▓▓▓░░* — and a story that never touches affect is entirely unaffected by any of this.

<a id="counter-binding-in-play"></a>
#### Seeing it work

Open the Preview Window and play a beat or two. Bound meters resolve live, so they move as the character's feelings move — in the Preview Window and in an exported HTML story alike.

The **Visual Editor** shows the frame too, so you can see where it sits and how big it is, but bound counters read **zero** there. That's deliberate rather than a bug: no story is running, so there is no sentiment to read, and showing an invented number would be worse than showing none. Use the Preview Window whenever you want to see real values.

![Bound meters running in the Preview Window](images/64-bound-meters-in-preview.png)
*Ada's frame after a harsh choice. Gold hasn't budged — nothing wrote to it. Trust has grown leftward from the centre and reads "wary", Fear has filled from the left edge and reads "uneasy", and Spirits has dropped to −44. The choice fired affect effects; the meters simply reported. The Debug panel on the right shows the same state underneath — mood, fear level, and "mild anti-trust toward You".*

**Try this first.** Start a project from the **Counters that read affect** template ([Templates](#templates)), play it, then go and read the character's Counters tab with the running behaviour fresh in your mind. The wiring makes far more sense once you've watched a bar do the thing.

> **A note on paradigm.** This is the systems-not-scripts idea in miniature. A hand-authored trust counter is a script: you decide, in advance, what every choice is worth. A bound meter is a system: you describe how the character *reacts*, their personality shapes how strongly, and the display reports whatever the interaction produced — including combinations you never explicitly wrote down. Neither is better. But if your story is about a relationship rather than a resource, the second one usually surprises you in the right way.

### Character Inventory

What can this character carry?

1. Open the **Inventory** tab in the character editor
2. Click **Add Item** for each item the character starts with, and give it an internal name, a display name, a picture (**Add Image**), a description and a quantity. Inventory beats, effects and conditions refer to the item by its internal name.
3. To show the items on screen, tick **Enable** under **Inventory Frame (HUD Overlay)** and choose where the panel sits and how it looks (item size, columns, style)

A panel docked to a **Screen Corner** is always shown. A panel docked to the **Character** is shown as well, in the Preview and in exported stories, unless you tick **Show on demand only (Ctrl/Cmd+I)** for that character (the box is offered when **Dock To** is *Character*). Each character has their own box. A panel with the box ticked stays away until the player presses Ctrl+I (⌘I on a Mac), in the Preview and in an exported story alike. It appears at once, on the screen that is up, and the same key hides it again. In the Preview, the inventory button in the bottom bar (*Show on-demand inventories* / *Hide on-demand inventories*) does the same. The key and the button act on every panel with the box ticked; panels without it stay as they are. A phone has no such key, so leave the box unticked for stories played on phones. Either way a panel is only drawn while its character carries something.

The character has these items from the start of the story; the player's character carries them in the player's inventory, so *player has …* conditions see them. They come back when the story restarts (or when an End Screen resets the inventory). During the story, use Inventory beats (or Add Inventory effects) to give or take items. The inventory panel always shows what the character **carries right now**: an item appears when it is given and disappears when it is taken, and the name and picture come from this list when the item is on it. When the panel is in the way, the player clicks its title (*Inventory ▼*) once to fold it into a small badge at the panel's top-right corner, showing the number of items; it stays folded from beat to beat until they click the badge to open it again. On phones it starts folded. Speech bubbles keep clear of a character's inventory and meter panels. An item that isn't on this character's list takes its record from the story's [Items](#project-items) list, and failing that from another character who lists it.

![The Preview: the Wolf, now angry, says "Sweets? Then hand them over. NOW!" with the replies Never! and Here, take them.; in the bottom-right corner the inventory panel shows the sweets' picture.](images/90-angry-wolf-inventory.png)
*Play in the Preview: the sweets the player was given appear in the inventory panel, and the Wolf shows the angry look his line asked for.*

<a id="project-items"></a>
### The Story's Items

Is it *sword*, *Sword* or *old sword*? When the hero picks up a sword in one scene and a guard checks for it three scenes later, both have to use the same name. The story's own item list keeps that simple: every item, once, whoever ends up holding it.

Open **Characters** and switch to the **Items** tab (next to **Characters**). Click **Add Item** for each thing in your story and fill in:

- the **internal name**: the name beats, effects and conditions match the item by,
- the **display name** players see, and a **picture** (**Add Image**),
- a **description**,
- a **category** (Misc, Weapon, Armor, Consumable, Quest or Key) and whether it's **Stackable** (and up to how many).

These are the same fields as an item in a character's [Inventory](#character-inventory), without the quantity: who has how many is still set on the character (what they start with) or by the story (Inventory beats and effects). Each field you change is one Undo step, and the display names and descriptions are [translated](#multi-language-translation) with the rest of the story.

![Characters ▸ Items: a short explanation, the Add Item button, and one item with the internal name "sword", the display name "Old Sword", an Add Image button, the description "Rusty but sharp", the category Misc and the Stackable checkbox](images/106-characters-items-tab.png)
*An item defined once for the whole story.*

**Already keeping a "storage" character?** Some stories gave their items to a character nobody meets, just to have them listed somewhere. If your characters' inventories hold items the Items tab doesn't have yet, a **Bring in N items from characters** button copies them over (each name once). The characters keep their own copies.

**Where the list helps.** The item fields in [Inventory Management](#inventory-management) beats, in the Add/Remove Inventory effects and in item conditions offer the story's items first, so you pick the item instead of retyping it.

**Which record a player sees.** When the story plays, an item's name and picture come from the holder's own inventory list if the item is there, otherwise from the story's Items, otherwise from another character who lists it. So a character can still have their own version of an item, and everyone else gets the story's.

### Speaker Portraits

Give your characters a face that appears alongside their dialog. Speaker portraits are small images (typically a face or headshot) that display inside or above the text box whenever that character speaks.

1. Open a character in the Character Editor
2. Switch to the **Visual** tab
3. Scroll down to **Speaker Portrait**
4. Upload a portrait image (square or near-square works best)

To enable portraits globally, go to **Project Settings ▸ Dialogue ▸ Speaker Display** and check **Show speaker portraits**. You can also choose where portraits appear and how large they are — see [Speaker Display Settings](#speaker-display) for details.

**Tip:** Portraits are different from character states. States are the full-body images placed on the visual stage; portraits are small face images shown in the text box during dialog.

### Character Name Translations

When your project has translation languages configured, the Character Editor gains a **Translations** tab (marked with a globe icon). This lets you enter translated display names for each character, per language.

1. Make sure you have at least one translation language configured (see [Multi-Language Translation](#multi-language-translation))
2. Open a character in the Character Editor
3. Click the **Translations** tab
4. Enter the translated display name for each language

When AI translation runs on your project, character name translations are auto-populated and kept in sync with translation resource files. During playback with a translation active, the translated name appears as the speaker label in text boxes.

<a id="character-combobox"></a>
### The Character Combobox — One Field for Every Character Reference

Anywhere in the Inspector that asks for a character — a beat's speaker, an inventory recipient, an AI NPC name, a per-node speaker inside a Dialog Tree — you'll see the same control: a **Character combobox**. Click into it (or start typing) and a dropdown opens with everything you might want to pick:

- **Pinned options** at the top — context-specific shortcuts. For a beat speaker the pins are *(Default — Narrator)*, *Narrator*, and your Player character (shown as e.g. *"Red (Player)"*), followed by your [roles](#roles) (*@ The confidant*) when the project has any; a Dialog Tree line's NPC Speaker pins just the roles. For inventory beats and the player-side fields the pin is *Player*.
- **Characters** — every Character you've defined in the Character Manager, each with its color dot and display name.
- **Used names** — every free-text speaker / character name used elsewhere in your project, with a usage count next to each (e.g. *"Mysterious Stranger 3×"*). Picking one stores it as free text — handy for keeping ad-hoc names consistent without committing to a full Character record.
- **+ Define "<typed name>" as a Character** — appears at the bottom of the dropdown when whatever you've typed isn't yet a defined Character. Click it to open the Character Manager pre-filled with that name, ready for you to add details.

**Where you'll see it.** The same combobox appears everywhere a character is referenced — five distinct sites in total:

1. The **Speaker** field on every beat type (used for TTS voice routing and speaker labels).
2. The **NPC Speaker** field on each individual node inside a **Dialog Tree** — so a single Dialog Tree can naturally flow Granny → Wolf → Granny by giving each node a different linked speaker.
3. The **Character**, **From character**, and **To character** fields on **AddRemoveInventory** beats. *Player* is pinned at the top of these dropdowns and preserves the global single-inventory routing some authors rely on.
4. The **NPC Character** field on **AI Dialog Tree** beats.
5. The **NPC Character** field on **AI Conversation** beats.

In the two AI cases the dropdown is filtered to non-player Characters — the player is never the NPC.

**What "linking" means.** When you pick a defined Character, the field shows a colored chip with the character's name and a small **✕** unlink button. The chip is a stable link to that character's identity — not just a string copy — so:

- Renaming the Character in the Character Manager updates **every** linked field across your project automatically.
- TTS voice routing, speaker portraits, and other character-aware features look up the linked record once and stay in sync.
- For AI Dialog Tree and AI Conversation, linking the NPC field to a Character means the character's **description**, traits, mood and active variant reach the AI on every turn. Write the persona once on the Character record and every AI beat with that NPC uses it — and when you later refine the character, every scene picks up the change. The beat's **In this scene** field is then just for how the NPC behaves in that particular scene; nothing is copied into it, and nothing you type there is written back to the character.

> **Opening an older project?** Earlier versions copied the character's description into the beat's field (then called *NPC Personality*). When a project opens, a field that still holds an exact, untouched copy of the linked character's description — or of one of its variants' — is cleared, because the character already supplies it. Anything you edited or wrote yourself stays exactly as it is.
- If you ever delete a Character that's still linked somewhere, those fields show a small *(deleted)* indicator so you can see what needs cleanup.

To go back to plain text, click the **✕** on the chip and type whatever you like.

**Define-as-Character with one-click bulk re-link.** Authoring stories often starts with free-text names — you scribble *"Town Crier"* into a few beats while drafting, then later decide the Town Crier deserves a real Character with a portrait and a personality. Clicking **+ Define "Town Crier" as a Character** opens the Character Manager pre-filled with that name. Once you fill in details and save, ASAPS asks:

> *"Link N references to Town Crier?"*

…and lists every beat field across your project that uses *"Town Crier"* as free text — speaker fields, dialog node speakers, AI NPC fields, inventory characters. One click links them all to the new Character and they start following renames automatically. References already linked to **other** Characters are never silently overwritten — the dialog skips them. If you'd rather leave the old refs as free text, click **Keep as free text** instead.

**Why this matters.** ASAPS treats characters as identities, not strings. When you link a field to a defined Character, the runtime resolves that link to a single canonical record — no matter how the character is referenced (id, name, or display name). That stable identity is what makes character-aware features such as per-character mood, sentiment-over-time, goals, variants, and dossier building work — see [The Affect Tab](#character-affect) for the full picture. Everything still works if you stick with free-text names; linking just unlocks more.

**Renaming a character.** Change a character's name or display name in the Character Manager and every speaker *linked* to that character follows: beat speakers, Dialog Tree node speakers, and the character's TTS voice assignment all switch to the new name in one step, and a single **Undo** reverts all of it. Places that merely *spell* the old name as free text are not changed behind your back — renaming *"Guard"* to *"Marco"* shouldn't turn every other unlinked guard into Marco. Instead ASAPS lists them and asks: **Link and rename** turns them into linked references with the new name, **Keep "Guard"** leaves them as they are. Stories generated by AI usually store speakers as free text, so the first rename in such a story is where this question comes up.

### The Player Character as Speaker

Your player character (the character whose **Kind** is Player) automatically appears as a built-in option in beat speaker dropdowns. You'll see it listed by its display name with "(Player)" appended — for example, **Red (Player)**.

When you assign the player character as a beat's speaker, the character's actual display name is stored (not the generic "Interactor"). This means speaker labels and portraits work naturally for the player character, just like any other character.

**TTS behavior:** The player character is silent by default in text-to-speech mode. If you assign a TTS voice to the player character, their text will be spoken — and in multi-choice beats (like Dialog Trees), clicked choices are spoken aloud in the player character's voice.

<a id="roles"></a>
### Roles — One Story, Several Possible People

Sometimes the person in a scene depends on what happened earlier: the confidant in the last act is whoever the interactor sided with, Mara or Jonas. Or the interactor picks who to play at the start. Without roles you'd write the scene twice. With a **role** you write it once for *the confidant*, and the story fills in whoever plays the part.

**Variants or roles?** [Variants](#character-affect) are different moods of *one* person: same name, same history. A role is filled by *different* people, each with their own name, portrait, voice, counters and feelings. Trust that Mara builds stays Mara's, even if Jonas plays the confidant later.

**Setting up a role.** Click **Characters** in the toolbar and switch to the **Roles** tab (beside **Characters** and **Items**). Click **Add Role** (or **Player role** for the protagonist). Give it a **Name** ("The confidant") and, next to it, the short id you'll write in the story under **Referenced as** (type `confidant` to use it as `@confidant`; a new role starts as `role_1`, the Player role as `player`). Add an optional **Description**, tick the characters under **Can be played by**, and choose **Who plays it**:
- **Chosen in the story** — a [Choose Your Character](#choose-your-character) beat or a **Cast Role** effect on a choice decides. Until then the **default** plays it.
- **Drawn at random at the start** — each playthrough draws one of the characters (rehearsal stories with different people).
- **Always the default** — handy while the other characters are still unwritten.

**Default (before anyone is chosen)** picks who stands in until the story decides; left at *First of the list*, the first ticked character does. Two checkboxes finish the role: **Can be recast later** allows a second casting to replace the first (otherwise Story Warnings and the review banner flag it), and **Keep across restarts** lets an ending's Restart keep who plays it. Everything you change on this tab applies at once (there is no Save button to click) and can be undone with Undo. The *Referenced as* id takes effect when you leave the field or press Enter. Changing it updates every beat that uses it — speakers, AI partners, `${@…}` text, Cast Role effects, choice conditions, Condition Check beats, beat Requirements and Choose Your Character — as one step you can undo, and a short notice tells you how many beats were updated. If you leave the id empty or type one another role already has, the old id comes back.

![Characters ▸ Roles: a role named "The player", referenced as @player, playable by Mara and Jonas, chosen in the story; below it the start of "The confidant"](images/82-characters-roles.png)
*A role's fields. They look the same in Characters ▸ Roles, where roles live now; the picture was taken when they were still a tab of Project Settings.*

**Using a role.** Roles appear as *@ The confidant* in the character pickers: a beat's **Speaker** (below *Narrator* and the player), an AI Conversation's or AI Dialog Tree's **NPC** (every role except `player`), and the character an affect effect such as **Add Sentiment** or **Fire Emotion** is aimed at (listed first). Each Dialog Tree line's speaker picker lists them too. In text, write:

| You write | The interactor sees |
|---|---|
| `${@confidant}` or `${@confidant.name}` | the name of whoever plays the role |
| `${@confidant.they}` `.them` `.their` `.theirs` `.themself` | their pronouns |
| `${@confidant.is}` `.has` `.was` | the verb that agrees: *she is*, *they are* |
| `${@confidant.They}` | the same, capitalised for the start of a sentence |

So *"${@confidant.They} ${@confidant.is} waiting."* reads *"She is waiting."* or *"They are waiting."* Set each character's **Pronouns** in the Character Editor (she/her, he/him, they/them, or your own); without a setting, they/them is used.

**Deciding who plays it.** Besides the Choose Your Character beat, any choice can cast a role with the **Cast Role** effect (*@ The confidant is played by Tomas*). For the few lines that really must differ per person, use a role condition (*@ The confidant is played by Tomas*, or *is not played by*): pick **role** in a choice's [Show only if…](#conditional-choices) editor to show a choice to one person only, **Who plays a role** in a beat's [Requirements](#per-beat-requirements) to guard a whole beat, or **Who plays a role** as a Condition Check beat's *Condition Type* to branch.

**The player role.** A role called `player` makes the interactor's own counters, feelings and sentiment targets follow the character they chose. The inventory stays the player's whoever plays, so picking up the key doesn't depend on who you are. Until the pick, none of the candidates' HUDs show; afterwards only the chosen one's.

**Trying both versions.** While you write, select a beat that uses a role: the top of the Inspector shows **Preview as** with one picker per role. The Visual Editor then draws the beat as that person would play it — names, pronouns and portrait — while the text fields keep your `${@confidant…}` wording. When you start the Preview, your **Preview as** pick fills every role the story hasn't decided yet:
- **From a beat** (with *Start fresh*), the roles nobody has chosen on the way there take your pick, so the scene plays as you saw it in the Visual Editor. Random roles take your pick too. A *Start as if…* state keeps the casting of the path it comes from, and the start states list each casting separately ("Via … → Side with Tomas").
- **From the beginning**, the story makes its own choices: a Choose Your Character beat or a Cast Role effect still decides, and random roles are still drawn. Only roles the story never decides take your pick.

While the story plays, the Preview's **Debug Info → Roles** card shows who plays each role right now, and why: *from Preview as*, *drawn at random*, *chosen in the story*, *set here*, or *default (not chosen yet)*. Pick another name there to test that version from that point on; this only affects the running test, never your Preview as setting.

**In the Flowchart**, a beat that decides who plays a role carries a **🎭 @role** badge, so you can see where the story chooses.

**What gets checked.** Role problems appear in the review banner when a story arrives from the [Story Generator](#after-generation-the-review-banner) or Claude Desktop, and for any story — hand-written ones too — in the Debug window's [Problems](#debug-problems) tab:
- a reference to a role that doesn't exist;
- casting someone who isn't on the role's list;
- a role cast in more than one beat while **Can be recast later** is off (the later choice would replace the earlier one);
- a role the story uses *before* anything chooses who plays it, when it has no default (the first character on its list stands in until then);
- an AI Conversation partner played by a role, where one of the characters has no description and the beat has no *In this scene* notes — the AI would play them from a name alone.

**Path analysis** follows castings like any other story state: a random role is explored once for each character, and a *Who plays a role* branch is reached on the paths where that person was chosen.

**With the Co-Designer.** The Co-Designer sees the story's roles and can propose a new one (or changes to an existing one) for you to accept, besides writing `@confidant` speakers, Cast Role effects and Choose Your Character beats.

**See it working.** The template **The Last Ferry — choose your character** (New → from template) uses all of this in nine beats: Choose Your Character casts the player (Mara or Jonas), backing one of the crew in an argument casts the confidant (Ingrid or Tomas), and the captain is drawn at random. Ingrid and Tomas each keep their own trust meter, and a few choices appear only for one person (*Can I see the notebook?* only when Tomas is the confidant). Play it twice as different people and compare.

**A writing tip.** Roles work best when the role-dependent text is short (names, pronouns) or written by AI beats. A long hand-written passage rarely fits two different people; give those few lines a *Who plays a role* condition instead. Translations need extra care too: in many languages adjectives and verb endings change with the person.

### Character Templates

Clicking **Add Character** opens a **Choose a Template** picker rather than dropping you into an empty form. Pick a starting point and customise from there:

| Template | What it carries |
|---|---|
| **Player** | Standard protagonist setup · *balanced* personality |
| **Merchant** | Gold counter and inventory · *conscientious leader* personality |
| **Old Wizard** | Magic-focused stats · *stoic* personality |
| **Animated Character** | A sprite-sheet visual with idle/talk/react animations · *free spirit* personality |
| **Character with affect meters** | Four pre-wired meters in a docked HUD frame — Gold, Trust, Fear, Spirits — plus traits and a seeded opening sentiment |
| **Blank Character** | Start from scratch — **no personality** |

![The character template picker](images/60-character-template-picker.png)
*Each card names the personality it carries, so a template never hands you a disposition you didn't choose. "Blank Character" says outright that it carries none.*

**Templates say what they seed.** Personality traits are not cosmetic — they feed the character dossier and shape how the character behaves in AI conversations. So each card discloses the personality underneath it (*"npc · conscientious leader"*), and **Blank Character** promises the opposite: *"Start from scratch — no personality."* Picking a template for its inventory or its sprite sheet should never quietly hand you a disposition.

**About "Character with affect meters."** Its card carries an extra amber note, and it's worth heeding: *"Meters read affect state — add **Add Sentiment** / **Fire Emotion** effects to your choices to move them."* The template can only carry half the mechanic. Meters read a character's feelings, and feelings change because *choices* fire affect effects — which live on beats, not on characters. Add this character to a story with no such effects and you get four perfectly configured meters that never move. The **Counters that read affect** starter template has the working other half; see [Counters that read affect](#counter-binding).

The same picker also offers **✨ Generate with AI** — describe the person in a sentence or two and the AI drafts the whole profile, optionally with disposition variants. See [AI Character Development](#ai-character-development).

<a id="character-affect"></a>
### The Affect Tab — Personality, Mood, Sentiments, Goals & Variants

Open any character in the Character Editor and click the **Affect** tab (heart icon). This is where the character's inner life lives. None of these fields are required — leave the tab untouched and the character behaves as a pleasant blank slate. Fill them in when you want richer, more reactive behavior in AI beats and emotion-aware logic.

![Affect tab overview](images/18-affect-tab-overview.png)
*The Affect tab on a fresh character — everything starts neutral / empty so authors only see what they care about.*

The tab is organized as a stack of cards, top to bottom: **Personality**, **Initial mood**, **Initial sentiments**, **Dossier policy**, **Goals**, **Variants**, **Mood HUD**. Take them one at a time — most stories only need two or three.

#### Personality — Big Five traits and archetype presets

Personality traits are static numbers in `[0, 1]` that scale how strongly a character's emotions react to events. They never gate choices on their own — they're a quiet multiplier on emotion deltas at runtime.

You have two ways to fill in this card:

**1. Pick an archetype.** The **Load archetype** dropdown ships with ten research-grounded presets — *Balanced, Narcissist, Anxious introvert, Conscientious leader, Free spirit, Recluse, Hothead, Peacekeeper, Stoic, Trickster*. Pick one and ASAPS replaces the Big Five sliders with that profile and shows a description plus any **Seeded toward self:** sentiments the preset implies (the Anxious introvert, for example, seeds a mild self-shame; the Stoic seeds nothing because the research doesn't ground a specific self-feeling for that profile).

![Personality archetype applied](images/20-archetype-applied.png)
*Picking "Anxious introvert" replaces the Big Five sliders, surfaces the description, and seeds a self-directed sentiment — all visible at a glance.*

**2. Tune by hand.** Click **+ Add Big Five** to seed Openness, Conscientiousness, Extraversion, Agreeableness, and Neuroticism at neutral 0.5. Each trait has its own slider and a one-line description so you don't need to remember which way the axis points. Click **+ Add custom trait** to invent your own (e.g. *bravery*, *curiosity_about_tech*) for story-specific use.

You can mix the two — pick an archetype to get 80% of the way there, then nudge individual sliders to taste. Custom (author-named) traits are preserved when you switch archetypes.

**3. Drag the interpersonal stance pad.** Once the character has traits (from an archetype or **+ Add Big Five**), a small square pad appears below the sliders — a "Leary's Rose" plotting **warmth** (cold ↔ warm, left to right) against **dominance** (submissive ↔ dominant, bottom to top), with the four classic corner labels *hostile*, *leading*, *withdrawn*, and *cooperative*. It's a lens on the same personality you're already editing: the dot mirrors where the character's extraversion and agreeableness sit, and **dragging the dot sets both sliders at once**. If "how does this person meet other people?" is a more natural question for you than "how extraverted are they, 0 to 1?", author from the pad and let the sliders follow. (Curious about the psychology behind the pad? See `docs/Interpersonal-Stance-Model.md` in the repository.)

> **Why traits don't gate choices.** Locking a choice behind *"requires Extraversion ≥ 0.7"* would make the character feel deterministic in a way real personalities aren't. Traits modulate; they don't decide. If you want to branch on personality, branch on what the personality has *led the character to do* (mood, sentiment, visited beats) — that's more reactive and more readable.

#### Initial mood — the 2D Mood Pad

Mood is two numbers — **valence** (sad ↔ happy) and **arousal** (calm ↔ excited) — that together place the character on Russell's circumplex of affect. The pad in the editor is a 320-pixel interactive disc:

- Click or drag inside the disc to set both axes at once.
- Tiny **valence** and **arousal** sliders below the pad are for numeric fine-tune.
- If a project emotion palette is defined (see [Emotion Palette](#emotion-palette) below), faint purple markers show where each emotion sits in mood-space — *joy* up-and-right, *sadness* down-and-left, *surprise* almost pure-arousal, etc. Picking a mood near *fear* will literally drop the dot near the *fear* marker.
- A small subtitle under the pad describes the mood in plain language ("happy, alert" / "sad, calm" / "neutral").
- A **Reset to neutral** link appears whenever the mood isn't already at the origin.

Mood drifts at runtime via `nudgeMood` and `fireEmotion` effects, the **Update Affect** logic beat, and emotion decay (each emotion in the palette has its own decay rate). The Initial mood you set here is just the seed.

#### Initial sentiments — directed feelings at story start

A sentiment is a (target, emotion, strength) tuple: *fear toward wolf +0.7*, *trust toward player +0.5*. Click **Add sentiment**, type or pick the target, the emotion name, and slide the strength between -1 and +1. Each row is one feeling.

Sentiments can target other characters, the player, items, or any string you want to use as a key — but linking to a defined Character via id is what gives you stable references that survive renames.

When the sentiment's holder and target are the same character (a self-shame, self-pride etc.), ASAPS renders it with the *self-* prefix — e.g. **mild self-shame** instead of *mild shame toward Alex*. The same convention is used in the LLM dossier, which splits affect into "Feels toward themselves:" and "Feels toward others:" so prompts don't sound recursive. An emotion whose name already starts with *self-* (say, *self-respect* or *self-doubt* in your palette) keeps its name — you'll see **self-respect**, never *self-self-respect*.

**Opening stance — a suggested starting point (v0.9.89).** Sentiments start at exactly zero unless you write them down, which means even a fully specified personality meets your whole cast perfectly neutral. That's rarely what you meant: a warm character and a prickly one should not open on the same blank.

So when a character has an **agreeableness** trait and there's somebody in the cast to point at, an amber prompt appears at the top of the Initial sentiments card:

> *Merchant has **high agreeableness** — start them **mildly trusting** (+0.11) toward someone?*

Pick the target from the little dropdown and click **Add it**, and ASAPS writes an ordinary `trust` sentiment row — indistinguishable from one you typed yourself, and just as editable. Or ignore it entirely: *"Or set your own below — this only fills in a starting point."*

![The opening-stance suggestion](images/63-opening-stance-suggestion.png)
*The suggestion reads the character's agreeableness and proposes an opening trust. It is offered, never applied — an opening stance toward another character is an authorial decision.*

Three things worth knowing about it:

- **It's grounded, not invented.** Agreeableness is the trait whose research literature puts *trust* squarely inside it, so it's the honest source for this particular quantity. Extraversion is deliberately left out — a shy character can be perfectly trusting.
- **It's modest on purpose.** The suggestion is capped well short of the extremes (roughly ±0.35), because an opening disposition should leave your story room to earn the rest.
- **It never appears for a character with no personality.** A **Blank Character** has no traits, so there's nothing to derive from and nothing is proposed. The affect opt-out survives this feature intact. The prompt also withdraws once you've authored trust toward that target yourself.

If you've bound a meter to that sentiment (see [Counters that read affect](#counter-binding)), an opening stance is what stops every bar in your story from starting pinned at dead centre.

#### Dossier policy — how the LLM sees this character

The dossier is the structured summary of the character that ASAPS injects into AI beats (AI Conversation, AI Dialog Tree, etc.) so the LLM knows who's speaking. The dossier policy radio controls how that summary is built each turn:

- **Re-anchor every turn (default — Mode A)** — Rebuilds the dossier from the character's structured state on every AI turn. The character cannot drift away from who they are. Recommended for almost every story.
- **Accumulate reflections (Mode B)** — Appends short author-or-runtime-seeded *reflections* across turns. The character is allowed to grow and remember subjectively. Choose this for protagonists or NPCs who should change over the session.

Mode B is paired with the new **`addReflection`** effect (see [Choice Effects](#choice-effects-affect) below) — a short narrative note in the character's voice plus a salience score in [0, 1]. Reflections survive longest when salience is high and oldest-low-salience entries are evicted first when the per-character cap fills up. Mode A characters silently ignore reflections in their dossier.

#### Goals — authored objectives with auto-fired emotions

Goals are simple authored objectives: an id, a name, an optional description, and an optional priority slider. The runtime tracks each goal's status (`open`, `met`, `failed`, `abandoned`); when a goal flips to `met` it auto-fires pride and joy on its owner, and when it flips to `failed` it auto-fires shame and sadness — both scaled by priority. The mechanism follows the GAMYGDALA model from the affective-computing literature.

You change a goal's status from a player choice via the new **`setGoalStatus`** effect, which exposes a target dropdown (the character whose goal it is), a `goal-id` field, and a status dropdown (`met`/`failed`/`abandoned`/`open`). For quiet goal updates you don't want to fire emotions on, the runtime supports a `suppressEmotion` flag on the effect.

> **Mode A vs Mode B for goals.** Mode A characters can leave Goals empty — they don't need them. Mode B / agentic stories generally want at least one or two goals to drive emergent behavior; goals are what give a Mode B character forward motion between scenes.

#### Variants — alternate persona overlays for one character

A variant is an alternate persona slice that shares the same character id. Use them when you want:

- *"Play as introvert Alex / extrovert Alex"* (player-picked persona)
- *"Play as a man / a woman / non-binary"* (gender-flexible protagonist)
- A single NPC who comes in two flavors and the runtime picks one

Click **+ Add variant** in the Variants section. The first time you add one, ASAPS copies the base character's personality, mood, sentiments and dossier policy into the new variant, so you start from a known persona and edit the differences. The base keeps its own values: it is a persona too (see *The base is a persona too* below). Its Personality / Initial mood / Initial sentiments / Dossier policy cards stay where they are, marked **— base persona**, under a banner explaining that each variant overrides only what it sets and takes everything else from the base. Later variants are copied from the first variant, so you can copy and tweak.

![Clare's Affect tab: the Base — Clare row, marked default, above the variant "Clare, door ajar" with its own Big Five sliders](images/21-affect-with-variants-goals.png)
*Each variant card carries its own persona slice — Big Five sliders, archetype shortcut, interpersonal stance, MoodPad, sentiments, portrait and display-name overrides. The **default** radio picks what is in play at story start: here the base persona, with the variant switched in later by a setCharacterVariant effect.*

**The base is a persona too.** At the top of the variants list sits a dashed **Base — {name}** row: the character as defined on the rest of the page. It has its own **default** radio, so a character with one variant visibly has *two* personas to choose from. With the base as default, the story starts as the base character, and a `setCharacterVariant` effect can switch a variant in later (a transformation mid-story, say). With a variant as default, the story starts as that variant. The note under the row always says which situation you're in.

![The Variants section with the dashed "Base — Character with affect meters" row marked default, above a variant card](images/75-variants-base-persona.png)
*The base persona row sits above the variant cards with its own **default** radio. Here the base is the default, so the story starts as the base character and a `setCharacterVariant` effect can switch the variant in later.*

Each variant card carries:

- A **default** radio (one persona per character is the default — the base or one variant — and that one is in play at story start until a `setCharacterVariant` effect fires).
- A **variant id** (stable identifier used by the `setCharacterVariant` effect and `characterVariant` condition).
- A **variant label** (e.g. *Anxious introvert*) and an optional **display name** override (the user-facing name when this variant is active).
- An optional description, surfaced in the dossier when the variant is active.
- A **trait preset** dropdown — the same ten archetypes as the base, but applied to *this variant only*. Variant traits can be cleared to fall back to base character traits.
- An **interpersonal stance pad** — the same Leary's Rose as the base Personality card, here answering *"how does this disposition meet the other person?"* Dragging the dot writes the variant's stance **and** re-derives its extraversion and agreeableness from the base character's traits plus the stance — so a shy character turned hostile stays recognizably shy. When the variant's hand-tuned trait sliders drift away from the authored stance, a small hollow *traits* marker appears on the pad so the drift is visible instead of silent.

![A variant card's stance pad — the hostile disposition of a rehearsal client](images/49-stance-pad-variant.png)
*A variant's stance pad in action: the hostile disposition sits cold-dominant on the rose (readout "cold-dominant (hostile)", w −0.70 · d +0.50), the hollow "traits" marker shows where the current sliders sit, and the agreeableness slider above reflects the stance-derived value. The variant's MoodPad follows below — two circumplexes, one for how the character meets people, one for how they feel.*
- A 2D MoodPad and sentiment list specific to this variant.
- A **portrait override** (optional) — leave empty to inherit the base portrait. Variants share the base character's sprite sheet, states, and animations; only the affect/persona slice and the portrait swap.

**Choosing the variant at story start.** Once a character has two or more variants, an **"At story start"** dropdown appears at the top of the Variants section with two policies:

- **Use default variant** — the persona marked with the *default* radio (the base row or a variant) is the one in play at story start.
- **Pick randomly each playthrough** — every story start (and every preview restart) draws one of the character's variants at random. This is the "I never know how the client will show up today" switch: the same rehearsal scenario plays differently every session. With this policy active the *default* radio is ignored — a small note in the editor reminds you.

Under the dropdown sits **Keep the chosen variant across restarts** (shown once the character has any variant). Tick it when the player picks a persona and should keep it on replay: an ending's Restart then leaves the variant in play instead of choosing again. See [Keeping just some things across a restart](#keep-across-restarts).

Either way, an authored **`setCharacterVariant`** effect still overrides the policy — so an instructor can pin a specific disposition for a controlled session ("today we practice hostile") while self-directed practice stays unpredictable.

To switch variants at runtime, drop a **`setCharacterVariant`** effect on a player choice (target = the character, value = the variant id).

<a id="variant-switch-keeps-feelings"></a>
**A mid-story switch keeps what the character lived through.** When a variant is switched in during play, the character doesn't forget the relationship the player has built. Instead of starting over from the variant's authored feelings, ASAPS *shifts* them: the mood moves by the difference between the new persona's initial mood and the previous one's; each sentiment the variant lists moves by its difference (and is added if it's new); sentiments the variant doesn't mention stay exactly as they were. So if Nathan trusted the player through Act I and "becomes" his grieving variant in Act II, he is grieving *and* still trusts them. (Choosing a variant at story start — or switching it in the Preview's debug panel — still starts from the variant's own values.)

To branch on the active variant, drop a Condition Check beat and pick **Active variant** from the **Character affect** group in the Condition Type dropdown — the editor will then ask you for the character and the variant id to compare against (cascading from the character's authored variants, with a free-text fallback when none have been authored yet). The runtime evaluates this branch the same way it evaluates "player has lantern" — it just checks a different slice of state.

In the Character Manager the grid changes shape for characters with variants: instead of a single card you get a **grouped card** with a colored border (the parent's color), a parent header showing the display name and variant count, and one inner sub-card per variant.

![Character Manager showing a grouped card with variants](images/24-character-manager-grouped.png)
*A character with two variants in the Character Manager. The colored border is the parent's color; clicking the parent header opens the editor on the base character; clicking a variant sub-card opens the editor focused on that variant (Affect tab pre-selected, scrolled to and briefly outlined). The pencil and X buttons on each sub-card edit and remove that variant.*

#### Mood HUD — show a character's mood on stage

Each character can carry an optional **Mood HUD** on the running stage, showing their mood as it changes during preview and exported web play. It comes in two forms. A **token** (the default) is a small coloured square, with the character's name and a mood word beside it. A **disc** is the full mood pad as a card, with a dot that moves as the mood does.

![Mood HUD configuration](images/22-mood-hud.png)
*The Mood HUD card. Off by default — turn it on for characters whose emotional state should be visible to the player.*

In the **Mood HUD** card on the Affect tab:

- **Enable HUD pad** — master on/off switch. Off by default.
- **Display** — *Token (glanceable)*, the default, or *Disc (full circumplex)*. A token reads at a glance, takes little room and still works on a phone; pick the disc when players should see where on the pad the mood sits.
- **Dock mode** — *Anchored to character* (HUD floats next to the character's sprite on stage) or *Fixed to screen corner* (HUD pinned to one of the four screen corners).
- **Anchor / Corner** — when docked to a character: *at their feet*, or one of eight positions around them (top, bottom, left, right, top-left, top-right, bottom-left, bottom-right); four screen corners when fixed. *At their feet* puts the HUD on the character, at the foot of their picture. Speech bubbles go above heads, so this is the place they leave free, and it is what a Mood HUD starts with when you switch it on in a story that shows lines as [speech bubbles](#speech-bubbles).
- **Name and mood** (token only) — *Always shown* (the default) or *Shown on click*. With *Shown on click* the token is only its coloured square until the player clicks it; a second click closes it again. It takes far less room, but the mood word is the part players can read without learning the colours, so keep it shown unless space is tight.
- **Size (px)** — between 48 and 320; defaults to ~140.
- **Opacity** — 0.2 to 1.0.
- **Show emotion-palette markers** (disc) — overlays the project's emotion palette on the disc.
- **Show axis labels** (disc) — the *sad / happy / calm / excited* corner labels.
- **Show qualitative mood label** (disc) — a one-line plain-English description below the disc (e.g. *"sad, alert"*).

A Mood HUD fixed to a screen corner shares that corner with the meters and inventories docked there: the panels stack one under another and don't cover each other. Its words follow the language the story is played in.

A token never shows the character's initial and name together. On its own character (at their feet, above or below them) it shows the mood word alone, since it is clear whose it is. Beside a character, or in a screen corner, it shows the name and the mood word; closed, it shows the initial (or the portrait) in place of the name. Where characters stand close together, their tokens move up or down a little so that none lies on another or under a panel. A token also moves a short way up or down off the story's buttons: on a phone the Continue button and the replies lie across the characters. Where there is no room nearby it stays with its character, so on a small phone it may be partly behind a button.

A Mood HUD anchored to a character is drawn in both layout modes, and so are a Meter Frame and an Inventory Frame docked to their character. *(Before v0.9.161 the responsive layout left them out.)*

Like the character's meters, the Mood HUD follows the **[Show HUD](#hud-reveal)** setting: by default it appears when the character first appears in the story. Having variants no longer hides it — the base character is a persona in play from the start. If you want the HUD to wait until the player has picked a persona, choose *When a variant is chosen* there.

<a id="emotion-palette"></a>
### Emotion Palette — Names, Mood-Axis Weights, Decay Rates

Mood and emotions are project-wide. ASAPS ships with the **Ekman 6** (joy, anger, fear, sadness, surprise, disgust) plus *pride*, *shame*, and *interest* — nine emotions out of the box, each tuned to a position in mood-space and a decay rate.

To edit the palette, click **Emotion palette…** in the Character Manager toolbar (next to **Add Character**).

![Emotion palette editor](images/25-emotion-palette-editor.png)
*The Emotion Palette editor. Each row is one emotion: name, valence weight, arousal weight, and decay rate per beat-entry tick.*

For each emotion you can set:

- **Name** — what the runtime resolves against (case-sensitive).
- **Description** (optional) — purely for the author's reference.
- **Valence weight** in `[-1, 1]` — how strongly firing this emotion nudges the character's mood toward happy / sad.
- **Arousal weight** in `[-1, 1]` — how strongly it nudges toward excited / calm.
- **Decay rate** in `[0, 1]` — what fraction of the emotion's intensity bleeds off each beat-entry tick.

Click **Add emotion** to invent a new one, or **Reset to default** to wipe the palette back to the Ekman 6 + pride/shame/interest. The palette persists with the project.

When you fire an emotion via the `fireEmotion` effect or an Update Affect beat, the runtime auto-nudges the target's mood by the emotion's valence and arousal weights, scaled by the firing intensity and the target's neuroticism trait. That's why the palette weights matter: they wire the discrete *"the character felt fear"* event into the continuous mood space the HUD displays.

<a id="choice-effects-affect"></a>
### Affect-Aware Choice Effects

Anywhere ASAPS lets you attach **Effects** to a player choice — Dialog Tree choices, Movement Choice destinations, dialog node entries — the dropdown now includes seven affect-aware effect types alongside the classic counter / variable / inventory ones:

| Effect | What it does | Extra fields |
|--------|--------------|--------------|
| **Nudge Mood** | Shifts the target's mood by a (valence, arousal) delta. Runtime clamps to `[-1, 1]`. | ±valence, ±arousal |
| **Add Sentiment** | Adds or strengthens a directed feeling (e.g. *trust toward player +0.3*). | sentimentTarget, sentimentEmotion, strengthDelta |
| **Fire Emotion** | Bumps an emotion intensity; the runtime auto-nudges mood per palette weights. | emotion name, ±intensity |
| **Add Reflection** | Appends a short narrative note (text + salience) to a Mode B character's reflection memory. Mode A characters ignore it. | reflectionText, reflectionSalience |
| **Set Goal Status** | Flips a goal to `met` / `failed` / `abandoned` / `open`. `met` and `failed` auto-fire pride/joy and shame/sadness scaled by priority. | goalId, goalStatus |
| **Set Character Variant** | Switches which variant of a character is active. Empty value clears the active variant. | variantId |
| **Bookmark Affect State** | Snapshots the current mood / emotion / sentiment state under an author-named handle. Conditions can later reference the bookmark via the **Compared to: bookmark** picker to ask "has trust grown *since the reunion scene*?". See [Baseline-relative comparisons](#baseline-relative-comparisons). | bookmarkName, scope (`all characters` / `target only`) |

The **target** field for all of these effect types is a **dropdown of the project's characters** (display name shown, stable id stored under the hood) plus a sentinel **Player** entry pinned at the top. No more typing `char_alex` by hand and hoping you spelled it right. If the editor isn't given a project character roster (some compact sub-editors don't have one in scope), the field falls back to a free-text input. The one quirk: when *Bookmark Affect State* is set to scope `all characters`, the target field hides itself entirely — the snapshot covers everyone, so a target would only confuse the read.

> **Where to find Effects.** Effects sit on Dialog Tree choices, Dialog Tree nodes, Multi Choice and Movement Choice destinations, Pick Prop choices, and Panorama / AR hotspots. Open the **Effects** section on any of these and click **+ Add Effect**. On some beat types — Multi Choice, Movement Choice, and hotspots among them — the Effects block only appears once you click **Show Advanced Options** near the bottom of the Inspector. If you're looking for Effects and can't see them, that's usually why.

> **Effects are also how you move a bound meter.** If a counter has been wired to read a character's feelings ([Counters that read affect](#counter-binding)), you don't write to the counter — you use **Add Sentiment**, **Fire Emotion** or **Nudge Mood** here, and the meter reports the result. This is the whole idea: the choice changes how someone *feels*, and the display follows.

<a id="effects-easier-authoring"></a>
### Easier authoring: labels, palette suggestions, templates, and a live summary

Affect effects are powerful — a single choice can stack five, six, or nine rows of mood, emotion, sentiment, and reflection changes — but a wall of anonymous numeric inputs is hard to read at a glance, and the right shape of a "supportive" or "dismissive" choice is something authors tend to learn the hard way. The choice editor now does four things to take that pain off your back.

![Inspector with the choice's effects panel and live summary](images/34-choice-effects-overview.png)
*A Late Night Follow Up choice in the **Standing Beside Alex** sample project. The Effects section stacks several affect rows; the small italic blue-tinted block at the bottom (`→ Alex: feels happier, calmer; joy spikes; …`) is the live "what does this choice do?" summary, updating every time you nudge a value.*

#### A walk-through

1. **Open a Dialog Tree beat** in the Flowchart and pick a player choice — for example, the third option ("You don't have to teach me perfectly, but I want to keep learning what helps you.") on the *Late Night Follow Up* beat in the Standing Beside Alex sample. The Inspector on the right shows the choice's text, its target, and an **Effects:** section directly below the text.
2. **If the choice is empty, pick a starting shape.** For a brand-new choice with no effects yet, you'll see two side-by-side controls: **+ Add Effect** (the manual route) and **+ apply template…** (the preset route). Pick a template from the dropdown — say, *Empathetic — full support* — and the editor appends a coherent multi-row bundle of mood, emotion, sentiment, and counter changes ready for fine-tuning.
3. **Tweak any value** — drop the trust delta from `0.4` to `0.3`, add an extra reflection — and watch the live summary at the bottom of the effects list update on every keystroke. If the summary still sounds right, the numbers are right.
4. **Use the emotion combobox** when adding `Fire Emotion` or `Add Sentiment` rows. Click into the **emotion** field and the dropdown surfaces every emotion from the project's palette (joy, fear, trust, gratitude, …) — you don't have to remember whether you spelled it `mistrust` or `anti-trust`. Free text still works for custom story emotions.

#### 1. Inline labels on the numeric inputs

Numbers without labels are riddles. Every affect row now wears a small label in front of each delta input, plus a hover tooltip explaining direction:

![Close-up of a Nudge Mood and Fire Emotion row showing val / aro / Δ labels](images/35-effect-row-labels-mood-emotion.png)
*Nudge Mood rows show **val** (valence — sad ↔ happy) and **aro** (arousal — calm ↔ excited). Fire Emotion rows show **Δ** (intensity delta).*

| Row type | Inline label(s) | What it means |
|----------|-----------------|---------------|
| Nudge Mood | **val**, **aro** | Valence delta (positive = happier, negative = sadder) and arousal delta (positive = more activated, negative = calmer). Runtime clamps to `[-1, 1]`. |
| Fire Emotion | **Δ** | Intensity delta. Positive bumps the emotion; mood is auto-nudged via the palette's authored weights. |
| Add Sentiment | **→**, **Δ** | The arrow precedes the *toward* (target) field — "this character feels *something* toward *that*". The Δ marks the strength delta. Trust and mistrust live on the same axis with opposite signs. |
| Add Reflection | **sal** | Salience in `[0, 1]`. Reserve `> 0.7` for moments the character will never forget — high-salience entries survive eviction longest when the per-character reflection cap (32 entries) fills up. |

![Close-up of Add Sentiment rows showing → and Δ labels with player and self-directed targets](images/36-effect-row-labels-sentiment.png)
*Two Add Sentiment rows from the same choice: `→ player trust Δ +0.5` (Alex's trust toward the player grows) and `→ char_alex shame Δ -0.06` (Alex's self-shame eases — pointing the sentiment at the holding character is the convention for self-directed feelings).*

Hover any label or input to see the full tooltip. The conventions documented in the tooltips match the runtime — there's only one source of truth.

#### 2. Emotion-name auto-complete from the project palette

The **emotion** field on `Fire Emotion` rows, and both the **toward** and **emotion** fields on `Add Sentiment` rows, are now combobox inputs backed by the project's [Emotion Palette](#emotion-palette). Click the field and pick from the suggestions, or keep typing — free text still works for custom story emotions that aren't in the palette. The **toward** field on sentiments additionally suggests every defined character plus the `player` sentinel, so you don't have to remember a character id by hand.

This is purely about discoverability — there's no validation barrier. The runtime accepts whatever you type. The combobox just keeps you from misremembering whether the palette uses `joy` or `happiness`, or whether you wrote `mistrust` or `anti-trust` last time.

#### 3. The effect-templates library

Eight intent-shaped presets cover the common shapes of player intent in support-and-care narrative — heavily inspired by, but not specific to, the Standing Beside Alex sample.

![The Add Effect button alongside the apply-template dropdown, with the live summary showing the cumulative effect of the empathetic-full-support template](images/37-effect-templates-and-live-summary.png)
*Bottom of a populated effects list. **+ Add Effect** appends a single empty row; **+ apply template…** appends a coherent bundle of 5–9 rows in one click. The italic blue-tinted block underneath is the live summary, reading the cumulative effect back to you in plain language.*

| Template | Player intent it shapes | Roughly what it bundles |
|----------|------------------------|-------------------------|
| **Empathetic — full support** | Full support landed exactly the way the character needed. | Mood lifts, joy fires, fear drops, trust grows, self-shame eases. |
| **Empathetic — partial / well-meaning** | Kind intent that doesn't quite land. | Smaller mood lift, gentle joy, gratitude grows, trust doesn't fully form. |
| **Pushy / dismissive** | Player overrides what the character needs. | Mood drops, fear and shame spike, trust erodes, self-doubt deepens. |
| **Silent / felt-abandoned** | Player doesn't step up; the absence registers as harm. | Mood drops, sadness fires, trust erodes. |
| **Boundary respecting** | Player names the overstep without making it about themselves. | Mood lifts, pride fires, fear softens, deep trust forms. |
| **Validating / "I see you"** | Player witnesses the feeling without trying to fix it. | Quiet positive shift, gentle joy, gratitude grows. |
| **Defensive overreach** | Well-meaning but speaks-for the character. | Ambivalent — fear ticks up, mood lifts slightly, trust mixed. |
| **Quiet recovery** | Small, non-demanding presence. | Mood eases toward neutral, fear softens, no sentiment shift. |

Picking a template **appends** to the existing rows — it never overwrites — so you can stack a template on top of a few hand-crafted effects, or layer two templates if a choice has two distinct shapes (rarely a good idea; usually the second template is a sign the first wasn't quite right).

A few things templates do quietly so you don't have to:

- **They infer the active character target** from any existing affect effect in the choice's list. Add a `Nudge Mood` row pointed at *Alex* first, then apply a template, and every row the template emits will target Alex too. If there's no existing affect row to read from, the template falls back to the first non-player character in the project, then to `player`.
- **They're project-aware about counters.** The bundles emit `incrementCounter` rows for `supportScore`, `maxSupport`, and `failedSupport` — but only when those counters actually exist in your project. A story without a `supportScore` counter won't have stray support-counter rows seeded.
- **They're starting points, not contracts.** Tweak the deltas, swap an emotion, drop the reflection — the templates exist to spare you the cold-start, not to lock you in.

#### 4. The live "what does this choice do?" summary

Below the effect rows there's now a small italic blue-tinted block prefixed with `→` that synthesises the cumulative effect in plain language. It reads every row, aggregates them by character, and tells you what the choice will *feel like* when the player picks it. It updates on every value change.

Two real examples from the Standing Beside Alex sample:

> → *Alex: feels happier, calmer; joy spikes; fear softens; trust toward the player grows (+0.50); self-shame eases (−0.06); self-fear eases (−0.06); reflects: "They said they'd keep learning. That's the only promise t…" • +2 supportScore, +1 maxSupport*

> → *Alex: feels sadder, calmer; sadness spikes; trust toward the player eases (−0.20); self-shame grows (+0.05); self-fear grows (+0.04); reflects: "They said they didn't know what to do. So we both don't k…" • -1 supportScore, +1 failedSupport*

How it reads things:

- **Multiple `nudgeMood` rows** are aggregated into a single net qualitative descriptor — *feels happier* / *feels sadder* / *more activated* / *calmer* — dropping deltas below ±0.05 as noise.
- **Fire Emotion rows** read as *<name> spikes* (positive) or *<name> softens* (negative), with a magnitude qualifier — *sharply* when |Δ| ≥ 0.4, *a little* when |Δ| < 0.2, and unqualified in between.
- **Sentiments toward someone else** read as *<emotion> toward <character> grows / eases (±0.NN)*; **self-directed sentiments** (where the sentiment target is the holder character) read as *self-<emotion>*, matching the affect panel and dossier conventions.
- **Goal-status changes** read as *goal '<id>' marked <status>*. **Variant changes** read as *switches to variant '<id>'*. **Reflections** are quoted with a soft truncation around 60 characters.
- **Counter, variable, and inventory effects** roll into a separate compact tally clause after the bullet (`+2 supportScore, +1 maxSupport`).
- **Bookmark Affect State** rows show up in the same tally clause as `+ bookmark "reunion-scene"` (or `+ bookmark "alex-arc" (Alex only)` when scoped to a single character) — so the summary makes it obvious when a choice is recording a baseline future conditions can compare against.
- **The block hides itself entirely** when there's nothing meaningful to say — no clutter on choices that don't move affect.

If the summary doesn't read the way you intended the choice to feel, the numbers are off — that's the test. Tweak until the prose matches your intent.

> **Why this exists.** Authoring affect-rich narrative is hard because the consequences of a single choice ripple across many small dimensions, and "did I get it right?" is hard to verify without playing the whole story. The summary closes that loop at edit time. It's not a substitute for testing the runtime — but it catches the easy mistakes (a sign flip, a forgotten row) before they reach the player.

---

## Assets

Assets are your media files—the images, sounds, and videos that bring your experience to life.

![Asset Manager](images/04-asset-manager.png)
*The Asset Manager panel*

### Managing Assets

1. Click **Assets** in the header
2. The Asset Manager opens with filter tabs across the top:
   - **All Assets** — every asset in the project
   - **Images** — backgrounds, characters, props, UI
   - **Audio** — music, sound effects, voice-over
   - **Videos** — cutscenes, animations
   - **Fonts** — custom typography
3. Below the tabs, an **Upload Files** button and a row of category shortcuts (Characters, Props, Backgrounds, Videos, Audio, Fonts) make it easy to drop files directly into the right bucket. **From URL** lets you reference web-hosted assets.

### Uploading Assets

- **Drag and drop** files directly into the panel
- **Click Upload** and select files
- **Add by URL** for web-hosted files

If a file can't be saved with your project, an error notice tells you so. The file still works until you close the project, but it won't be there when you reopen it, so add it again.

### Supported Formats

| Type | Formats |
|------|---------|
| Images | PNG, JPG, GIF, SVG, WebP |
| Audio | MP3, OGG, WAV, M4A |
| Video | MP4, WebM, MOV |
| Fonts | TTF, OTF, WOFF, WOFF2 |

### Asset Organization Tips

- Use clear, descriptive names ("forest_background.png" not "img_027.png")
- Organize by purpose: backgrounds, characters, props, UI elements
- Delete unused assets to keep projects lean
- Keep source files backed up outside ASAPS

<a id="replace-asset"></a>
### Swapping a Sound or Picture Everywhere

Select an asset and its details show how many beats use it (*Used on: 12 beats*). To use a different sound or picture on all of them, choose it under **Replace everywhere with** and click **Use on all 12 beats** (or **Use on 1 beat**). One **Undo** puts the old one back on every beat.

If the story uses a sound or picture the project no longer has (it was deleted, or lost when it was added), an amber box at the top of the Asset Manager lists it with the number of beats that use it. Add the file again (or pick another one) and choose it there: every one of those beats gets it at once. The Debug window's **Problems** list names the same files as **Sound or picture missing**, and on a beat whose own sound is lost, the Properties panel's **Background Sound** field says **Missing sound** with an **open the Asset Manager** link that brings you here.

![The Asset Manager with an amber box above the assets: A sound or picture the story uses is no longer in the project. One row reads Sound on 4 beats, with ferry-engine.wav chosen in the list beside it and a blue Use on all 4 beats button.](images/116-asset-manager-lost-sound.png)
*The amber box lists each lost sound or picture. Choose what to use instead, and every beat that used the lost one gets it.*

> **Fixed in v0.9.167:** in v0.9.118 to v0.9.166, opening a newer copy of a project (an `.asaps` file) beside the earlier one could leave beats without their background pictures and sounds. The files are still in the project; only the beats lost track of them. If that happened to you, choose each one again in the amber box: one choice per lost picture or sound puts it back on every beat that used it.

<a id="asset-variants"></a>
### Image Asset Variants — Orientation and Device Class (v0.9.59)

Image assets can carry **variants** — alternate images the runtime swaps in when the player's viewport matches certain constraints. This is the iOS-style asset-catalog mechanic: you ship one "base" image and pair it with portrait-only, phone-only, or "phone + portrait" overrides for situations where the base composition doesn't read well.

To author variants:

1. Open the **Asset Manager** (header) and select an image asset. The details panel on the right opens.
2. Scroll down to the **Variants** section.
3. Click **+ Add** to pair another image as a variant. The dropdown lists every other image in your project; the variant cannot point at itself.
4. For each variant row, optionally set:
   - **Orientation** — *Any orient.* (default), *Portrait*, or *Landscape*.
   - **Device class** — *Any device* (default), *Phone*, *Tablet*, or *Desktop*.
5. Add as many variants as you need; remove one with the trash icon.

At render time the runtime picks the **most-specific variant whose constraints all match** the current container (iOS asset-catalog scoring — exact orientation +2 points, exact device class +1 point; contradictions disqualify). If no variant matches, the runtime falls back to the base image. This is currently used by `SpatialFlowView` for spatial backgrounds, which read container dimensions at render time and resolve the best-matching variant URL.

Typical use cases:

- A landscape composition that needs to crop differently in portrait: ship the landscape base, add a portrait-specific variant that recomposes the framing.
- A high-detail background that's wasteful on phone: ship the high-res base, add a phone variant pointing at a lighter image.
- Device-class tone shifts (a denser composition for desktop's bigger canvas vs. a simpler one for phone).

> **Variant ≠ thumbnail.** ASAPS doesn't resize variants for you — each variant points at a separate, fully-authored image asset. If the variant images don't exist yet, upload them first; the dropdown only lists images already in the project.

---

# Part 5: Visual Design

Your story shouldn't just read well—it should look amazing. The Visual Editor is your canvas.

## Accessing the Visual Editor

1. Select a beat in the Flowchart
2. Click the **Visual Editor** tab

You'll see a stage representing what interactors see—your project's canvas, 1024×768 pixels unless you pick another size under **Project Settings ▸ Project**. The Preview Window and the exported player use the same canvas.

<a id="responsive-vs-fixed-layout"></a>
## Responsive vs Fixed Layout (v0.9.59)

Every project carries a **layout mode** — either *Responsive* or *Fixed canvas* — that decides how the Visual Editor and the runtime treat element positions. The mode is project-level (not per-beat), and the choice colours how the editor looks and what controls show up.

> **Heads-up:** Responsive layout is shipped but still **work-in-progress**. The contracts (slot intents, spatial fits, anchor pins) are stable enough to author against, and existing projects keep rendering through the legacy absolute path with no silent breaking changes — but expect the responsive surface to keep evolving over the next few releases. If you're writing a story that *must* ship soon and pixel-perfect, picking Fixed canvas is a safe choice.

### What the two modes mean

| Mode | What it does | When to pick it |
|------|--------------|-----------------|
| **Responsive layout** (green pill in header) | Beats reflow through ASAPS's slot / spatial system. The runtime adapts to any viewport — desktop, tablet, phone, portrait or landscape — by re-resolving positions at render time. Authoring is *intent-annotated*: you say "this text wants to sit in the bottom-center action slot", not "this text is at x=512, y=720". | New projects, anything you plan to ship to phones, anything you want to preview across devices. The default for new projects since v0.9.59. |
| **Fixed canvas** (amber pill in header) | Every element carries explicit pixel positions on a 1024×768 (or your custom) stage. What you place is what the runtime renders, scaled to fit the player's viewport. The historical ASAPS behaviour. | Pixel-precise visual-novel layouts, projects authored before v0.9.58 that you don't want to migrate, anything where you need full control over compositional placement. |

### Picking the mode at project creation

The **New Project** dialog (**+ New** → *Empty project*, or the **Empty project** card on the Project Browser) has two extra rows under the description field:

- **Layout Mode** — two side-by-side cards, in plain author terms (reworded in v0.9.72):
  - **📱 Responsive** — *"Text, buttons, and images flow and adapt to any screen — phone, tablet, or desktop. You guide the layout; the player's device decides the exact placement."* Best for stories played on many devices. The default.
  - **🎯 Static (fixed canvas)** — *"You place every element at exact pixel positions on a fixed stage. What you see in the editor is exactly what the player sees, scaled to fit their screen."* Best for precise, hand-crafted compositions.

  The active card shows a small **✓ selected** marker, and a footnote reminds you that you can switch later in **Project Settings ▸ Project** — a migrator converts existing beats between the two modes, so this isn't a decision you're locked into.
- **Orientation** — appears only when Layout Mode is *Responsive*. Three options: *Flexible* (adapts to device rotation, default), *Landscape* (locks to landscape — player shows a "rotate your device" overlay otherwise), *Portrait* (locks to portrait the same way). When Layout Mode is *Static (fixed canvas)* the Orientation row collapses, because fixed-canvas projects always render at their authored aspect ratio.

You can change either setting later from **Project Settings ▸ Project**.

### Switching mode on an existing project

Click the **layout-mode pill** in the header (green *Responsive layout* or amber *Fixed canvas*) — or open **Project Settings ▸ Project ▸ Layout Mode** — and pick the other mode. ASAPS runs a one-shot **migrator** with a preview:

- **Fixed → Responsive** clears baked pixel positions and infers slot intent from them, so beats fall back to schema-driven slot/spatial layout. Best for projects that have only ever used the default layouts.
- **Responsive → Fixed** bakes the current schema-default positions into explicit pixel `locations[]` entries on each beat, so you can hand-tune them as pixel coordinates.

The migrator preview lists the per-beat changes so you can see what will happen before committing. The switch is one undo step: **Undo** right after it puts the mode and every migrated beat back as they were. Once you've opened another project (the Undo history starts empty there), the previous shape isn't kept, so back up (or commit to git) before switching if you might want to revert later.

### Which beats render through slot mode?

The slot system covers most of the visible beat catalogue: Title Screen, Info Text, AI Info Text, AI Summary, Online Content, **Web View**, End Screen, Input Text, **Input Image**, Keypad, **QR Scan**, **AR Scene**, Multi Choice, Hyper Text, Duration Screen, AI Duration Screen, Video Beat, and AI Conversation. AI Dialog Tree carries the slot scaffolding too. Self-contained slot **roles** — `camera` (QR Scan), `webview` (Web View), `ar` (AR Scene), and `imageInput` (Input Image) — mount their elements via `SlotFlowView`. (A [Free Layout](#free-layout) is the exception by design: you place its elements by hand, and in a responsive project each one keeps its place and size as a share of the stage.) If you're authoring in Responsive mode, these beats reflow cleanly across desktop, tablet, and phone viewports out of the box; use the Preview Window's Viewport switcher (Fit / Desktop / Tablet / Phone) to sanity-check.

### Authoring affordances that change with the mode

The Visual Editor adapts to the active mode:

- **Mode-consistent options panel (v0.9.72).** The Visual Editor's properties panel now shows only the controls that belong to your project's mode. In a **Static (fixed canvas)** project you get the baked elements list — every element with pixel positions, z-order, lock, and visibility controls — and the slot-intent rows ("On stage (from slots)" with per-slot anchors/pins) are gone, since they only affect the responsive renderer. In a **Responsive** project you get the slot controls and viewport preview. After switching modes via the migrator, the editor immediately reflects the new mode.
- **Character / Prop / Text** buttons sit at the top of the **Elements** tab (left of the stage) in both Fixed canvas and Responsive projects. **Hotspot** joins them on Movement Choice, Pick Prop, and 360 Panorama beats, and **Meter** appears once one of your characters has a counter with a level meter turned on.
- **Background fit** (Visual Editor left sidebar, just under the background-image picker) lets you toggle *Contain* (show the whole image) vs *Cover* (fill the stage, crop edges) per beat in spatial mode. Defaults to *Contain*. This moved out of the Inspector in v0.9.59 to sit closer to where authors are looking.
- **Path-keyframe animations** (the absolute-mode animation editor) keep working on beats with baked pixel positions even in responsive projects, but the Animations panel shows a small amber **"Legacy path animation"** banner reminding you that slot-anchored elements use a different animation editor.
- **Speaker label preview** — when a slot-mode dialog beat has a speaker assigned, the VE preview now shows the speaker label exactly where the runtime would render it, matching `resolveSpeakerForSlot`.

In Responsive mode the bar above the stage previews the beat at each device width — **Phone · 390**, **Tablet · 768**, **Authored** (your project's own size), **Desktop · 1440** — and **Fit / 1:1** control the zoom. Switching presets re-lays the slots the way a real device would, HUD frames included, so a portrait-phone problem shows up here before it shows up on a phone.

![The responsive Visual Editor at the Phone · 390 preset — the beat as a portrait phone will lay it out, with the meter frames docked top-left](images/68-visual-editor-phone.png)

### Per-button pins (action slot)

In responsive mode you can lift a single button out of the shared button row and pin it to a corner of the stage. In the Visual Editor's **Elements** panel, open the **Action slot** group and click the button you want; its **Pin** row offers six spots:

| Glyph | Position |
|-------|----------|
| `—` | In shared row (default) |
| `⌜` | Top-left |
| `⌝` | Top-right |
| `⌞` | Bottom-left |
| `⎵` | Bottom-center |
| `⌟` | Bottom-right |

This works for the fixed buttons (*Continue*, *Restart*, *Credits*) and for each choice of a **Multi Choice** beat, so one choice can sit apart from the others: a *Leave* option in the top-right corner while the real answers stay under the question. Clicking a button on the stage selects its row too.

![The Elements tab's Action slot group for a Multi Choice beat: one row per choice, the expanded row pinned bottom-right with its Gap slider, and the stage showing the pinned choices around the question](images/80-action-slot-pinned-choice.png)

Once a button is pinned, a **Gap** slider sets its distance from the stage edge. Several buttons pinned to the same spot (with the same gap) stack in one column instead of covering each other. The question and the remaining buttons make room for pinned ones on every device: beside them on a wide screen, below or above them on a phone. Switch the device presets above the stage to check. Like the button row, pinned choices appear only once the player has read the question.

Pin sparingly: a choice that is different in kind (an exit, a map, a "not now") reads well apart; answers to the question belong together in the row.

Below the button rows, the group's **Action layout** box places the shared row itself: **Where** (*Stage bottom* or *Below body*), **Align**, **Gap**, and the buttons' font, size and rotation. It leaves pinned buttons where you put them.

## Setting the Scene

### Background Images

Every beat can have its own background:

1. In the Visual Editor's left panel, click **Choose Background**
2. Select from your assets or upload new
3. The image fills the stage

Once a beat has a background, the panel shows a small picture of it with **Change** next to it, and **✕** removes it. Undo takes either back. The background is set only here, in the Visual Editor; the Properties panel keeps what the beat says and does, like its text, links and sound.

**Pro Tip:** Prepare backgrounds at your stage size for best quality.

<a id="ve-display"></a>
### Display settings

A few settings of a beat change only how it is shown, and they sit with the rest in the Visual Editor's left panel, under **Display** (which ones depend on the beat type):

- **Keep shape on phones** - Letterbox this beat at its own proportions instead of cropping it to fill a phone screen. For screens composed as a frame: a title card, an illustrated page, a carefully staged scene.
- **Show options as** - For *Choose Your Character*: buttons, picture cards with names, or pictures only.
- **Chat frame picture** - For a Dialog Tree in a chat layout: a picture behind the chat, like a phone.

The layout of choices and dialogs has its own section above (**Layout** or **Dialog Settings**). Everything a beat says and does (its text, links, conditions, effects and sound) stays in the Properties panel on the right.

<a id="this-beats-look"></a>
### This beat's look

Your project's colours, text box and fonts live in [Project Settings](#global-settings), on the **Look** tab, and apply to every beat. Sometimes one beat should look different: a dream sequence on a dark stage, a letter in a handwriting font, a quiet moment with no box behind the text. Open that beat in the Visual Editor and expand **This beat's look** in the left panel (just above *Transition*). It lets you change, for this beat only:

- **Stage colour** and **Text colour**
- **Spoken lines:** *Speech bubbles on this beat* or *Text box on this beat*, over the project's [Show lines as](#speech-bubbles) choice
- **Bubble width:** how far a speech bubble's text runs on this beat before it wraps, in % of the stage's width (10–60). Empty (*auto*) means about a quarter of the stage. On a fixed canvas you can also drag a selected bubble's handles
- **Replies:** *In a bubble on this beat* or *Buttons on this beat*, over the project's [Show the player's replies as](#reply-bubbles) choice
- **Reply width:** the same for the bubble that lists the player's replies (12–70; *auto* is about a third of the stage)
- **Text box:** **Boxes** (*Show all boxes*, *Hide text/dialog boxes*, *Hide all boxes* — this works even when the project hides them), **Frame picture** (*Off on this beat (plain box)*, for a theme that draws the text box with a picture), **Colour**, **Opacity %**, **Corners px**, **Padding px**, **Border** (*Show on this beat* or *Hide on this beat*), **Border width** and **Border colour**
- **Buttons:** **Colour**, **Text colour**, **Border colour** and **Corners px**
- **Fonts:** the **Title**, **Text** and **Buttons** fonts and their sizes

![This beat's look, open in the Visual Editor's left panel: Spoken lines, Bubble width, Replies and Reply width at the project's values; under Text box, Boxes set to Show all boxes, Colour set to a red #aa2222 and Opacity to 100, all three in bold with a ↺ beside them; the other rows show the project's values, and the header says 3 changed.](images/108-this-beats-look.png)
*Changed rows are bold; the rest show the project's values.*

Each row shows the project's value until you change it. Rows you've changed turn bold, and the section's header counts them (*2 changed*). The **↺** button next to a row puts that one back to the project setting; **Use the project's look for everything** puts them all back. Every change can be undone, and picking a colour is one undo step.

The next beat goes back to the project's look, so nothing carries over by accident. The Visual Editor, the Preview Window and exported stories all show the beat's look. A font size you give a single text element in the Visual Editor still wins over both the beat's and the project's size. When your theme draws the text box with a frame picture (an imported Ren'Py theme, say), the picture is the box, so **Colour** and **Opacity** have nothing to fill, as with the project's own colours. To give one beat a plain box instead (a flashback, say, or a beat whose picture already frames the text), set **Frame picture** to *Off on this beat (plain box)*: that beat draws a simple box, and its **Colour** and **Opacity** fill it. (360 Panorama beats don't have this section.)

You can also ask the [Co-Designer](#co-designer) for a beat's look (*"make the dream sequence dark, with no box behind the text"*); it proposes the change as a card for you to apply, as one undo step. Stories injected from Claude Desktop can carry a beat's look too.

### Positioning Characters

1. Click **Add Character** in the toolbar
2. Select a character from your cast
3. Click on stage to place them
4. Drag to reposition
5. Drag a corner handle to resize (see *Resizing pictures* below)

Each character placement includes:
- Position (x, y coordinates)
- Size (width, height)
- Which appearance to show
- Layer order (z-index)

<a id="resizing-pictures"></a>
**Resizing pictures.** Drag a corner of a character or prop and the picture grows or shrinks with it, keeping its proportions; the opposite corner stays where it is. To **crop** instead, hold **Option** (Mac) or **Alt** (Windows, Linux) while you drag: the edge of the frame moves over the picture, which stays put, so you can trim away a part you don't want. A cropped picture keeps its crop when you scale it later. Pictures you've never resized look just as they did before. (This is for still pictures; animated sprite sheets and videos resize as before.)

<a id="flip-pictures"></a>
**Facing the other way: Flip.** Need your character to look left instead of right, or a prop turned upside down? No need to draw and import a second picture. Select the character or prop, and under **Rotation** use the **Flip** buttons: **⇋ Left–right** mirrors it, **⇅ Upside down** turns it over. Click again to flip it back; each click is one Undo step. The flip shows in the Visual Editor, the Preview and exported stories. (While a [waypoint animation](#waypoint-animations) that walks the character the other way is playing, the animation decides which way they face.)

![The Visual Editor's properties for a selected picture on a Free Layout: Rotation, then Flip with the buttons Left–right and Upside down, Layer, Name, the ticked checkbox "Clickable — works as a button", the picture, and Click Sound with Soft Click selected](images/102-visual-editor-flip-clickable.png)
*Flip sits right under Rotation. On a [Free Layout](#free-layout), pictures and characters also get **Clickable — works as a button**, and a clickable one gets a **Click Sound**.*

<a id="speech-bubble-points-at"></a>**Where a speech bubble points.** When your project shows lines as [speech bubbles](#speech-bubbles), select a character you placed and look under **Character State** for **Speech bubble points at**: a small copy of their picture with a red dot. Click their mouth or head (or drag the dot; the arrow keys nudge it) and the bubble's tail points there whenever they speak in this beat. Until you set it, the tail points at the head ASAPS finds on the picture (from its see-through background) and stops at the edge of the head. For a picture without a see-through background, such as a photo, it points at the middle of the picture near its top. A flipped character points at the mirrored spot, so you don't need to set it again. ↺ goes back to the automatic point.

<a id="partly-off-stage"></a>
**Partly off the stage is fine.** A figure cropped by the edge of the frame, a branch that reaches in from the left, a prop peeking up from the bottom: you can drag an element (or nudge it with the arrow keys, Shift for 10 px steps) past any edge of the stage. ASAPS only stops it when about 24 px are left on the stage, so there is always a strip to grab and pull it back. The **X** and **Y** fields take negative numbers too, for example *X: −40*. In a responsive project, where characters and props are placed by **X %** and **Y %** of the stage, the same holds: type *−15* or pull the slider past 0, down to where about 24 px are left on stage.

### Adding Text Elements

1. Click **Add Text** in the toolbar
2. Click on stage to place
3. Configure in the Inspector:
   - Content
   - Font, size, color
   - Text box styling
   - Position and size

### Button Positions on a Fixed Canvas: Lock position

On a fixed canvas, ASAPS keeps buttons readable when the story plays (in the Preview and in exported stories alike):

- A button that would overlap the text box moves down below it.
- Buttons that would overlap each other are spaced apart.
- Buttons whose X positions are scattered are lined up in one column.
- If the buttons run off the bottom of the stage, they all move up together.

That suits most scenes. When you want a button exactly where you put it — on top of a picture, or overlapping the text on purpose — select it and tick **Lock position** in the properties panel. A locked button never moves; the other buttons still make room around it.

Lock position only appears in fixed-canvas projects (responsive layouts arrange buttons themselves), and it matters for beats such as Movement Choice and Pick Prop. **Multi Choice** buttons always stay exactly where you put them, so they never need it, and neither does anything on a [Free Layout](#free-layout): nothing there is ever moved out of the way. **Dialog Tree** buttons form a stack under the text box instead (see [Dialog-Tree Choices](#dialog-choices-visual-editor)), so they don't show the checkbox.

### Hotspots: Invisible Click Zones

Create clickable areas that don't have visible content:

1. Click **Add Hotspot**
2. Draw a rectangle on stage
3. Connect to choices or actions

Useful for "click on the suspicious painting" interactions.

**Orientation-aware spatial hotspots (v0.9.59).** Spatial hotspots (on Movement Choice, Pick Prop, and similar beats in responsive mode) can carry an optional **portrait variant** — a second rect (`portrait: { x, y, width, height }`) that the runtime uses when the player is on a portrait-oriented stage. The landscape rect is the canonical position; the portrait override is *additive*. To author both variants from the Visual Editor, switch the preview viewport (top of the slot/spatial preview) between landscape and portrait presets — Phone portrait, Tablet portrait, and similar presets put the editor in portrait mode and drag-edits write into `hotspot.portrait` (creating it on first edit, with the canonical rect as its template so an accidental tap doesn't blank the override). Landscape edits write the canonical `x/y/width/height` as before. If a beat has only landscape coordinates, the runtime falls back to them in portrait orientation too — overrides are opt-in per-hotspot.

<a id="dialog-choices-visual-editor"></a>
### Dialog-Tree Choices in the Visual Editor

When a Dialog Tree is open in the Visual Editor, a **Dialog path** bar runs across the top of the canvas: **Root** plus one crumb per choice you've stepped into. Click a crumb to step back out. Clicking a character's line in the Inspector's Dialog Tree editor takes the canvas to that line too.

**Every reply says where it leads.** On the canvas, each reply (a button, or a line in the reply bubble) carries a small badge at its top right corner:

- a blue **Step in →** when another line follows. Click the badge to show that line. A click on the reply itself never steps in (on a fixed canvas it selects the button)
- a grey **→ beat name** when the reply leaves this beat, or **↺ Starts the dialog again** when it goes back to the dialog's first line
- an amber **⚠ No exit** when it has neither a next line nor an exit. That is a missing connection, and Debug ▸ Problems lists it too (*Reply goes nowhere*). An amber **⚠ Missing beat** means the reply's exit points at a beat that has been deleted

Where another character speaks next (*Then another character speaks*), a responsive canvas shows a **Continue → Billie** button with its own **Step in →** badge. A fixed canvas has no reply to carry the badge there, so the line itself (its bubble or text box) carries **Next: Billie →**. The crumb reads **→ Billie** in both. With a translation chosen in the header, these names follow it. As you step through, each line's **Look** shows on the stage: a line set to *angry* switches that character's picture from that line on, as in play. The look is only shown — moving or resizing the character there keeps their own picture.

**The buttons are a stack (fixed canvas).** A dialog's choice buttons sit one after another, in the order of the choices, normally right below the text. You decide three things:

- **The column** — drag a button sideways, or type its **X** and **Width** in the properties panel, and every button of the dialog moves to that column.
- **The order** — drag a button up or down and drop it where it should go: the choices themselves are reordered in the Dialog Tree (the Inspector follows along). It's one undo step.
- **The height** — by default the stack starts just below the **text box**, so moving or resizing the text box takes the buttons along. To put the buttons somewhere else (lower on the stage, say, with room for a picture in between), select any of them and type a **Y**: the whole stack moves there together, in the same order. A **Follow the text box** link then appears under the Y field; click it to put the stack back right below the text.

When conditions hide some choices, the visible ones close ranks and fill the slots in order, so the player never sees gaps or leftover buttons.

(Multi Choice buttons are different: each one goes wherever you put it, Y included.)

**"Show as" — see what a player sees.** Some choices only appear when they've been [earned](#conditional-choices). On the right of the Dialog path bar, the **Show as** dropdown (in both layout modes; when the canvas is narrow the bar wraps and Show as moves onto a second line) switches the canvas between:

- **All choices** — every choice is drawn. If some are conditional, an amber strip under the bar lists them, each with its condition in words, as a reminder that not every player sees them.
- **Start fresh (no prior state)** — what a player who has done nothing yet would see.
- **The states a player can really arrive in** — the same [path-based states](#path-based-state-presets) the Preview's *Start as if…* menu offers, so you can check each one without playing through.

![A Dialog Tree in the Visual Editor, two lines in: the Dialog path bar reads Root, Ingrid, Old Sven; the Show as dropdown is set to All choices; the amber strip names the one conditional choice and its condition, Ingrid's trust toward the player at 0.25 or more. On the canvas each reply carries a badge: three name the beat they lead to, the fourth reads Step in.](images/76-dialog-choices-show-as.png)
*"Show as" on All choices: the amber strip names the conditional choice and its condition. Pick a state from the dropdown to see the choices exactly as that player would. The badges on the replies say where each one leads.*

Finding those states means playing every path through the story, which takes a moment on a big project. It runs in the background as soon as you open a dialog tree: a small spinner reads **Tracing paths… n/N beats** while it works, the editor stays usable, and the states appear in the dropdown when it's done. Moving to another beat cancels the run.

## Layering & Z-Order

Elements stack on top of each other. A character should appear in front of the background, text in front of the character.

- Higher **z-index** = appears on top
- Use **Move Up/Down** buttons to reorder
- Or set z-index directly in the Inspector

## The Toolbar

| Tool | Function |
|------|----------|
| Select | Click and drag elements |
| Add Character | Place a character |
| Add Text | Place text element |
| Add Prop | Place item/object |
| Add Hotspot | Create click zone |
| Toggle Grid | Show alignment grid |
| Phone crop preview (phone icon) | Outline what a portrait phone keeps of this stage — see below |
| Snapping (magnet icon) | Snap guides: while you drag, elements align to the edges and centres of the other elements on stage (on by default) |
| HUD Overlays (eye icon) | Show the story's HUDs (timers, meters, inventory, mood) on the editor stage, so you can lay out around them; an amber badge warns when HUDs stack awkwardly |
| Zoom | Adjust view scale (in / out / reset) |
| Reset Layout | Re-run the default layout for this beat, discarding any manual position edits |

When you select two or more elements at once, alignment and distribution buttons appear (align left/right/top/bottom/center, distribute horizontally/vertically); selecting two or more elements also reveals group/ungroup controls.

<a id="phone-crop-preview"></a>
### Phone Crop Preview

A landscape stage shown on a phone held upright gets cropped: the renderer keeps the full height and shows the middle of the picture. The **phone crop preview** button draws two dashed frames over the stage — a **9:16** and a taller **9:19.5** phone — so you can see which part of your background, and which characters and hotspots, a phone player will actually get. Anything outside the frames is what a phone loses. Keep the things that matter inside the inner frame, or anchor them to the image (see [Anchored to](#animation-anchor) for animations, and image [asset variants](#image-asset-variants--orientation-and-device-class-v0959) for a different picture altogether on phones).

![Phone crop preview on a fixed-canvas beat — the dashed 9:16 and 9:19.5 frames show what a portrait phone keeps of the 1024×768 stage in cover mode](images/69-phone-crop-preview.png)

### Reset Layout

The **Reset Layout** button (grid icon, next to Reset Zoom) is the escape hatch when you've nudged elements around on a beat and want to return to the default schema-driven layout — or when a new ASAPS release ships improved default layouts and you want to opt this beat in without deleting and re-creating it.

Clicking it re-runs ASAPS's default layout for the beat type, discarding manual position edits on this beat. There's no confirmation dialog because nothing is lost for good: a notice with an **Undo** button appears, and the reset is in the undo history, so **Ctrl/Cmd+Z** restores the previous layout too.

This is especially useful for AI-content beats — `onlineContent`, `aiInfoText`, `aiSummary`, and `titleScreen` — whose default layouts were re-calibrated in v0.9.55. Existing beats keep their saved positions; Reset Layout is how you adopt the new defaults on a beat-by-beat basis.

---

# Part 6: AI Features

ASAPS Modern includes AI assistance to help you build narrative systems. Think of it as a collaborative partner for content generation and design suggestions.

![The AI menu open from the purple AI button on the header's title row: Ideate with Ideator, Design with Co-Designer, Generate Story, AI changes, Create Beat from Description, Configure AI](images/07-ai-menu.png)
*The AI tools menu*

Every AI feature is optional. Nothing in ASAPS needs AI to build, play or export a story, and you can hide the AI tools completely — see [Working without AI](#working-without-ai) below.

<a id="working-without-ai"></a>
## Working without AI

Not planning to use AI, or teaching a class that shouldn't? Open **Tools → App Preferences…** and switch off **Show AI features**. This hides:

- the **AI** menu in the header
- **Tools → Change with AI**, and the *Change with AI* tab of Find & Change (the panel becomes *Find & Replace*)
- the beat suggestions at the bottom of the Properties panel, **Develop character with AI** and the Character Manager's **Generate with AI** card, and the Dialog Tree's **AI Generate**
- the AI translation buttons
- **Ask AI** and the AI fixes in the [review banner](#after-generation-the-review-banner) (the rule-based proposals stay)
- **Check with AI** in the Debug window's Story Logic tab (the keyword checks stay)
- the **Build from a prompt** and **Co-write with AI** cards when you start a new project
- the AI beat types in the Beat Types palette
- the AI settings and on-the-fly translation in the HTML export (the exported story then carries no AI setup), and the suggested AI setup in Project Settings
- in App Preferences itself, the AI provider, web search and Claude Desktop rows

Your stories are not changed. AI beats that are already in a project stay in the flowchart, can still be edited, and still play in the Preview. Switch **Show AI features** back on at any time and everything returns.

**Just the beat suggestions.** While the AI features are on, a second switch, **Beat suggestions**, hides only the AI's next-beat suggestions at the bottom of the Properties panel. They take up room on every beat, so you can turn them off and keep the AI menu and the other AI tools.

Both switches are settings of this computer (not of the project), are on by default, and every open ASAPS window follows a change straight away.

![App Preferences: Appearance (Light, Dark, As the system) and Reading font (Standard) at the top, then the Show AI features and Beat suggestions switches, both on, above the AI provider, web search, voices, speech input and Claude Desktop rows](images/100-app-preferences-ai-switches.png)
*Tools → App Preferences…: **Show AI features** and, below it, **Beat suggestions**, under [Appearance](#dark-mode).*

## Setting Up AI

1. Click **AI** in the header (the purple button on the right of the title row)
2. Select **Configure AI** from the dropdown
3. Choose your provider:
   - **Claude** - Anthropic's AI (recommended; default model: **claude-sonnet-5**). The whole Claude 5 family works — type `claude-opus-5` or `claude-fable-5` into the Model field if you prefer; older Claude 4.x models keep working when named explicitly.
   - **OpenAI** - GPT models (default model: **gpt-6-astra**)
   - **Ollama / Apple Intelligence** - Local models (free, no API key needed). On macOS 27 the built-in Apple model works here too: run `fm serve` in Terminal, enter the URL it prints plus `/v1` (normally `http://127.0.0.1:1976/v1`) as the Base URL and `system` as the Model, and keep the Terminal window open. Its 8K-token window suits the in-story AI beats (AI Conversation, AI Dialog Tree, AI Condition); story generation, the Ideator and the Co-Designer need a cloud model. It answers in a second or two, but it is a small model: it plays a character well and is less sure when judging what a player meant, so an AI Conversation may sometimes take a direction (such as ending the talk) a little early. It works in the Preview Window, not in exported web stories.
4. Enter your API key (for cloud providers). In the desktop app, API keys for AI, voices, speech input and web search are kept on this computer, encrypted by the operating system — the Keychain on macOS, Windows Data Protection on Windows (tied to your Windows user account), the desktop keyring on Linux (GNOME Keyring or KWallet; on a Linux desktop without a keyring the keys are stored unencrypted). Only your user account on that computer can read them, and they are never stored in the project, so sharing or committing a project never shares your keys. Moving to another computer or Windows account means entering them again. The browser version keeps them in that browser's storage.
5. Adjust settings (model, temperature, etc.)

Two fields in that dialog deserve a second look once you start playing your stories, not just generating them:

- **Model for in-story AI** *(optional)* — a second model, used only while a story *plays*: AI Dialog Tree, AI Conversation, and AI Condition in the Preview Window and in exported players. Authoring tools (story generation, Ideator, translation, the character helper) keep using the main model. Leave it empty and in-story AI uses the main model too (or, with its own provider below, that provider's default model). The reason it exists is in [Which Model for Which Job?](#which-model-for-which-job) — the best authoring model is not the best model to make a player wait on.
- **Provider for in-story AI** — *Same as above* (the default), or a different provider for in-story AI: Claude, OpenAI or **Local (Ollama · Apple Intelligence)**. It sits just above *Model for in-story AI*. Claude and OpenAI take an **API key for in-story AI** (leave it empty to reuse the key above when it's the same provider); Local takes a **Base URL for in-story AI**. That lets you write with a cloud model and play-test with a free one on your computer: Ollama, or Apple's built-in model on macOS 27 (**Use Apple Intelligence (fm serve)** fills in its address and model; run `fm serve` in Terminal first). Exports start from this provider too. Apple's model can't be reached from an exported web story, and the export dialog warns you if you pick it there.
- **Max Tokens** *(optional)* — leave it blank. The budget is chosen for you and scales with the reasoning effort you pick (the placeholder shows the current automatic value). If you do type a number below the automatic budget, the dialog warns you: reasoning tokens count against it, so a too-small budget can produce nothing at all, or a story cut off mid-JSON.

### OpenAI Models (GPT-6 Astra and the GPT-5.6 Family)

The OpenAI provider defaults to **gpt-6-astra**, OpenAI's flagship since September 2026 (1.05M-token context, 128K output). The GPT-5.6 family stays available as the value tier — type the one you want into the **Model** field:

| Model | Character |
|-------|-----------|
| **gpt-6-astra** | Flagship — strongest results, the default. About twice the price of Sol ($10 / $50 per million tokens) |
| **gpt-5.6-sol** | Value flagship — the previous default, and the only tier with **Pro** reasoning mode |
| **gpt-5.6-terra** | Balanced — roughly gpt-5.5-level performance at about half Sol's price |
| **gpt-5.6-luna** | Fastest and cheapest |

Leave the field empty to use the default; the empty field names it in grey (*Default: gpt-6-astra*). Older models (gpt-5.5, GPT-4o) keep working if you name them explicitly.

Two Astra-specific behaviours ASAPS handles for you: Astra has no **None** or **Minimal** reasoning tier (those settings are sent as **Low**, and **Max** is honoured), and Astra only supports tools through OpenAI's Responses API — so the Ideator's web search now runs through that API on every OpenAI model when you use the official endpoint. Custom or local endpoints (Ollama, Kimi, proxies) keep the plain chat-completions path.

### Which Model for Which Job?

The main **Model** setting serves every AI feature in ASAPS, but the features
have different demands — some run once while you wait, others run on every
player turn. Pick for the job you're doing most right now, and switch when the
job changes (the setting takes effect immediately; nothing needs restarting).
The one split you don't have to keep switching by hand is authoring versus
play: the optional **Model for in-story AI** field lets the runtime beats use a
different model from everything else. The dialog's own **Which model for which
job?** fold-out carries the short version of this table:

| What you're doing | What matters | Good fit |
|---|---|---|
| **Story generation, Ideator, Co-Designer** | One-shot draft quality — you wait once, then work with the result | Flagship: `claude-opus-5` / `gpt-6-astra` (or `gpt-5.6-sol` at half the price). Reasoning **Auto** or higher; **Pro** mode (GPT-5.6 only) for hard material. See *What we measured* below before reaching for Fable |
| **Runtime AI beats** (AI Conversation, AI Dialog Tree, AI Condition, AI Info Text) | Latency — a player is sitting in your story waiting for every turn | Fast tier: `claude-sonnet-5` / `gpt-5.6-terra` or `-luna`. Reasoning **None** or **Auto** (Claude 5 models think at low effort in AI beats whatever you pick, to keep turns quick). Put it in **Model for in-story AI** so your authoring model stays the flagship |
| **Translation** | Instruction-following (markers, variables, JSON) plus literary register, across big batches | Flagship for the pass you ship; the balanced tier is fine for drafts |
| **Character helper, beat suggestions, transformations** | A structured proposal you review before accepting | The default tier is fine |

Two things worth knowing:

- **Runtime beats also run in exports.** Whatever model your exported story
  uses (embedded key or classroom relay), the latency argument goes double on
  a phone in the field — favor the fast tier for stories built around AI
  conversation.
- **Local models (Ollama) fit conversation best.** Small local models hold a
  persona in an AI Conversation surprisingly well, but they struggle with the
  strict JSON that story generation and translation require — expect retries
  or failures there. If your hardware runs a larger model, name it; otherwise
  use a cloud provider for generation and translation and go local for play.

### What We Measured: Which Model Writes the Best Story?

In September 2026 we ran a blind bake-off: the same two briefs (a short one and a
510-word Ideator-length one) generated by each Claude model with identical
settings, the resulting stories injected as playable projects and ranked
blind by two judges. The verdict was unanimous across ten stories:

| Model | Result | Time per story | Cost relative to Opus 5 |
|---|---|---|---|
| **`claude-opus-5`** (adaptive) | **Won both rounds.** Best prose, most ambitious structure (act breaks, fictional clocks, affect-driven scenes) | 6–12 min | 1× |
| `claude-opus-4-8` (no thinking) | Fastest by far, largest beat counts — but the flattest prose, and both its stories had dead logic gates and no clusters | 2–4 min | ~0.5× |
| `claude-fable-5-1` at **X-High** | The cleanest interaction *engineering* (conditional choices, sentiment-split endings, consequences for bluffing) at smaller scope | 13–14 min | ~3× |
| `claude-fable-5-1` at **Max** | Finished (Fable 5 at Max did not) and produced the best-designed accusation scene in the corpus — at the highest cost | ~19 min | ~4× |

What to take from it:

- **Opus 5 is the default for story generation.** Use Opus 4.8 for fast rough
  drafts you intend to rework; use Fable 5.1 when structural correctness
  matters more than scope or speed.
- **Fable always thinks.** There is no reasoning-off setting on Fable models —
  the effort dropdown only sets how *much*. On an Ideator-length brief Fable
  5.1 spends 45–68K tokens thinking before it writes a word, so ASAPS gives
  Fable models a **96K token floor** regardless of the effort you pick. If you
  set **Max Tokens** manually, do not go below that for Fable, or the story
  JSON will be cut off mid-way.
- **The best authoring model is not the best in-story model.** Players wait
  live on every AI Dialog Tree turn; measured on dialog trees, `claude-opus-4-8`
  was both fastest and best there. Set it as the *Model for in-story AI* and
  keep Opus 5 for authoring.

### Reasoning Effort / Extended Thinking

The **Reasoning effort** dropdown (labelled *Extended thinking (Claude)* on Anthropic and *Reasoning effort (OpenAI)* on OpenAI) controls how much "thinking budget" the model is given before responding:

| Tier | Behaviour |
|------|-----------|
| **Auto (model default)** | Lets the model pick — usually the safe choice |
| **None** | No reasoning, fastest, cheapest |
| **Minimal** / **Low** / **Medium** / **High** | Progressively more thinking budget |
| **X-High** | Most thinking the GPT-5.x tiers expose; they cap here internally |
| **Max (Claude 4.5+, GPT-6 Astra)** | Top tier on Claude 4.5+ models and on GPT-6 Astra. Selecting it on other OpenAI models silently falls back to X-High. On Fable models **None** is not available — Fable always thinks, and Auto is the safe choice; GPT-6 Astra likewise rejects **None** and **Minimal**, which ASAPS sends as **Low** |

The setting applies to every AI helper in the builder — story generation, the Ideator, the Co-Designer, translation, the character helper and the rest — not only to story generation. In-story AI beats are the exception: on Claude 5 models they always think at low effort, so the player isn't kept waiting.

Claude extended thinking forces temperature to 1.0 when enabled and only works on the direct Anthropic endpoint — most Claude-compatible proxies do not support it. OpenAI reasoning uses `max_completion_tokens` and ignores temperature; the none–xhigh tiers apply to gpt-5.5 and the whole gpt-5.6 family (Sol/Terra/Luna), `gpt-6-astra` takes low–max, and `gpt-5.5` defaults to `none` when no tier is selected.

### Reasoning Mode: Standard vs Pro (OpenAI, GPT-5.6)

When the **OpenAI** provider is selected, the config dialog shows a **Reasoning mode (GPT-5.6)** select with two options:

- **Standard (default)** — the normal request path. What you've always had.
- **Pro — deepest reasoning (slow, expensive)** — routes requests through OpenAI's Responses API to unlock the deepest reasoning available for GPT-5.6 models.

Pro mode is deliberately conservative about when it activates: it **only takes effect with a gpt-5.6 model on the official OpenAI endpoint**. If you're using any other model (GPT-6 Astra has no pro mode), or a custom/local Base URL (Ollama, Kimi, a proxy), the setting is safely ignored and the standard path is used — nothing breaks, you just don't get Pro reasoning.

Expect much longer generation times and noticeably higher costs. Pro shines on **story generation with hard material** — dense systemic subjects, long complex branching — where you want the model to really chew on the structure. It's not recommended for runtime AI beats (AI Conversation, AI Condition, and friends), where the player is sitting there waiting.

## Ideate with Ideator

The **Ideator** is a conversational front door to story generation. Instead of cold-starting at a blank prompt box, you talk through the issue, theme, or experience you want to represent — and Ideator interviews you, shapes what it hears into a rich generation prompt, and hands it off to the story generator.

Use Ideator when:

- You know the *issue* you want to explore but haven't pinned down the story
- You're representing something complex (mental health, a policy debate, a relationship, an ethical dilemma) and a one-line prompt feels reductive
- You want a partner that pushes you to think about perspectives, stakes, and audience reflection before generating

### Opening Ideator

1. Click **AI** in the header
2. Select **Ideate with Ideator** from the top of the dropdown

Ideator opens in a **separate pop-out window**, distinct from the main builder. You can keep the builder visible alongside it. The pop-out has its own header ("Ideator — Shape the idea before generating the story") and a row of conversation-management controls on the right: **Sessions** (open past conversations), **Export** (download the current one as Markdown), **New** (save current and start fresh), and **Reset** (discard current).

> The generated story always lands as a **new project** in the main builder. Your currently-open project is never modified by Ideator. This is intentional: the conversation isn't anchored to whatever you happen to have open.

### How the conversation works

Ideator behaves like a thoughtful thesis advisor in conversation:

- Asks **one focused question per turn** (no question stacking)
- Starts by inviting you to describe the issue in your own words — not the plot
- Paraphrases what you said before moving on, so you know you were understood
- Offers two or three concrete alternatives when you get stuck, rather than putting words in your mouth
- Keeps responses short — two or three sentences is usually plenty
- Doesn't loop back on a dimension it already covered

Under the hood, Ideator is steered by the **IDN-for-complexity** framing from the project's theoretical foundation. Over the course of the conversation it will progressively draw out:

| Dimension | What it surfaces |
|-----------|------------------|
| **Plurality of perspectives** | Which stakeholders experience the issue differently — and which ones the audience should inhabit |
| **Systemic causation** | The feedback loops, pressures, and tradeoffs behind the issue (not a single villain) |
| **Agency → consequence chains** | Meaningful decision points and the short/long-term consequences each path could reveal |
| **Variability and replay** | Where the story should branch, what state should be tracked, what outcomes vary |
| **Audience as proto-citizen** | What you want the audience to question, feel, or reconsider — not just "learn" |

You don't have to cover these in order. Ideator follows what you give it, and you can ask *it* clarifying questions too.

### Optional: Brave Search for live research

If you set a **Brave Search API key** in the AI Config dialog (AI → Configure AI, near the bottom), Ideator can search the web mid-conversation to bring in current facts, stakeholder perspectives, policy background, or comparative cases. When it searches, you'll see a small purple **"Searched: '…' (N results)"** chip appear inline in the transcript, so the research path is always visible — useful both for trust and (if relevant) for thesis documentation.

A few practical notes:

- Brave is **optional**. Without a key, Ideator works fine in chat-only mode.
- Web search runs through **tool/function calling**, which works on Claude, OpenAI, Kimi / Moonshot, and OpenAI-compatible endpoints. Local-only Ollama variants without function-call support fall back to chat-only automatically.
- If you ask Ideator to look something up, it will run the search right away rather than redirecting you back into interview questions first.
- A free Brave Search key is available at `api.search.brave.com`.

### Signaling you're done

When Ideator believes it has enough context, it will do a brief recap — playing back what it gathered as a short bulleted list — and ask if you want to add one final detail. After your reply, a **Generate Prompt** button lights up in the composer.

You can also signal readiness at any time yourself: just tell Ideator you're done, and the button appears. Your signal overrides Ideator's.

### Reviewing the synthesized prompt

Clicking **Generate Prompt** swaps the chat view for a **Review your prompt** panel. This is the handoff form. Ideator distills the entire transcript into a single generation prompt and pre-fills the knobs that ASAPS's story generator needs:

- **Prompt** — 2–6 paragraphs of natural language covering the issue, perspectives, tensions, the kinds of choices the audience should face, the tone, and what you want them to reflect on. Fully editable.
- **Genre** (optional) — e.g. "drama", "speculative fiction", "documentary-style"
- **Length** — *Short* (single-sitting fragment), *Medium* (defined arc on one timescale), or *Long* (multi-month timescales, ensemble cast, parallel arcs). Auto-mapped from the conversation, not reflexively defaulted.
- **Branching complexity** — *Linear*, *Moderate* (4–6 decision points, 2–3 endings), or *Complex* (plural perspectives, replay value, 4+ meaningfully different endings)
- **Affect depth** — How heavily the story should deploy ASAPS's character affect system (mood, traits, goals, sentiment effects, dossier reflection):
  - *Sparse* — puzzles, quizzes, educational modules; characters are speakers only
  - *Standard* — emotionally salient moments but emotion isn't the foreground subject
  - *Rich* — mental-health stories, relationships at the foreground, interactive drama, character growth
  - *Auto* — let the model pick from the prompt

  Ideator picks this for you based on the conversation — "rich" for emotional drama, "sparse" for puzzles — so you usually don't have to think about it.
- **Include AI-powered beats** — Check this if the generated story should adapt at runtime (AI Dialog Trees, AI Info Text, etc.) rather than being fully pre-authored.

Edit anything. When you're happy, click **Send to Story Generator**.

If something feels off, click **Back to conversation** — the transcript is preserved and you can keep talking.

### What happens on submit

The synthesized request flows through the **same** AI story generation pipeline as the in-app Generate Story dialog (see below). The pop-out shows a progress strip with rotating phase labels (*"Outlining the story arc…"*, *"Drafting beat content…"*, etc.) and an elapsed-time counter. Short stories typically finish in **1–3 minutes**; long, complex, or reasoning-heavy generations (high/xhigh/max effort on GPT-5, Claude Opus, or Kimi K2) often run **5–10+ minutes**. You can leave the window open or come back to it — the finished story appears in the main builder when it's ready.

When it's done, the finished story appears in the main builder as a **brand-new project**. Your previously open project is untouched. You can close the Ideator pop-out, or keep it open to review the conversation that produced the story.

### Saving, resuming, and exporting sessions

Every conversation you have with Ideator is **auto-saved to this machine** as you go. There's no manual save button — the moment you send your first message, Ideator gives the session an ID and persists every subsequent turn (including web-search chips and the synthesized prompt, if you reach that point) to IndexedDB in the background. Closing the window is safe; nothing is lost.

- **Sessions** (history icon) — opens a panel listing every conversation saved on this machine, newest first. Each row shows when you last touched it, how many turns it has, a status badge (*In progress* / *Has draft prompt* / *Handed off*), and the first thing you typed as a preview. Use **Load** to drop a past session back into the active window, the **download** icon to export just that conversation as Markdown, or the **trash** icon to delete it permanently.
- **Export** (download icon) — downloads the current conversation as a Markdown file (`ideator-YYYY-MM-DD-HH-MM-<slug>.md`). The file includes metadata (created/updated timestamps, status), every turn formatted as a readable transcript, web-search chips as block-quotes, and the synthesized prompt + knobs if you've reached the preview. Useful for thesis documentation, sharing with a co-author, or just keeping a record outside the app.
- **New** — saves the current conversation in the session list and starts a fresh one with the opening question.
- **Reset** — discards the current transcript and starts over. The previous conversation **stays in Sessions** until you delete it from there.

Sessions live in your browser's IndexedDB for the app's origin, so the list itself is per machine. **The conversation that produced a project travels with that project**: on handoff, the session is saved into the new project (`generation/ideator-sessions.json` in a folder project, also inside zip exports), later turns in the same conversation keep it current, and opening the project on another machine puts that session back into the Sessions panel there. Conversations that never handed off stay on the machine they were held on — export those as Markdown if you want them elsewhere. Co-Designer conversations work the same way: they belong to the project they were held about and travel with it (`generation/codesigner-sessions.json`).

## AI Story Generation

Start with a concept, get a complete story structure:

1. Click **AI** in the header
2. Select **Generate Story** from the dropdown
3. Describe your story idea:
   ```
   A mystery set in a 1920s speakeasy where the player
   is a jazz musician who witnesses a murder
   ```
4. Select options:
   - **Genre** - Mystery, Romance, Adventure, etc.
   - **Length** - Short (10 beats), Medium (25), Long (50+)
   - **Complexity** - Linear, Moderate branching, Complex web
5. Click Generate

AI creates a complete story structure with beats, characters, and connections. You can then edit everything to your liking.

### After generation: the review banner

Generated stories arrive with the occasional loose end — a choice that points at a beat id the AI never wrote, a scene nothing leads to, or a counter check that no path in the story can ever satisfy. ASAPS does **not** send the story back to the AI to "repair" itself (that used to regenerate the whole story and could introduce new mistakes). Instead it keeps what the AI produced, analyses it deterministically, and shows you what it found in an amber **review banner** under the header, together with concrete fix proposals you can apply one at a time:

![The review banner after a generation, with three proposed fixes](images/70-generation-review.png)
*The review banner. Broken links are listed first (click one to jump to the beat). Below, each **proposed fix** is a single edit: a typo'd link re-pointed at the beat clearly meant, a counter threshold clamped into the range the counter can actually reach, or an unreachable scene linked from the beat written just before it. **Apply** makes the edit (one undo step each); **Skip** leaves it for you; the green **safe** ones are unambiguous and can be applied together with **Apply N safe fixes**.*

A few things worth knowing:

- **Nothing is applied for you.** Every proposal waits for your click. If a finding has no clear fix — say the missing beat id resembles two existing beats equally — ASAPS shows the problem but proposes nothing rather than guess.
- **The original generation is kept** with the project (`generation/review.json` in a folder project). Reopen the project later and, until you dismiss the banner, ASAPS re-checks the story as it stands and shows what is still open.
- **Undo works as usual.** An undone proposal returns to the banner.
- **Ask AI** appears next to any finding ASAPS could not fix deterministically. It sends *only that problem and the handful of beats involved* to your configured model and asks for the smallest edit. Whatever comes back is checked by code before you see it — edits may only touch the beats the AI was shown, links must point at beats that exist, and on a simulated copy of the story the problem has to disappear without a new one appearing. If the answer fails any of that, you see why instead of a fix. What passes is shown as a before → after card; **Accept** applies it as one undo step, **Reject** discards it. The AI never edits the story on its own.

  ![An AI fix card: the model's reasoning, the exact edit as before → after, Accept and Reject](images/71-ask-ai-fix.png)
- **Every decision is recorded.** Whatever you apply, skip or reject here — and every batch the Co-Designer proposes, and every fix you apply or decline in Story Logic's [Check with AI](#check-with-ai) — goes into the project's **AI changes** log (**AI ▸ AI changes** in the header; `generation/ai-edits.json` in a folder project). It lists each proposal with its source (*Review*, *Ask AI*, *Co-Designer* or *Story Logic*), your decision, and a jump to the beats concerned, and it travels with the project through folders, zips and version control. Declined proposals are kept too: knowing what you turned down is part of the record of who wrote what.
- **Endings that don't say where Restart leads** are listed as well (an End Screen or AI Summary showing a Restart button with no [restart target](#restart-target)). For an AI Summary the banner proposes restarting at the story's start — the start beat from Project Settings, otherwise the title screen; for an End Screen you pick the *Restart leads to* beat in the Inspector.
- **Time checks that are decided before play starts** are listed too: a Condition Check on the story clock that compares against a time before the clock ever shows (the clock only moves forward), so one of its branches can never run — or a clock check in a story that never sets a clock. The row names the time it checks and the time the clock starts at; fix the time in the Inspector.
- **Text that names a time the story clock doesn't show** is listed too: a beat that opens with a time ("01:30. The phone buzzes…", "At 6:00 the alarm goes off…") while the clock, visible on that beat, can show a time more than half an hour away on some way in. The row names both times. Set the clock just before that beat, or hide the clock on it with [**Time Display**](#per-beat-time-display) set to *None (hide on this beat)*.
- **Dialog Tree lines with no replies and no exit link** are listed too, quoting the line: the scene ends on it (after the player clicks **Continue**) and goes on by the beat's own link (or stops, if it has none). Give the line an exit link or replies in the Dialog Tree editor.
- **Settings the AI wrote that a beat doesn't have** are named in the banner ("came with a setting this kind of beat doesn't have … so it was ignored"). The beat imports without it, so check that it still does what the story needs. Settings every beat has, such as **Time Display**, are kept and not listed.
- The same banner appears for stories injected from Claude Desktop via MCP.

<a id="co-designer"></a>
## Refine Your Story with the Co-Designer

The Ideator helps you shape an idea *before* there is a story. The **Co-Designer** is its counterpart for the story you already have: a design partner that has read your project and talks it through with you — deepening characters, sharpening choices, finding the places where a branch doesn't yet earn its keep — and then proposes concrete changes you can apply with a click.

### Opening the Co-Designer

1. Open the project you want to work on
2. Click **AI** in the header and choose **Design with Co-Designer**
3. The Co-Designer opens in its own window, headed *Working on "‹your title›"* with the time of its story snapshot

It works from a snapshot of the story taken when you open it. After you've edited beats in the main window, click the **↻** (refresh) button in the Co-Designer's title bar so it reads the story again. The other two buttons open **past conversations** for this story and start a **new conversation** (the old one stays in the list). Like Ideator sessions, Co-Designer conversations belong to the project and travel with it.

You'll need an AI provider set up (**AI → Configure AI**). A flagship model works best here, and Apple's on-device model is too small for the job — see [Which Model for Which Job?](#which-model-for-which-job).

### Talking it through

Type into the box at the bottom and press **Enter** (Shift+Enter for a new line). Ask the way you'd ask a colleague: *"I want the protagonist more sinister — what are my options?"*, *"The choices in the café scene all feel the same. Can you make them pull in different directions?"*, *"Does the trust counter actually matter anywhere?"* The Co-Designer knows your beats, characters, variables and counters, and how things are wired — which choices change what, which beats are gated, which characters appear where — and it looks up how each beat type works rather than asking you.

### Proposals you can apply

When a suggestion is concrete enough, the Co-Designer turns it into a **proposal card** that appears above the input box: a title, a short rationale, and one checkbox row per change, all ticked by default. Where a change replaces something, the row shows the current value (struck through, red) above the new one (green), so you see exactly what you'd be trading. It can propose:

- **Wording** — rewrite a beat's text, or **reword a single choice** without touching what it does
- **Settings** — change a beat's parameters, or add a design note to a beat
- **A beat's look** — give one beat its own colours, text box, buttons or fonts, show or hide its text-box border, or return it to the project's look (the same settings as [This beat's look](#this-beats-look) in the Visual Editor)
- **New material** — **add a beat** (linked from and to the beats it names), **add a choice** to a menu or to a node deep inside a dialog tree
- **A new version of a beat** — the new beat (same type or a different one) is placed **side by side** with the old one; every link that led into the old beat now leads to the new one, and any entry requirement carries over. The old beat stays in your story, renamed *"… (replaced)"*, so you can play both versions and delete the one you don't want. (The story's start beat can't be replaced this way.)
- **Wiring** — what a choice **does** (its effects), when a choice is **shown** (its visibility conditions), what a beat **requires** before it can be entered (its entry gate, with a fallback), the effects on a **link** a player continues along, and a Random Target branch's **effects and weight**
- **Characters** — display name, description, colour, personality traits, variants, the *At story start* policy and [Show HUD](#hud-reveal)
- **Story variables** — declare a new variable with its starting value
- **Roles** — add a [role](#roles) or change an existing one (who can play it, how it is chosen, its default), and use it: `@role` speakers, **Cast Role** effects, Choose Your Character beats

![A Co-Designer proposal card: "Reword Clare's cool reply in Second greeting" with the old choice text struck through in red above the new wording in green, and Dismiss / Apply 1 selected buttons](images/77-co-designer-proposal.png)
*A proposal card: one row per change, the current text struck through above the proposed one. Nothing changes until you press Apply.*

Untick anything you don't want and click **Apply N selected**, or **Dismiss** the card. Changes are applied in the main window, **each one undoable** there, and every batch — applied or dismissed — is recorded in **AI ▸ AI changes**.

**Checked before you see it.** Wiring proposals use the same vocabulary as the story engine, and anything the engine would silently ignore — an effect on a counter that doesn't exist, a change of zero, a write to a read-only [bound counter](#counter-binding), a link to a missing beat — is left out of the card, and a note in the chat (*"Left out 1 proposed change that would not work in the player: …"*) says which and why. The Co-Designer reads that note too, so you can simply ask it to fix them. If a row still can't be applied (say, you've edited that beat since the snapshot), it shows a warning instead of silently doing something else.

> **The Co-Designer never edits your story on its own.** It proposes; you decide. That's the whole point — the authorial choices stay yours, and the record in *AI changes* shows who wrote what.

## AI Beat Suggestions

Stuck on what should happen next?

1. Select a beat in the flowchart
2. In the Inspector panel (right side), find the **Suggest Next Beat** section at the bottom
3. Click **Suggest Next Beats** -- AI analyzes your story context and offers options
4. Add the suggestion you like, or ask again for different ones

Don't want them taking up room on every beat? Switch off **Beat suggestions** in **Tools → App Preferences…** — the rest of the AI tools stay (see [Working without AI](#working-without-ai)).

## Natural Language Beat Creation

Describe what you want in plain English:

1. Click **AI** in the header, then select **Create Beat from Description**
2. Type: "A tense conversation where the detective accuses the butler"
3. AI creates the appropriate beat type with content filled in

<a id="ai-character-development"></a>
## AI Character Development

Building a rich character by hand means trait sliders, mood pads, and sentiment rows. The **character development helper** turns that into a two-minute conversation: describe the person in plain language, answer a couple of optional questions, review the draft, accept. The result is a *real* character — everything the AI writes lands in the ordinary Character Editor, where every detail stays editable.

**Two doors into the same dialog:**

- **From the Character Manager** — click **Add Character**, then the **✨ Generate with AI** card in the template picker. You start from a blank brief, and the helper offers its follow-up questions by default.
- **From an AI Conversation beat** — click **✨ Develop character with AI…** right under the NPC field in the Inspector. The helper is pre-seeded from the beat's scenario and **In this scene** notes, so it generates immediately (the questions stage stays one click away). When you accept, the character is linked to the beat; your scene notes stay as you wrote them, and the new character's profile reaches the AI through its dossier.

**The flow:**

1. **Describe the person.** A free-text brief — *"A 45-year-old client who recently lost custody of her son. Polite on the surface, deflects every direct question, blames the system."* No sliders, no jargon; write the way you'd describe them to a colleague.

2. **Optionally, ask for disposition variants.** Tick **Generate disposition variants** and pick from the suggested chips — **Cooperative**, **Hostile**, **Avoidant**, **Ambivalent** — or add your own (*"passive-aggressive"*, *"desperate to please"*). Each disposition becomes a [character variant](#character-affect); combined with the *Pick randomly each playthrough* policy, this is how you build a rehearsal character who "shows up differently every session."

![The helper's brief stage — plain-language description plus disposition chips](images/50-ai-character-helper-brief.png)
*The brief stage: describe the person the way you'd describe them to a colleague, tick **Generate disposition variants**, and pick or add disposition chips. **Skip — just generate** goes straight to the draft; **Continue** offers the follow-up questions first.*

3. **Optionally, refine with questions.** Click **Refine with questions first** (or **Continue**, from the Character Manager entry) and the AI asks 2–3 short, behavior-focused follow-ups — each with tappable suggested answers plus a free-text field. This stage is *always* skippable: leave any answer empty, or hit **Skip — just generate** and go straight to the draft.

4. **Review the preview cards.** The draft appears as cards — a base profile (the shared identity) plus one card per disposition variant, each showing the description, a compact Big Five readout, the starting mood, and an interpersonal **stance pad** you can drag directly on the card. Don't like a card? Type a direction into its *Adjust* field — *"more passive-aggressive"*, *"less articulate"* — and regenerate just that card. You refine with words, never with sliders. Untick any variant you don't want to keep.

![The helper's preview stage — base profile card plus disposition variant cards](images/51-ai-character-helper-preview.png)
*The preview: a base profile (the shared identity) followed by one card per disposition. Every card carries the full behavioral description, a compact Big Five readout, the starting mood, a draggable stance pad, and an Adjust field for word-based refinement. Variant cards have an include checkbox.*

5. **Accept.** With two or more variants included, a **"Pick a disposition at random each playthrough"** checkbox (on by default) sets the [variant selection policy](#character-affect) for you. Click **Add character** — or **Apply to [name]**, if you launched the helper on an existing character, which enriches that character in place and appends the new variants.

Like all AI features, the helper needs an AI provider configured (**AI → Configure AI**). And if you'd rather see the end result before building your own: the bundled template **Rehearsal: The Difficult Client** is exactly this feature in action — one client, four dispositions, drawn at random.

## AI Dialog Generation (Runtime)

The AI Dialog Tree beat generates conversations on the fly during play:

- Interactors get personalized responses
- NPC "remembers" previous exchanges and references the player's name, location, and other context
- Conversations adapt to story state (variables, inventory, history)
- Exit routing is intelligent -- the AI explains its reasoning via a routing plan
- The tree streams in as the model writes it, and the beat's **Max choices per turn** setting is your main lever on how long that takes (see [AI Dialog Tree](#ai-dialog-tree))
- If you've set a **Model for in-story AI** in AI settings, that model answers here — in the Preview Window and in exported players alike — while your authoring model stays untouched

Describe the NPC on the linked character (or, for a free-text NPC, in the beat's **In this scene** field):
```
You are Marcus, a gruff bartender who knows everyone's secrets
but rarely shares them. Speak in short sentences. You're
suspicious of newcomers but respect those who buy good whiskey.
```

For real-time conversations where you want the player to type freely (instead of picking from pre-generated choices), use the **AI Conversation** beat instead. See [AI Conversation](#ai-conversation) in the beat reference above.

## AI Condition Evaluation

Instead of complex branching logic, let AI decide:

```
Evaluate whether the player has been:
- Cooperative → Send to "Ally Path"
- Suspicious → Send to "Neutral Path"
- Hostile → Send to "Enemy Path"
```

AI considers variables, choices made, and overall behavior.

## AI Story Summaries

Generate personalized recaps:

```
In your journey through the Forgotten Realm, you chose to
help the wounded stranger (earning the Healer's Token),
confronted the Shadow King directly rather than sneaking past,
and ultimately sacrificed the ancient artifact to save the village.
```

Three styles:
- **Narrative** - Prose paragraph
- **Bullet Points** - Key events listed
- **Reflection** - Thoughtful commentary on choices

## AI Info Text (Runtime)

Generate contextual, personalized text based on the player's current state:

**Use Cases:**
- Personalized greetings using player name variables
- Context-aware reactions to player inventory
- Dynamic descriptions that change based on previous choices

**Parameters:**
- `prompt`: Context for the AI (e.g., "A merchant's reply when the player can't afford the item")
- `fallbackText`: Text shown if AI is unavailable
- `buttonText`: Continue button label
- `includeVariables`: Include player variables in AI context
- `includeInventory`: Include player's inventory in AI context
- `includeHistory`: Include visited beats in AI context
- `maxSentences`: Maximum sentences to generate (default: 2)

**Example:**
```
Prompt: "Describe how the room changes based on the player's mood variable"
Fallback: "The room feels different today."
Include Variables: true
```

## AI Duration Screen (Runtime)

Like AI Info Text, but auto-advances based on reading speed:

**Use Cases:**
- Atmospheric transitions that adapt to player state
- Dynamic montages reflecting player choices
- Personalized scene-setting text

**Additional Parameters:**
- `wordsPerMinute`: Reading speed (default: 200)
- `minDuration`: Minimum display time in ms (default: 2000)
- `maxDuration`: Maximum display time in ms (default: 15000)

The duration is calculated automatically: (word count / WPM) × 60 × 1000 ms, clamped between min and max.

## Text Variations (Non-AI)

For random variety without AI, both **Info Text** and **Duration Screen** beats support `textVariations`:

```json
{
  "text": "You enter the room.",
  "textVariations": [
    "The room greets you with familiar shadows.",
    "Everything looks just as you left it."
  ]
}
```

At runtime, one text is randomly selected from the main text plus all variations.

## Rich Text Formatting

Text boxes in ASAPS Modern support a lightweight markdown syntax for basic formatting. This works in every prose surface the interactor reads — Info Text, Dialog Tree NPC lines, Duration Screen, end-screen messages, input prompts, chat bubbles, and choice buttons — in both fixed and responsive layout, including after a typewriter reveal finishes.

You don't have to remember the syntax: prose fields in the Inspector carry a small **B** / *I* / ~~S~~ / **H** (highlight) bar — select text and click to wrap or unwrap it. Hover the `\* = *` hint at its end for the backslash escapes.

One place deliberately stays plain: **Hyper Text bodies** (link words must match the text exactly, and markers would break the match). Choice buttons show formatting like body text. If you translate your story, the markers carry over — the words inside get translated, the marks stay.

**Supported Syntax:**

| Syntax | Result |
|--------|--------|
| `**bold**` or `__bold__` | **bold** text |
| `*italic*` or `_italic_` | *italic* text |
| `~~strikethrough~~` | ~~strikethrough~~ text |
| `==highlight==` | highlighted text (a soft yellow marker) |
| `\*` `\_` `\~` `\=` `\\` | the character itself, not formatting: `5 \* 3` shows 5 * 3 |
| Line breaks (Enter key) | New paragraphs |
| `\n` (literal) | Line break |

**Example:**
```
**"Listen carefully,"** the old woman said, her voice barely a whisper.
*"The forest remembers everything."*

She paused, then added: "~~Especially~~ **especially** those who forget."
```

This renders with proper bold, italic, strikethrough, and highlight formatting in the preview and exported stories. Speech reads the words, not the markers. HTML entities are safely escaped, so you cannot inject raw HTML.

---

# Part 7: Testing & Publishing

You've built something. Time to make sure it works and share it with the world.

## Preview Mode

The Preview Window is your primary tool for testing your interactive narrative. It provides a comprehensive testing environment with powerful debugging features.

![The Preview Window with the Debug panel open: the story's stage with a character's meters on the left, the current beat and the characters' feelings on the right](images/08-preview-panel.png)
*The Preview panel*

### Starting a Preview

1. Click **Preview** in the header (or press **Ctrl/Cmd+Shift+P**)
2. The Preview Window opens as a separate window
3. Choose where to start — **From the beginning**, or **From "‹beat›"** (the beat currently selected in the editor; the arrow next to it lets you pick any beat) — then click the stage to begin

Until you start, the status at the bottom right of the window reads *Ready to play from the beginning* or *Ready to play from "‹beat›"*, and the amber **Start Preview** button waits in the toolbar. When you're starting mid-story, a grey **From the beginning instead** button sits beside it: one click and the Preview goes back to the usual start. Once the story runs, the same status names the beat on screen and its type in plain words, for example *The greeting (Dialog Tree)*.

**Pro Tip:** Starting mid-story is a first-class mode, not a guess: while **From "‹beat›"** is active, selecting a different beat in the flowchart re-arms the preview live, and a **Start as if…** picker appears so you can begin with the state a player would really have at that point (see [Path-Based State Presets](#path-based-state-presets)).

![The Preview running a Dialog Tree, with Pause, Stop, Restart and Save Log at the top and the Debug panel on the right](images/09-preview-running.png)
*Preview mode showing the experience in action*

### Preview Controls

The Preview has two bars. The one at the top holds the play controls (start point, Pause / Resume, Stop, Restart, Save play session log). The one along the bottom holds the rest, from Zoom to Debug:

| Control | Function |
|---------|----------|
| **From the beginning / From "‹beat›"** | Choose the start point before you play |
| **Pause / Resume** | Pause or resume the running story (**Space**) |
| **Stop** | End the run and go back to the start controls |
| **Restart** | Start over from the chosen start point |
| **Save play session log** | Download a log of the run — beat path, choices, branches, AI output — handy for bug reports |
| **Zoom** | Adjust display size (in / out) |
| **Fit** | Auto-fit to window |
| **Viewport** | Switch the preview container to a device preset (Fit window, Desktop 1280×800, Tablet landscape/portrait, Phone landscape/portrait) — see below |
| **Text Animation** | Toggle typewriter effect on/off |
| **Mute** | Silence all audio |
| **Text-to-Speech / Speech-to-Text** | Toggle voice output and voice input for this Preview (see [TTS](#text-to-speech-tts) and [STT](#speech-to-text-stt)). A Preview opens with the app's own setting (the **TTS** and **STT** buttons in the header); what you switch here ends with the Preview and changes neither the app's setting nor what an export does |
| **Inventory** (box icon; *Show on-demand inventories* / *Hide on-demand inventories*) | Show or hide the inventory panels set to **Show on demand only**, at once on the screen that is up (Ctrl/Cmd+I). Other panels are always shown. See [Character Inventory](#character-inventory) |
| **Messages** (speech-bubbles icon) | Open the [message history](#message-history) — only there when Project Settings ▸ Dialogue ▸ Message history is on |
| **Debug** | Toggle the debug panel (state, variables, visited beats) |

### Viewport Switcher (v0.9.59)

The **Viewport** dropdown next to the Fit button lets you preview your story at a fixed device preset without resizing the actual browser window. Six options ship out of the box:

- **Fit window** — no override; your project's canvas (Project Settings ▸ Project) scales to whatever window size you've given the preview pop-out (the default).
- **Desktop · 1280×800** — landscape desktop reference.
- **Tablet landscape · 1024×768** and **Tablet portrait · 768×1024**.
- **Phone landscape · 740×360** and **Phone portrait · 390×740**.

Picking a preset locks the preview container to that exact pixel size and orientation. The container stays stable across preset swaps so you can A/B between, say, Phone portrait and Tablet portrait without the renderer fully remounting. The active size is also shown as a small chip on the preview frame.

This is particularly useful for **responsive-mode projects**, where the same story renders differently depending on viewport width and orientation — flipping between presets is how you sanity-check that your slot intents land the way you want on a phone, a tablet, and a desktop. Fixed-canvas projects respect the preset too: the whole stage is scaled down to fit inside it, with bars at the sides or top and bottom where the shapes differ, just as the exported player does on that device. Nothing is cut off, so at Phone portrait you see exactly how small your landscape canvas gets on a phone held upright. The canvas's corner panels (meters, mood, inventory) are drawn on that scaled stage and shrink with it, again as in an exported story. *(Before v0.9.161 the Preview laid them out for the preset instead: in the bars beside the stage, or folded into the compact strip at a phone preset.)* *(Before v0.9.115 the preview drew the canvas at full size and cropped it at smaller presets.)*

<a id="mock-sensors"></a>
### Testing Location Beats: the Mock Sensors Panel

Location-driven beats — GPS Location, Indoor Location, and the Set GPS Location logic beat — need sensor input that a desktop simply doesn't have. The **Mock Sensors** panel is how you test them without leaving your chair.

When your project has any location settings configured (**Project Settings ▸ Location & AR** — a story origin, a mock location, or an indoor venue with beacons; the tab appears once your story has a location beat), the Preview window shows a purple **📍 Mock Sensors** button in its bottom-right corner. Click it to open the **Mock Sensors (XR)** panel:

- **Position** — latitude/longitude inputs plus N/S/E/W "walk" nudge buttons, so you can type a coordinate or stroll the simulated player around in small steps. GPS Location geofences react immediately, exactly as they would to a real fix. A **Snap to story origin** button jumps back to the project's configured origin.
- **Orientation** — three sliders (alpha/beta/gamma) for beats that care which way the device is facing.
- **Beacons (simulated distance)** — when the project has venue beacons configured, one distance slider per beacon. Every beacon starts at 99 m ("out of range"); slide one down to ~1 m to simulate walking up to it, and the matching Indoor Location zone fires. This is the *only* way to exercise Indoor Location beats without real Bluetooth hardware.

Since v0.9.85 the panel also appears for **indoor-only projects** — a venue with beacons but no GPS origin — which previously had no way in.

![The Preview window on the Indoor Location kit with the Mock Sensors (XR) panel open — per-beacon distance sliders below the position and orientation controls](images/56-mock-sensors-panel.png)

### Path-Based State Presets

When previewing from a beat other than the start, ASAPS Modern intelligently analyzes all paths to that beat and generates **state presets** representing different ways the interactor could have arrived there.

![The Preview set to start from "On the stairs", with the "Start as if…" menu open, listing the ways a player can have arrived there](images/10-path-presets.png)
*Start as if… for "On the stairs" in The Last Ferry: the states that change what happens there, grouped by which of the beat's own conditions they meet ("With Tomas as the confidant" opens the notebook reply), three per group with Show more.*

**Using Path Presets:**

1. Select a beat in the flowchart and open the Preview window (starting **From "‹beat›"**)
2. Click the **Start as if… (N)** button in the toolbar — *N* is the number of distinct states found. The menu is headed *How did the player arrive here?* and tells you how many paths came down to how many states that change what happens from here
3. Pick **Start fresh (no prior state)**, or browse the presets in their groups:
   - **For a beat with conditions of its own** (lines or replies that only show sometimes, a Condition Check, a requirement), the groups say which of them are met, which is what decides how the beat plays: *With lantern in the player's bag*, *With lantern in the player's bag and trust > 5*, *With a visit to "The crypt"*, *With none of this beat's conditions met*
   - **Otherwise** they're grouped by the ending each path goes on to (*→ The harbour*)
   - States only a replay reaches sit in their own group, *→ after an end screen's Replay*
   - Each group shows three states; **Show N more** opens the rest
   - Each preset shows its key state (a couple of variable, counter or item values, or a count) and the path taken
   - A badge indicates if the path includes typed input
4. Select a preset to load that state; the preview restarts paused so you can look before you play

**Every beat, feelings included.** Presets are found for every reachable beat, however deep in the story, and they carry the whole state a player would have — variables, counters, inventory, visited beats *and* characters' feelings (mood and sentiments), played through the story's real effects and conditions. Every way on that the flowchart draws is followed (every Free Layout button, a Set Timer's *time runs out* link, each QR code), and a choice hidden by its conditions is only taken where the player would see it. Items end up where the story put them: the player starts with the player's own items, in the right numbers, and items or counters that belong to another character go to that character. Random branches, AI conditions and location beats are explored on every side, and characters with randomly drawn variants are explored once per variant — likewise a [role](#roles) drawn at random is explored once per character, and paths that cast a role differently stay separate presets. A story that tests the built-in [playthrough](#keep-across-restarts) is explored as a first run and as a replay, so a returning player's state can show up as a preset of its own. In a story with [snapshots](#snapshots), a preset also carries what was saved on the way, so a Restore Snapshot further on finds it, and the beats that were visited and then forgotten.

**Only the states that play differently.** A long story can reach a beat by hundreds of routes. The list is condensed: two paths become one preset when nothing ahead of this beat — no condition, choice guard, entry requirement or `${…}` text placeholder — would come out differently. What's left is the handful of states worth testing. The **↻** button in the menu header re-runs the analysis after you've edited the story.

**InputText Beats in Paths:**

When a path includes **Input Text** beats (where the interactor types input), ASAPS Modern prompts you to enter values:

![InputText Values Modal](images/11-inputtext-modal.png)
*Modal for entering values that would have been typed by the interactor*

- Each input shows the beat name and prompt
- Enter meaningful values (e.g., a character name)
- Or click "Use Placeholders" for auto-generated values
- Values are merged into the state before preview starts

This ensures variables like `playerName` or `playerGender` have realistic values when testing later parts of your story.

**Only one way in? You'll still be asked (v0.9.110).** When exactly one path leads to the beat you're starting from, there's nothing to choose, so ASAPS picks that start state for you. If that path includes typed input, pressing Start — the amber **Start Preview** button, a click on the stage, or **Space** — first opens the **Enter Input Values** dialog. Your answers from last time are already filled in, so most runs are just a press of **Continue**, and the story starts right away. Prefer the placeholders? **Use Placeholders** keeps them. (Earlier versions skipped the dialog here and quietly ran on placeholders such as *PlayerLocation*, which could send AI beats down the wrong branch.)

**Seeded beats in the debug panel.** A path preset injects the simulated path into the story's visited-beat history — that's what makes "has the player been to the crypt?" conditions behave as if the run really started at the beginning. To keep the record honest, the debug panel's **Visited Beats** list marks those injected beats with an amber **seeded** badge (and a *"seeded by start state"* count in the heading): they count as visited for conditions, but the player never actually saw them in this run. Beats you walk through after the mid-story start appear without the badge.

### When the AI Provider Rejects Your Key

If your AI provider turns the API key down (expired, revoked, or simply mistyped), every AI beat quietly falls back: an error message, a default branch, a fallback exit. The story keeps going, but it isn't the story you wrote. So the Preview Window tells you: a red notice appears in its top-left corner, for example *"OpenAI rejected the API key — AI beats can't run."*, with the provider's own message underneath. Fix the key in AI settings (see [Setting Up AI](#setting-up-ai)), then restart the preview. **Dismiss** hides the notice.

### Session Timeline

As the interactor plays through your story, ASAPS Modern records a timeline of significant events: beat transitions, player choices, AI-generated content, branching decisions, and exit reasons. This session log is particularly useful for debugging AI beats, where you can see the AI's routing plan, which directions triggered, and what variables were set during a conversation.

The timeline is accessible through the debug panel and is recorded automatically -- you do not need to enable it.

### Debug Panel

The **Debug Info** panel (toggle with the **Debug** button on the toolbar) shows real-time state information:

**Current Beat:**
- Beat name and ID
- Beat type

**Character affect** *(only when your story uses the affect system)*:
- Each defined character's current mood and strongest sentiments, updating live

**Visited Beats:**
- List of visited beats, in order
- Useful for debugging conditions based on beat history
- When you start preview from a mid-story beat, path-injected beats carry an amber **seeded** badge — they satisfy visited-beat conditions but weren't actually played this run

**Characters** *(when a character has variants, or a HUD that is still hidden)*:
- **‹character›.variant** (for example `karin.variant`) — which variant is active, with a dropdown to switch to another one for testing (marked *variant drawn at random* when the story's random policy picked it)
- Whether each character's HUD is **shown** yet, or *hidden until first appearance* / *hidden until a variant is chosen* — see [Show HUD](#hud-reveal)

**Roles** *(when your project has [roles](#roles))*:
- Who plays each role right now, with a dropdown to switch to someone else for testing from this point on
- Why they play it: *from Preview as*, *drawn at random*, *chosen in the story*, *set here*, or *default (not chosen yet)*

**Variables:**
- All story variables and their current values
- Updated in real-time as the story progresses

**Counters:**
- Numeric counters with current values, labelled the way you reference them (`ada.trust` for a character-scoped counter)
- Counters with a level meter show their bar here too

**Inventory:**
- Items held by each character
- Quantity of stackable items

**Active Timers:**
- Running timers with remaining time
- Timer names and target beats

<a id="manual-state-editing"></a>
### Editing State While You Play

The values in the Debug Info panel aren't just a read-out — **variables and counters are editable in place**. Click a value, type a new one, and press **Enter** (or click away) to commit; **Escape** reverts. Every HUD, meter, and condition reacts immediately, exactly as if a beat had set the value.

![The Debug Info rail mid-play — Variables and Counters are plain fields: the suspBrandt value has just been edited in place (Enter commits, Escape reverts)](images/67-debug-rail-editing.png)

- Counters take a number.
- Variables accept `true`, `false`, numbers, and quoted strings as you'd write them; a bare word is stored as plain text.

This is the quickest way to test the edge cases — "what if trust is already at 90 when they meet?", "what if gold goes negative?" — without building a path that gets you there. For "what would the state be if the player had arrived *this* way?", use the **Start as if…** picker and its [path presets](#path-based-state-presets) instead.

## Debug Tools

Click the **Debug** button in the header to open the **Debug Tools** window. It opens in a separate browser/desktop window so you can keep your story canvas visible while you investigate. The window has four tabs: **Problems**, **Reachability**, **Path Analysis** and **Story Logic**. It opens on **Problems** the first time, and after that on the tab you used last.

Every tab works by playing your story the way players can: it follows every link the flowchart draws (every Free Layout button, a Set Timer's *time runs out* link, QR codes, requirement fallbacks, an end screen's Replay), only takes a choice when its conditions would show it, and keeps track of variables, counters, items, feelings and roles along the way. In a story with [snapshots](#snapshots) it saves and restores as the story does: a restore can take a value, an item or a visit away again, so a counter is no longer assumed only to grow, and the same choice is tried again in the state the restore leads to. On a large story that takes a moment. The window stays usable and says how far it has got (*Playing through the story… Trying what players can do: 287 of 419 beats reached*). All four tabs read the same play-through, so they never disagree about what players can reach. Clicking a beat (or a path) in any tab highlights it in the main builder flowchart.

<a id="debug-problems"></a>
### Problems

**Start here.** The Problems tab is one list of everything the debug tools found: Story Warnings, Story Logic's checks, broken links, dead ends, loops players can't get out of, and beats no one can reach. You don't have to visit each tool in turn to find out whether your story has a hole in it.

The list comes in three groups:

- **Errors: players get stuck or miss something** (red): a dead end without an end screen, a loop with no way out, a link to a beat that no longer exists (**Broken link**; players who take it see *The story ends here*), a check that can never see what it's looking for.
- **Warnings: worth checking** (amber): something that probably isn't what you meant, such as a beat that is never on offer or a reply with no words.
- **Notes: may be intended** (blue): things a story can do on purpose, such as a beat nothing links to yet, or a Restart that keeps values for a New Game+. **Unused old link** is a note too: a Dialog Tree keeps a link to a beat that no longer exists, but every line of the scene ends in a reply or an exit, so nothing takes it. Stories brought in from ASML 1.0 have these where their lines were merged into one scene. It only matters if you later leave a line without an exit: then the scene ends by that link, and the story stops there.

Each entry names the problem and the beat (*Dead end: The cellar*) and says in a sentence what was found. **Click the name to highlight the beat** in the flowchart. When the same problem turns up several times on one beat, it is listed once with a count (×3) and **Show 2 more** for the rest. The search box at the top (*Search 12 problems…*) filters by problem, beat name or message.

**Unreachable stretches are told once.** If a whole storyline can't be reached, you don't get thirty entries. You get its first beat, the one where the way in is missing, with how many more are behind it: *Nothing links here: The lighthouse, 14 more beats behind it*. Fix that one and the rest come back with it. The biggest stretches come first. There are two kinds:

- **Nothing links here**: no beat links to it. A single beat with nothing behind it is a note (it may be a scene you haven't wired in yet); a stretch, or an end screen nobody can reach, is a warning.
- **Never on offer**: a beat links to it, but no way of playing takes that link. The message says why: the condition players don't meet, the values they arrive with, and where the story sets it, for example *it needs wiardStatus == ruined, and players arrive there with wiardStatus unset, or with wiardStatus bound*, or *markFakeRole is set in "E3 - Mark DM Victor Mon" (to made or supplied or refused)*. A setter no one reaches is marked *not reached*.

**Problems on beats nobody reaches wait their turn.** A fault on a beat no way of playing reaches yet is shown as a note, with *(No way of playing reaches this beat yet.)*: no player meets it until the beat is linked in. The entry that says why the beat is unreached keeps its place.

![Debug Tools — Problems tab](images/109-debug-problems.png)
*The Problems tab on a copy of The Last Ferry with three mistakes put in: a misspelled name (an error), a beat that needs more coins than one playthrough gives (Never on offer: The steward's cabin, 1 more beat behind it, marked "only after replays" because one ending's Restart keeps the coins), and that ending's Restart keeps values (a note). A second warning says some players reach Halfway with every choice hidden.*

When nothing turns up, the tab says **No problems found.** If the search stopped short, it adds why: *No problems found, but this story is too large to try every way through*, or *No problems found, but the search followed only a few replays of a Restart that keeps values* ([see below](#search-limit)). Problems is about structure and state. To check whether what a beat *says* holds for everyone who gets there, use [Check with AI](#check-with-ai) in Story Logic.

<a id="story-warnings"></a>
#### What the warnings mean

These are the entries Problems can show beyond unreachable beats, dead ends, loops and broken links. Each one names the beat and says what was found.

| Entry | What it means | Usual fix |
|---|---|---|
| **Keypad can trap the player** (error) | A Keypad's *Fail Target* leads back to the keypad, and nothing before it makes sure the player has found the code. With unlimited attempts, a player without the code can never leave. | Limit the attempts and send the last failure somewhere else, or guard the keypad with a condition or requirement that the code has been found. |
| **Keypad has no clue before it** (warning) | Nothing checks that the player found the code before reaching the keypad, so a lucky guess (or reading the source) skips the puzzle. | Add a [requirement](#per-beat-requirements) or a condition on the way in, if the code is meant to be earned. |
| **Requirement can never be met** (error or warning, as you set it) | A beat's requirement tests an item, variable or counter that no earlier beat gives or changes, or the requirement isn't finished. | Add the beat that sets it, or fix or remove the requirement. |
| **Requirement not met on some paths** (warning) | Some ways of playing reach the beat without meeting its requirement. Those players are redirected to its fallback. | Check that this is intended; otherwise gate the routes that arrive unprepared. |
| **Name spelled differently** (error) | A check reads a name nothing in the story sets, while a name very close to it is set (`hasLantern` and `hasLatern`). Until the spelling matches, the check never sees it. | Make the two spellings match. |
| **Setup never played** (error) | A beat players do reach checks a value that is only set on beats nobody reaches, so it never changes from its start. | Link the setup beat into the story, or set the value somewhere players do reach. |
| **Counter used with text** (error) | A check compares a counter with text (`folkertPath == "stay"`), or an effect sets a counter to text. A counter holds a number, so the check is always false (always true for *Not Equal*), and the effect sets 0. | If it holds a word, make it a variable: switch the check or effect to **Variable** ([see below](#counter-text-note)). |
| **Every choice hidden** (warning) | Some players reach this beat with every choice hidden by its conditions. They never see the question: the story moves straight on by the beat's own link. | Add a choice with no condition, or check the conditions. |
| **Reply goes nowhere** (warning, or error when the story stops there) | A Dialog Tree reply has no next line and no exit, so picking it ends the scene. | Give the reply an exit or a next line. |
| **Reply hidden by a next line** (warning) | After a line, some replies never show, because a next line (*Then another character speaks*) plays instead every time. When the story is too large to try every way through, the message says so, and you should check by hand. | Put a condition on the next line, or move the replies. |
| **Next line never plays** (warning) | Of two next lines under one line, the first has no condition, so it always plays and the second never does. | Give the first one a condition, or remove the second. |
| **Reply without words** (warning) | A reply has no text, so players see a blank button. | Give it words, or make it a next line (*Then another character speaks*). |
| **Line without words** (warning) | A Dialog Tree line has no text, often a next line (*Then another character speaks*) added and never written. Players see no box for it, only the buttons after it, or nothing at all. A line said only by a sound is fine. The message names the speaker and the line before it. | Write what the character says, or delete the line. |
| **Line without exit** (warning) | A Dialog Tree line with no replies and no exit link. Players still read it: it stays on screen with a **Continue** button (or until the reading time is up, where lines move on by themselves), then the scene ends and the story goes on by the beat's own link, or stops there if the beat has none. The same happens when every reply under a line is hidden by its conditions. | Give the line an exit link (or replies) so the scene says where it goes. |
| **Text assumes something** (warning or note) | The beat's words assume something some players may not have. See [Story Logic](#story-logic) below. | Check the text against the ways in. |
| **Item not described** (note) | A Pick Prop item that no beat describes. | Describe it, if players should know what they picked up. |
| **Restart keeps values** (note) | An end screen players reach restarts the story without resetting anything (its **Reset** is off), while the story checks values it changes, so those checks can come out differently on a replay. Told once, on the first such end screen, naming the others. | If that's your New Game+, leave it. Otherwise turn on **Reset** for those end screens ([reset options](#keep-across-restarts)). |
| **Stand-in text left in** (warning) | Words a new beat starts with are still there for players to see: the speaker *Character* on Dialog Tree lines linked to no one, a reply that still says *Player response...*, *New Choice 2*, *New Prop 1*. | Write your own words. For a speaker, pick the character who says the line, so their picture and HUD come with it. |
| **Meter never changes** (warning) | A counter shown on a character's HUD (eye on) that nothing in the story changes, so players watch it stay at its start value. Often the Player template's Health and Energy, or a story that changes [story-wide counters](#hud-contents) while the HUD shows the character's own. | Change it with an effect that picks this character's counter, or turn its eye off. |
| **Sound or picture missing** (warning) | Beats use a sound or picture that is no longer among the project's assets: it was deleted, or lost when it was added. Players hear silence or see nothing there. Told once per missing file, with how many beats use it. (In the Properties panel, a beat whose sound is the missing one shows **Missing sound** in its **Background Sound** field.) | In the [Asset Manager](#replace-asset), choose what to use instead: every beat that used the lost file gets it at once. |
| **Sound or picture lost** (warning) | An older version saved a sound or picture on this beat (often a button's click sound) only as a temporary link, which stopped working when the app was closed. Players hear or see nothing there. The message names the element. | Select the element in the Visual Editor and pick its sound or picture again. |
| **Role** (warning) | A [role](#roles) problem: a role that doesn't exist, a character who isn't on a role's list, a role cast in two beats without *Can be recast later*, a role used before anything chooses who plays it, a Restore Snapshot that brings back the roles and so undoes a casting made since the snapshot, or an AI partner role with nothing to go on. | Add the role, tick the character, set a default, tick *Can be recast later*, or leave *Roles* out of the restore. The message says which. |
| **Snapshot never saved** (warning) | A Restore Snapshot names a snapshot that no Save Snapshot in the story saves, so the restore does nothing. Usually the two names are spelled differently. | Pick the name from the list in the Restore Snapshot effect, or add the Save Snapshot. See [Snapshots](#snapshots). |
| **Nothing is ever forgotten** (note) | A visited-beat check asks for a *forgotten* visit (or *remembered or not*), but no Restore Snapshot in the story brings back *What the story remembers*, so nothing is ever forgotten and the check behaves like a plain one, or is never true. | Add the restore, tick *What the story remembers* on it, or set the check back to *as remembered*. |

These are advice only: nothing changes at runtime. The checks explore the same routes players can take, including a replay when your story tests the built-in [playthrough](#keep-across-restarts). In Path Analysis's **Tree** view, a small warning triangle marks the branch that contains a beat with a warning; hover over it for the same explanation.

<a id="search-limit"></a>
#### When a story is too large to try every way through

Problems, Reachability and Story Logic play your story with a fast search that looks at *situations* (a beat, plus the state that matters from there on) rather than at every whole path. Even so, a very large story can have more ways through than the search can try. When that happens, an amber note at the top says so: *This story is too large to try every way through, and the search stopped at its limit.*

A story of any size gets a note too if an end screen's Restart keeps what players did (its **Reset** is off): each replay can then start from somewhere new, so the search follows a few replays rather than every one, and says so (*the search followed a few replays, not every one*).

That doesn't make the answers guesses. Most unreachable beats are unreachable **for certain**, whatever players do: every link that leads to them has a condition that can never hold (a check of text against a counter, a value nothing sets, an item nothing gives, a range a counter can never reach there). The note says which are which:

- If the search is sure of all of them, the note says *every unreachable beat here is unreachable whatever players do*.
- A beat the search may simply have missed gets a small amber **may be reachable** mark. A way of playing it didn't try might still get there, so look at it yourself.
- A beat that can't be reached within one playthrough, but might be after values carry over a Replay, gets **only after replays** instead, and says what shuts it in one run and which end screens carry values over.

Every other unreachable beat in the list is certain.

### Reachability

![Debug Tools — Reachability tab](images/31-debug-reachability.png)
*The Reachability tab shows total beats, how many players can reach, how many nothing links to, and each unreachable beat with why. Here the search note says it followed only a few replays of a Restart that keeps values, and the two beats only replays could reach are marked "only after replays". Click a beat to highlight it on the main flowchart.*

Reachability is the long version of the unreachable entries in Problems: every beat, sorted. The summary cards count **Total Beats**, **Reachable**, **Unreachable** and **Nothing links here**. Below them, expand *Reachable Beats*, *Broken Connections*, *Unreachable Beats*, *Nothing links here*, *Warnings* and *Unreachable Condition Branches* to drill into the specifics; the search box filters the beat lists by name.

A beat is reachable when some way of playing gets there. Linked isn't enough: a beat that is linked but never on offer counts as unreachable, and says which beat links to it. Each unreachable beat says why in a sentence (nothing links to it, every way in has a condition that can never be met, every beat that links to it is unreachable itself, a beat links here but no way of playing takes that link, or a Condition beat never takes the branch to it), followed by suggested fixes where the analysis has one. When a check always answers the same way, it says so with the values, for example *"BrokeDeathCheck" checks Money <= 0, and Money is always 0 there, so the answer always sends players the other way*.

A variable counts as set when anything in the story can set it: an effect on a choice or a Free Layout button, a dialog line, a link or a random branch, a Set Variable beat, or an input the player types. A variable with a starting value in [Story Data ▸ Variables](#story-data) counts as set too, and so does the built-in **playthrough**. Text never matches a counter, so a counter checked against text can't open a way in.

When the story is too large to try every way through, the [search-limit note](#search-limit) and its **may be reachable** / **only after replays** marks appear here too.

### Path Analysis

![Debug Tools — Path Analysis tab](images/32-debug-path-analysis.png)
*The Path Analysis tab in Forward mode, showing every possible outcome from story start.*

Enumerates the possible journeys through your story. Three modes:
- **Forward**: all outcomes reachable from the start.
- **Tree**: the full branching tree as a hierarchy.
- **Backward**: pick a beat, and see the paths that lead to it.

Path Analysis follows whole paths, one by one, so it runs its own search the first time you open it (the other tabs share a faster one). It plays the story the way a player would: it follows every link the flowchart draws, lets a screen's timer run out as well as taking its button, only takes a choice when its conditions would show it, sends the player to a requirement's fallback when the requirement isn't met, and keeps track of how many of an item the player holds and which character holds what. Each outcome carries a label saying how the path ends:

- **Ending** (green): it reaches an End Screen or an AI Summary. Only those two count as endings.
- **Dead end** (red): the story stops here without an end screen: the beat has no way on. If players reach one anyway, the Preview tells you which beat it was (or, when the beat links to a beat that no longer exists, which one is missing), and a published story shows *The story ends here* with a **Start again** button instead of a screen whose buttons do nothing.
- **Stuck in a loop** (red): the player keeps coming back here and no way on gets out.
- **Back to a menu** (purple): the path came back to a choice with nothing new to find, for example a hub where every choice has already been tried. The player can still leave by another choice, so it's a loop, not a trap.
- **Cut off** (orange): the path grew so long that the analysis stopped following it. That's a limit of the analysis, not a fault in your story; hover over the badge for a reminder.

**Forward** sorts the outcomes into **Needs fixing** (dead ends and loops with no way out), then **Endings**, then the **Search notes** (back to a menu, cut off), folded into one line that says where they gather (*1,204 paths back to a menu, mostly around The market, The docks*). Click it to unfold them; they're where the search stopped, not faults in your story. The summary shows *Outcomes* (endings and problems only, with a breakdown such as *3 endings + 1 dead end*), *Total Paths*, *Unique Endings*, *Reachable Beats*, and how long the analysis took. Each outcome can be expanded to inspect the specific beat sequence and decision points. The query box at the top lets you filter by state ("`adult > 7`", "`has axe`", "`visits beat-123`") so you can ask, "show me only the paths where the player ends up with the axe."

**Replay.** Once the story is explored, Path Analysis also follows an end screen's Replay button, with whatever its [reset options](#keep-across-restarts) leave. Replay paths are kept apart from single playthroughs, so they don't inflate the counts: Forward adds a line such as *+12 paths after an end screen's Replay*, and the Tree's header says how many beats appear *only after an end screen's Replay* (hover over it for their names).

In **Tree** mode the same labels mark where a branch stops. Each choice in the tree also says what it does: variables it sets (*brave = true*), items it takes away (*−lantern*), feelings it changes (*Tomas trust → player +0.3*) and who it casts in a role (*@confidant = Ingrid*). Conditions on feelings read as words too, for example *@confidant trust → player >= 0.5*. A warning triangle marks a branch with a [warning](#story-warnings) on it. A step that restores a snapshot says so (*restores a saved state*) and shows what went away again.

**Backward** lists the beats worth asking about: **Endings**, **Dead ends** (the story stops here), **Stuck in a loop** (the player can never get out) and **End screens no way of playing reaches**. To ask about any other beat, type its name in *Find any beat by name…*. Pick one to see how many paths lead there, the fewest steps it takes, the beats every path must visit, and each path with the state it needs.

### Story Logic

![Debug Tools — Story Logic tab](images/33-debug-story-logic.png)
*The Story Logic tab: the beats players reach in different states, with how many states each. Open one to see what differs, e.g. someone's trust and who plays a role.*

Story Logic looks for places where your text might not hold for every player. It works from the same play-through as the other tabs, so it knows the states players actually arrive in. The summary at the top counts **Different states** (and, with AI on, **AI findings**); click a figure to jump to its section.

- **Beats reached in different states**: beats that the way you take reaches in different states: with or without an item, a variable set or not, someone's trust higher or lower, a different character in a role. Each one gets a card with how many states players arrive in; expand it to see what differs, in words (*with or without notebook*, *Tomas's trust → player 0 to 0.9*, *@confidant: Ingrid / Tomas*), the beat's text, and its ways in (click a beat name to highlight it on the flowchart). Differences the story starts with, such as a variant drawn at random, don't count. A beat reached from several places, always in the same state, isn't listed: its text holds for everyone. A beat no way of playing reaches is listed when more than one beat links to it, and its card counts *ways in* instead of states. Two arrivals can also differ only in what a [snapshot](#snapshots) saved on the way (*in the snapshot "morning", door: closed / open*): alike now, different after the next restore.
- **Text that assumes something** (listed in [Problems](#debug-problems) as *Text assumes something*): text that assumes something the player may not have ("with the key", "the evidence you gathered…") is checked against every state players arrive in. If all of them hold something named like it (an item *Brass key*, a variable *hasKey*, a counter *clues* above 0), there's nothing to report. If only some do, you get a warning (*1 of the 2 states players arrive in hold nothing named like "key"*); if none do, a note, since the story may track it under another name. For a beat no way of playing reaches, the check falls back to the links: it looks for a check on the way in (a Condition beat, a choice that only shows under conditions, or a requirement with a fallback; a requirement without a fallback doesn't stop anyone, the beat plays anyway).

This keyword check reads your text for familiar phrases, so it can miss an assumption worded differently, or flag one the story keeps under another name. Treat what it finds as places worth a second look. For a closer reading, ask an AI.

<a id="check-with-ai"></a>
#### Check with AI

With an AI provider set up, the **AI findings** section at the bottom of Story Logic has an AI read each beat that players reach in different states (and any the keyword check flags) next to the states players arrive in, and report where the words don't hold: a line that mentions a notebook some players never saw, a character who knows something they weren't told, a reply that promises what the next beat doesn't deliver. It's a reader, not an editor: **nothing changes without you**.

1. Before it starts, the section says how many of the story's beats it will read, and what the check will roughly cost (*≈ $0.40, 3 requests*, or tokens for a model ASAPS has no price for). On a big story, **First pass: the N most players pass** checks just the beats most playthroughs go through.
2. Click **Check with AI**. It works in requests of a few beats at a time (*Checking… request 2 of 3*); **Cancel** stops it and keeps what was checked.
3. Each finding shows the beat, what kind of problem it is (*Assumes something missing*, *Contradicts earlier text*, *Knows too much*, *Feeling mismatch*, *Broken promise*, *Dangling reference*), the words it's about, why, the state players arrive *with* that breaks it, and a suggestion. Then:
   - **Propose a fix**: asks the AI for the smallest edit. It's tried on a copy of the story first (nothing new may break) and shown as a before → after card. **Apply** makes the edit as one undo step in the main window; **Decline** throws it away.
   - **Show this path**: highlights a way of playing that arrives in that state.
   - **Go to beat**: highlights the beat.
   - **Not a problem**: dismisses the finding.

![Check with AI — a finding with a proposed fix](images/110-check-with-ai-finding.png)
*Check with AI on The Last Ferry: the captain calls the player "the only passenger still awake", but Boarding has just shown a family that isn't asleep. Propose a fix offers a one-line edit, tried on a copy first, with Apply and Decline. Above it, what the check cost. (The template has since taken this fix: the captain now says "one of the few passengers still awake".)*

Every finding has to quote words really in the beat and point at a state players really arrive in; anything that doesn't is left out, and the section says how many (*2 findings were left out: not grounded in the beat's words or states*). After a check it shows what the check really used (*Last check: …*), and a running total for all checks and fixes on this story.

**Results are kept with the project.** Run it again after editing and only beats whose words or states changed are read again (*Check these 4 with AI*); the rest keep their results. A finding an earlier check made that the latest one didn't is still shown, marked **From an earlier check**, until you dismiss it or the words it quotes leave the beat. Fixes you apply or decline are recorded in [AI ▸ AI changes](#after-generation-the-review-banner) with the source *Story Logic*.

Check with AI appears only while **Show AI features** is on ([Working without AI](#working-without-ai)). Without a provider, it says how to set one up (**AI ▸ Configure AI**).

<a id="verification-kits"></a>
## Verification Example Kits

ASAPS ships a set of small, importable **verification kits** for the device-facing beats — the same fixtures we run before every release. They're QA checklists, not tutorial stories: each one walks a handful of stations with explicit on-screen PASS/fail outcomes, so you can confirm a beat works on *your* hardware in a few minutes.

| Kit | What it exercises |
|-----|-------------------|
| **GPS Location — Verification** | Set GPS Location in all four modes (capture, scatter uniform + walkable, preset) plus the point-set geofence binding, drivable entirely from the Mock Sensors panel |
| **GPS Field Test** | The live outdoor companion — location-agnostic (zero authored coordinates), for a real walk with a phone |
| **QR Scan — Verification** | Four scan stations plus a printable code sheet (`asaps://` jumps, variable/inventory codes, raw payload with an accept pattern) |
| **Web View — Verification** | Embed, postMessage exit, auto-exit URL pattern, and a blocked-site probe, with deployable test pages |
| **AR Scene — Verification** | Marker tracking with a printable marker page and the compiled `.mind` tracker already bundled — no external compile step |
| **Indoor Location — Verification** | A generated floor plan with a three-beacon venue, driven by the Mock Sensors beacon sliders — no Bluetooth hardware needed |

The kits live in the `examples/` folder of the ASAPS distribution (in the repository: `packages/builder/public/examples/`, with a README and per-kit pass/fail criteria in `docs/TESTING_EXPERIMENTAL_BEATS.md`). Import any kit via **Open → Open Project File…** and run it in Preview or an HTML export on the target device.

## Text-to-Speech (TTS)

ASAPS Modern can read your story aloud using text-to-speech. This is useful for testing how dialog flows, for accessibility, and for creating voice-driven experiences.

### Setting Up TTS

1. Click the **TTS** button in the header toolbar (top-right area, with a volume icon) to open the TTS dropdown
2. Click **Enable TTS** to turn on text-to-speech
3. Click **Configure Provider** to open the provider settings dialog
4. Choose a **TTS provider**:
   - **Built-in Voices** — Free, built into your browser (Web Speech). Quality varies by OS and browser.
   - **ElevenLabs** — High-quality cloud voices. Requires an API key from [elevenlabs.io](https://elevenlabs.io).
   - **OpenAI TTS** — Cloud TTS via OpenAI. Requires an API key. Choose **GPT Realtime mini** (the default): OpenAI ends its older speech models (TTS-1, TTS-1 HD, GPT-4o mini TTS) on 6 January 2027, and a setup still on one of them moves to GPT Realtime mini by itself that day. It has ten voices; Fable, Nova and Onyx don't exist there and are read by Alloy, Marin and Cedar. A line starts playing as soon as its first sound arrives, about half a second after it is asked for. The connections for your story's voices (up to four) are opened when the Preview or an exported story starts, so a voice's first line doesn't wait for it either. Exported stories do the same: one exported with an older model keeps its OpenAI voices after that date. A story exported with version 0.9.158 or earlier can't; it is read with the browser's voice from then on, so export it again.
   - **Local TTS** — Run open-source TTS models on your own machine. Supports Kokoro (via mlx-audio), Coqui, Piper, and Chatterbox with built-in presets. No API key needed.
   - **Custom Server** — Connect to any OpenAI-compatible TTS endpoint.
5. Enter your API key if using a cloud provider
6. Select a **model** (for providers that offer multiple models)

**ElevenLabs Models:**
| Model | Description |
|-------|-------------|
| **Eleven v3** | Most expressive, highest quality (default) |
| **Multilingual v2** | Good quality, supports many languages; works out the language from the text |
| **Flash v2.5** | Fastest response time, lowest cost |
| **Turbo v2.5** | Fast with good quality |

ElevenLabs uses audio streaming for faster time-to-first-audio, so you hear speech begin almost immediately rather than waiting for the full audio to generate.

**Local TTS with Kokoro:**

The Local TTS provider comes with built-in presets for popular open-source TTS servers. The recommended setup is **Kokoro** via mlx-audio (runs on Apple Silicon Macs):

1. Select the **Local TTS** tab in the TTS configuration
2. Choose the **Kokoro** preset from the server presets dropdown
3. The base URL auto-fills to `http://localhost:8880/v1`
4. Start your local Kokoro server (see the mlx-audio documentation)
5. A list of Kokoro voices appears automatically: American and British English, Spanish, French, Italian, Brazilian Portuguese, Hindi, Japanese and Mandarin

A Kokoro voice reads one language. When the story is played in another of Kokoro's languages, a voice of that language reads the line (a man's voice for a man's, where there is one). Kokoro has no German, Dutch or Swedish, among others: those lines are read with your computer's built-in voice. Japanese and Mandarin need extra packages on the server (`misaki[ja]`, `misaki[zh]`). If your speech server is off, fails on a line or answers without any sound, the line is read with your computer's built-in voice instead of staying silent, and a notice tells you once.

Other presets include Coqui TTS, Piper, and Chatterbox. You can also enter a custom base URL for any OpenAI-compatible TTS server.

### Assigning Character Voices

Each character in your story can have a distinct TTS voice:

1. Open the TTS menu from the header
2. Under **Character Voices**, you'll see all speakers in your story (the list is there while TTS is enabled)
3. Use the dropdown next to each name to assign a voice
4. Available voices depend on your chosen TTS provider

Built-in speakers like **Narrator** appear automatically. Your player character appears with "(Player)" next to their name. The player character is silent by default — assign a voice to enable speech for the player's text and clicked dialog choices. Each character is listed once, under the name the story shows, and the voice you choose also reads lines that name them by their internal name (an AI Conversation's partner, for example).

**Voices nobody chose.** A speaker left on **Auto** is read in the setup's default voice. With OpenAI voices, each character left on **Auto** gets a voice of their own instead, so a new story sounds like a conversation without any setup: the narrator keeps the default voice, and every other speaker gets a different one (in a story with more speakers than voices, they come round again). A woman gets a woman's voice and a man a man's, as far as the story says which: by the character's pronouns where you set *she* or *he*, otherwise by what their description calls them ("She missed two payments…"), otherwise by a role word or a common first name (*Grandma*, *Mr Berg*, *Karin*). If that guess is wrong, set the character's pronouns or simply choose a voice. Where the story says nothing (*Wolf*, *The Doctor*), the speaker gets any free voice; when all the women's or men's voices are taken, two speakers share one rather than get an unsuitable one. The dropdown shows which, for example *Auto (Alloy)*, and the Preview and exported stories use the same ones. A voice you choose yourself always wins, and the player's character stays silent until you give them a voice. With ElevenLabs, a speech server of your own or the browser's voices, Auto stays the default voice.

<a id="quoted-speech-voice"></a>
### Quoted Speech and Narration

Stories often mix narration and speech in one line:

> Karin sits down without taking her coat off. "I don't see why we're here."

When a line has a speaker and contains quotation marks, TTS reads it as two voices: the **quoted words in the speaker's voice**, everything else in the **Narrator's** voice, one after the other. Straight quotes ("…") as well as “…”, „…“, «…» and »…« are recognised; a quote that is never closed runs to the end of the line. Lines without any quotation marks are read whole in the speaker's voice, as before — so stories that write a character's lines without quote marks sound the same as ever.

A few practical notes:
- Give the **Narrator** a voice in the Character Voices list, and link the line to the character who speaks (you can hide the name label with *Show Speaker Name*; see [link, don't label](#link-dont-label)).
- Moving on, or stopping speech, cancels the rest of the line.
- A line of several paragraphs (a blank line between them, as an AI character's answer may have) is read paragraph by paragraph, and a conversation's microphone waits until the whole line has been read.
- The browser's built-in **Web Speech** voice can't report when it has finished a piece, so with that provider the line is read whole in the speaker's voice.

### TTS Language Awareness

TTS automatically adapts to the active language when translations are in use:

- **In the Preview Window** -- When you switch the translation language, TTS immediately updates to speak in the new language. This happens on every preview data change, so you always hear the correct language.
- **In HTML exports** -- The project's source language is embedded in the export. When the exported story includes bundled translations and the interactor switches languages, TTS switches language accordingly.

This means you do not need to configure TTS language manually -- it follows your translation settings.

**Character voices in a translation.** A character keeps their voice when the story is played in another language, even though their name is translated too. With the browser's built-in voices there is one limit: a voice belongs to a language. If the voice you gave a character can't read the language being played (an English voice and a German translation), the best voice for that language reads the line instead, so the text is pronounced properly. The same happens when the story is opened on a computer that doesn't have that voice installed.

**In exported stories.** Reading aloud is exported only while TTS is switched on in the app (the **TTS** button in the header): with it off, the export window shows **Read text aloud in the exported player** switched off, greyed out, and says so, and the story is exported without reading aloud. Switch TTS on, then open the export window again. With TTS on and **Read text aloud in the exported player** ticked, you choose the **Voices** in the export window: *The browser's own voice* (the default: no key, works everywhere) or the voices of your speech setup on this computer, for example *ElevenLabs voices*. The second puts your speech key into the exported file, where anyone with the file can read it, and the window says so; your choice is remembered on this computer. For OpenAI and ElevenLabs voices you can keep the key out of the file: choose **Through the relay** under the voices, and the story's [relay](#html-export) holds the speech key as it holds the AI key. ElevenLabs can only read a line with one of its own voices: if your ElevenLabs setup has no **Default Voice** (TTS ▸ Configure Provider), the narrator and every speaker without a voice of their own are read by the browser's voice, and the window warns you. With reading aloud unticked, nothing of your speech setup is exported. A speech server on your own computer can't be reached by your players, and a cloud setup with no key saved can't read either: those exports use the browser's voice as well, and the window tells you so. The **Sound On / Muted** switch in the player's Settings silences the reading along with music and sounds. Voice input goes by the STT switch in the same way: see [STT in exported stories](#stt-in-exported-stories).

### TTS in Project Settings

Your chosen TTS provider type and model are saved with the project, so collaborators automatically use the same configuration. API keys are **not** saved in the project — they stay on your computer: encrypted by the operating system in the desktop app, in the browser's storage in the browser version.

## Speech-to-Text (STT)

ASAPS Modern supports voice input in AI Conversation beats: the player speaks an answer instead of typing it. The **STT** button is always in the header, next to the TTS button; its microphone icon is rose while STT is switched on, and grey and crossed out while it is off. STT is off until you switch it on. A conversation shows its microphone only while STT is on and the beat has **Enable Voice Input** ticked.

### Setting Up STT

1. Click the **STT** button in the header (next to the TTS button), choose **Enable STT** to switch it on, then **Configure STT**
2. Choose an **STT Provider**:
   - **Built-in** — Free, built into your browser (Web Speech). Real-time streaming, but quality varies.
   - **Whisper** — OpenAI's cloud service, high accuracy. Requires an OpenAI API key. Uses OpenAI's **GPT Transcribe**; Whisper v1 can still be chosen until OpenAI ends it on 26 February 2027.
   - **Local Server** — Self-hosted Whisper server (any OpenAI-compatible endpoint).
   - **Vosk** — Offline streaming recognition via WebSocket.
   - **Whisper.cpp** — Local whisper.cpp server for accurate offline recognition (default port: 8178).
3. Select a recognition **language** (English, German, French, Spanish, and more)

### STT in AI Conversations

When an AI Conversation beat has **Enable Voice Input** turned on and STT is switched on (the **STT** button in the header, or the Preview's own for that Preview), a microphone button appears next to the text input. With STT switched off there is no microphone.

How the microphone works depends on the STT provider. **Built-in**, **Vosk** and **Whisper.cpp** write down what you say while you say it: the microphone starts by itself when the character has finished speaking, and your answer is sent after a short pause. **Whisper** (OpenAI) and a plain **Local Server** take the whole answer at once, but they listen by themselves too: the microphone starts when the character has finished speaking, the recording ends about a second and a half after you stop talking, and the text appears a moment later and is sent. You can also click the microphone to start, and click it again to end the recording at once. With these two, if nobody speaks for twenty seconds the microphone switches itself off without sending anything (click it to listen again), and a recording never runs longer than a minute.

Either way the written-down answer shows in the input field and is sent by itself, so the player doesn't need to press **Send**. To correct an answer first with **Built-in**, **Vosk** or **Whisper.cpp**, click the microphone while it is listening: it stops, the text stays in the field, and you can edit it and press **Send**. Typing an answer works as always.

<a id="stt-in-exported-stories"></a>
**In exported stories.** Voice input is exported only while STT is switched on in the app (the **STT** button in the header); the export window says which it is under **Voice input in conversations**. With it off, the story is exported without a microphone: switch STT on, then open the export window again. With it on, you choose there who listens in the exported story: *The browser's own speech recognition* (no key; Chrome, Edge and Safari have it, Firefox has none, so there is no microphone there), or, when **Whisper** (OpenAI's own service) is your STT provider, *OpenAI transcription, through the relay*: the microphone listens when the character has finished speaking, the recording ends by itself when the player stops talking (or at a click), and the story's [relay](#html-export) has OpenAI write the answer down. That works in every browser that can record, puts no key in the page, and needs `OPENAI_API_KEY` on the relay's host. Your choice is remembered on this computer. A Local Server, Vosk or Whisper.cpp on your own computer can't be reached by your players and is not exported.

This creates a natural voice-driven conversation flow, especially when combined with TTS -- the NPC speaks, the player responds by voice, and the NPC replies.

**Which language it listens for.** The microphone listens in the language the story is being played in: the translation the player switched to, otherwise the language set on the beat (**Language**, if you filled it in), otherwise the story's own language. You only need the beat's Language setting for a conversation held in a different language from the rest of the story.

## Saving Your Project

### Quick Save

- Click **Save** or press **Ctrl/Cmd+S**
- Saves to browser storage

### Where Your Projects Live (and Why Backups Matter)

In the **web app**, projects live in your browser's storage. That's what
makes saving instant and automatic — but browser storage belongs to the
browser: clearing site data removes your projects, and under storage
pressure a browser may clean up on its own. ASAPS defends this two ways:

- After your first save, ASAPS asks the browser to **protect its storage
  from automatic cleanup**. The Project Browser's footer shows the result —
  a storage line reading *"protected"* or *"not protected against cleanup —
  keep backups"*, along with how full your browser storage is.
- Project cards show a small amber **never backed up** / **backup outdated**
  badge when a project you've recently worked on exists only in this
  browser. **Export → Project (.asaps)** clears it — the exported file is your
  real backup, safe from anything that happens to the browser.

Neither of these replaces the habit: if a project matters, export it.

**In the desktop app, new projects live as folders on disk automatically.**
When you name a project, it lands in `~/Documents/ASAPS Projects/<name>/` as
a folder of ordinary files — one file per beat — with no dialog and no step
to remember. Time Machine and File History back them up like everything else
you care about, and git works on them directly. Projects from before this
change stay in app storage until you move them: the **Move library to
disk…** link at the bottom of the Project Browser converts every stored
project in one click (nothing is deleted; a project that fails to convert
stays where it was). The currently open project converts via **File → Save
As Folder**.

Two folder-life details worth knowing: ASAPS writes files atomically, so a
cloud-synced project folder never ships a half-written file to your other
machines — but if you edit the *same* project on two machines at once, the
sync service decides which edit survives. And if a project's files change
outside the app while it's open (a sync pull, a git checkout, a text
editor), ASAPS warns you once and tells you which copy wins if you save.
To pick up the files as they are on disk, choose **File → Open Project
Folder** on that same folder: it reloads the project.

**Duplicated a project folder?** Copying a folder in Finder or Explorer is a
fine way to branch off an experiment. When you open the copy while the
original is still in your project list, ASAPS makes the copy a project of
its own: it gets its own identity and takes the
folder's name (or a numbered one if that name is taken), saved into its
`project.json`, and a notice tells you so. The original stays as it was.

### Export Options

The **Export** menu is grouped by what the person receiving it will do:

- **Publish for players** — **Web page (HTML)…** gives them a player that runs in any browser, whether it's a playtest draft or the finished story. The export dialog suggests **One file** (easiest to send) for stories whose pictures and sounds are small, and **Folder** (for a website; loads media as needed, much kinder to phones) for media-heavy ones, and says why. You can always pick the other.
- **Share for editing** — **Project file (.asaps)** is the whole project for someone who has ASAPS, and it is also your backup. **Template (.asapst)** is a starting point: everyone who opens it gets their own copy. If the project is on GitHub, **Share GitHub project…** invites a collaborator by their GitHub username (GitHub has no invite links for single projects) and copies a ready-to-send message with the link and the one step they take: **File → Open Project from GitHub…**.

| Format | Description | Use Case |
|--------|-------------|----------|
| ASAPS Project (.asaps) | Complete project + all assets — one file (a zip inside, but the `.asaps` extension means double-clicking opens it in ASAPS, Safari doesn't auto-extract it, and Windows doesn't offer the zip viewer) | Backups, sharing with collaborators |
| ASAPS Template (.asapst) | Same zip, flagged as a template — anyone importing it gets their own fresh copy; the file itself is never edited | Distributing worked examples: classroom scenarios, reusable starting points |
| ASML 1.0 (.asml, XML) — **legacy** | XML narrative structure only. **Frozen serialization**: newer features (character variants and stances, affect, responsive slot layout, counter bindings, themes) are NOT written and won't come back on re-import | Compatibility with the original ASAPS only — the Project zip carries ASML 2.0 (JSON), the native format |
| HTML (.html) | Self-contained playable file | Distribution, embedding, sharing |

**Export as Template (.asapst).** Pick **Export → Template (.asapst)** to turn the open project into a distributable template — like Word's `.dotx`. A lecturer can share a rehearsal scenario with a class this way: every student who imports (or double-clicks) the file gets their own independent copy to work in, and the master file stays pristine. See [Templates](#templates) in Part 1 for how templates behave on the receiving end.

### HTML Export

Export your story as a web page that anyone can play in a browser. Pick one standalone HTML file (no server needed, easiest to send) or a folder to upload to a website.

1. Click **Export → Web page (HTML)…** (under *Publish for players*)
2. Configure options:
   - **Start beat** - Where the exported story begins (your project's [Story starts at](#global-settings) unless you change it here)
   - **Export Format** - *One file — easiest to send* (everything in one HTML file) or *Folder — for a website* (a zip to upload to a web server)
   - **Translations** - Which of your translations to include
   - **Read text aloud in the exported player** - With its **Voices** choice; see [In exported stories](#tts-language-awareness)
   - **Enable session log export** - Adds **Save Log** to the player's menu
3. Click Export

Exported as *One file*, the HTML file includes the full renderer, all story data, and embedded assets. Share it via email, upload it to a website, or distribute it however you like. Recipients just double-click to play. Exported as *Folder*, you get a zip with `index.html` and the story beside it (`story.asaps.zip`): upload its contents to a web server. It loads faster for a story with many pictures or sounds, but it has to be served from a website; it won't play from a double-click. See [Deployment & Troubleshooting](#deployment--troubleshooting).

**Advanced HTML Export Options:**
- **Mobile-responsive** - Automatic font scaling and layout adaptation on phones/tablets
- **Bundled translations** - Include multiple language versions with a language selector
- **TTS language** - The project's source language is automatically embedded; when translations are bundled, switching languages also switches TTS speech language
- **Save/resume** - Interactors can save progress and resume later (via browser storage)

**The player's Menu.** An exported story has a small **Menu** button in the top-right corner. It opens a bar with the play time and **Save**, **Load**, **Settings**, **Pause**, **Restart** (a fresh start that keeps nothing; the bar first asks *"Restart? Unsaved progress will be lost."* — **Restart now** or **Keep playing**) and **Fullscreen**, plus **Save Log** when the session log is included and **Messages** when the project has the [message history](#message-history) turned on. Screen HUDs (the clock or timer, character meters, inventory) are laid out for the window the story is actually shown in, and stack below the Menu button rather than under it.
- **AI translation on-the-fly** - Optionally embed an API key for runtime AI translation to any language

**Stories with AI beats: embed a key or use a relay.** When you tick **Enable AI Features** and pick OpenAI or Anthropic, the dialog asks how the exported story reaches the AI:

- **Embed my API key** puts your key inside the HTML. Fine for private sharing with people you trust, but anyone who opens the page source can read it.
- **Use a relay (recommended for public hosting)** keeps the key out of the page. The export becomes one deploy-ready zip: your story as `index.html`, a small relay function that holds the key on the server, and `README-RELAY.md`, which walks you through deploying it on Netlify (in the browser via GitHub, with the Netlify CLI, or as one shared relay for many stories).

**Voice input through the relay.** The relay can also have a spoken answer written down by OpenAI: choose *OpenAI transcription, through the relay* under **Voice input in conversations** (see [STT in exported stories](#stt-in-exported-stories)). The export is then the same relay zip, the window shows the **Relay URL** there when nothing else in the story uses the relay, and the relay's host needs `OPENAI_API_KEY` (the same variable the AI and OpenAI voices use). The recording is passed on to OpenAI and not kept. If the key is missing on the host, or the relay was deployed from a version before v0.9.164, the player's browser listens by itself, where it can, until you deploy the relay again from a new export.

**Deploying with one command.** The relay zip also holds `deploy.sh`. On macOS or Linux (or in Git Bash on Windows), open a terminal in the unzipped folder and run `bash deploy.sh`: it logs you in to Netlify, creates the site, asks for the API key or keys this story needs (what you type is not shown), deploys, and opens the story in your browser. It needs Node.js. Run it again after a new export, with the new `index.html` copied into the folder, or to change a key.

**Reading aloud through the relay.** The same relay can hold your speech key. With **Read text aloud in the exported player** ticked and your OpenAI or ElevenLabs voices chosen under **Voices**, pick **Through the relay (recommended for public hosting)** instead of **Key in the page**. It is preselected when the AI uses a relay, and you can choose it for a story without AI beats too; the window then shows the **Relay URL** there, and the export is the same relay zip. On the relay's host, set `OPENAI_API_KEY` for OpenAI voices (the same variable the AI uses) or `ELEVENLABS_API_KEY` for ElevenLabs voices. With OpenAI's Realtime voices the relay only hands the player a short-lived pass and the sound comes straight from OpenAI; ElevenLabs lines pass through the relay. A speech server of your own cannot go through the relay. If the key is missing on the host, or the relay was deployed from a version before v0.9.163, the story is still read, with the browser's own voice; deploy the relay again from a new export to get your voices.

Since v0.9.107 the relay asks Claude's server-side fallbacks to step in when a safety check declines a harmless scene (for Claude Opus 5 and newer, Fable and Mythos), so an AI beat keeps going instead of failing. A relay you deployed from an earlier version doesn't have this yet: export the story again and redeploy the relay to get it.

### Deployment & Troubleshooting

When you host an HTML export online (rather than just double-clicking a single-file export), a few infrastructure quirks occasionally show up:

- **Cloudflare Rocket Loader.** Exported HTML marks all script tags with `data-cfasync="false"` so Cloudflare's Rocket Loader leaves them alone. Stories hosted behind Cloudflare should work out of the box. If you've heavily customised your Cloudflare settings and the player still won't initialise, disabling Rocket Loader for the domain is the safe baseline.
- **Folder-mode (multi-file) exports.** If the player gets stuck on the loading spinner, it's almost always one of two things and the player will now tell you which:
  - *"Story download timed out after 30s"* — the server is slow or unreachable. Check that `story.asaps.zip` is actually deployed alongside `index.html`.
  - *"The server returned an HTML page instead of the zip"* — your host returned a 404 fallback or a directory listing instead of the `.zip`. Usually a path or MIME-type misconfiguration. Make sure `story.asaps.zip` is at the same URL path as `index.html` and that the server serves `.zip` files with `application/zip` (or at least `application/octet-stream`).
- **Single-file exports** sidestep both of these — there's no separate `.zip` to fetch — but produce larger HTML files. Use folder-mode when your story has heavy assets and you want fast initial loads.

### Export Steps

1. Click **Export** in the header to open the dropdown
2. Choose format: Project (.asaps), Template (.asapst), or HTML — or a legacy ASML 1.0 (XML) export from the bottom section (a confirm lists what the XML can't carry)
3. Configure options if prompted
4. Download the file

## Importing Projects

### Supported Formats

- **ASAPS Project (.asaps)** - Full project restore, with its pictures and sounds. A project saved as `.zip` or `.asaps.zip` (as older versions and some browsers name it) opens the same way
- **ASAPS Template (.asapst)** - Always instantiates a *fresh copy* as a new project — the template file itself is never opened or modified. Double-clicking a `.asapst` in the desktop app does the same. See [Templates](#templates).
- **ASML 1.0 (.asml, XML)** - Story structure from the original ASAPS (may need asset re-linking)
- **Twine/Twee** - Import from Twine (SugarCube format)

*Note: Ren'Py themes (ZIP, RAR or 7z) are imported in **Settings** via the "Import Ren'Py" button — see [Custom Themes](#renpy-theme-import).*

### Import Steps

1. Click **Open** in the header to open the dropdown
2. For ASAPS's own files pick **Open Project File…** (`.asaps` / `.asapst` / zip); for conversions pick ASML 1.0 (XML) or Twine (HTML) under *Import from other formats*
3. Select the file
4. For asset-heavy imports, you'll be guided through asset mapping

**Transitions from ASML 1.0** (*Fade*, durations in seconds) are read as today's: a 0.5 s Fade becomes a 500 ms fade, and the old *Wipe*, *Rotate* and *Blinds* become Slide, Zoom and Fade. Projects imported earlier are corrected when they open, and saved that way the next time the project is saved. Before, those transitions didn't play at all.

**ASML 1.0 stays fully importable.** Freezing the XML *export* changes nothing here — old `.asml` files keep opening, forever. And to be precise about names: ASML didn't go away, it moved on. The JSON your project zip carries **is ASML 2.0** — same language, new serialization.

### Merging Two Stories (v0.9.71)

Importing replaces what's open — **merging combines**. Merge Story pulls another exported story *into* your currently open project, so you can stitch two narratives together: a colleague's chapter, a reusable puzzle sequence, last semester's class project.

1. Click **Open → Merge Story (.asaps)** in the header
2. Select the exported story (`.asaps` or `.zip`)
3. Choose whether it is **A different story** or **Another version of this story** ([see below](#merge-versions)), and resolve any character collisions in the merge dialog
4. Click through — the incoming beats arrive in your project

**What lands where.** The incoming beats arrive as their own **cluster**, placed beside your existing graph as a disconnected group. Nothing is auto-wired into your flow — *you* connect the two stories afterwards, wherever the join makes narrative sense. Your project's settings and theme win; the incoming story adapts.

**Character collisions.** If both stories have a character with the same name, the merge dialog asks you to decide **per character**:

- **Same character — reuse** — the incoming references are rewired to your existing character. Pick this when it really is the same person in both stories.
- **Different character — keep both** — the incoming character is renamed with a suffix ("Elena" becomes "Elena 2") so both survive intact.

Undecided collisions default to keep-both — the merge never silently fuses two characters.

**Everything else is conflict-free by construction.** Beat, character, and asset IDs are remapped wherever they'd clash, and every reference inside the incoming content (connections, nested dialog trees, condition targets, asset references) is rewritten to match — your story prose is never touched. **Variables union by name**: if both stories use `trust`, they share it after the merge, which is often exactly what you want when the stories are meant to interlock.

<a id="merge-versions"></a>
**Another version of the same story.** When several people each worked on their own copy of one story, choose **Another version of this story** in the merge dialog (ASAPS picks it for you when at least half of the other file's beats are also in your story). Then:

- Beats that are the same in both versions are kept once — only their place on the canvas may differ.
- Beats that only the other version has come in.
- A beat that differs between the two versions — whether one of you changed it or both did — comes in as a copy marked **(other version)**, next to your own. Compare the two, keep the one you want (or combine their text), reconnect the links, and delete the other.
- Characters and pictures the two versions share are not added twice. If the other version replaced a picture or sound but kept its ID, your story's file is the one that stays — add the other one again if you need it.
- Nothing of yours is removed: a beat you deleted that the other version still has comes back in, so delete it again if you meant to.

Everything that came in sits in a cluster called *Other version: …*, and the closing notice lists the beats that differ between the two. Merge one version at a time, save, and then merge the next.

---

# Part 8: Advanced Techniques

You've mastered the basics. Now let's explore the powerful features that separate good stories from great ones.

## Clusters: Organizing Complex Stories

As stories grow, organization becomes crucial.

### Creating Clusters

1. In the Beat List sidebar, click **Add Cluster**
2. Name it ("Act 1", "Dungeon Section", "Merchant Interactions")
3. Drag beats into the cluster

### Cluster Types

**Organizational Clusters** - Just folders for tidiness
**Spatial Clusters** - Represent physical locations
  - Can have map background images
  - Beats inside represent things in that location

### Cluster Features

- Expand/collapse in the Beat List
- Show as containers in Flowchart view
- Can have an [ambient sound](#cluster-ambient-sound) that plays while the player is inside
- Beats inherit cluster settings unless overridden

<a id="cluster-ambient-sound"></a>
### Ambient Sound for a Cluster

Give a place its own soundscape — rain on the harbour, the hum of the lab, birdsong in the forest — and let it follow the player from beat to beat.

1. In the **Flowchart**, find the cluster and click its speaker button (🔊) in the cluster's title bar. The popover says **Ambient Sound — Plays while in this cluster**.
2. Under **Select a sound:**, click one of your project's audio files. (No list? Add audio in the [Asset Manager](#assets) first.) The speaker button turns purple, so you can spot clusters with a sound at a glance.
3. Open the popover again to set the **Volume** (shown as a percentage, 10–100 %; new sounds start at 50 %) or to take the sound off with **Remove Sound**. To use a different sound, remove the old one and pick again.

What the player hears:

- The sound **starts when the player enters any beat in the cluster** and **loops** for as long as they stay.
- Moving between beats of the **same cluster** doesn't restart it — the soundscape carries on seamlessly.
- Entering **another cluster with its own sound** fades the old one out and the new one in.
- Entering a **cluster without a sound**, or a beat **outside any cluster**, fades the ambient sound out.

It plays in the Preview Window and in exported stories. Ambient sounds run on the music channel, so a [Set Music Volume](#set-music-volume) effect fades them too — handy for hushing the forest just before something steps out of it.

## Condition Beats

The Condition Beat provides branching logic — checking variables, counters, timers, fictional time, inventory, or any character's affect state, and routing to different targets based on the result.

### What You Can Check

The Condition Type dropdown groups the available checks into two families:

**Classic checks** (the original ASAPS condition vocabulary):
- **Variable** — true/false flags (`hasKey`, `metWizard`), numbers or text. Operators: **Equals**, **Not Equal**, **Contains** (text contains a word or phrase, ignoring upper/lower case — `playerName` contains `ann`), **Exists** (the variable has any value) and **Does Not Exist** (it is unset or empty). A variable declared true/false gets a **true / false** picker for the value — see [True/false and numbers stay what they are](#typed-variables)
- **Counter** / **Counter Compare** — numeric comparisons (`gold > 50`, `reputation == respect`)
- **Inventory** — whether a character holds a named item, or how many copies
- **Timer** — the seconds a named Set Timer countdown has left: more than, less than or exactly a value, or **Timer Expired**: the countdown was started and has run out. A timer that has run out, or was never started, has 0 left; only one that was started counts as expired
- **Fictional Time** — compare the in-world clock to a target year/month/day/hour/minute
- **Visited Beat** — whether the player has been to a beat you pick. In a story that restores [snapshots](#snapshots-memory), it can also ask for a visit that was forgotten

**Character affect** (added in v0.9.43, exposed under the *Character affect* optgroup):
- **Mood (axis ≷ value)** — branch on a character's valence or arousal, e.g. *"Alex's valence ≥ +0.3"*
- **Emotion intensity ≷ value** — branch on how strongly a single emotion is firing, e.g. *"Alex's fear > 0.4"*
- **Trait ≷ value** — branch on a Big Five trait (openness, conscientiousness, extraversion, agreeableness, neuroticism), respecting any active variant override, e.g. *"Alex's neuroticism ≥ 0.6"*
- **Sentiment toward target ≷ value** — branch on how one character feels about another (optionally summed across all emotions, or scoped to a single emotion like *trust*)
- **Goal status** — branch on whether a character's named goal is `open`, `met`, `failed`, or `abandoned`
- **Active variant** — branch on which authored variant of a character is currently in play (e.g. anxious-introvert vs. free-spirit)
- **Who plays a role** — branch on who currently plays a [role](#roles) (*@ The confidant is played by Tomas*)

**XR / sensors** (for location-aware stories, exposed under the *XR / sensors* optgroup):
- **GPS proximity (within / outside radius)** — is the player within (or outside) a radius of a target coordinate? (For geofencing a whole *named point set* from [Set GPS Location](#set-gps-location-beat), bind a GPS Location beat entry to the set instead — that's where dynamic points live.)
- **Indoor proximity (beacon RSSI)** — is the player near a configured venue beacon?
- **Permission granted** — has the player granted a device permission (location, camera, …)? Useful for routing around denied sensors gracefully.

Need two checks in one decision (*has the key OR trusts the player*)? Add them under **More conditions** — see [Compound Conditions](#compound-conditions).

<a id="counter-text-note"></a>
**Counters hold numbers; words go in variables.** A counter only ever holds a number, so checking one against a word (`folkertPath == "stay"`) can never match. To keep that from happening by accident, switching a Condition Check or a Set Variable/Counter beat to **Counter** sets any text left over from before back to 0. If a counter check already compares with text, a red note says so, with a **Change to Variable** button that turns it into a variable check. In choice conditions and Requirements the value itself turns into a red button (*"stay" is text: change to variable*) that does the same. The Debug window lists any that are left as [Counter used with text](#story-warnings).

**"Did you mean …?"** When you type a new name in a name dropdown (**+ New...**) and it is very close to one that already exists (`hasLatern` next to `hasLantern`), a **Did you mean "hasLantern"?** link appears below it. Click it to use the existing name, or ignore it if you really do mean a new one. A misspelled name is easy to miss, because the check just never sees what it's looking for.

![The Condition Type list of a Condition Check: the classic checks, then the Character affect group and the XR / sensors group](images/26-condition-type-dropdown-affect.png)
*The Condition Type list, shown here opened out. Classic checks at the top (Visited Beat is the last of them), then the Character affect group and the XR / sensors group. The runtime evaluates these the same way it evaluates "player has lantern" — it just checks a different slice of state.*

### Affect-Aware Forms

Each affect operator renders its own form so you can never enter a meaningless combination. The forms cascade — pick the character first and the goal / variant / trait dropdowns populate from that character's authored content, with a free-text fallback when none has been authored yet.

![Condition Beat editor with mood form populated](images/27-condition-mood-form.png)
*Mood condition: pick the character, the axis (valence or arousal), the operator, and a value in the range -1 to +1.*

![Condition Beat editor with trait form populated](images/28-condition-trait-form.png)
*Trait condition: the Trait Name dropdown lists exactly the traits this character has authored — including any traits a variant has overridden. The value is in the range 0 to 1.*

![Condition Beat editor with goal-status form](images/29-condition-goal-form.png)
*Goal status condition: pick the character, then the goal id (cascading from the character's authored goals), then `==` / `!=` against `open`, `met`, `failed`, or `abandoned`. If the character has no authored goals yet the dropdown becomes a free-text input so you can scaffold the condition before authoring the goal.*

> **Why the affect-aware operators matter.** They let you wire reactivity that *responds to who Alex has become this run* rather than to flags you had to remember to set. A scene-end beat can ask "is Alex lifted right now?" without you having to manually maintain a `currentlyLifted` boolean. Combined with `Update Affect` beats earlier in the path, you get an emergent emotional shape that's much closer to how memory and feeling actually work in human relationships.

<a id="baseline-relative-comparisons"></a>
### Baseline-relative comparisons: literal vs. delta-from-initial vs. bookmark

A literal threshold like *"Alex's valence ≥ +0.3"* answers a useful question — *is Alex visibly happy right now?* — but it's the wrong question for an awful lot of stories. If Alex was authored with a starting valence of `-0.3` (anxious-introvert seed) and the player's choices have lifted him to `+0.1`, that's a meaningful improvement the story should *feel* — but a literal `≥ +0.3` check still reads false. He's better; he just isn't bright. Conversely, a perpetually-cheerful character might pass `≥ +0.3` from the moment the story starts, with no bearing on what the player has done.

The fix is a small dropdown that sits on every Mood, Emotion, and Sentiment condition:

![Mood condition with the Compared-to picker set to delta-from-initial](images/39-condition-baseline-delta-from-initial.png)
*The **Compared to** picker sits below the Compare Value field. With *delta from initial* selected, the value above is interpreted as a delta — "Alex's valence has improved by ≥ 0.3 since story start" — instead of an absolute threshold. The hint underneath the picker swaps to match: "Value above is a delta — improved/dropped by X since the baseline."*

The picker has three modes:

| Mode | What the value means | Use when |
|------|----------------------|----------|
| **literal value** *(default)* | The number is an absolute threshold — *valence ≥ +0.3*, *fear ≥ 0.4*, *trust toward player ≥ 0.5*. Same behaviour as before v0.9.45. | You want a point-in-time read of state. *"Alex is currently visibly happy."* *"Trust right now is high enough for the secret reveal."* |
| **delta from initial** *(story-start / first-touch)* | The number is a *change* from where the slot started. The runtime captures the initial value either at story-start (when characters carry authored seeds) or on first-touch (when the slot is first written). A character seeded with valence `-0.3` reads `initial = -0.3`, so *"valence ≥ +0.3 from initial"* fires when current valence reaches `0.0` — the natural meaning of "improved by 0.3". | You want to read change, not state — *"trust toward the player has grown since the story began"*, *"fear has eased"*, *"mood has lifted"*. Robust to off-neutral seeds. |
| **delta from a named bookmark** | The number is a *change* from a snapshot the story took earlier with the [Bookmark Affect State](#bookmark-affect-state-effect) effect. The picker reveals an extra **Bookmark name** input — fill in the same handle the bookmark effect uses (e.g. `reunion-scene`). | You want to gate on change *between two specific moments* — *"has trust grown since the reunion scene?"*, *"has fear softened since the act-one ending?"*. |

The same picker shows up in two surfaces, which mirror each other:

- **Inspector → Condition Beat → Mood / Emotion / Sentiment forms.** Full-width dropdown with the hint text underneath.
- **Inspector → Beat properties → Requirements → per-requirement card → Mood / Emotion / Sentiment.** A more compact version of the same control under the operator + value row, in the per-requirement card.

> **A worked example.** Alex's anxious-introvert variant seeds his valence at roughly `-0.3`. A summary-time condition that reads "Alex's valence ≥ +0.3 (literal)" will only fire when Alex has lifted *all the way* into bright territory — a high bar that punishes anxious Alex for ever having been anxious. The same condition rewritten as "Alex's valence ≥ +0.3 (delta from initial)" fires when Alex has merely *moved 0.3 in the right direction* — what the story almost certainly meant in the first place.

> **What's deliberately not supported.** There is no "X has been improving over the last N beats" running-trend mode. Conditions are point-in-time (literal) or two-point comparisons (delta from initial / bookmark). A running trend would mean storing per-slot history — expensive in the runtime, and rarely what authors actually want once they unpack the question. If you find yourself reaching for a trend, what you usually want is a bookmark on the prior scene and a delta-from-bookmark check.

### Condition templates

Picking the right operator, character, and value combination for an affect condition takes practice — what counts as "trust" in your project's palette? what threshold reads as "ashamed" rather than "passing thought"? do you actually want a literal check or a delta? The template library is a 28-preset answer to those cold-start questions, accessible via a blue-tinted **Apply a template** dropdown that shows up in two places:

- **Inspector → Condition Beat**, above the Condition Type select.
- **Inspector → Requirements → per-requirement card**, at the top of each card.

![The condition-templates dropdown open inside the Condition Beat inspector, showing all six optgroups](images/38-condition-templates.png)
*The Apply-a-template dropdown, expanded. Templates are organised in optgroups by category — Mood, Emotion, Sentiment, Trait (personality), Goal, Active variant. Picking one writes every field of the condition at once: the type, the character target, the operator, the value, the baseline (for delta-flavoured templates), plus per-type fields like sentiment target and emotion name.*

Templates fall into two flavours per affect category:

- **Threshold flavour** — *"is X true right now?"* — uses the literal-value baseline with a sensible cutoff. Read as point-in-time questions: *"Mood — visibly happy (now)"*, *"Sentiment — trusts the player (now)"*, *"Emotion — visibly fearful (now)"*.
- **Delta-from-initial flavour** — *"has X changed since the story began?"* — uses the `delta from initial` baseline so the condition reads against where the character started, not against absolute zero. Read as change questions: *"Mood — improved since start"*, *"Sentiment — trust toward player has grown since start"*, *"Emotion — fear has eased since start"*.

A representative slice of the library:

| Category | Threshold flavour | Delta-from-initial flavour |
|----------|-------------------|---------------------------|
| **Mood** | Visibly happy / sad (now); highly activated / calm (now) | Improved since start; worsened since start |
| **Emotion** | Visibly fearful / joyful / proud / saddened / carrying shame (now) | Fear has eased since start; joy has grown since start |
| **Sentiment** | Trusts / distrusts / fears / is grateful to the player (now); overall feels positive toward player (now) | Trust toward player has grown since start; trust toward player has eroded since start |
| **Trait (personality)** | Highly conscientious; combative (low agreeableness); anxious (high neuroticism); outgoing (high extraversion) | — *(Big Five traits don't drift at runtime; only threshold makes sense)* |
| **Goal** | Goal — met; failed; still open *(each leaves `goalId` blank for you to fill in)* | — |
| **Active variant** | Specific persona is active *(leaves `variantId` blank)* | — |

A few things templates do quietly so you don't have to:

- **They infer the active character target.** A template applied inside a condition that already has a character picked keeps that character. Inside an empty Condition Beat, the target is whatever the `character` field currently holds (often empty, in which case you fill it in after).
- **They never seed bookmark names.** The library can't know what bookmarks your story has authored, so even though the third "Compared to" mode is available, no template starts in bookmark mode. To gate on a bookmark, pick a delta-from-initial template, then switch the **Compared to** picker to *delta from a named bookmark* and fill in the name.
- **They're starting points, not contracts.** The dropdown resets to the empty sentinel after each apply, so you can tweak, decide it didn't fit, and pick a different one — the second pick overwrites the first cleanly.

> **Why threshold *and* delta both ship.** They're answering different questions. Threshold ("trust ≥ 0.4") is right when the *level* matters — the player isn't going to be told a secret unless trust is genuinely high, regardless of where it started. Delta ("trust has grown by ≥ 0.3 since start") is right when the *journey* matters — the story rewards relationship-building, regardless of whether the destination is "warm" or "merely less cold". Most affect-aware narratives end up using both, on different beats.

<a id="bookmark-affect-state-effect"></a>
### Bookmark Affect State (effect)

The third "Compared to" mode — *delta from a named bookmark* — only works if the story has *taken* a bookmark earlier. That's what the **Bookmark Affect State** effect is for. Add it from the Effects section of any choice (Dialog Tree, Movement Choice, dialog node, Pick Prop) the same way you'd add a Nudge Mood or Fire Emotion row.

![A Bookmark Affect State effect row in the Choice Effects editor with scope set to all characters](images/40-bookmark-affect-state-row.png)
*Adding `Bookmark Affect State` to a choice on the **Late Night Follow Up** beat. The row asks for two things: a **bookmark-name** (the handle conditions will reference) and a **scope** (`all characters` snapshots the entire roster's mood / emotion / sentiment state under that name; `target only` snapshots a single character). With scope set to `all characters` the target field hides itself — there's nothing to point at, the snapshot covers everyone.*

The fields:

| Field | What it does |
|-------|--------------|
| **bookmark-name** | An author-chosen handle for this snapshot. Match this exact string in the **Bookmark name** input on the condition's *Compared to: bookmark* mode. Names are arbitrary text — `act-one-end`, `reunion-scene`, `alex-arc-midpoint` — pick something that reads well in your own head. |
| **scope: all characters** | Snapshots the mood, emotion intensities, and sentiments for every character in the project under this name. The single most useful default for "where was everyone, narratively, when this happened?" |
| **scope: target only** | Snapshots only the chosen target character. Smaller footprint, useful when only one character's arc is being measured. |

The live "what does this choice do?" summary (the italic blue-tinted block under the effects list) picks bookmarks up too: a choice that records `bookmark "reunion-scene"` will say so, in the tally line after the per-character affect read. So you can see at a glance which choices are recording baselines and which are reading from them.

> **A worked rhythm.** Place a *Bookmark Affect State* effect on the choice that ends an act — *act-one-end*, scope: all characters. In the act-two beat that immediately follows, place a Condition Beat (or per-beat requirement) that asks *"Sentiment — trust toward player has grown since start"*, then switch its **Compared to** picker to *delta from a named bookmark* and type `act-one-end`. Now the condition reads "trust has grown since the act-one ending" rather than "since the very beginning of the story" — exactly what an act break usually means dramatically.

<a id="compound-conditions"></a>
### Compound Conditions

**One Condition Check can test several things at once.** Under the first condition, **More conditions** ▸ **+ Add** adds another check — an item, a variable, a counter, a visited beat, a feeling, or (when your story has [roles](#roles)) a role. As soon as there is one, a switch appears: **Go to “true” when…**

- **all conditions hold (AND)** — *the player has the key AND gold is over 50*. This is the default.
- **any condition holds (OR)** — *the player has the key OR Ingrid trusts them*. One is enough.

Otherwise the beat goes to its *false* target. Remove the extra conditions (the bin icon on each row) and the beat is back to a single check.

![The Condition Check Inspector with a counter condition, one item under More conditions, and the switch set to any condition holds (OR)](images/93-condition-more-conditions-or.png)
*"Trust is at least 3 **OR** the player has the key": the first condition (Counter *trust* ≥ 3) sits at the top, the item check under **More conditions**, and **Go to “true” when** is set to *any condition holds (OR)*.*

When the answer needs more than one split — *no key: "Find the key first"; key but too little gold: "Need more gold"* — chain Condition Checks instead, each one handling one question:

```
[Check hasKey]
  → true: [Check gold > 50]
              → true: [Secret shop unlocked]
              → false: [Need more gold]
  → false: [Need the key first]
```

You can mix and match families freely: *"if Alex's mood is recovering AND the player has the journal, route to the reconciliation scene; otherwise route to the missed-opportunity scene."* The extra conditions offer the six checks listed above; to combine, say, a mood with an item, make the mood the first condition. A choice's or a reply's **Show only if…** conditions always all have to hold. For an OR there, work it out one step earlier: a Condition Check with **any condition holds (OR)** whose *true* path passes through a Set Variable beat (or choice effects that set the variable), then test that one variable.

### Inventory Checks

You can check for item presence:
- Player HAS "Silver Key" ✓
- Player DOES NOT HAVE "Curse Mark" ✓

> **Fixed in v0.9.134:** a Condition Check set to **Does Not Have Item** went to *true* when the player **had** the item. It now works as set up. If you swapped its targets to work around this, swap them back.

For quantity-based checks (e.g., "Gold > 100"), the inventory condition's **Quantity** mode lets you compare counts directly. The **AI Condition** beat is also available for fuzzier reasoning that doesn't reduce to a single numeric comparison.

### Per-Beat Requirements

The same condition vocabulary is also available on every regular beat under the **Requirements** section (collapsible at the bottom of the Inspector). A requirement is a guard that must hold when the player reaches that beat — if it doesn't, the engine redirects to the fallback beat you choose, and the path analyzer flags the situation as a soft-lock or a warning depending on the severity you set.

![Requirements section with a mood requirement](images/30-requirements-mood.png)
*A requirement on a regular beat: this beat will only run when Alex's valence is at least +0.3. If unmet at runtime, the engine redirects to the fallback (or just logs a warning if no fallback is set), and the path analyzer treats the unreachable case according to the chosen severity.*

Each requirement card carries the same blue-tinted **Apply a template** dropdown the Condition Beat does, plus the same **Compared to** picker on its mood / emotion / sentiment forms — so you can scaffold "trust has grown since start" or "fear has eased since the reunion bookmark" requirements with a single click and a small tweak:

![Requirements editor with a sentiment delta-from-initial condition seeded by a template](images/41-requirement-template-delta.png)
*A requirement on the **Summary Setup** beat, seeded by the *Sentiment — trust toward player has grown since start* template and pointed at Alex. The template wrote everything below the *Apply a template* row in one click; the only tweak the author has to make is filling in the character. Note the **Compared to** value of *delta from initial (story-start / first-touch)* — the requirement reads "Alex's trust toward the player has grown by at least 0.3 since the start of this run", which is what a "thoughtful-ally" summary beat almost certainly means dramatically.*

Requirements can also test who plays a [role](#roles): **Who plays a role** → *@ The confidant is played by Tomas* (or *is not played by*).

Use requirements when the gating concept *belongs to the destination beat* — "this private conversation only makes sense if Alex is in a state to talk" — rather than when it belongs to the choice that leads there. The runtime treats both the same way; the distinction is for you, the author, when you re-read your own story.

## Animations

Bring scenes to life with movement.

### Waypoint Animations

1. In the Visual Editor, open the **Animations** tab
2. Pick the element to animate (character, prop, text) and click **Add Animation**
3. The path editor opens over the beat's background: click the stage to add waypoints, drag them to adjust, and (for a Bezier path) drag the handles for curves
4. Give each leg of the path its duration and easing in the waypoint list
5. **Edit** or delete an existing animation from the same tab

### Animation Properties

The settings row at the top of the path editor:

| Property | Effect |
|----------|--------|
| **Type** | *Linear* (straight legs) or *Bezier* (curved, with handles) |
| **Trigger** | *On Load* (starts with the beat), *On Click* (starts when the player clicks an element — pick which one in **Click Element**), or *On Variable* |
| **Anchored to** | What the path follows when the screen shape changes — see below |
| **Loop** | Whether to repeat |

Per waypoint (in the list beside the canvas): the duration of the leg *to* that waypoint and its easing curve. The first waypoint is the start position, so its duration isn't used.

<a id="animation-anchor"></a>
**Anchored to: Background image vs Screen.** Phones crop a landscape background; a path authored as "walk to the door" on a desktop stage can end up walking to a bit of wall once the door has moved. **Screen** (the default) keeps waypoints at fixed fractions of the visible stage — the right choice for things that belong to the frame rather than the scene (a bird flying across the top of the screen, a UI flourish). **Background image** pins every waypoint to the image itself, so the path ends at the door on every device, even when the phone only shows the middle of the picture — pick it for anything that walks *through the scene*. To check what a portrait phone will keep of your stage, use the Visual Editor's [phone-crop preview](#phone-crop-preview).

### Sprite Animations

Use sprite sheets for frame-by-frame animation:
1. Upload a sprite sheet image
2. Configure frame dimensions
3. Set frame sequence and timing
4. Assign to character appearances

## Theming & Styling

<a id="global-settings"></a>
### Project Settings

![Project Settings, on the Project tab: "Story starts at" at the top, then the stage and layout settings](images/02-settings-panel.png)
*The Settings panel*

Open it with the **Project Settings** button (⌘/Ctrl+,). The tabs along the top group the settings by what they do: **Project**, **Look**, **Dialogue**, **Screen panels**, **Sound**, **Languages & culture** and **About**. One more tab, **Location & AR**, shows up only when your story uses location (see below). The window reopens on the tab you used last, each tab (and each section of **Look**) starts at its top when you switch to it, and nothing changes in your project until you click **Save Settings**.

Two things that used to be tabs here now have a home of their own, because you come back to them while you write: variables are in [Story Data ▸ Variables](#story-data), and roles are in [Characters ▸ Roles](#roles).

**Learn more.** A few places carry a small **Learn more** link that opens this guide in your browser at the section you need: Speaker Display, speech bubbles and Message history on the **Dialogue** tab, the **Story Data** window, and **Characters ▸ Roles**. The guide is online, so the link needs an internet connection.

**Project Settings ▸ Project:**
- **Story starts at** — the beat your story opens on, in the Preview and in exported stories. Left at *The first beat (automatic)*, ASAPS picks the start itself (a Title Screen if you have one). The HTML export's **Start beat** picker starts from this beat when you've set one, and from the Title Screen otherwise; you can still begin a single export somewhere else. On the flowchart the start carries a green **▶ Start** tab; right-click another beat and choose **Start the story here** to move it.
- **Stage & Layout** — Stage dimensions and aspect ratio (4:3, 16:9, etc.). This is your design canvas: the Visual Editor stage, the Preview Window's *Fit window* view and the exported player all use it. *(Before v0.9.117 only the export did; the editor and preview stayed at 1024×768.)* If you change it after laying out a fixed-canvas project, check your beats in the Visual Editor — positions stay where you put them, so a 4:3 layout on a 16:9 canvas leaves room on the right.
- Scaling mode
- **Mobile Display** — **Mobile Scaling** (how the story fits a phone, with or without font scaling) and **Show Mobile Safe Zone in Editor**
- **Layout Mode** — *Responsive layout* (green) or *Fixed canvas* (amber). Switching runs the one-shot migrator with a preview; see [Responsive vs Fixed Layout](#responsive-vs-fixed-layout).
- **Orientation** — *Flexible*, *Portrait only*, or *Landscape only*. Affects how the player handles device rotation (a locked project shows a "rotate your device" prompt when held the wrong way).
- In the desktop app, the project's folder is shown at the bottom of the tab.

**Project Settings ▸ Look** has five sections. Pick one with the pills just under the tabs: **Colours**, **Fonts**, **Text box**, **Text & button motion** and **Hotspots**.

![Project Settings ▸ Look, with the five section pills under the tabs and the Colours section open](images/113-project-settings-look.png)

**Project Settings ▸ Look ▸ Colours:**
- Button colors
- Text box colors
- Background color

These colours, and the Fonts and Text box settings below, apply to every beat. To give a single beat its own, use [This beat's look](#this-beats-look) in the Visual Editor.

<a id="story-fonts"></a>
**Project Settings ▸ Look ▸ Fonts:**
- Default fonts for titles, body, buttons
- Font sizes
- Line height

Your own fonts (TrueType `.ttf`, OpenType `.otf`, `.woff` or `.woff2`) go into the project through **Assets → Fonts**. They then appear in these font menus under their file name (*Windows Regular.ttf* becomes **Windows Regular**), and they are used in the Visual Editor, the Preview Window and every export. Check that the font's licence lets you share it, since the font file travels with an exported story.

**Fonts that are easier to read.** The Title, Text and Button font menus also have a group **Easier to read (added to the project)** with Lexend, Atkinson Hyperlegible and OpenDyslexic — the same free fonts as the builder's [Reading font](#reading-font). Choosing one copies the font into the project's Assets (as *OpenDyslexic.woff2*, for example); from then on it's listed under **Custom Fonts** like any font you added, and it travels with the story: the Preview, `.asaps` files, HTML exports and the player all show it. Click **Save Settings** to keep your choice, as with any other font. These fonts cover Western European letters (Latin-1); for other scripts, add a font that has them through **Assets → Fonts**. No font is best for every reader, so if you're writing for readers with dyslexia, you might ask them which one they like.

**Project Settings ▸ Look ▸ Text box:**
- Text box appearance: corners, padding, borders, position
- **Background Opacity** — slider (0–100%) controlling how transparent the text-box background is
- **Box Visibility** — *Show All Boxes*, *Hide Text/Dialog Boxes* (text renders directly on the stage, no box behind it), or *Hide All Boxes* (buttons also render as bare labels). Great for stories where the artwork should carry the frame and text floats over it.

<a id="text-box-pictures"></a>
- **Pictures** — use pictures instead of the colours: a **Text box frame**, a **Button** picture and a **Button under the pointer** picture. For each, click **Choose picture…** to pick one of the project's pictures or upload a new one; **Change** swaps it and the small **×** removes it. If you leave *Button under the pointer* empty, the button keeps its normal picture on hover. This works for any project, not only for Ren'Py themes. A [Ren'Py theme](#renpy-theme-import) fills these in for you, and anything you choose here stays your choice even if you apply the theme again. The preview at the bottom of the section shows your frame.

  Button pictures appear on choice, Continue, Start and ending buttons in both fixed and responsive layouts. They don't appear on picture cards (Choose Your Character), hotspots or chat-style replies, or when Box Visibility is *Hide All Boxes*. A button picture is stretched to the size of each button, so a very wide picture looks squeezed on narrow buttons.

Since v0.9.71, both Box Visibility and opacity apply **everywhere**: the Visual Editor, the Preview Window, exported stories, and responsive (slot-mode) layouts all honor them consistently. What you set here is what your interactors get.

<a id="per-beat-text-box-border"></a>
**One beat with or without a border.** These settings apply to the whole story. To change the border on a single beat — no frame around the text for a quiet moment over a picture, or a frame on one beat in a story that otherwise has none — open the beat in the Visual Editor and set **Border** under [This beat's look](#this-beats-look): *Project setting* (the default), *Show on this beat* or *Hide on this beat*. *Show* uses the border width and colour from Project Settings ▸ Look ▸ Text box, or a thin border in the text colour if the project has none. The next beat goes back to the project setting. The Visual Editor, the Preview Window and exported stories all show it. The same section can change the rest of the project's look for one beat, too: colours, the text box, buttons and fonts.

**Project Settings ▸ Look ▸ Text & button motion:**
- **Text Animation** — *None*, *Typewriter* (with its speed, revealing by letter, word or line) or *Fade In* (with its duration)
- **Choice Buttons** — in responsive layouts, choice and Continue buttons slide up into place when a beat starts (in chat layouts, the reply buttons rise in a little). Choose *Appear in place* to switch that off. Players whose device is set to reduce motion never see the slide either way.

**Project Settings ▸ Look ▸ Hotspots:**
- Hotspot Opacity, Hotspot Area Visibility (always visible, on hover, or invisible) and Label Display (none, on hover, or always)

**Project Settings ▸ Dialogue:**
- <a id="speaker-display"></a>**Speaker Display** — controls how speaker names and portrait graphics appear during playback:
  - **Show speaker names** — Master toggle for displaying character names during dialog
  - **Show speaker portraits** — Master toggle for character portrait images in text boxes
  - **Name style** — How the speaker name appears:
    - *Label* — Name shown above the text box
    - *Inline* — Name shown bold at the start of the text inside the box
    - *Off* — Name hidden
  - **Name position** — Left or right alignment for the speaker name
  - **Name color** — Custom color for the speaker name, for both Label and Inline names
  - **Use each character's Theme Color** — every speaker's name in their own color: the *Theme Color* you give a character in **Characters**. Speakers without one use the Name color. (Chat-style dialog layouts keep their own name styling.) [Inner voices](#inner-voices) use their Theme Color for their thought box either way.
  - **Portrait position** — Where the portrait image appears:
    - *Inside left / Inside right* — Small portrait inside the text box
    - *Above left / Above right* — Larger portrait above the text box
  - **Portrait size** — Size in pixels (default: 48px inside, 80px above)
  - <a id="speech-bubbles"></a>**Show lines as** — *A text box* (the default) or *Speech bubbles*. With speech bubbles, when a character you placed on the stage speaks, their line appears in a comic-style bubble next to them, its tail pointing at them, instead of in the text box. It uses your text box's colours, border and font.
    - **Where a bubble goes.** Above the speaker, leaning away from the middle of the stage so two speakers' bubbles don't meet. It keeps clear of the buttons, the HUDs (panels in a corner and mood tokens at a character alike) and the speaker's face.
    - **When the text box is used after all.** Narration, and characters who aren't on the stage, keep the text box, and so does a line whose bubble doesn't fit (on a small phone screen, when it would sit on a button or a panel, or when the speaker's head is off the screen).
    - **In the Visual Editor.** The text box and the reply buttons a bubble stands for are not drawn and can't be clicked while the bubble shows; to move or resize them, set **Spoken lines** (or **Replies**) to the text box or buttons in [This beat's look](#this-beats-look) for a moment. Click a bubble to select it: on a fixed canvas the frame around it has handles, and dragging one makes this beat's bubbles wider or narrower (**Esc** while dragging puts it back). A bubble finds its own place and is as tall as its words need, so only its width is yours to set; the same width is in [This beat's look](#this-beats-look) as **Bubble width**. The bubble that lists the player's replies is selected and resized the same way, with its own **Reply width**.
    - **Per character and per beat.** Choose where the tail points by selecting the character in the Visual Editor ([Speech bubble points at](#speech-bubble-points-at)), and turn bubbles on or off for one beat in [This beat's look](#this-beats-look).
    - **The line before.** When one character's line is followed by another's (after **Continue**), the line just before stays up beside the new one, a little faded, when its speaker is on the stage too. It is left out where the only place for it would be over a character's face. It goes when the player's next replies come up, so only the line being answered and the replies are on the stage, and when the story moves on to another line. A reply the player picks isn't shown again: they have just read and clicked it, so the line answering it starts right away.
    - **Time to read.** In a Dialog Tree, the player's replies (buttons or their bubble) wait until the line in the bubble can be read with some margin — about 300 ms a word plus a second and a half, between 2.5 and 10 seconds (a longer Choice Delay you set still applies); clicking the stage shows them at once.
    - **Inner voices.** An [inner voice](#inner-voices) thinks in a cloud with a trail of small circles, in the voice's Theme Color, pointing at the player's character when the inner voice isn't on the stage itself.
  - <a id="reply-bubbles"></a>**Show the player's replies as** — *Buttons* (the default) or *One bubble*. In a Dialog Tree, the replies the player can pick appear as lines in one rounded bubble. It points at the player's character (the character whose role is *Player*) where that character is on the stage. Many stories never show the player: there the bubble sits at the bottom of the stage with its tail pointing out of the picture, towards the player, whenever the line being answered is in a speech bubble. Each line is drawn like your story's buttons (their colours, border and corners) so it's clear they can be clicked. Click (or tap) a line to pick that reply; the bubble goes and the line answering it starts right away (the player has just read their reply, so it isn't said again). Lines for replies already taken are greyed out, as their buttons would be. The buttons come back when the line being answered is in the text box and the player's character isn't on the stage, when a reply's button shows a picture instead of text, or when the bubble doesn't fit. The bubble keeps clear of meters, inventory panels and mood tokens, and it doesn't cover a character's face, another character's or the player's own (coming down over the hair is allowed): with no other place for it, the replies stay buttons. Other choices, such as where to go next, stay buttons. In the Visual Editor, click the reply bubble to select it and set its width (see **Show lines as** above); the buttons it stands for aren't drawn while it shows. Turn it on or off for one beat in [This beat's look](#this-beats-look).
  - <a id="dim-silent-characters"></a>**Dim characters who aren't speaking** — for scenes where you placed several characters on the stage with **Add Character** in the Visual Editor: while one of them speaks, the others are drawn darker and greyer, so the player sees at a glance who is talking. When the next line belongs to someone else, the light moves to them. With speech bubbles the light follows whose turn it is, also when only two characters are on the stage: it moves to the player's character while their replies are up in a bubble, then, once they pick one, straight to the character answering. During narration, or when the speaker isn't standing on the stage, nobody is dimmed. **How strongly** sets how dark they get (default 50%). The Visual Editor shows it for the beat's speaker, so you can see the effect while you place characters. Off by default.

  Individual beats can override these global settings. This lets you hide the speaker name for narration beats while showing it for dialog, for example.

- <a id="message-history"></a>**Message history** — lets players reopen the conversations they have had so far, like the chats in a messenger app. Every Dialog Tree played becomes one chat, named after the people in it, with the lines as they were shown (with the speaker's look at the time) and the player's replies on the right. A conversation played again continues the same chat after a small *· · ·* divider. It's history only: nothing replays, and closing it (**Close**, a click outside, or Esc) takes the player back to where they were. Players open it from the player's **Menu → Messages**; while you test, the Preview Window's toolbar has a speech-bubbles button for it. The history is kept in saved games and starts empty when the story restarts (or when an End Screen resets *History*). Off by default.

![Project Settings ▸ Dialogue, scrolled to the end: "Show lines as", "Show the player's replies as", "Dim characters who aren't speaking", and "Message history" ticked with its explanation.](images/88-project-settings-message-history.png)
*Message history is one tick, at the bottom of Project Settings ▸ Dialogue.*

![The Messages panel over the story: on the left one chat, "Wolf", with his latest line; on the right the conversation, the Wolf's two lines with his friendly and then his angry picture, and the player's reply "Sweets for my granny." on the right in gold.](images/91-message-history.png)
*The message history in the Preview. Each line keeps the picture the speaker had when it was said.*

![The same panel on a phone: the chat fills the screen, with a Back link to the list of chats above it.](images/92-message-history-phone.png)
*On a phone the list and the chat take turns; Back returns to the list.*

**Project Settings ▸ Screen panels:**

Screen panels are the HUDs: the small displays that stay on the stage while the story plays.

- **Compact HUD on phones** — *Auto* (default: fold screen HUDs into a slim tap-to-expand strip on phone-sized stages), *Always*, or *Never*. See [On phones — the compact HUD strip](#counter-binding).
- **Show HUDs on the title screen** — off by default for a distraction-free start; turn on if a HUD (say, a countdown that is already running) should be visible from the first frame.
- Timer / Time Display overlay (timer name, default text, position)
- Fictional Time overlay
- Countdown Meter overlay
Each overlay has its own *Enabled* toggle and renders on the running stage when on.

**Project Settings ▸ Sound:**
- Background music and volume settings
- Background music respects browser autoplay policies -- if the browser blocks automatic playback (common on first page load), playback starts automatically on the interactor's first click, keypress, or tap
- **Read questions and prompts aloud** — when text-to-speech is on, choice questions and input prompts are spoken too, not only the story text. This applies to the Preview Window and to exported players.

**Project Settings ▸ Languages & culture:**
- **Source Language** — the language you write the story in. Translations themselves are added and managed with the language selector in the toolbar; see [Multi-Language Translation](#multi-language-translation).
- **Show Knowledge Graph view (experimental)** — adds a Knowledge Graph tab to the editor. Ticking it also shows the **Cultural setting** just below: the culture your project is set in, which is separate from its language.

**Project Settings ▸ Location & AR:**
- This tab is only there when your story needs it: when it has a GPS Location, Indoor Location, Set GPS Location or AR Scene beat, when it already has location settings, or when a sound is placed at a map position.
- It holds the story origin (latitude and longitude), the default proximity radius, a mock location for testing at your desk (see [Mock Sensors](#mock-sensors)), what happens when a player doesn't give location permission, and an optional indoor venue with its Bluetooth beacons.

**Project Settings ▸ About:**
- **Copyright Notice**, **Copyright Year** and **Copyright Owner**, shown in your story's copyright information. **Generate Default Notice** writes a notice for you.

### Text Effects

- **Typewriter** - Letters appear one by one
- **Fade** - Text fades in
- **None** - Instant display

Choose the animation and its speed in **Project Settings ▸ Look ▸ Text & button motion**.

### Theme Presets

The **Theme:** picker at the top of the Settings panel loads a complete visual style — colours, fonts, text box, buttons and effects — in one click. Your own saved themes follow the built-in ones in the list. The built-in themes, in the order the picker lists them:

- **Ink & Brass** - The default look: literary dark, with an ink stage, a slate text box and brass pill buttons
- **Visual Novel** - Classic visual novel style inspired by Ren'Py
- **Text Adventure** - Minimal text adventure style inspired by Twine/SugarCube
- **Point & Click Adventure** - Classic point-and-click adventure style inspired by LucasArts/Sierra
- **Clean Editorial** - Light, print-inspired look for documentary and museum stories
- **Dark Cinematic** - Near-black, colour-graded look with a tungsten accent
- **Playful** - Bright, rounded, sticker-like look for walks and family stories
- **High Contrast** - Black, white and yellow, larger type, no motion; built for accessibility

**A new empty project starts in Ink & Brass**, and the picker names it (a project made from a template keeps the template's look). Stories generated by AI get Ink & Brass too, unless the story clearly calls for a different look; the three period themes (Visual Novel, Text Adventure, Point & Click Adventure) are only picked when you ask for that style. You can switch at any time.

If you change settings after picking a built-in theme, the picker notes *Modified from …* next to it. **Custom (No Theme)** at the top of the list keeps your current settings without tying them to a theme; click **Save Settings** to keep that choice, just like picking a theme.

<a id="theme-cancel"></a>
**Changed your mind? Cancel puts the old theme back.** Picking or importing a theme switches the project to it straight away (so you can see it), while its fonts, sizes and colours wait for **Save Settings**. If you close Settings with **Cancel** or **✕** instead, the theme you last saved comes back, together with its text-box and button pictures, so you never end up with half of one theme over the other. A theme you imported in the meantime stays in the list, ready for another try, and any pictures it already copied stay in Assets.

### Custom Themes

Click **Save as Theme** next to the picker to save your current settings as a reusable theme, including:
- All color settings
- Typography choices
- UI element styling

<a id="renpy-theme-import"></a>
**Import Ren'Py** turns a Ren'Py visual novel theme into an ASAPS theme, bringing its colours, fonts and graphics along. Drop the theme into the window (or click the drop zone to browse), check the name and what was found, and click **Import Theme**. The new theme joins your list under *Custom Themes* and is applied to the open project straight away; click **Save Settings** to keep it (or **Cancel** to go back to your previous theme, see above).

What you can import:

- **ZIP, RAR or 7z.** Many GUI kits are shared as RAR or 7z files; ASAPS unpacks those for you, no extra tool needed. A password-protected archive can't be opened this way: the importer tells you so, and you can unpack it yourself (with its password), zip the folder and import the ZIP.
- **A whole Ren'Py project, a `gui/` folder, or a GUI kit.** Colours and fonts are read from the theme's `.rpy` files: from `gui.rpy`, and also from other files such as `styles.rpy` for themes that keep their settings there. When there's no `gui.rpy`, the import window mentions that and reminds you to check colours and fonts after importing.
- **Picture packs.** A folder of Ren'Py GUI pictures with no `.rpy` files at all (a text box, name box and button pictures) works too. ASAPS takes the text-box frame and the choice-button pictures; colours and fonts fall back to defaults, since the pack has none.

The import window lists what it found (colours, fonts and UI graphics) and shows any **Warnings** before you import. Some things don't come across:

- **A full-screen text box.** Some themes draw the text box as one picture the size of the whole screen, which Ren'Py lays over everything. That picture isn't a frame, so ASAPS doesn't use it as one; the import window says so. Pick a frame of your own under [Project Settings ▸ Look ▸ Text box ▸ Pictures](#text-box-pictures) if you like.
- **Text outlines** (and Ren'Py's character name colours) aren't carried over.
- **A pack with nothing usable.** If a ZIP has pictures but no text-box frame ASAPS can use, no choice-button pictures, no fonts and no `.rpy` settings, the importer explains why instead of making an empty theme. You can still upload single pictures from it and use them under Text Box → Pictures.

Prefer plain text boxes? Open **Advanced Options** in the import window and untick *Use the theme's text-box picture as the frame*: the theme keeps its colours, fonts and button pictures, and the text boxes stay plain. You can still choose a frame later under [Project Settings ▸ Look ▸ Text box ▸ Pictures](#text-box-pictures). To keep the frame but give a single beat a plain box, use **Frame picture** in that beat's [This beat's look](#this-beats-look).

**The theme's pictures and fonts travel with your project.** When a Ren'Py theme is applied, its text-box frame picture, its button pictures (the normal one and the one under the pointer) and its fonts are copied into the project as ordinary assets, and a notice lists them. You'll find them in **Assets** like any other picture or font. From then on the look is the same everywhere: both Visual Editor layouts, the Preview Window, HTML exports, `.asaps` copies, and project folders shared through Git, so a teammate on another computer sees the frame and fonts without installing the theme. A project made with an earlier version gets the same treatment the first time you open it on a computer where its theme is installed.

Switching to a theme without pictures stops using them; the files stay in Assets, so you can switch back or pick them again under [Project Settings ▸ Look ▸ Text box ▸ Pictures](#text-box-pictures).

**Drawn the way Ren'Py draws them.** A frame picture's decorated top and bottom edges keep their proportions, and your text sits between them. A long text makes only the plain middle of the frame taller — the decoration never stretches across the words — and the story scrolls as usual, with the bottom edge arriving at the end of the text. (Decoration on the *sides* of a frame, such as an emblem at the left, does stretch with long text, so frames with plain sides work best.) The **Padding** under Project Settings ▸ Look ▸ Text box counts from the frame's outer edge: above and below the text, the decorated edge is part of that space (there is always at least a small gap), so the text sits snugly between the edges rather than far inside them. In responsive layouts the edges and padding grow and shrink with the stage, so a phone-sized stage gets slimmer edges.

<a id="delete-theme"></a>
**Deleting a theme.** Tried a few kits and want to tidy up? Open the **Theme:** menu and click the trash button next to a theme under *Custom Themes* (the ones you imported or saved). Built-in themes have no trash button and can't be deleted. ASAPS asks first and tells you what goes with the theme:

- The theme leaves this computer's theme list, together with the pictures and fonts it brought.
- Its copies in the **open project** are removed from Assets as well. ASAPS recognises them by their contents, so only exact copies of the theme's files go; a picture of your own stays even if it happens to share a name. If the project's current theme uses the same files (for example, the same kit imported twice), those stay.
- If the open project **uses** the theme you're deleting, the question is *This project uses the theme "…"* and the button reads **Delete theme and its files**: the text-box frame, button pictures and theme fonts go, text boxes and buttons return to plain colours, the text to standard fonts, and the project is left with no theme.
- Other projects keep their own copies, so they still look the same.

Deleting can't be undone; to use the theme again, import it again. Deleting happens right away, without **Save Settings**.

<a id="snapshots"></a>
## Snapshots: Time Loops, Rewinds and Memory Loss

Some stories take things back. The day starts over, a character wakes with no memory of last night, a "what if" turns out to be a daydream. A **snapshot** does this: one effect saves the state of the story under a name, and another brings it back, all of it or the parts you choose.

You only need snapshots for stories like these. An ordinary story never saves or restores anything.

To see one working before you build your own, open the template **The Noon Bell — a time loop** (**+ New** ▸ **Start from a template**, see [Templates](#templates)) and play it twice round.

### The two effects

Both are effects, so they go wherever effects go: on a choice, on a beat's link (*When the player continues*), on a dialog line, on a random branch. Click **Add Effect** and choose one from the list.

- **Save Snapshot** keeps the story's state under a name you give it (pick an existing name, or **+ New...** to type one). Saving under the same name again replaces what was there.
- **Restore Snapshot** brings a saved state back. Pick the name; the list offers the names your story saves.

A snapshot holds:

| Part | What it covers |
|---|---|
| **Variables** | the story's variables |
| **Counters** | story counters and the characters' counters |
| **Items** | the player's and the characters' inventories |
| **Characters** | each character's feelings, mood, goals and active variant |
| **Roles** | who plays each [role](#roles) |
| **Story clock** | the fictional time |
| **Timers** | Set Timer countdowns, with the time they had left |
| **What the story remembers** | which beats were visited and which choices taken, and conversations |

![A link's effects: Restore Snapshot "morning", with Everything unticked and the parts to bring back chosen](images/119-restore-snapshot.png)
*Restore Snapshot with **Everything** unticked: this one brings back the variables, counters, items and what the story remembers, and leaves the characters, roles, clock and timers as they are.*

**Everything, or some of it.** Restore Snapshot starts with **Everything** ticked. Untick it and the parts appear, each with its own tick box, all ticked to begin with: untick what should stay as it is now. (The last ticked part can't be unticked; a restore always brings something back.) An amnesia scene might bring back only *What the story remembers* and *Characters*, so the player forgets the evening but keeps what is in their pockets.

**One character only.** While *Characters* is among the parts (or **Everything** is ticked), **Characters:** lets you pick one of them instead of *all of them*. Only that character's feelings and variant go back; everyone else stays as they are now. This is how a personality snaps back while the world goes on. (Counters and items are not limited by this choice.)

**Three things to know:**

- **A restore doesn't move the player.** It changes the state, and the story goes on along the link or choice the effect sits on. For a loop, put the restore on the link that leads back to the top.
- **Effects run from top to bottom.** An effect above the restore is undone by it (unless what it changed is marked to survive, below); an effect below it happens after the rewind.
- **Save before the things the loop should undo.** A good place is the link into the loop's first beat.

Restoring a name that nothing has saved does nothing. The Problems tab tells you when your story has such a restore, which is usually a misspelled name.

<a id="snapshots-survive"></a>
### What survives a restore

A loop where every lap is the same can never end. Something has to come through the rewind: the number of laps, the code the player read on the wall. Mark it:

- **A variable**: [Story Data](#story-data) ▸ Variables ▸ **Keep when a snapshot is restored**.
- **A story counter**: Story Data ▸ Counters ▸ **Keep when a snapshot is restored**, under the counter's name.
- **A character's counter**: in the Character Editor's Counters tab, **Keep when a snapshot is restored**, next to *Keep across restarts*.

A marked variable or counter keeps the value it has at the moment of the restore. Everything else in that part goes back. The built-in `${playthrough}` is never rewound.

This is a different mark from *Keep across restarts*, which is about an ending's Restart button. Tick both if a value should survive both.

<a id="snapshots-memory"></a>
### Déjà vu: what happened and what is remembered

When a restore brings back *What the story remembers*, the visits and choices made since the snapshot are forgotten: a "visited" check on one of those beats is false again, and a choice that was taken looks fresh. That is what you want for a rewind.

But they did happen, and the story keeps that second record too. A **visited beat** check can ask which record counts. In a story with a restore that forgets, the check gets one more field:

- **as remembered** (the default): true if the story remembers the visit.
- **remembered or not**: true if the visit ever happened.
- **forgotten**: true only if it happened and is no longer remembered. This is the déjà-vu check: *"You have the feeling you have walked this corridor before."*

The field appears on visited checks in a choice's conditions, in a beat's Requirements, and in a Condition Check (choose **Visited Beat** as the Condition Type). You won't see it in a story that never forgets anything.

Conversations are forgotten in the same way: after the restore, a later conversation no longer carries over what was said since the snapshot. The player's own message history still shows it, because the player was there.

### A time loop, step by step

1. **Title** links to **Wake**. On that link: *Save Snapshot* `morning`.
2. **Wake** ("08:00. Loops so far: ${loops}.") leads to a Condition Check: *Visited Beat* **Corridor**, *forgotten*. True goes to a short "you have walked that corridor before" beat, false straight on. Both arrive at **The lab**.
3. **The lab** is a Multi Choice: *Open the door* (sets `door` to `open`, leads to **Corridor**), *Wait* (leads to **Boom**), and *Enter the code* (leads to the ending), shown only if `knowsCode` is true.
4. **Corridor** shows the code on the wall and leads to **Boom**.
5. **Boom** links back to **Wake**. On that link, in this order: *Change Counter* `loops` +1, *Set Variable* `knowsCode` = true, *Restore Snapshot* `morning`.
6. In Story Data, tick **Keep when a snapshot is restored** for `knowsCode` and for `loops`.

On the first lap the door opens, the player reads the code, and the lab explodes. The restore closes the door again and forgets the corridor, but `loops` and `knowsCode` come through. On the second lap the Condition Check finds the forgotten visit, and *Enter the code* is on offer.

### Timers, saved games and the debug tools

- **Timers.** A snapshot holds the Set Timer countdowns that were running, with the time each had left. Restoring *Timers* puts them back to that time and stops any timer started since. "You have two minutes; fail, and you are back at the same running clock" works by starting the timer inside the loop and saving after it starts. A beat's own countdown bar (its *Countdown To Beat*) is not part of a snapshot.
- **Saved games.** A saved game holds the snapshots too, so a player who saves in the middle of a loop and loads later can still be rewound.
- **Debug tools.** Reachability, Path Analysis, Story Logic and the Preview's *Start as if…* play saves and restores the way the story does, including the parts, the survive marks and the one-character limit. See [Debug Tools](#debug-tools).

---

## Timers, Countdowns & Fictional Time

ASAPS Modern has two distinct time systems: **real-time timers** that count down in seconds, and **fictional time** that tracks an in-story date and clock.

### Real-Time Timers

1. Add a **Set Timer** beat before your choice
2. Configure duration and target (what happens when time runs out)
3. The following Dialog Tree will show a countdown
4. If time expires, story jumps to the timer's target

![Set Timer Beat](images/14-set-timer.png)
*A SetTimer beat creating a 30-second countdown*

**Key Settings:**
- **Timer Name** - Identifier (e.g., "countdown")
- **Duration** - Seconds until expiry
- **Timer Target Beat** - Where to go when time runs out
- **Countdown To Beat** - Which beat shows the countdown bar (optional)
- **Show Timer HUD** - Display a persistent countdown overlay

**Clearing Timers:** Set duration to 0 to clear a running timer. Useful after the interactor completes a challenge before time runs out.

### Timer HUD

The Timer HUD is a persistent overlay that appears in a corner of the stage. Configure it in **Project Settings ▸ Screen panels ▸ Timer / Time Display**. Toggle **Enabled** and the configuration unfolds:

- **Timer Name** — Which named timer to track (leave empty to follow the first active timer)
- **Show "00:00" when no timer active** — Whether to display a placeholder zero-time when nothing is counting down
- **Default Text** — What to show when no timer is running (e.g., *"9:00 AM"*, *"Day 1"*, *"2h left"*). Individual beats can show other text or hide the clock with their own [Time Display](#per-beat-time-display) setting.
- **Position** — Top Left, Top Right, Bottom Left, or Bottom Right
- **Style** — Digital clock font or plain text
- **Font size**, **text color**, **background color**, **background opacity**, **border radius**, **padding**
- **Show label** + **Label text** — Optional label rendered above the time display

The HUD's display logic is layered: an active timer countdown takes priority, then per-beat time text, then the default text. Two sibling overlays — **Fictional Time** and **Countdown Meter** — sit alongside it on the same **Screen panels** tab and can be enabled independently.

### Fictional Time System

Fictional time tracks an in-story date and time that's independent of real-world time. Use it for day/night cycles, appointment deadlines, or "three days later" transitions.

![Fictional Time Setup](images/13-fictional-time.png)
*Setting the fictional time to January 31, 2025 at 9:00*

**Setting Fictional Time:** Use a **Set Variable** beat with type set to **Fictional Time**:

- **Operation** - *Set to datetime* (absolute), *Advance* (add time), *Subtract* (go back)
- **Date** - Day, month, year
- **Time** - Hour and minute

**Checking Fictional Time:** Use a **Condition Beat** with the fictional time variable:

![Checking Fictional Time](images/15-check-fictional-time.png)
*A condition beat checking whether fictional time is past a threshold*

- Compare with operators: equals, greater than, less than
- Branch your story based on what "time" it is in the narrative

**Displaying Fictional Time:** When the Timer HUD is enabled and fictional time is set, the HUD automatically displays the formatted time (e.g., "9:00 AM" or "Jan 31, 2025 9:00"). This appears even when no real-time countdown is active.

<a id="per-beat-time-display"></a>
**Changing the clock on one beat.** A beat can show something else in the Timer HUD, or nothing at all: open **Show Advanced Options** in the Inspector and pick its **Time Display** — *Fictional Time (default)*, *Manual text* (for example *Meanwhile…* or *2h later*), or *None (hide on this beat)*. On the beat types that can auto-advance (Title Screen, Info Text, Dialog Tree, Movement Choice, Pick Prop, Hyper Text, Input Text, Video) it sits in the **Auto-Advance Settings** section; **End Screens** and **Multiple Choice** beats have it on its own. Hiding the clock is handy for a flashback, a dream, an ending set the next morning, or a line of text that names a different time than the clock would show.

**Not seeing Time Display?** A beat's **Time Display** is offered only while the project's Timer is on (**Project Settings ▸ Screen panels ▸ Timer / Time Display**). In the same way, **Hide countdown meter** (or **Show countdown meter**, when the meter is hidden by default) appears under **Show Advanced Options** only while the **Countdown Meter** is on. A beat that already has one of these set keeps showing it, so nothing you set goes out of reach.

**Fictional-time HUD in the Visual Editor (v0.9.59).** When all three switches line up — **Project Settings ▸ Screen panels ▸ Timer / Time Display** *Enabled*, **Project Settings ▸ Screen panels ▸ Fictional Time** *Enabled*, and that section's **Show in Timer HUD** option turned on — the Visual Editor's slot/spatial preview now renders the chip too, in the configured corner and at the configured `displayFormat` (e.g., a green *"1 January 2024, 9:00 AM"* chip at top-right). So you can see WHERE the chip will sit and HOW the initial time renders without leaving the editor. The chip stays hidden in the VE when any of those switches is off.

**Example: Day/Night Cycle**
```
[Set fictional time to 8:00 AM]
    ↓
[Morning scene - "The sun rises over the village"]
    ↓
[Advance time by 6 hours]
    ↓
[Check: time > 2:00 PM?]
  → true: "Afternoon market" (shops are open)
  → false: "Morning errands" (shops still closed)
```

### Timer Strategies

- **Urgency** - Force quick decisions under time pressure
- **Narrative time** - Track in-story hours/days with fictional time
- **Deadlines** - Combine real timers with fictional time for "you have until midnight"

## Random Elements

### Random Encounters

Use **Random Target** beats to add variety:
```
[Enter Forest]
    ↓
[Random Target]
  → 40% "Peaceful path"
  → 30% "Wolf encounter"
  → 20% "Find treasure"
  → 10% "Mysterious stranger"
```

Interactors get different experiences on replay.

## Inventory Management

### Transfer Items

Move items between characters:
```
[Trade Scene]
Player gives "Gold" (50) to Merchant
Merchant gives "Magic Sword" to Player
```

---

# Part 9: Version Control & Collaboration

Once your story grows past a certain size you'll want history, backups, and (eventually) co-authors. ASAPS has built-in Git support that talks directly to GitHub, so the trip from "I want to back this up" to "my collaborator just pushed an edit" doesn't require leaving the app.

This part of the guide is for the **Desktop app** working on **directory-format projects** (saved as a folder, not a single `.zip`). Web-builder projects don't currently support version control.

## Why Bother With Version Control?

Three good reasons:

- **History** — see what changed and when, and roll back mistakes without ceremony.
- **Backup** — your work lives on GitHub as well as your laptop. Spilled coffee, missing laptop, doesn't matter.
- **Collaboration** — co-authors edit the same project, and ASAPS handles the merging.

If you've never used Git before, that's fine — the on-screen prompts walk you through setup the first time. You don't need to learn the command line.

## Quick Start: Three Paths In

The **File menu** has the three entry points:

| Menu item | What it does |
|-----------|--------------|
| **File → New Project on GitHub…** | Creates a fresh project folder on disk, sets up Git, and publishes a brand-new repository to GitHub — all in one dialog. Best for "I'm starting something new and I want it backed up from day one." |
| **File → Open Project from GitHub…** | Clones an existing GitHub repository into a local folder and opens it. This is the path collaborators take when joining a project someone else created. |
| **File → Open Project Folder…** | Opens an existing folder on your disk that's already a directory-format project (and usually already a Git repo). ASAPS auto-detects the repo and turns on the VCS panel. |

Whichever path you pick, if it's your first time using GitHub from ASAPS the app will hand you off to a guided onboarding flow before doing the actual work.

## First-Time Setup: The Onboarding Flow

ASAPS uses two command-line tools under the hood: **`git`** (the version control system itself) and **`gh`** (the official GitHub CLI, which handles authentication and creating repos). Both are free, well-maintained, and probably already installed if you've done any developer work — but if not, ASAPS will detect that and show install instructions.

### Step 1: Install the tools (if needed)

If `git` or `gh` is missing, you'll see a panel listing the status of each (✓ or ✗) and a copy-paste command appropriate for your operating system:

| OS | Suggested install command |
|----|---------------------------|
| **macOS** | `brew install git gh` |
| **Windows** | `winget install --id Git.Git -e ; winget install --id GitHub.cli -e` |
| **Linux** | `sudo apt install git gh` |

Each command has a **Copy** button so you can paste straight into a terminal. Below them, **Git** and **GitHub CLI** links open the official download pages if you'd rather install by hand. **On Windows, take the GitHub CLI's installer (the `.msi` file)**, not the `.zip` (the panel reminds you of this under the links): a `gh.exe` unpacked from a zip sits in whatever folder you put it, where neither Windows nor ASAPS can find it. After installing, click **Re-check** in ASAPS to refresh the detection — no need to restart the app. On Windows, ASAPS also looks in the places these tools usually land (the Program Files and per-user install folders, plus winget, Scoop and Chocolatey) and re-reads the system PATH when a tool isn't found, so something you installed while ASAPS was open shows up on the next Re-check.

### Step 2: Sign in to GitHub

Once `gh` is installed, click **Sign in with GitHub**. ASAPS runs `gh auth login --web` for you, which opens a browser window with a one-time code. Paste the code into the browser, authorise ASAPS, and come back. The signing-in process streams its output into a log box on screen so you can see exactly where it's at; if anything goes sideways, hit **Cancel sign-in** to abort and try again.

The credentials live in `gh`'s system-wide credential store — ASAPS doesn't keep a copy.

### Step 3: Connect to a remote (or skip)

If you're using **New Project on GitHub** or **Open Project from GitHub**, ASAPS handles this step automatically. If you've opened an existing project folder that isn't yet on GitHub, the version-control panel shows a bar at the top — *This project's history is only on this computer* — with **Put it on GitHub…**. Click it (it walks you through steps 1 and 2 first if needed), then either:

- **Create a new GitHub repo** — pick a name and visibility (private by default — going public→private *after* pushing is a bad time), and ASAPS runs `gh repo create … --source=. --remote=origin --push`.
- **Connect to an existing empty repo** — paste a GitHub URL you've already created at `github.com/new` and ASAPS sets it as the remote and pushes.

ASAPS automatically handles a footgun that catches first-time users: if `git` doesn't have your name and email configured locally, the first commit fails with a cryptic error. Before committing, ASAPS reads your GitHub identity via `gh api user` and writes `user.name` / `user.email` into **the project's local repo** only — never into your global git config. If you've already configured git globally, that takes precedence.

## Creating a Brand-New Project on GitHub

**File → New Project on GitHub…** is the most direct route from "I have an idea" to "my project is on GitHub":

1. Pick a **parent folder** on disk — somewhere ASAPS can create a new sub-folder for the project.
2. Type a **project name**. This is also the GitHub repository name and the local folder name. ASAPS sanitises it (spaces become hyphens, special characters drop out) so it's a valid GitHub repo name.
3. Choose **Private** (recommended — only you and people you invite can see it) or **Public** (visible to the world). You can change this on GitHub.com later, but only with caveats — keep it private unless you're sure.
4. Click **Create and push**. ASAPS:
   - Creates the folder
   - Writes an empty ASAPS directory-format scaffold into it
   - Runs `git init` and makes the initial commit
   - Runs `gh repo create <username>/<name> --source=. --push` so the repo exists on GitHub with your initial commit already pushed

When that's done, ASAPS opens the project and you can start authoring. Every save is automatically tracked by Git, ready to be committed and pushed.

<a id="copy-a-story-to-github"></a>
## Making Your Own Copy of a Story on GitHub

To start a new GitHub project from an existing story (your own version of a group story, a variant to try something out) — in the desktop app:

1. Open the story and choose **File ▸ Save a Copy (.asaps)…**. Save it **outside** the story's own folder, for example on your Desktop.
2. **File ▸ Open Project…** (or the toolbar's **Open ▸ Open Project File…**) and pick that file. ASAPS says *A project with this ID already exists* and suggests *… (Copy)*. Keep that or type a new name — **never type OVERWRITE**, which replaces the original. The copy gets its own project ID.
3. **File ▸ Save As Folder…** and choose a **new, empty folder** — not inside the original story's folder.
4. In the version-control panel, click **Put it on GitHub…** ▸ **Create a new GitHub repo**, pick a name and visibility, and **Create and push**.

Don't copy the project folder in Finder or Explorer instead: the copy keeps the hidden link to the original repository, so its pushes would land there.

## Joining a Project Someone Else Created (Collaboration)

The everyday team workflow looks like this:

1. **Author A** creates the project via *File → New Project on GitHub…* and invites collaborators on **github.com** (Settings → Collaborators on the repo page).
2. **Author B** accepts the invite by email, copies the repository URL from GitHub, and uses *File → Open Project from GitHub…* in ASAPS. After cloning, the project opens and the VCS panel becomes available.
3. From here, both authors edit, commit, and push. The VCS panel's **Incoming** tab shows when one author has pushed work the other hasn't pulled yet.

If the repository holds the story as a single `.asaps` file rather than a project folder, turn it into a folder first — see ["We all have the latest commit, but our projects look different"](#group-asaps-file).

The first time a collaborator joins, they go through the same install + auth onboarding as the project's creator did — install `git`/`gh`, sign in with GitHub, then clone.

## The VCS Panel

Once a project is under version control, the **VCS panel** lives at the bottom of the window. Toggle it with **Ctrl/Cmd+Shift+G** or via *Version Control → Toggle VCS Panel*. It has four tabs:

While a project's history is only on your computer (no server yet), a bar above the tabs says so and offers **Put it on GitHub…**, the guided setup from [Step 3](#step-3-connect-to-a-remote-or-skip); **Back to changes** returns to the tabs.

### Pending Changes

Everything you've changed since your last commit. Each modified file appears with a coloured indicator (added / modified / deleted) and you can:

- **Stage** an individual file (the green check) or **Stage All** at once.
- **Unstage** anything you don't want to commit yet.
- **Revert** to discard local changes (with a confirmation — this can't be undone). New files that were never committed are removed with their delete button, or all at once with **Discard Untracked**.
- **Several files at once:** tick the box in front of each file under **Changes** (the box in the **Changes** header ticks them all). The header then offers **Stage (N)** and **Discard (N)** for the ticked files. Discard asks once and lists each file with what will happen to it: changed files go back to how they were at the last commit, and new files that were never committed are deleted. This can't be undone; afterwards the project reloads from disk.
- Click a file to open a diff in the right pane and see exactly what changed.

Below the file list, type a **commit message** and click **Commit** (or **Commit and Push** to send to GitHub in one step). If nothing's staged when you click Commit, ASAPS auto-stages everything currently changed for you — saves a click for the common "I want to commit everything" case.

### Incoming

This tab is where you fetch and push:

| Button | What it does |
|--------|--------------|
| **Fetch** | Checks GitHub for changes other collaborators have pushed. Doesn't apply them yet — just tells you what's there. |
| **Pull** | Fetches and applies remote changes, creating a merge commit if your local work and the remote work both moved on. |
| **Pull (Rebase)** | Fetches and replays your local commits on top of the remote ones — a tidier history with no merge commits. |
| **Push** | Sends your local commits up to GitHub. The button label shows how many commits are queued (e.g., "Push (3)"). |

The header shows **↑ ahead** (your local commits not yet pushed) and **↓ behind** (remote commits you haven't pulled) so you can see at a glance who's where.

### History

The full commit log for the project. Click any commit to see which files it touched and the diff for each. Useful for "who changed this and why?" investigations.

### Branches

See which branch you're on (the green dot) and every other branch, local and on GitHub. Each branch you're not on has two buttons: **Switch** moves you to it, and **Merge** brings its work into the branch you're on. Choosing a teammate's branch from GitHub (one that starts with `origin/`) gives you your own copy of it that follows theirs, so you can pull and push on it as usual. **+ Branch** makes a new branch from where you are and switches to it, so you can try out an idea without touching the main story.

<a id="branch-switch-refused"></a>
**Switching does nothing, or a notice says you have changes?** When you have uncommitted changes, **Switch** first asks whether to go ahead (**Switch anyway**). Git itself won't switch, create or merge a branch when that would overwrite work you haven't committed, and ASAPS now tells you so instead of quietly staying put. The notice names the files. Commit them in **Pending Changes** (or discard them there if you don't need them), then try again. If the notice says *an earlier merge isn't finished*, click the red **MERGING** button in the VCS status bar and choose **Keep both** (see [Merge Conflicts](#merge-conflicts)), then try again.

<a id="undone-merge"></a>
**Merged work that someone undid.** Sometimes a teammate undoes a merge with Git's *Revert* (on GitHub or in another Git tool), for example because it seemed to break something. After that, merging the same branch again does nothing: Git counts its work as merged *and removed on purpose*. When you press **Merge** on such a branch, ASAPS notices and opens **Bring back beats from "…"**. It says who undid which merge and when, and lists the beats:

- **New on the branch** and **Changed on the branch** (nobody changed them since) are ticked.
- **Changed on both sides**, **Deleted here since** and **Removed on the branch** are not ticked. Tick one only if the branch's version should win.
- Where a beat leads somewhere else on the branch than here, the list says so ("On the branch it leads to *InfoText 89*; here to *InfoText 75*"). That's how you see where the old work used to connect, so the group can decide where it fits now.

**Bring back** puts the ticked beats back as the branch has them, together with the pictures, sounds, characters and clusters they need, and makes one commit. Your teammates' later work stays as it is. Look at the result in the flowchart, then push it.

## Beat-Level Status Indicators

Each beat on the canvas shows a small coloured dot in the top corner that mirrors its Git status:

| Colour | Meaning |
|--------|---------|
| Green | New (added since last commit, untracked) |
| Orange | Modified since last commit |
| Red | Has a merge conflict |
| Purple | Being edited by another collaborator (advisory) |

So you can see at a glance which parts of your story have unsaved-to-Git changes without opening the VCS panel.

## Merge Conflicts

When you and a collaborator change the same file in different ways, pulling produces a **merge conflict**. The conflicting beat shows a **red dot** on the canvas, and a dialog asks how to settle it:

- **Keep both (recommended)** — nobody's work is thrown away. Where your beat and a teammate's ended up with the same ID (this happens with beats made in earlier ASAPS versions, before new IDs got a random part), the teammate's keeps the ID and yours moves to a new one; your links follow it, so your part of the story stays connected. A beat you *both* edited is kept twice — the teammate's version, and yours marked **(your version)** — so you can compare, keep one, and delete the other. A beat renamed differently on each side (say, both your ASAPS versions shortened the same long copied-beat ID, each in its own way) keeps the teammate's ID, and your links follow it. A file that only one side has is kept; one you both deleted is removed. The small shared files (the project file, the cluster and character lists) are merged for you.
- **Keep My Changes** / **Accept Remote Changes** — take one side for every conflicted file (a file that side doesn't have is removed). The other side's changes in those files are lost, so use these only when you're sure.
- **Abort Merge** (or **Abort Rebase**) — undo the pull and go back to where you were.

After a **Pull (Rebase)** the dialog is called *Rebase Conflicts* and offers only **Keep My Changes**, **Accept Remote Changes** and **Abort Rebase** — Keep both works on a plain **Pull**.

Keep both settles beats and the project's lists. If something else is in conflict too (settings, theme, a character), the dialog says which files are left, and you choose for those.

ASAPS also catches a clash that Git doesn't report: two beats with the same ID in *different* files (for example your Dialog Tree `beat_42` and a teammate's Info Text `beat_42`). After a pull, ASAPS moves your one to a new ID, commits that, and tells you — before, the next save quietly dropped one of them.

<a id="beat-saved-twice"></a>
The opposite can happen too: the *same* beat saved twice under one ID, in two files — usually after a merge, or after a beat was moved to another cluster and the move was committed without the deletion of the old file. When you open such a project folder, ASAPS sorts it out: if the two copies are identical it keeps one (the one in the beat's cluster); if they differ, it keeps the other version as a separate beat, so you can compare them, keep one, and delete the other. A notice names the files involved. Your next save tidies the files — commit that in the VCS panel.

Merge conflicts in beats happen less often than you'd think: each beat is its own file, and new beats get unique IDs, so two people can work on different beats freely.

**"You are not currently on a branch."** Git says this when a pull with rebase stopped halfway, or when you're looking at a past version instead of your branch. ASAPS now handles both before it pulls: a rebase that stopped halfway opens the conflict dialog (finish or abort it), and otherwise ASAPS goes back to your branch first — keeping any commits you made in the meantime. If your unsaved or uncommitted changes are in the way, ASAPS asks you to commit or discard them first; if the commits made off the branch clash with it, the conflict dialog opens.

## Advisory Editing Locks

Even with per-beat files, two people editing the *same* beat at the same time will eventually conflict. ASAPS helps you avoid that by tracking who's currently editing what — **advisorily**, no actual locking:

- When you select a beat in the Inspector, ASAPS writes a small entry into `.asaps-editing.json` in the project root.
- That file rides along with normal commits/pushes/pulls. Because ASAPS rewrites it whenever you select a beat, it is almost always changed on your computer; **Pull**, switching branch and merging set your copy aside, bring in the other side, and then put your own locks back on top, so the lock file no longer gets in the way of a pull. (If a merge stops on a conflict, ASAPS leaves the file alone; your locks come back the next time you select a beat.)
- Collaborators see a **purple dot** on beats you're currently editing, and the Inspector banner says something like *"Alice is currently editing this beat"*.
- Locks expire automatically after **2 hours**, so a crashed app or forgotten session doesn't leave a permanent ghost lock.

Treat purple dots as a friendly "consider working on something else" hint rather than a hard barrier.

## Common Hiccups & How to Fix Them

### "I made changes but the VCS panel doesn't show anything to commit"

Open the **Pending Changes** tab. If your changes are there but unstaged, click **Stage All** (or the green check next to individual files), write a commit message, and click **Commit**. If they're already staged, just commit. If the panel really shows nothing, double-check you saved (Cmd/Ctrl+S) — Git only sees what's been written to disk.

### "Push rejected — the remote has commits I don't"

This means a collaborator pushed something while you were working. Switch to the **Incoming** tab, click **Pull** (or **Pull (Rebase)** if you prefer cleaner history), resolve any merge conflicts that pop up (a plain **Pull** offers **Keep both**, so nobody's work is lost), and then come back and **Push** again.

### "Pull refused: project.json would be overwritten by merge"

Older ASAPS versions rewrote `project.json` every time you opened or saved a project, just to update its timestamps — so Git saw a change on your computer and refused to pull over it. ASAPS no longer marks `project.json` as changed for that alone, and if an older version left such a timestamp-only change behind, the next **Pull** puts the file back automatically before pulling. Real changes to the project file (a new title, settings, clusters) are still yours to commit.

### "Pictures I didn't touch show up in Pending Changes"

They appear as modified, or as new copies whose names end in `_2`, `_3` or `_2_2`. Versions before v0.9.145 wrote all of a project folder's pictures again on the first save after opening it, and gave pictures that share a file name new numbered names. Since v0.9.145, pictures already in the folder are left alone.

To clean up: update ASAPS (**Help ▸ Check for Updates…**), then in **Pending Changes** discard those picture changes and the change to `assets/_manifest.json` (**Revert** for modified files, the delete button for the new copies; **Discard Untracked** removes every new file at once, so use it only when none of them is yours), and open the project folder again. Pictures you upload from now on get a name no other picture in the folder uses (a second `End.png` becomes `End_2.png`, or the next free number) and show up as new files to commit.

### "I can't switch to another branch"

It usually means uncommitted changes are in the way, or an earlier merge isn't finished. The notice ASAPS shows says which; see [Switching does nothing](#branch-switch-refused) for what to do.

### "My project is in iCloud / Dropbox / OneDrive — is that OK?"

It works, but synced folders sometimes interfere with Git in subtle ways (lock files, partial writes, two clients trying to apply the same changes). If you hit weird errors that don't make sense, try moving the project somewhere outside the synced folder — `~/Documents/GitHub/` is a popular choice. The version control history stays intact through GitHub, so moving the local copy is safe.

<a id="group-asaps-file"></a>
### "We all have the latest commit, but our projects look different"

The most common cause: the repository holds the story as one **`.asaps` file**. Two things go wrong:

- **ASAPS works on a copy.** Opening an `.asaps` file adds a copy of it to your project list, and that copy is what the project card opens. Pulling updates the file in your repository folder, but not your copy, so you keep seeing your own version.
- **Git can't merge an `.asaps` file.** It is a zip, so Git can only keep one whole version of it: whoever pushes last replaces everyone else's work.

**The fix is a project folder** — one file per beat, which Git merges for you:

1. One person opens the `.asaps` file from the repository folder in the desktop app — with **File → Open Project…**, **Open a file** in the start window, or a double-click (dragging it into the Project Browser skips this step). A dialog says *This file is in a Git repository*; choose **Make a project folder** (or **Just open a copy** to open it the old way). ASAPS creates the folder next to the file, named after the project, and opens it.
2. In the VCS panel, commit the new folder (and delete the old `.asaps` file from the repository), then push.
3. Everyone else pulls, then opens the **folder** with **File → Open Project Folder** — not the `.asaps` file. From now on: pull before you start, commit and push when you've done something.

New beats get an ID with a random part (like `beat_k3f9x2a1`), so two people adding beats at the same time never create the same one. Copying a beat — even a copy of a copy — gives it a fresh short ID too. (Earlier versions added a suffix to the ID with every copy, `beat_20_copy…_copy…`, until the file names were too long for Git to push. When you open such a project, ASAPS shortens those IDs once and tells you; commit the renamed files. Every computer shortens a given ID to the same new one, so it doesn't matter who opens the project first.)

A few habits keep group work smooth — and ASAPS helps with each:

- **Pull inside ASAPS.** The VCS panel's **Incoming** tab pulls and reloads the project in one go. If you pull with GitHub Desktop or the command line while the project is open, ASAPS notices: with nothing unsaved it loads the new version at once; with unsaved changes it pauses auto-save and asks — **Reload from disk** takes the new version, **Save** keeps yours (and replaces the new files) — unless the new version was saved by a newer ASAPS, see the next point.
- **Use the same ASAPS version.** Each save records which version of ASAPS made it. An older ASAPS **won't save, commit or push** a project that a newer one saved: opening it shows a notice, auto-save stays off, and **Save**, **Commit** and **Push** refuse with the same message. Update with **Help ▸ Check for Updates…**, then open the project again and carry on. Commit and Push also look at the version in your last commit and on the shared branch (as of your last pull or fetch), so a teammate's newer push stops an outdated copy from overwriting their work. Without this, an older version could rewrite or drop what the newer one saved — in a group that showed up as beats changed or deleted that nobody touched (for example "then" lines in a Dialog Tree turning into empty player replies).
- **Don't commit what you didn't change.** If the VCS panel lists beats as changed or deleted that you never touched, find out why (often one of the two points above) before you commit.

**Already have several versions that drifted apart?** Pick the one with the most work and make it the project folder (steps above). Then open **Open → Merge Story (.asaps)** and bring in each other version as [another version of this story](#merge-versions): shared beats stay once, new beats come in, and beats that differ are marked for you to decide.

<a id="update-from-copy"></a>
**Left GitHub and passed copies around? Bring the latest copy back.** If your group stopped using GitHub and sent `.asaps` files to each other instead, you don't need a new repository to go back:

1. Everyone updates to the same, newest ASAPS.
2. One person opens the group's project **folder** (the one that is on GitHub) and pulls in the VCS panel.
3. **Open → Update from a copy (.asaps)…** and choose the latest copy. The dialog lists the beats the copy adds, changes and removes, and how many pictures and sounds the folder already has (those aren't copied a second time). Read the list of removed beats carefully: a beat someone wrote only in *their* copy isn't in this one.
4. **Update this folder.** The project keeps its name and its Git history; the copy's story is now in the folder.
5. Look through **Pending Changes**, then commit ("Back from copies: V13") and push. It's an ordinary push: no new repository, no force push.

From then on everyone pulls, works and pushes again. If a teammate has work in another copy, bring it in with **Open → Merge Story (.asaps)** as [another version of this story](#merge-versions) before you commit.

### "ASAPS says the project has unresolved Git merge conflicts"

When two people change the same file, Git marks the clash inside the file with lines like `<<<<<<< HEAD`, `=======` and `>>>>>>> …`, and waits for you to choose. If those lines get committed, the files can no longer be read. ASAPS then refuses to open the project and lists the files — on purpose: opening and saving it would lose beats.

To fix it, open each file the notice lists in GitHub Desktop or a text editor. Between `<<<<<<<` and `=======` is one side, between `=======` and `>>>>>>>` the other: keep the side you want and delete the three marker lines. Commit, then open the project again. If you're unsure which side holds whose work, keep a copy of both texts first.

### "I cloned a repo but the assets are missing"

If the repo was created on a system with **Git LFS** enabled, the asset binaries may be stored as LFS pointers rather than real files. ASAPS explicitly disables LFS, so cloning an LFS-tracked repo will give you placeholder pointer files instead of the actual images/audio. Workaround: have the original author do a one-time `git lfs migrate import --everything` + `git push --force` to convert the binaries back to plain blobs. This is rare in practice — newer ASAPS projects don't use LFS at all.

If the pictures, sounds and fonts only appear after you open the cloned folder a *second* time, you're on a version older than v0.9.143: it registered a fresh clone's assets too late on the first open. Update ASAPS; since v0.9.143 they show up the first time.

<a id="vcs-not-supported"></a>
## What's Not (Yet) Supported

A few Git features that authors sometimes look for and don't find:

- **SSH-based remotes** — ASAPS uses HTTPS through `gh`'s credential helper. Repos with `git@github.com:...` URLs aren't directly supported; convert to the `https://github.com/...` form.
- **Multi-remote setups** — ASAPS assumes a single `origin`. If you've added other remotes manually, they won't appear in the UI but they won't break anything either.
- **Git LFS** — explicitly disabled. Asset binaries are committed as plain Git blobs.
- **GitLab, Bitbucket, self-hosted Git** — only GitHub is wired into the onboarding flow. You can manually `git init` and add a non-GitHub remote in a terminal, but the in-app authentication and "create repo" flows are GitHub-specific.

If any of these are blocking you, file an issue on the ASAPS repo — these are the features most likely to land first as the version-control story matures.

---

# Part 10: Search, Translation & Productivity

## Undo & Redo

ASAPS Modern maintains a full undo/redo history for beat operations:

- **Ctrl/Cmd+Z** - Undo the last operation
- **Ctrl/Cmd+Shift+Z** - Redo
- The **History dropdown** (next to undo/redo buttons) shows recent operations

Supported operations: edit beat properties and parameters (every Inspector field), add beats, delete beats, move beats, links drawn in the flowchart, text edited in the Script view, an Update from Markdown (one step for the whole file), Change type…, Visual Editor layout changes, and changes applied from the review banner or the Co-Designer, and changes to the story's [Items](#project-items). The undo history lasts while the project is open (also through a Layout Mode switch, which is one step); opening another project starts it empty, so Undo never reaches into a project you've left.

<a id="find-and-change"></a>
## Find & Change

One panel for every bulk edit. Click **Find & Change** in the header (or press **Ctrl/Cmd+F**) and a panel docks on the right with two tabs:

![Find & Change docked on the right — 24 matches for "Brandt" across beat text, button labels, names, and dialog speakers, each match highlighted](images/66-find-change.png)

- **Find** — search and replace, no AI involved. Opens with **Ctrl/Cmd+F**.
- **Change with AI** — describe the change in plain language and let the AI apply it across the project. Opens directly with **Ctrl/Cmd+Shift+F** (also **Tools → Change with AI**).

Both tabs keep their state when you close and reopen the panel — a search you were in the middle of, or an AI conversation in progress, is still there.

With **Show AI features** switched off in App Preferences, the panel is called **Find & Replace** and has only the Find tab (see [Working without AI](#working-without-ai)).

### Find

**Features:**
- Search across beat names, text content, dialog choices, and properties; narrow it with the **Beats / Characters / Assets / Metadata** checkboxes
- **Case sensitive**, **Whole word**, and **Regular expression** options
- Results grouped by beat with context preview; click a result to select that beat in the canvas
- Expand **Replace**, type the replacement, tick the matches you want, and press **Replace Selected (N)**. Replace writes into beats only — results from characters, assets, or metadata are shown for finding, not replacing

**Use Cases:**
- Rename a character across all dialog
- Find all beats mentioning a specific location
- Replace placeholder text throughout the story

### Change with AI

Type an instruction such as *"Change 'Prince' to 'Princess' with correct pronouns"* or *"Change blacksmith to jeweler and adapt context"* and the AI rewrites the affected text everywhere, adapting related terms (forge → workshop) rather than doing a blind replace. Simple structural commands — *"Set all transitions to fade 500ms"*, *"Set all backgrounds to forest.jpg"*, *"Set all button sounds to 'Soft Click'"*, *"Remove all meters from dialog beats"* — run without AI at all; the **Examples** fold-out marks these with ⚡. A **History** fold-out keeps your recent commands.

Every change goes through the normal undo history, so **Ctrl/Cmd+Z** takes a bulk edit back in one step.

## Multi-Language Translation

Create localized versions of your story with AI-assisted translation:

1. Click the **language selector** (top right, shows "Source (English)")
2. Add target languages
3. Switch to a target language to enter translations

**How Translation Mode Works:**
- The Inspector shows translatable fields with the source text as reference
- The **Visual Editor** shows the beat in the chosen language, in both layout modes, as players of that language will see it (the element list in its left panel still shows the source)
- The **Script** tab lists every text in the chosen language, with the source under each line. What you write there goes into the translation, never the source. A text the translation doesn't have yet shows its source and can't be edited there. **Save as Markdown** saves the translated text; **Update from Markdown** works on the source only, so switch back to **Source** to read a file back
- AI can auto-translate all strings for a beat or the entire project
- Translations are stored alongside the story data
- **Staleness detection** highlights translations that may be outdated when the source text changes

**Everything the player sees translates (v0.9.71+).** Translation coverage isn't limited to your authored beat text — since v0.9.71 *all* player-facing text follows the active language, in the Preview Window and in exports alike. That includes the pieces that used to be easy to miss: the inventory HUD title and hints, the AI loading messages ("Thinking…", "…is getting ready to speak"), runtime UI chrome like Continue/Play Again/Credits fallbacks and input placeholders, Multi Choice choice labels, the words on a [Free Layout](#free-layout)'s text boxes and buttons, the words on a character's [Mood HUD](#mood-hud--show-a-characters-mood-on-stage) (*excited / calm / sad / happy* and the mood label), and an AI Conversation's scripted opening line. A translation made before v0.9.159 lists the mood words as new, untranslated strings until you translate them. One deliberate exception: the Input Image beat's **AI Analysis Prompt** stays in the source language, because it's an instruction to the AI rather than player-facing text.

**Linked characters stay linked (v0.9.110).** When an AI Dialog Tree's **NPC Character** is a defined character, it isn't offered for translation: it's a link, not text, and translating it would turn it into a plain name (and cut the character's description off from the AI). The character's name is translated once, through its [display-name translations](#character-name-translations). A free-text NPC name is still translated like any other text.

**VCS-Aware:** Translations persist through git operations (push, pull, merge) and are saved in the directory project format.

## The Tools Menu

Bulk operations accessible from the **Tools** dropdown in the header:

- **App Preferences…** - Settings for this computer: [light or dark](#dark-mode), a [reading font](#reading-font) for the builder, AI and voice providers, keys, updates, Claude Desktop, and the [Show AI features / Beat suggestions](#working-without-ai) switches
- **User Guide** - Opens this guide in your browser
- **Change with AI** - Opens the Change tab of [Find & Change](#find-and-change) (also Ctrl/Cmd+Shift+F; hidden when Show AI features is off)
- **Merge DialogTrees** - Combine multiple DialogTree beats into a nested conversation
- **Recently deleted beats…** - Bring back beats deleted in the last 30 days (see [Recently deleted beats](#recently-deleted-beats))

The **Auto-Arrange** button is available directly on the flowchart canvas (bottom-left controls). The **Debug** button in the header provides reachability analysis, path analysis, and logic validation.

## Desktop App Features

The ASAPS Desktop app (built with Electron) runs on macOS and Windows, and as a beta on 64-bit Linux (AppImage or .deb). It provides additional capabilities:

- **Directory projects** - Stories saved as folders of JSON files (better for version control)
- **Native file dialogs** - Save/open using OS file picker
- **Git integration** - Full VCS support (see Part 9)
- **Local file access** - Direct read/write without browser limitations
- **Two kinds of settings** - **Project Settings** (⌘, or the Project Settings button) holds everything saved with the project — stage size, fonts, colors, HUDs, whether an exported player reads text aloud — so everyone who opens or exports it gets the same result. **App Preferences** (Tools → App Preferences…, or ⌘⌥, in the app menu) holds what belongs to this computer: light or dark [appearance](#dark-mode), the builder's [reading font](#reading-font), AI, voice and speech-input providers with their keys, the Brave web-search key, automatic updates, the Claude Desktop (MCP) integration, and whether the AI features and beat suggestions are shown at all.
- **Updates and quitting** - **Help → Check for Updates…** looks for a newer version; when there is none, it says *You are already running the latest version* and names the version you have. When an update has downloaded, ASAPS offers **Restart Now** or **Later**. Restarting — like quitting — first finishes saving your open project, so nothing in flight is lost. In the rare case something still can't be saved, ASAPS asks before going on: *"Some changes could not be saved."* Choose **Restart and install** (or **Close anyway** when you're just quitting) to go ahead without those changes, or **Cancel** to keep working and save first — a postponed update installs the next time you quit.
- **Report a bug** - **Help → Report a Bug…** opens a bug report on GitHub in your browser with the app version, build number, operating system and runtime already filled in. You describe what happened and submit it there; nothing is sent until you do, and no project content is included. **Help → Known Issues** lists the open bug reports.
- **When a link won't open** - Help → Documentation, Report a Bug…, Known Issues, the **Open Releases Page** button (offered when an update can't download), and other web links you click in ASAPS all open in your web browser. If your computer declines to open one (usually because no default browser is set), ASAPS shows **Couldn't open your browser** with the address and a **Copy Link** button, so you can paste it into any browser yourself. If it keeps happening on Windows, set a default browser under **Settings › Apps › Default apps**, and make sure you're not running ASAPS as administrator.

---

# Appendix A: Beat Reference

Quick reference for all beat types.

## Visible Beats

| Beat | Purpose | Key Settings |
|------|---------|--------------|
| Title Screen | Story opening | title, subtitle, author, button text |
| Info Text | Narration | text, button text, textVariations (optional array for random selection) |
| Explanation | Label the on-screen HUDs | text, button text, per-HUD callout captions (timer, countdown, counters, inventory, mood — blank uses built-in wording); only draws callouts for HUDs actually on screen |
| Dialog Tree | Choices | prompt, choices (each with text, target, conditions, effects), per-line speakers, *Then another character speaks* (several characters before the player answers; each line can have conditions and effects, with alternatives checked in order), NPC auto-exit target (with a Continue button), lines without a reply move on (when the player clicks Continue / by themselves after reading time; unset = by themselves in chat layouts), players can skip ahead (on/off, only when lines move on by themselves), presentation mode (follows the layout template), chat avatars and NPC response delay (chat layouts, 1.5 s by default), chat window (chat layouts: placed in the Visual Editor), layout template (responsive), markVisited, effectsOncePerChoice |
| Multi Choice | One question, several buttons | question, speaker, choices (each with text, target, conditions, effects), choiceDelay, layout template and per-choice pins (responsive), markVisited, effectsOncePerChoice |
| Choose Your Character | Pick who to be (or who comes along) | role, question, choices (each with character, label, description, picture, target, conditions, effects), show options as (buttons / pictures with names / pictures only), choiceDelay, layout template (responsive), markVisited, effectsOncePerChoice |
| Movement Choice | Navigation | description, destinations (each with target, conditions, effects), markVisited, effectsOncePerChoice |
| Pick Prop | Item selection | prompt, props (each with target, conditions, effects), display mode, markVisited, effectsOncePerChoice |
| Free Layout | A screen laid out by hand | text boxes, buttons, props and characters placed in the Visual Editor (words typed on the elements; pictures/characters can be *Clickable — works as a button*; each button's Click Sound), Buttons in Properties (each with leads to, Show only if… conditions, effects), Next (click anywhere) target (used only with no buttons and no timer), auto-advance (default target, delay, countdown), markVisited, effectsOncePerChoice, explainHuds; fixed: drawn as placed and scaled; responsive: places and sizes kept as shares of the stage, words resize |
| Duration Screen | Timed display | text, duration, show timer, textVariations (optional) |
| Video Beat | Video playback | video asset, autoplay, controls, skip, captions (cue rows: start/end/text, auto-translated into per-language subtitles), captionsEnabled, videoTranslations (per-language video override) |
| Input Text | Text entry | prompt, placeholder, validation, save target |
| Input Image | Photo submission + AI vision analysis | prompt, analysisPrompt (AI instruction, stays in source language), saveTo, imageSource (camera/upload/both), buttonText, cancelButtonText, fallbackValue (stored on skip/failure/timeout), timeout, speaker |
| Keypad | Numeric input | prompt, layout (phone/numeric/pin), correct code, max attempts, min/max digits, mask input, save to |
| QR Scan | Real-world QR code scan | prompt, saveTo, interpretAsapsUri, facing (rear/front), matchPatterns (regex), helperText, cancelButtonText, speaker (also: built-in `asaps://` QR generator panel) |
| Web View | Embed external URL | url, prompt, exitUrlPattern (regex), passContext (variable names to inject as URL hash), saveTo (from postMessage), doneButtonText, speaker |
| AR Scene | AR with image-marker tracking | prompt, trackingMode (marker), markerAssetId (`.mind` file), anchors[] (id, label, assetId, offsetX/Y, scale, onTap as beat id or `asaps://` URI), cancelButtonText, fallbackTarget, speaker |
| Hyper Text | Clickable text | text, links (select a word → Create Link → target beat; optional per-link colour/underline), allow multiple clicks; links default to a theme colour that reads against the background |
| 360 Panorama | Panoramic view | panorama image, hotspots (pitch/yaw), starting orientation, field of view |
| GPS Location | Map + geofenced locations | mode (display / trigger-on-arrival / trigger-on-departure), location entries (name, lat/lng, radius, target, effects), radius (m), instructional text, button/skip text, timeout, map style, show player marker; entries also support a project-file-level `pointName` binding to a Set GPS Location point set |
| Indoor Location | Floor plan + beacon zones | mode (display / trigger-on-arrival / trigger-on-departure), target beacon UUID (from Project Settings ▸ Location & AR ▸ Indoor venue), radius (m), instructional text, button/skip text, timeout |
| End Screen | Story ending | message, show restart, **Restart leads to** (required while Restart is shown; drawn as a dashed teal ↺ Restart link), show credits, reset (with granular sub-options: variables, counters, inventory, timers, fictional time, visited tracking, history; anything marked *Keep across restarts* survives), restart text, credits text, credits page title, credits page body, credits close text |
| Online Content | Live web data | mode (API/AI), query, template |

## Logic Beats

| Beat | Purpose | Key Settings |
|------|---------|--------------|
| Set Variable/Counter | Change state | variable name, value (true/false, or `=`-prefixed arithmetic expression), counter operations, or fictional time |
| Set GPS Location | Write a named GPS point set into story state | mode (capture / explicit / scatter / preset), point set name, point radius (m), lat/lng, fallback lat/lng, scatter: count + radius + center source + placement (uniform / walkable via OpenStreetMap), preset: map point curator |
| Condition Check | Branching | condition type (counter, counterCompare, timer, inventory, variable, fictionalTime, visitedBeat, mood, emotion, trait, sentiment, goal, characterVariant, roleHolder, gpsProximity, indoorProximity, permissionGranted), per-type fields, true target, false target; optional **More conditions** with **all (AND)** / **any (OR)**. (Per-beat *Requirements* — see [Per-Beat Requirements](#condition-beats) — offer the `visitedBeat` check too.) |
| Random Target | Randomization | branches, each with target, weight (0 = never; % of playthroughs shown) and optional effects that run when that branch is drawn |
| Set Timer | Timed events | timer name, duration, expiration target |
| Inventory Management | Item management | action (add/remove/transfer), item (picked from the items the story knows, or + New item...; a near-duplicate name gets a hint), quantity, character, item picture |
| Update Affect | Mood / sentiment / emotion drift, bookmarks, reflections, goal & variant flips | `effects[]` — multi-row Effect array, same shape and editor as a choice's effects (templates, palette auto-complete, live summary, bookmark snapshots). Legacy single-row fields still load and run for older projects. |

## AI Runtime Beats

| Beat | Purpose | Key Settings |
|------|---------|--------------|
| AI Info Text | Dynamic narrative text | prompt, fallbackText, buttonText, includeVariables, includeInventory, includeHistory, maxSentences |
| AI Duration Screen | Dynamic timed text | prompt, fallbackText, wordsPerMinute, minDuration, maxDuration, context options |
| AI Condition | AI branching | prompt, categories, fallback |
| AI Dialog Tree | AI pre-generated conversation | scenario, npcName, npcPersonality, exitTargets (with npcExitMessage), maxTurns, replyLength (short / medium / none), maxChoicesPerTurn (1–4), presentationMode, showAvatars, systemInstructions, prefetch support |
| AI Conversation | Real-time AI conversation | presentation (chat / dialog — set in the Visual Editor's Conversation Settings), scenario, npcName, npcPersonality, directions (trigger + action), maxTurns, replyLength (short / medium / none), fallbackExitTarget, enableVoiceInput, openingLine |
| AI Summary | Journey recap | style, length, include options, show restart + **Restart at** (beat picker; required while Restart is shown), reset options, credits; *Continue to* link only for a mid-story checkpoint |

---

# Appendix B: Keyboard Shortcuts

| Shortcut | Action |
|----------|--------|
| Ctrl/Cmd + S | Save project |
| Ctrl/Cmd + Z | Undo |
| Ctrl/Cmd + Shift + Z | Redo |
| Ctrl/Cmd + F | Find & Change (Find tab) |
| Ctrl/Cmd + Shift + F | Find & Change (Change with AI tab) |
| Ctrl/Cmd + Shift + P | Open Preview window |
| Space | Pause / resume (in preview) |
| Ctrl/Cmd + I | Show or hide the inventory panels set to show on demand (in preview and in exported stories) |
| Delete | Delete selected beat (or all selected beats in the flowchart) |
| Escape | Deselect / Close panel |
| Shift + drag | Draw a selection box around beats (flowchart) |
| Ctrl/Cmd + Click | Add a beat to the selection, or take it out (flowchart) |
| Ctrl/Cmd + C / V | Copy the selected beats / paste them in the middle of the flowchart; links between the copied beats come along |
| Ctrl/Cmd + D | Duplicate the selected beats (flowchart) |
| Drag from a beat's right-edge dot | Draw a link to the beat you drop on (flowchart); in the "which one?" menu, arrow keys + Enter pick, Escape cancels. Dropped on empty space, a menu offers a new beat or a beat by name: arrow keys move, → or Enter opens the beat types, ← or Escape closes them, Escape cancels |
| Typing on a beat picker | Opens its search; arrow keys move, Enter picks, Escape closes |
| Escape (Script view) | Put back the text of the field you're editing |
| Shift + Click | Multi-select elements (Visual Editor) |

---

# Appendix C: Glossary

**ASML** - Advanced Stories Markup Language. The language for storing narrative systems: **ASML 2.0** is the native JSON serialization inside every project zip; **ASML 1.0** is the original XML, still importable but frozen for export.

**Beat** - A potential moment in your narrative system. The atomic unit of IDN.

**Character** - An entity in your system with potential states (looks), stats, and inventory.

**Cluster** - A group of beats organized together, either for tidiness or to represent a location.

**Connection** - A link between beats defining possible transitions in the experience.

**Co-Designer** - The AI design partner for an existing story (**AI → Design with Co-Designer**). It discusses the open project with you and proposes concrete, individually selectable changes — text, choices, wiring (effects, visibility conditions, entry gates, link and random-branch effects), a beat's own look, new beats, side-by-side new versions of a beat, characters — which you apply, each undoable. See [Refine Your Story with the Co-Designer](#co-designer).

**Restart Link** - The link from an End Screen's or AI Summary's *Play Again* button to the beat where a replay begins. Drawn in the flowchart as a dashed teal **↺ Restart** arrow; required while the Restart button is shown.

**Playthrough** - The built-in count of runs: 1 on the first, +1 on every Restart from an ending. Read it as `${playthrough}` or in a condition.

**Keep across restarts** - A mark on a story variable, a character counter or a character's chosen variant that lets it survive an ending's Restart while everything else is reset.

**Show HUD (HUD reveal)** - A per-character setting that decides when the character's HUDs (meters, mood pad, inventory) appear: when the character first appears (default), from the start, or once a variant is chosen. See [When the HUD appears](#hud-reveal).

**Counter** - A numeric quantity scoped to a character (gold, health, reputation). Either *authored* — you move it with effects — or *bound*, reading a feeling instead. See [Counters that read affect](#counter-binding).

**Bound counter (derived counter)** - A counter whose value is not stored but read live from a character's sentiment, emotion level, or mood. It renders as an ordinary meter but is read-only: write surfaces disable it with the reason, while conditions read it normally.

**Counter band** - A named range on a counter — a threshold plus a phrase — rendered instead of the number when the counter's value format is set to *words*. `−60 → "wary"`, `20 → "trusting"`. Player-facing, so band labels translate.

**Meter Frame** - The HUD panel that draws a character's visible counters as bars, docked either beside the character or in a screen corner. Carries a header with the character's name and colour dot.

**Flowchart** - The visual graph showing beats and their connections.

**Free Layout** - A visible beat laid out by hand in the Visual Editor: text boxes, buttons, pictures and characters placed anywhere on the stage, with the words typed on the elements. Buttons (and pictures or characters marked *Clickable*) lead on like choices. See [Free Layout](#free-layout).

**Hotspot** - An invisible clickable area on the visual stage.

**IDN** - Interactive Digital Narrative. A narrative expression implemented as a dynamic computational system that changes due to input from interactors.

**Inspector** - The panel showing properties of the selected element.

**Items (the story's)** - The project-wide list of items under Characters ▸ Items: each item once, with the name beats and conditions use, the name and picture players see, a description, category and stacking. Item pickers offer these first. See [The Story's Items](#project-items).

**Instantiation** - What happens when an interactor engages with a protostory—a specific narrative emerges from the possibilities.

**Interactor** - The participant who engages with an IDN. Not a passive reader or viewer, but an active participant whose choices shape the experience.

**Logic Beat** - A beat that processes behind the scenes without displaying to the interactor.

**Narrative System Builder** - The creator of an IDN. Unlike traditional authors who produce fixed artifacts, system builders create dynamic systems containing multiple potential narratives.

**Protostory** - The narrative system you create—containing all the potential narratives that could emerge through interaction. Distinguished from a fixed "story."

**State** - The collective memory of your system: variables, counters, inventory, history.

**System Builder** - See "Narrative System Builder."

**Variable** - A named value (true/false, number or text) that tracks conditions (hasKey, metWizard). Starts at the value set under **Starts as** in [Story Data ▸ Variables](#story-data).

**Story Data** - The window (toolbar button beside Characters) that lists the story's variables and counters, each with the beats that set it, test it and show it. Variables are added and edited there. See [Story Data](#story-data).

**Visible Beat** - A beat that displays content to the interactor.

**Visual Editor** - The WYSIWYG interface for designing beat appearances.

**AI Conversation** - A beat type that enables real-time, free-form AI-powered conversations steered by author-defined directions.

**Conversation Direction** - A trigger + action rule that steers an AI Conversation. Triggers detect what the player says; actions control how the AI responds or where the story goes next.

**Choice Effects** - Variable, counter, inventory, or affect changes (nudge mood, fire emotion, add sentiment, set goal status, set character variant, add reflection) that trigger immediately when a dialog or movement choice is selected. Authored in the **Effects:** section of any choice via the **+ Add Effect** button or, for affect-stack bundles, the **+ apply template…** dropdown. See [Easier authoring: labels, palette suggestions, templates, and a live summary](#effects-easier-authoring).

**Effect Template** - A preset, intent-shaped bundle of affect-stack effects (mood, emotion, sentiment, reflection, counter changes) that the choice editor appends in one click. Eight defaults ship: *Empathetic — full support*, *Empathetic — partial / well-meaning*, *Pushy / dismissive*, *Silent / felt-abandoned*, *Boundary respecting*, *Validating / "I see you"*, *Defensive overreach*, *Quiet recovery*. Templates infer the target character from existing rows and only emit counter increments for counters that exist in the project.

**Condition Template** - A preset, intent-shaped condition shape (type, character, operator, value, baseline, plus per-type fields like sentiment target or emotion name) that the Inspector seeds in one click. 28 defaults ship across six categories (Mood, Emotion, Sentiment, Trait, Goal, Active variant); most categories ship in two flavours — threshold *(now)* and delta-from-initial *(since start)*. Available in both the Condition Beat editor and per-beat requirement cards. See [Condition templates](#condition-templates).

**Baseline (condition)** - The reference point a Mood / Emotion / Sentiment condition compares against. Three modes: **literal** (compare the slot's current value to a fixed threshold), **delta from initial** (compare the slot's current value to the value at story-start or first-touch — robust to off-neutral seeds), **delta from a named bookmark** (compare against a snapshot recorded earlier with the *Bookmark Affect State* effect). Set via the **Compared to** picker on the condition form. See [Baseline-relative comparisons](#baseline-relative-comparisons).

**Initial value (affect)** - The mood / emotion / sentiment value the runtime captures the first time a condition with `baseline: 'initial'` reads the slot, or — for characters with authored seeds — at story-start. Used as the reference point for *delta from initial* baselines, so a character seeded with valence `-0.3` reads `initial = -0.3` rather than `0`, and *"valence has improved by 0.3"* fires when current valence reaches `0.0`.

**Bookmark / Affect bookmark** - An author-named snapshot of mood / emotion / sentiment state taken at a specific point in the story via the *Bookmark Affect State* effect. Conditions reference it by name through the *delta from a named bookmark* baseline mode — `delta vs. "reunion-scene"`. Bookmarks can scope to all characters or to a single target. See [Bookmark Affect State (effect)](#bookmark-affect-state-effect).

**Affect Summary** - The small italic blue-tinted block (prefixed with `→`) shown below the effect rows in the Choice Effects editor. Synthesises the cumulative effect of the choice in plain language ("Alex: feels happier; joy spikes; trust toward the player grows (+0.50) · +2 supportScore"), updating live as the author tweaks values. Hidden when no effects or every delta is below noise.

**Earned option** - A choice, destination, or prop with a *Show only if…* condition, so it appears only once the story state allows it (a visited beat, an item held, a variable or counter value, or a character's feeling toward someone). The alternative to duplicating a whole menu with and without the option. See [Earned options](#conditional-choices).

**Effects fire only on first pick** - Per-beat checkbox (`effectsOncePerChoice`) on Dialog Tree, Multi Choice, Movement Choice, Pick Prop, and Free Layout: choices stay selectable on revisits, but their effects apply only the first time. The re-readable-but-once-scored middle ground between a plain repeatable choice and *Block and dim visited choices*. See [What happens on a second visit?](#revisit-policy).

**Compact HUD strip** - On phone-sized stages, the slim tap-to-expand bar each corner's screen-docked HUDs fold into (initials + micro-bar per metered character, item counts, mood tokens). Controlled by **Project Settings ▸ Screen panels ▸ Compact HUD on phones** (Auto / Always / Never). See [On phones — the compact HUD strip](#counter-binding).

**Model for in-story AI** - Optional second model in AI settings, used only while a story plays (AI Dialog Tree, AI Conversation, AI Condition) in the Preview Window and exported players; authoring tools keep the main model. See [Which Model for Which Job?](#which-model-for-which-job).

**Personality Archetype** - One of ten research-grounded Big Five presets (Balanced, Narcissist, Anxious introvert, Conscientious leader, Free spirit, Recluse, Hothead, Peacekeeper, Stoic, Trickster) that can be loaded onto a character to seed traits and, in some cases, self-directed sentiments.

**Big Five** - The five static personality traits (Openness, Conscientiousness, Extraversion, Agreeableness, Neuroticism) authored on a character in `[0, 1]`. Modulates emotion deltas at runtime; never gates choices on its own.

**Mood (Valence, Arousal)** - A character's two-dimensional affect, plotted on Russell's circumplex. Valence runs sad ↔ happy; arousal runs calm ↔ excited. Both axes are continuous in `[-1, 1]`.

**Mood Pad** - The 2D interactive disc used to set a character's initial mood. Available in the Affect tab (large) and as a runtime HUD overlay (small).

**Sentiment** - A directed feeling — a (holder, target, emotion, strength) tuple. *Trust toward player +0.5*, *fear toward wolf +0.7*. Self-directed sentiments (where holder = target) render as *self-shame*, *self-pride*, etc.

**Emotion Palette** - The project-wide list of emotions characters can feel. Defaults to the Ekman 6 (joy, anger, fear, sadness, surprise, disgust) plus pride, shame, and interest. Each emotion has valence and arousal weights and a decay rate.

**Goal** - An authored objective on a character (id, name, optional description, optional priority). The runtime tracks status; goals flipped to `met` or `failed` auto-fire pride/joy or shame/sadness scaled by priority (GAMYGDALA-style).

**Variant** - An alternate persona overlay on a character that shares the character's stable id but carries its own personality, mood, sentiments, dossier policy, portrait, and (optional) display name. Switched at runtime via the `setCharacterVariant` effect, or drawn at random each playthrough when the character's story-start policy is *Pick randomly each playthrough*.

**Variant Selection Policy** - The per-character "At story start" setting (shown when a character has 2+ variants): *Use default variant* starts with the persona marked default (the base character or one of its variants); *Pick randomly each playthrough* draws a fresh variant on every story start and preview restart. An authored `setCharacterVariant` effect always overrides the policy.

**Role (cast role)** - A part in the story — *the player*, *the confidant* — that one of several characters plays, decided in the story (Choose Your Character beat or a Cast Role effect), drawn at random, or fixed. Defined in [Characters ▸ Roles](#roles); referenced as `@confidant` in character pickers and `${@confidant.name}` / `${@confidant.they}` in text. Counters and feelings stay with each character, not with the role.

**Interpersonal Stance / Stance Pad** - A character's or variant's way of meeting other people, plotted on a 2D "Leary's Rose" pad: warmth (cold ↔ warm) × dominance (submissive ↔ dominant), with corner labels *hostile*, *leading*, *withdrawn*, *cooperative*. The pad is a lens on Big Five extraversion and agreeableness — dragging the dot updates both. Appears on the base Personality card, on each variant card, and on the AI character helper's preview cards.

**Project Template (.asapst)** - A project exported as a distributable template (like Word's `.dotx`). Importing or double-clicking one always instantiates a fresh copy as a new project; the template file itself is never edited. Bundled templates appear in the template gallery and the Project Browser's template row.

**Dossier Policy** - How the LLM sees a character in AI beats. *Mode A (re-anchor)* rebuilds the dossier from structured state every turn. *Mode B (accumulate reflections)* appends short narrative notes the character has made about themselves over the session.

**Reflection** - A short narrative note in a character's voice, paired with a salience score in `[0, 1]`, appended to a Mode B character's memory. Seeded via the `addReflection` choice effect or the runtime API.

**Mood HUD** - An optional small 2D mood-pad overlay that mounts on the running stage to show a character's mood updating in real time during play.

**NPC Auto-Exit** - A Dialog Tree feature where a dialog node automatically advances to a target beat after the NPC speaks, without showing choices to the player.

**Script View** - The canvas tab that shows all of a story's text on one page in reading order, editable in place, and can save it as Markdown and read edits back. See [Script View](#script-view).

**Session Timeline** - An automatic log of significant events during story playback, including beat transitions, player choices, AI outputs, and branching decisions.

**Markdown-Lite** - Lightweight text formatting supported in text boxes and choice buttons: `**bold**`, `*italic*`, `~~strikethrough~~`, `==highlight==`, line breaks, and backslash escapes (`\*` shows an asterisk).

**Layout Mode** - Project-level setting (v0.9.59+) that decides whether the project uses *Responsive layout* (slot/spatial flow, reflows to any viewport, default for new projects) or *Fixed canvas* (pixel positions on your project's canvas, 1024×768 by default — the historical ASAPS behaviour). Set in the New Project wizard or **Project Settings ▸ Project ▸ Layout Mode**; the colored pill in the header reflects the active mode. Switching modes on an existing project runs a one-shot migrator with a preview.

**Orientation Policy** - Project-level setting (v0.9.59+) that constrains responsive projects to *Flexible*, *Landscape only*, or *Portrait only*. Locking shows a "rotate your device" overlay when the player holds the device the wrong way; layout stays width-responsive either way. Only meaningful for Responsive-layout projects; collapses to a non-choice when Layout Mode is Fixed canvas.

**Asset Variant** - Optional override on an image asset (v0.9.59+) that swaps in an alternate image when the viewport matches given orientation and/or device-class constraints (iOS asset-catalog style scoring). Authored in the Asset Manager's image-details panel; resolved at render time by `SpatialFlowView`. Falls back to the base asset when no variant matches.

**Hotspot Portrait Override** - Optional second rect on a spatial hotspot (v0.9.59+) that the runtime uses when the stage is portrait-oriented. Authored by switching the Visual Editor preview to a portrait viewport preset and dragging the hotspot — drags in portrait mode write to `hotspot.portrait`, drags in landscape write the canonical rect. Falls back to landscape values when no portrait override exists.

**Action Slot Button Pin** - Per-button override that lifts one action-slot button (*Continue*, *Restart*, *Credits*, or a Multi Choice choice) out of the shared row and pins it to one of five stage spots (or back into the row). Authored from the **Pin** row of the button in the Elements panel's **Action slot** group; each pinned button gets its own gap slider.

**asaps:// URI** - The URI scheme ASAPS uses to encode story-level intent in any string-carrying channel — QR codes, AR anchor targets, deep links, postMessage payloads. Grammar: `asaps://beat/<id>`, `asaps://variable/<name>/<value>`, `asaps://inventory/add/<item>`, `asaps://inventory/remove/<item>`, `asaps://event/<name>`. See [The asaps:// URI Scheme](#asaps-uri-scheme).

**QR Scan Beat** - Visible beat that opens the device camera and waits for the player to scan a QR code. If the code is an `asaps://` URI and *Interpret asaps:// URIs* is on, the URI is applied directly; otherwise the decoded string saves to a variable. The Inspector includes a built-in QR generator panel that composes `asaps://` URIs and renders printable PNGs.

**Web View Beat** - Visible beat that embeds an external URL via iframe (web/PW) or `<webview>` (Electron). Player exits via Done button, an auto-exit URL regex match, or a `postMessage({asaps:'result', value:...})` from the embedded page. Story variables can be injected into the URL as a hash fragment via the **Pass variables** field.

**AR Scene Beat** - Visible beat that runs an augmented-reality scene with image-marker tracking (via MindAR, lazy-loaded from CDN). The player aims the camera at a printed marker; tappable anchors attached to the marker route through their `onTap` value (a beat id or `asaps://` URI). Phase 1 supports image-marker tracking only; world / face tracking are reserved.

**GPS Point Set** - A named collection of geographic points written into story state by the *Set GPS Location* logic beat (captured, explicit, scattered, or author-curated on a map). A GPS Location beat entry can geofence the whole set by name at play time. Persists through save/resume.

**Mock Sensors Panel** - The **📍 Mock Sensors** overlay in the Preview window (bottom-right, shown when the project has location settings — a GPS origin, mock location, or indoor venue). Simulates GPS position (typed coordinates + walk-nudge buttons), device orientation, and — when venue beacons are configured — per-beacon distances via sliders, so location beats can be tested without leaving the desk.

**Verification Kit** - A small importable example project that exercises one device-facing beat end-to-end with explicit on-screen pass/fail stations. Kits ship for GPS, QR Scan, Web View, AR Scene, and Indoor Location in the `examples/` folder of the distribution.

**Project Browser** - The project list surface opened via **📁 Projects → Browse all projects…** (web build: in-editor modal; Electron: dedicated start window). Also auto-opens once on the first cold load of each browser/Electron session so authors can pick where to start before diving into the editor. Shows a *Currently editing* (modal) or *Last project* (start window) banner for the loaded project, a **Start a new project** row with four create paths (Empty project / Build from a prompt / Co-write with AI / Import), and the searchable / sortable list of every project saved on this machine. Cards are compact: title, dot-separated badges (beat count · layout mode · character count, with fields dropping out when empty and an italic "empty project" fallback for never-edited entries), optional description, modified date. Also accepts drag-and-drop `.asaps` zip imports anywhere on its surface, and dismisses on successful import.

**Speaker Portrait** - A small face/head image assigned to a character that appears in or above the text box during dialog. Configured in the Character Editor's Visual tab.

**STT (Speech-to-Text)** - Voice input that converts spoken words to text. Used in AI Conversation beats. Providers: Built-in (the browser's own recognition), Whisper (OpenAI's cloud service, which uses GPT Transcribe), Local Server, Vosk, and Whisper.cpp.

**TTS (Text-to-Speech)** - The system that reads story text aloud using synthesized voices. Providers: Built-in Voices (the browser's own), ElevenLabs, OpenAI TTS, Local TTS (Kokoro, Coqui, Piper, Chatterbox), and Custom Server.

**Fictional Time** - An in-story date/time value independent of real-world time. Used for day/night cycles, deadlines, and time-based branching.

**Timer HUD** - A heads-up display overlay showing either a real-time countdown or fictional time in a corner of the screen.

**VCS** - Version Control System. Git integration for tracking changes and collaborating.

**Waypoint** - A point along an animation path.

---

# Appendix D: FAQ

*Just getting started? [Common Hiccups](#common-hiccups) in Part 1 covers the questions people ask most in their first weeks.*

### How do I undo a mistake?
Press Ctrl/Cmd+Z or click the Undo button in the header. ASAPS Modern maintains full undo history.

### What's the maximum project size?
There's no hard limit, but very large projects (500+ beats) may perform slower. Use clusters to stay organized.

### Can I use copyrighted images/music?
Only if you have the rights! Use royalty-free assets or create your own. Several free asset libraries exist online.

### My audio/video won't play. Why?
Check file format compatibility. MP3 and MP4 have the broadest support. Also verify the asset is properly linked.

### How do I back up my work?
Use **Export → Project file (.asaps)** now and then. The file holds everything: beats, characters, assets and settings. Open it with **Open → Open Project File…** to get the project back. (Desktop projects also live as folders on disk, and [version control](#part-9-version-control--collaboration) keeps a full history.)

### Can I import from Twine?
Yes! Use **Open → Twine (HTML)**. SugarCube format is supported, though complex macros may need manual adjustment.

### I clicked a choice in the Preview and nothing happened. Is it broken?
Most likely that choice isn't linked to a beat yet. The Preview shows an amber notice naming it; pick where it leads in the beat's Properties panel, or [draw the link in the flowchart](#drawing-links). The other choices keep working in the meantime — see [A choice that isn't linked yet](#unlinked-choices).

### Can I use ASAPS without any AI?
Yes. Switch off **Show AI features** in **Tools → App Preferences…** and every AI button, menu and AI beat type is hidden; your stories don't change. See [Working without AI](#working-without-ai).

### Is there a dyslexia-friendly font?
Yes, three of them: Lexend, Atkinson Hyperlegible and OpenDyslexic. For the builder itself, pick one under **Tools → App Preferences… → Reading font** ([Reading font](#reading-font)); for your players, choose one in **Project Settings ▸ Look ▸ Fonts** ([Fonts that are easier to read](#story-fonts)). Readers differ in which helps most, so it's worth trying more than one.

### Can I write my story's text in another editor?
Yes. In the [Script view](#script-view), **Save as Markdown** gives you a file for Obsidian, Google Docs or any text editor, and **Update from Markdown…** brings your edits back after showing you every change. See [Writing elsewhere](#script-markdown).

### Do AI features require an API key?
AI features can work with cloud services (Claude or OpenAI) which require an API key and may incur costs. However, you can also use **local LLMs via Ollama** for free -- story generation may not work as well with smaller local models, but it's usable for many features.

### What is the difference between AI Dialog Tree and AI Conversation?
**AI Dialog Tree** pre-generates a complete branching conversation tree before the player sees it. The player picks from AI-generated choices. **AI Conversation** generates each NPC response in real time based on what the player types. Use AI Dialog Tree for structured conversations with clear branches; use AI Conversation for open-ended, free-form dialog.

### Can I use voice input and output together?
Yes! Configure TTS for voice output and STT for voice input, and switch both on in the header. In AI Conversation beats with voice input enabled, the NPC speaks via TTS, the player responds by voice (STT), and the cycle continues naturally. This works with both cloud and local providers.

### How do I share my story with others?
Use **Export → Web page (HTML)…** to create a standalone playable file. Recipients just open it in any browser—no ASAPS installation needed.

### How do I share a project for others to *build on* (e.g., with students)?
Use **Export → Template (.asapst)**. Unlike a normal project zip, importing a `.asapst` always creates the recipient's own fresh copy — the template file is never edited, so everyone starts from the same clean scenario. Perfect for classroom exercises and reusable starting points. See [Templates](#templates).

### How do I collaborate with a team?
The fastest path: one author uses **File → New Project on GitHub…** to create the project and publish it to GitHub in one step, then invites collaborators on github.com. Each collaborator uses **File → Open Project from GitHub…** to clone the repo and start working. Commit, push, and pull all happen from the **VCS panel** at the bottom of the app. Advisory editing locks (purple dots on beats someone else is editing) help you avoid stepping on each other's toes. See [Part 9: Version Control & Collaboration](#part-9-version-control--collaboration) for the full walkthrough.

### Can I translate my story to other languages?
Yes! Use the language selector (top right) to add target languages. You can translate manually or use AI-assisted translation. Translations are saved with the project.

### What browsers are supported?
Modern versions of Chrome, Firefox, Safari, and Edge all work. Chrome is recommended for best performance. The Desktop app (Electron) provides additional features like Git integration and directory projects. The desktop app is available for macOS and Windows, and, as a beta, for 64-bit Linux (an AppImage and a .deb package); downloads and Linux install notes are on the [GitHub Releases page](https://github.com/sumo961/ASAPS_New/releases) and in the project README.

### Should my trust bar be a counter I set, or one that reads the character's feelings?
Both are first-class; it depends on what you want to be in charge of. Choose an **authored counter** when the number is the mechanic and you want exact control — a reputation score, a quest tally, anything where "+10 here, −15 there" *is* the design. Choose a **bound counter** when the number is a *readout* of a relationship, and you'd rather describe how the character reacts than tabulate every increment — then their personality does the scaling for you, and the meter reports the result. You can mix both on the same character in the same frame. See [Counters that read affect](#counter-binding).

### My bound meter isn't moving. What did I miss?
Almost always one of three things. **One:** no effect is moving the underlying feeling — bound meters don't respond to *Change Counter*, they respond to **Add Sentiment**, **Fire Emotion** or **Nudge Mood** effects on your choices. **Two:** the binding points somewhere nothing happens — check that the sentiment's **Feeling** name and **Toward** target exactly match what your effects are changing. **Three:** you're looking at the Visual Editor, where bound counters always read zero because no story is running; open the Preview Window instead.

### Why does my trust meter sit half-empty when the character feels nothing?
It doesn't — it sits at *zero*, and zero is where you put it. On a `Min: 0` range zero is the left edge, so an empty bar is correct. On a `Min: -100` range zero is the centre, so a neutral character shows a bar of no width at the midpoint. If you wanted neutral to look "half full", that's the one reading ASAPS deliberately doesn't offer, because a half-filled bar reads as a partial score rather than as *nothing yet*. See [The one rule: the bar starts at zero](#counter-projection).

### Should I pick Responsive or Static (fixed canvas) for my new project?
**Responsive** is the default and the right pick for most new projects — especially anything you might run on phones or tablets. Text, buttons, and images flow and adapt to any screen: you guide the layout, and the player's device decides exact placement. The Preview Window's viewport switcher (Fit / Desktop / Tablet / Phone) lets you sanity-check device sizes without leaving the editor. **Static (fixed canvas)** gives you full pixel control on your project's canvas (1024×768 by default) — what you see in the editor is exactly what the player sees. Pick it for precise, hand-crafted compositions like visual-novel-style layouts, or if you're porting a pre-v0.9.58 project and don't want to migrate. Both modes are fully supported — this is a choice of authoring style, not old-vs-new. And it's not final: switch later via the header pill or **Project Settings ▸ Project ▸ Layout Mode** (a one-shot migrator converts your beats, with a preview). See [Responsive vs Fixed Layout](#responsive-vs-fixed-layout) for the full breakdown.

---

## Still Have Questions?

- Check the [README](../README.md) for technical details
- Report bugs from the desktop app with **Help → Report a Bug…** (it fills in your version and system details), or directly at [GitHub Issues](https://github.com/sumo961/ASAPS_New/issues/new?template=bug_report.yml)
- Sample projects ship as ZIP files in the project library — open one and use **Open → Open Project File…** to learn techniques. The canonical demonstration of the affect stack (variants, choice effects, mood-gated endings) is **Standing Beside Alex**.

---

*Now go build something that creates opportunities for others to explore. The narratives that emerge will surprise you.*

---

© 2024–2026 ASAPS Modern Team

---

## Further Reading

For a deeper understanding of interactive digital narrative theory and design:

**Koenitz, H. (2023). *Understanding Interactive Digital Narrative: Immersive Expressions for a Complex Time.* Routledge.**

This book provides the theoretical foundation for the concepts discussed in this guide, including the SPP (System, Process, Product) model, the distinction between system builders and traditional authors, and specific design principles for IDN.
