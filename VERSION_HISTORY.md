# ASAPS Modern — Version History

A feature-by-version summary for ASAPS Modern. This is the high-level overview;
for detailed release notes (including file-level changes and the *why* behind
decisions) see [`Progress.md`](Progress.md). For the latest published build,
visit the [GitHub Releases page](https://github.com/sumo961/ASAPS_New/releases).

Current release: **v0.9.171**. This is a **beta**: core functionality works,
and new releases arrive often. The release summaries below cover v0.9.88
onward, newest first. Below them are an archived feature table and deep-dives
for the releases up to v0.9.89. Detailed notes for every release are in
[`Progress.md`](Progress.md).

## Release Summaries

**v0.9.170 was the generated time loops release**: a small follow-up for time-loop stories made with AI. When a generated story rewinds its clock, the review shown after import no longer claims that the text and the clock disagree ("says it is 3:00, but the story clock can show 4:00"): it now knows that restoring a snapshot puts the clock back. A generated beat that sets the story clock arrives as it was written, including one that turns the clock back, and is no longer reported as missing a name. A generated beat keeps its own clock text (a HUD that reads "04:00" on the beat where the hour strikes). And the generator now builds loops the player needs: the way out cannot be reached on the first pass.

**v0.9.169 was the time loop release**: it lets a story take things back. A new pair of effects, **Save Snapshot** and **Restore Snapshot**, keeps the state of the story under a name and brings it back later, all of it or only the parts you choose: the day starts over, a character wakes with no memory of last night, a "what if" turns out to be a daydream. Variables and counters can be marked to keep their value through a restore, so a story can count its laps or let the player hold on to what they learned. The story also keeps two records, what it remembers and what really happened, and a condition can ask for something the player did on a day that has since been rewound. The debug tools follow all of this. Story counters can now be given a starting value under Story Data (**Starts at**), and a counter that nothing has changed yet shows its starting value in text instead of the raw `${name}`; stories that relied on seeing the raw placeholder will now show 0. Timer conditions, which never matched, work, and a saved game resumes a countdown where it was. A new template, **The Noon Bell**, is a small time loop you can open and take apart.

**v0.9.168 was the natural conversation release**: it made AI conversations sound like talk and end when they should. The character's replies are now short by default, one to three sentences and one question at a time, where an AI left to itself often answered in several paragraphs. A new **Reply Length** setting on AI Conversation and AI Dialog Tree lets you choose Short, Medium or No limit; conversations you made earlier use Short too. A conversation whose directions build on each other through variables ("the order is complete", then "the order is confirmed") could keep going without ever reaching its exit; that is fixed. A direction's variable guard can now be turned around with **Is NOT**, for a direction that should apply only until something has happened. And a direction that ends the conversation waits for the player's next message when it has only just been unlocked, so the character gets to ask "did I get that right?" before the story moves on.

**v0.9.167 was the kept pictures release**: it fixed how pictures and sounds survive when projects are passed around as files. Opening a newer copy of a project beside an earlier one no longer leaves beats without their background pictures and sounds: since v0.9.118 the pictures came in under new names while those beats kept the old ones. A project could also open with none of its pictures and sounds listed when a project deleted earlier had used the same ones; that is fixed, and deleting a project now clears its list entries. And a beat whose sound is gone says "Missing sound" in the Properties panel, with a link to the Asset Manager, where one choice puts a sound back on every beat that used the lost one. If you were affected: your pictures are still in the project; the Asset Manager lists what is no longer linked.

**v0.9.166 was the easy aim release**: it made drawing a link forgiving. You no longer have to hit a beat exactly: letting go close to a beat is enough, anything lying on top of it (the link's own line, another link's label) no longer gets in the way, and the beat the link will land on is outlined while you drag. Over empty space nothing is outlined, and that is where the menu from v0.9.165 opens (a new beat, an existing beat by name, or cancel). The Connections number above the flowchart is now exactly the number of lines drawn, and the menu stays inside a short window.

**v0.9.165 was the flowchart links release**: it was about the flowchart's links. A link you draw and let go over empty space is no longer lost: a menu opens there, to make a new beat of any type on the spot, to find an existing beat by name and link to it, or to cancel. Links now show what they are: a Condition Check's branches are green "True" and red "False", a timer's "time runs out" link is red and dashed, props are green, a Dialog Tree's exits blue, hypertext links cyan. Each link is drawn once (many were drawn twice, the colour hidden under a grey line), and choices that lead to the same beat share one line that says so: "Mara (+1)". Also fixed: the header's Connections count was too low on a freshly opened story, and expanding a long Dialog Tree hid its exit.

**v0.9.164 was the voice input release**: it brought voice input in line with reading aloud. In a conversation with a character, the microphone now works with OpenAI's transcription and with a Whisper server of your own, not only with the recognisers that write down while you speak: it listens when the character has finished, and the recording ends by itself when you stop talking. A published story can have OpenAI write the player's spoken answers down through the relay, with no key in the page, and that works in Firefox too, which has no speech recognition of its own. The switches now mean what they say: no microphone while STT is off, voice input is exported only with STT switched on, and the Preview's speech buttons apply to that Preview alone. Also: a line with a blank line in it is read aloud to its end, and the header's buttons are one style and one height.

One paragraph per release, as it appeared on the project's front page. The
latest release is described in the [README](README.md); when a new version
comes out, its predecessor's paragraph moves to the top of this list.

**v0.9.163 was the relay voices release**: it lets a published story speak without giving your key away. The relay that already kept the AI key off the page now carries reading aloud too, for OpenAI and ElevenLabs voices, and the relay download includes a `deploy.sh` that logs in to Netlify, creates the site, asks for the keys and opens the finished story. With OpenAI voices, every character you have not chosen a voice for gets one of their own, a woman's or a man's as far as the story says which, so a new story sounds like a conversation from the start. Reading aloud is exported only while TTS is switched on in the app. Also fixed: a speech bubble and the reply bubble flickering over the same spot, the Dialog Tree editor in a narrow Properties panel, an inventory's *Show on demand only* now acting for its own character, and a character listed twice under Character Voices.

**v0.9.162 was the inventory release**, a small release about the inventory a character carries on the stage. In an exported story it now shows whoever carries it, not only for the player's own character, and Ctrl/Cmd+I shows or hides it there as in the Preview. The switch works at once, on the screen that is up. On a phone the panel folds to a small badge, and it no longer hangs over the stage's bottom edge. On a phone in landscape, the ▾ that says a list of replies goes on now appears as soon as the replies do.

**v0.9.161 was the full-stage release**, about a stage full of characters. Speech bubbles now keep clear of the mood tokens as well as of buttons and panels. When the bubble with the player's replies would cover someone's face, the replies stay buttons instead, and the line before is left out rather than put over a face. A mood token, meters or an inventory set to sit at a character now show in the responsive layout too, not only on a fixed canvas, and a token moves off the story's buttons where it can. On a phone, a list of replies that scrolls fades at its bottom edge and shows a ▾ to tap. In the Preview, a fixed-canvas story's corner panels are drawn on the stage at every device size, exactly as an exported story shows them.

**v0.9.159 was the read-aloud release**: it makes stories speak. Reading aloud and voice input now work in exported stories and in languages other than English, and each character keeps their voice in a translation. With an OpenAI key, lines are read by a live voice that starts speaking while the line is still arriving; a speech server that fails falls back to the browser's voice instead of silence. The export window shows which speech a story is exported with and never includes a speech key unless you choose it. In the Visual Editor every reply of a Dialog Tree carries a badge that says where it leads ("Step in →", the next beat's name, or a warning when it leads nowhere), speech bubbles can be selected and made wider or narrower, and lines, replies, names and panels appear in the language you chose. The player's replies can be listed in one bubble even when the player's character is never shown, and bubbles keep clear of buttons, panels and the other characters' faces. A character's mood token can sit at their feet, where bubbles don't go, and can stay a small coloured square until the player clicks it. Every field now has a hint in plain words.

**v0.9.158 was the tidy-up release**, made after walking through the app as a new user. Project Settings has seven tabs grouped by what a setting does. Roles are set up in the Characters window. A new **Story Data** window lists the story's variables and counters with the beats that set, test and show each one. 268 field hints are rewritten in plain words, beat types are named as in the palette, and "Learn more" links open the User Guide at the right section. The flowchart marks where the story starts, a welcome card greets first-time users, and the toolbar is calmer. The HTML export starts at the title screen unless you set another start.

**v0.9.157 was the speech-bubble release**:
characters who aren't speaking can be dimmed, as in visual novels, and a
character's lines can appear as comic speech bubbles pointing at them, with
the line before kept up beside it and inner voices thinking in clouds. A
Dialog Tree's replies can be listed in one bubble at the player's character;
clicking one goes straight to the answer. New Story Warnings catch stand-in
text left in, meters nothing changes, lines without words and sounds or
pictures the project no longer has (with a way to swap one on every beat at
once). A link to a beat that no longer exists now stops the story visibly,
older ASML 1.0 stories' fades play, and Apple's built-in model works for
in-story AI on macOS 27. Switching projects no longer leaves the old one
behind, and the inventory folds with one click.

**v0.9.156 was a fix release**: the Debug
window no longer keeps working forever on a story whose end screen's Restart
keeps what players did while the story tracks feelings, and it says why it
stopped early. "Start as if…" names role checks in plain words ("With Tomas as
the confidant"), and The Last Ferry template's captain no longer calls the
player the only passenger awake. The User Guide's Debug pictures are new.

**v0.9.155 was the Problems release**:
the Debug window opens on a Problems tab that lists everything its tools
found in one place, worst first, and clicking a problem shows the beat.
Checking a large story is much faster, and when it is too large to try every
way through, the tools now say which unreachable beats are certain and why —
"the check always answers the same way: Money is always 0 there", or "the
police check always comes first". New notes catch misspelled names, setup
beats nobody reaches, replies a next line hides and end screens whose Restart
keeps everything. Story Logic can now Check with AI whether each beat's words
hold for every way players arrive, with the real cost shown. A counter
compared with text no longer counts as 0, and projects reopen on the beat you
left.

**v0.9.154 was the large-project
release**: big stories stay responsive. Typing a beat's text while the
flowchart is open no longer keeps the computer busy (it used to redraw the
whole flowchart on every keystroke), and the flowchart now draws only the
beats in view, so dropping, selecting and moving beats in a 400-beat story
is quicker. A Dialog Tree line with no replies and no exit is now shown with
Continue before the scene moves on. Fixed: in dark mode, NPC lines in the
Dialog editor turned white when clicked.

**v0.9.153 was the story-logic release**:
the Debug window's Story Logic tab now knows what players arrive with. A hub
is a beat players reach in different states, and its card says what differs —
with or without an item, someone's trust from 0 to 0.8, who plays a role — so
you can check its text holds for every way in. Text that assumes the key is
flagged only when some way in arrives without one. The Co-Designer (and Claude
Desktop) can now give a beat its own look. Fixed: Undo no longer carries over
into the next project, Undo of a switch between Responsive and Fixed canvas
switches back, cloning a repository saves your work first, and Path Analysis
no longer reports some dead ends that aren't there.

**v0.9.152 was the save-before-switching release**: edits you made in the half minute before opening another project
are no longer lost — the project you leave is now saved first, whether you
switch from the Projects menu, the start window, a template, Open or a
dropped file. A beat's look can also turn off the theme's text-box frame
picture (*This beat's look* ▸ *Frame picture*), so the beat gets a plain box
in its own colour.

**v0.9.151 was the per-beat look release**: a new *This beat's look* section in the Visual Editor changes the
project's look for one beat only — the stage and text colours, the text box
(colour, opacity, corners, padding, border, whether boxes show), the buttons,
and the fonts and their sizes. Everything about how a beat looks is now set
in the Visual Editor: the text-box border, the background picture, *Keep
shape on phones*, *Show options as* and a dialog's layout and chat frame
moved there from the Properties panel. Dragging a picture's corner now scales it, keeping its
proportions; hold Option (Alt) to crop it instead. Hiding text boxes works
again in the Visual Editor for fixed layouts, and Path Analysis marks very
long paths as "Depth Limit" and loops as "Cycle" instead of dead ends.

**v0.9.150 was the path-analysis release**: the Debug window's Reachability, Path Analysis and Story Logic
now play a story the way the Preview does. Path Analysis follows every
button of a Free Layout (it used to follow only the first), a Set Timer's
"time runs out" link and QR codes, and it respects what decides a real
playthrough: choices hidden by their conditions, requirements that send
the player elsewhere, a Condition Check's extra conditions, how many of an
item the player holds, and each character's own counters and items. A
choice beat whose options have all been tried is now marked as a cycle,
not a dead end, and the Preview's "Start as if…" presets give the player
only their own items.

**v0.9.149 was the easier-reading release**: three free fonts made for easier reading — Lexend, Atkinson
Hyperlegible and OpenDyslexic — come with ASAPS. Tools ▸ App Preferences ▸
Reading font puts the builder's own screens in one of them, and Project
Settings ▸ Fonts offers them for a story's titles, text and buttons, so
players get them in the Preview, exports and the player too. The User Guide
now starts with installing ASAPS, a 15-minute first story and a list of
common hiccups. Undo now also takes back a hotspot or picture made from the
Properties panel, the speaker picker is light in light mode, and the last
light spots in dark mode are gone.

**v0.9.148 was the items and dark-mode release**: a story can keep its own list of items (Characters ▸ Items), with
the name and picture players see, so every beat uses the same sword. App
Preferences ▸ Appearance switches the builder to dark, or follows your
system, while your story keeps its own colours. The Beat Types palette shows
the ten common beats first, the Properties panel shows which beats lead to
the one you're on, and hovering a beat in the flowchart picks out its links.
Pending Changes can stage or discard several files at once. Undo works again
for edits in the Properties panel, and Check for Updates… now tells you when
you're on the latest version.

**v0.9.147 was the Free Layout release**:
a new beat type lets you lay out a screen by hand in the Visual Editor, with
text boxes, buttons, pictures and characters wherever you want them. Each
button, or a picture you make clickable, leads on like a choice, with its own
conditions and effects; the usual auto-advance timer and countdown work on it
too. In a responsive project the screen keeps its proportions on every device
and the words resize with it. Change type turns an existing beat into a Free
Layout and back. You can also flip pictures in the Visual Editor, and Add/Remove
Inventory now offers the items your story already knows.

**v0.9.146 was the class-feedback release**: a new **Script** tab shows the whole story's text on one page in
reading order, editable in place, and saves it as Markdown to write in
Obsidian or Google Docs and read it back. Draw a link by dragging from one
beat onto another (a beat with several choices asks which one), search any
beat picker by typing, and turn a beat into another type without losing its
text and links. Fold away Story Beats, hide the overview map, widen the
Properties panel, and enjoy a shorter header. App Preferences can hide every
AI feature, or just the beat suggestions. A choice that isn't linked yet no
longer stops the story.

**v0.9.145 stopped project folders from
shuffling their pictures**: in a project shared through Git, pictures nobody
touched kept appearing in Pending Changes as modified or as new `_2`/`_3`
copies, because every first save after opening wrote all pictures again
under fresh names. Saving now leaves the folder's pictures alone and only
adds your new uploads, under names no other picture uses.

**v0.9.144 fitted the text snugly in
theme frames again**: since v0.9.143 the text in a Ren'Py theme's text-box
frame had far too much space around it, and on phone-sized stages and in the
Visual Editor the frame's decorated edges came out much too tall. The text
now sits between the frame's edges as it did before, at every screen size.

**v0.9.143 made imported Ren'Py themes
look the same everywhere**: their text-box frame, button pictures and fonts
are now part of the project, so the Visual Editor, the Preview, exports and
your teammates' computers all show them — no theme install needed there.
Choose your own frame and button pictures in **Project Settings ▸ Text Box ▸
Pictures**; button pictures now work in responsive layouts too, and frames
keep their decorated edges in proportion instead of stretching across long
text. **Import Ren'Py** reads many more kits: themes that keep their colours
and fonts outside gui.rpy, plain picture packs, and RAR or 7z archives as
well as ZIPs. Cancel in Project Settings now puts back the theme you last
saved, and themes you no longer want can be deleted together with their
pictures and fonts. HTML exports now leave out pictures and sounds the
story never uses, so big projects export as a single file again instead of
crashing the window. A freshly cloned project folder now shows its pictures,
sounds and fonts the first time it is opened.

**v0.9.142 made exported stories fast
again**: stories with many pictures used to make the browser run out of
memory and crawl (or crash) while loading; they now start in a few seconds.
Export again to get the fix.

**v0.9.141 was a safety net for your
beats**: deleted beats stay on your computer for 30 days and come back with
**Tools → Recently deleted beats…**, whatever removed them; deleting three or
more beats at once names them first, including the ones you can't see. Groups
that passed .asaps copies around can bring the latest one back into their
project folder and Git history with **Open → Update from a copy (.asaps)…**.

**v0.9.140 helped groups working with
Git**: when a teammate undid a merge, pressing Merge on that branch again now
offers to bring its beats back, one by one, with the pictures, characters and
clusters they need. ASAPS no longer warns that files "changed outside ASAPS"
after its own saves (seen on slow or OneDrive-synced Windows folders), and
long notices stay inside the window with their close button.

**v0.9.139 added a text-box border per
beat**: show or hide the border around a single beat's text, whatever the
project's Text Box settings say. A beat's background fit now also reaches
the Preview Window and exported stories.

**v0.9.138 fixed stepping through a
Dialog Tree in the Visual Editor**: clicking a choice on the canvas or a line
in the Inspector's tree moves the canvas there again, "then" steps read
"Continue → Billie" instead of an internal id, and each line's look switches
the character's picture on the stage as in play.

**v0.9.137 let graphics go off the
edge in responsive projects**: characters and props can be placed partly
off the stage with X % / Y %, and the Visual Editor's number fields now
take negative numbers (typing "-" used to snap them back to 0).

**v0.9.136 gave characters an inner
voice**: tick *Speaks as an inner voice* and their lines read as thoughts —
italic, in a dashed box in their colour — stacked under the line the player
is answering, with "Reply to Danny" above the replies. End Screens and
Multiple Choice beats can now hide the clock, and a story folder that isn't
on GitHub yet gets **Put it on GitHub…** in the version-control panel.

**v0.9.135 kept generated stories in
step with their clock**: settings such as hiding the clock on an ending now
survive the import, the story clock uses the format the story asks for, and
the review banner flags text that names a time the clock doesn't show
("At 6:00 the alarm…" under 1:30 AM). Lines a character says before the
player answers now wait for **Continue** — except in messenger chats — with
a new **Lines without a reply move on** setting to choose.

**v0.9.134 made one version write a
project**: an older ASAPS now refuses to save, commit or push a project a
newer one saved, and tells you to update. A **Condition Check** can test
several things at once — *has the key **or** is trusted* — with **More
conditions** and an AND/OR switch, and *Does Not Have Item* checks, which
branched as if the player had the item, now work.

**v0.9.133 protected newer work from
older copies of ASAPS**: dialog lines and replies now keep anything a newer
version added (a teammate's outdated copy had turned every "then" line of a
group's dialogs into an empty player reply), and an older ASAPS opening a
project saved by a newer one pauses auto-save and asks before saving.

**v0.9.132 put dialogs into text**: the
Dialog Editor's **Export text** saves a whole conversation as a readable
script (characters' lines, player replies, conditions, effects and where each
reply leads), and **Import text** turns such a script — exported, or written
by hand — into a new Dialog Tree beat, so a conversation can be kept, shared
and rebuilt.

**v0.9.131 took you straight to the last
reply**: a **Last reply** button in the Dialog Editor opens a long
conversation down to its deepest line and puts the cursor in the last player
reply, and **Expand all / Collapse all** is now labelled and always does what
it says.

**v0.9.130 kept long conversations
readable** in the Dialog Editor: it indents only where a conversation
branches, so a long back-and-forth runs straight down at full width instead
of being squeezed into ever narrower boxes, and very deep branches show
their level rather than indenting further.

**v0.9.129 let merges finish**: when two
teammates' ASAPS shortened the same copied beat's ID differently, every pull
ended in a conflict that neither **Keep both** nor **Accept Remote Changes**
could settle. Now Keep both keeps one beat (the incoming ID, with your links
following it) and every other file someone still has, Keep My Changes and
Accept Remote Changes no longer fail on files one side doesn't have, and all
of it also works for a project folder inside a repository subfolder.

**v0.9.128 fixed the volume slider of a
cluster's ambient sound**, which snapped back to its old value instead of
moving.

**v0.9.127 let pulls through and
made clusters sound**: opening or saving a project no longer marks `project.json`
as changed, so Git stops refusing teammates' pulls with "would be overwritten
by merge" (copies an older version marked are put back automatically), and a
cluster's ambient sound now actually plays — in Preview and in exported
stories — while the player is in that cluster.

**v0.9.126 made updates finish**:
**Restart Now** no longer hangs until you force-quit (on macOS an open
project folder kept the app from closing, and unsaved work could hold the
quit — ASAPS now saves first and asks only when something can't be saved);
because the restart into a new version still runs the old one, this helps
from the update *after* 0.9.126. Teammates opening the same old project now
shorten long copied-beat IDs the same way instead of conflicting, a beat
saved twice under one ID is settled and reported instead of one copy
silently disappearing, and the asset list no longer changes a little on
every computer.

**v0.9.125 gave chats a messenger
look and music a fade**: a Dialog Tree in a chat layout can show a frame
picture (a phone, say) with the chat running inside a chat window you place
in the Visual Editor; the new **Set Music Volume** effect fades music out,
under a scene or back in; the Dialog Tree's response buttons can be moved up
or down; elements can sit partly off the stage; large sounds now reach your
teammates after a push; and a branch switch that Git refuses now tells you
why.

**v0.9.124 kept everyone's work when
you pull**: when your beats and a teammate's clash, the new **Keep both**
choice keeps them all (yours move to a new ID, and your links follow) instead
of making you pick whose to lose; beats that share an ID in different files
are separated automatically after a pull; and ASAPS gets you back onto your
branch when Git says "You are not currently on a branch".

**v0.9.123 made group work through Git
work**: new beats and copies get unique short IDs, so people adding beats at
the same time no longer create the same one (and copying a copy no longer
grows an ID until Git can't push it); ASAPS no longer writes over files you
pulled outside the app, won't open a project with unresolved merge
conflicts, and warns when a project was saved by a newer ASAPS; opening an `.asaps` file that sits in a Git
repository offers to turn it into a project folder Git can merge (one file
per beat); and Merge Story can combine versions of one story that drifted
apart — shared beats stay once, new ones come in, and beats changed in both
are marked for you to decide.

**v0.9.122 answered three questions from
users**: each speaker's name can now appear in their character's own colour
(Project Settings → Effects → Speaker Display), the name colour can be set
for names shown above the text box too, and the little slide of the choice
buttons can be switched off (it also stops for players whose device asks for
less motion). Debug and the review after generating a story now point out
dialog lines that lead nowhere.

**v0.9.121 was a follow-up**: the Debug
window no longer calls a check on a text variable ("did Jonas stay
silent?") "always true", opening the project folder that is already open
reloads it instead of quietly changing where your work is saved, and a
project folder you copied in Finder becomes its own project with its own
name the first time you open it.

**v0.9.120 kept the deadlines in
generated stories**: a story-clock check written by the AI ("did the player
arrive before 9:18?") lost its time on import and always took the same
branch. It now keeps it, and the review banner after generation tells you
when a time check is decided before play starts, or when the AI wrote a
setting a beat doesn't have. The Debug window no longer reports reachable
endings as impossible or warns about beats with only one way in, the
Inspector shows help written for authors, and the User Guide has pictures
of the recent features.

**v0.9.119 kept your large sound
files**: in the desktop app, a sound of 5 MB or more (a WAV of about half a
minute) played while you worked but was gone after reopening the project,
and never reached your collaborators through git. It is now stored like any
other file, and if storing a file ever fails, ASAPS tells you. Sounds that
already disappeared need to be added once more.

**v0.9.118 made the inventory work on
screen**: items given or taken during play now appear and disappear in the
inventory panel, with pictures you can choose on Inventory beats and
effects, and the items listed on a character are theirs from the start. In
a Dialog Tree each line can change how the speaker looks (an angry or sad
picture), and with *Message history* turned on players can reread every
conversation they have had, like chats in a messenger. Pulling with Git no
longer fails because of the editing-lock file, and your own fonts work on
Windows and in the Preview Window and exports.

**v0.9.117 let a conversation react to what the player did before**: a
line where another character speaks next can now have conditions (a
bystander steps in only if the player stood up for someone earlier) and
effects (the story remembers what the player witnessed). Use the new
*Conditions & effects* button on the line's connector in the Dialog Tree
editor. The Visual Editor and the Preview Window also use the canvas size
from Project Settings now, so a 16:9 project is laid out on a 16:9 stage,
and speakers in the editor no longer share colours.

**v0.9.116 let a group scene play out before the player answers**: a Dialog
Tree has a new setting, *Players can skip ahead* (Inspector → Show Advanced
Options). Turn it off and the lines other characters say in a row play at
reading pace, with no Continue button, until it is the player's turn. In
chat layouts the typing indicator now also shows before each next speaker,
not only after the player's answer.

**v0.9.115 let players pick their
character by picture**: a Choose Your Character beat could show its
options as portrait cards — with names, or pictures only — instead of text
buttons (Inspector → *Show options as*). Each card used the character's
portrait, and any option could use a different picture. The Preview Window
also fit fixed-layout projects into phone and tablet presets instead of
cropping them.

**v0.9.114 let you show an asterisk**:
put a backslash before a formatting character (`5 \* 3` shows "5 * 3"
instead of starting italics), mark words with `==highlight==`, and choice
buttons showed bold and italic too. Roles reached the remaining places: a
Condition Check can branch on who plays a role, Dialog Tree lines can be
spoken by a role, hand-written stories get the role checks in Debug → Story
Warnings, and renaming a role updates every beat that uses it.

**v0.9.113 let one story be played by
different people**: set up a role in Project Settings → Roles ("the
player", "the confidant"), and write each scene once for it — the role as
speaker or AI partner, `${@confidant.name}` and `${@confidant.they}` in
text. A new **Choose Your Character** beat lets the player pick who to be,
with a short description under each name; a choice can also decide who
fills a role later, or a role can be drawn at random. Each character keeps
their own counters and feelings. **Preview as** shows a scene as any of
the candidates while you write, and the template **The Last Ferry** shows
it all in nine beats. Condition Check beats testing a goal, a variant or a
location now work (they always took the false branch), and two older
losses are fixed: choosing a theme (and importing a generated story) no
longer drops your declared variables, and exported stories now start
variables at the values you set in Project Settings.

**v0.9.112 let several characters
talk before the player answers**: in a Dialog Tree, click **Then another
character speaks** under a line, and the next character's line follows by
itself after the reading time, with no made-up player reply in between.
Story state is more trustworthy too: counter effects add numbers again
(two "+2" choices used to make "22"), variables declared true/false or
number keep their type and get a true/false picker where they are set or
checked, and text variables still hold any text exactly. In the flowchart,
copy, paste and delete now take every selected beat, and an AI
Conversation always shows its way out in the Inspector.

**v0.9.111 let one choice stand apart**: in a responsive project, any
choice of a Multi Choice beat can be pinned to a corner of the screen on its own (a "Leave" option top-right
while the answers stay under the question), and pinned buttons now make
room for the text instead of covering it on phones. On Windows, the GitHub
setup's link for the GitHub CLI now leads to its installer, which fixes
"GitHub CLI not found" for people who had downloaded the zip.

**v0.9.110 made AI failures visible**: when your AI provider rejects the
API key, the Preview tells you instead of letting every AI beat quietly
fall back; an Online Content beat whose search fails shows its error
message instead of stale text; and an AI dialog tree's System Instructions
can finally be edited. Starting the Preview from a beat now asks for the
answers the player would have typed, and the Preview no longer hangs on
its first launch. For AI conversations, the old "NPC Personality" field is
now **In this scene**: who the NPC is comes from the character you link,
the beat says how they behave in this scene.

**v0.9.109 fixed Random Target beats**:
since v0.9.103, **Add Branch** did nothing — new branches now appear and
keep the target you pick.

**v0.9.108 fixed two Windows problems**:
when Windows won't open your browser, the Help menu's Documentation and
Report a Bug… entries now show the link to copy instead of doing nothing,
and the GitHub setup finds the GitHub CLI wherever its installer put it —
click Re-check after installing, no restart needed.

**v0.9.107 made location stories say
what they are doing**: instead of a still screen, players see "Finding your
location…", "Placing the points on the map…", and — when no position comes
in — "Waiting for GPS…" with a button to continue without it. A slow GPS
fix no longer makes a story skip its map scene, and a map without internet
says so instead of staying grey. **ASAPS Builder now also runs on Linux** (beta: AppImage and
.deb for 64-bit PCs). Stories exported with the Netlify relay get the same
protection against over-cautious AI refusals as the builder (redeploy the
relay from a new export). Work toward native mobile apps continues.

**v0.9.106 brought the Ink & Brass look
to generated stories**: AI-generated stories now open in ASAPS's own look
instead of a retro theme, and Ink & Brass is a theme you can pick in Project
Settings, listed first. AI features got leaner and sturdier: AI beats in a
running story think briefly on the newest Claude models (much quicker on
Opus 5.5 and Fable), replies that must
be data are guaranteed to be valid, repeated requests reuse cached prompts,
and the stand-alone players use Claude Sonnet 5. Also: the player's Restart
asks inside its menu instead of freezing the page, the story checks explain
problems in plain sentences, and a damaged translation file no longer stops
a project from opening.

**v0.9.105 was a small follow-up to the
replay release**: the story checks now understand replays (a branch for a
returning player is no longer reported unreachable) and variables that only
have a default value; chat-style conversations keep their text clear of
HUDs in every case; and HUDs in exported fixed-canvas stories hold still
while an AI beat is loading.

**v0.9.104 was the replay release**: an
ending's Restart can keep chosen things — a variable, a character's counter,
the persona the player picked — while everything else resets, and the
built-in `${playthrough}` counts the runs; a new *Characters* reset option
lets characters remember the player across a replay, or start over; story variables start at the
default value you give them in Project Settings; generated choices gated on
a counter now appear; exported stories place their HUDs clear of the text
at any window size; the starter templates reset properly when replayed; and
the toolbar fits a 13-inch laptop screen.

**v0.9.103 was the wiring release**: the
Co-Designer can change how a story works — choice effects, visibility
conditions, entry gates, random branches, new choices, a new version of a
beat side by side; restart and fallback targets are real links, and a
Restart without a target is flagged; the review, the flowchart and path
simulation read links the same way and understand character feelings, so
"Start as if…" presets exist for every beat; a character's HUD appears
when the character does; quoted speech is spoken in the character's voice;
dialog-tree buttons in the Visual Editor reorder by drag, with a "Show as"
state picker; hypertext is readable in every theme. Exported stories
fit their HUDs to the real window and fold them into the compact strip on
phones in either orientation.

**v0.9.102 was the UX-evaluation
release**: renaming a character keeps the story intact; the builder has no
blocking dialogs left — notices, with Undo on reversible deletes; settings
split into **Project Settings** and **App Preferences**; API keys in the
desktop app are encrypted by the operating system instead of sitting in
plain text; background images get the same Inspector door as sounds; the
character editor opens on portrait and names; and the Export menu is
organised as *Publish for players* and *Share for editing*, including
sharing a GitHub project. Also: Help ▸ Report a Bug….

**v0.9.101 shipped Electron 43** in the
packaged app: a macOS 27 readiness review found that releases since August
had packaged an end-of-life Electron 40 because the packaging pin had not
moved with the dependency. macOS 27 Golden Gate itself needs nothing else
from the app (universal binary, signed and notarized); a non-blocking CI
job now smoke-tests each release on GitHub's macOS 27 runner image.

**v0.9.100 moved OpenAI to GPT-6 Astra**
as the default model and runs OpenAI tool turns (the Ideator's web search)
through the Responses API — Chat Completions refuses function tools with a
reasoning effort on GPT-5.6 and has none on Astra — with per-model effort
mapping so a global setting never 400s. The packaged app's built-in proxy
gains the Brave search route and Responses-API routing. In the responsive
Visual Editor, props and characters render on the slot stage again, text,
inputs and buttons stack in front of them by default, and the elements
panel's reorder arrows work; long variable values in the Preview Window
debug panel are readable in full.

**v0.9.99 fixed a Preview Window crash**
on generated stories whose characters carry a meter with a minimal frame
definition — the shape the generation guidance asks for. Frames are now
completed wherever they are read (renderer, import pipeline, Character
Editor), so a mood-driven meter renders on desktop and folds into the
compact strip on phones instead of taking the preview down.

**v0.9.98 was the provenance release**: a
project now carries its own record of AI involvement — an AI edits ledger
with every proposal from the generator review, Ask AI and the Co-Designer
and what the author decided, accepted and declined alike (**AI ▸ AI
changes**) — and the conversations that belong to it, the Ideator session
that produced it and every Co-Designer session about it, travel with it
through folders, zips and version control. Also: all Dependabot alerts
cleared, multi-line question fields, and a generation rule that sibling
variants of one story moment each introduce their characters.

**v0.9.97 was the review release**: a
generated story keeps its original with the project and arrives with typed
findings and one-click, undoable fix proposals in the import banner — a
typo'd link re-pointed, a counter threshold clamped into reach, an orphaned
scene linked — and "Ask AI" for the rest, whose answers are checked by code
on a simulated copy and shown as before → after before anything applies.
Automatic AI self-repair is gone. Generation escalates once on a capped
output instead of truncating twice, Opus 5 gets a 64K floor, and a saved
Max Tokens that silently capped every budget fix is migrated away. One
import path serves the generator, the Ideator and MCP injection; beats drag
out of and between clusters with undo; cluster resize is zoom-correct; the
proxy runtime transport streams; feeling gates on choices; voice input off
by default on generated conversations.

**v0.9.96 was the phone release**: in-story
AI answers in seconds instead of minutes (no more double generation, no
silent thinking-budget burn, streaming everywhere, a per-turn branching cap,
and a separate model setting for in-story AI); a blind seven-story bake-off
settled the authoring-model question (Opus 5 won both rounds — the verdict
is in the User Guide and inline in AI settings) and its AI-length stories
flushed out a family of layout bugs, all fixed; dialog trees work on phones;
and screen HUDs fold into a tap-to-expand strip on phone-sized stages
instead of covering a third of the screen. Also: `effectsOncePerChoice`
(re-readable but once-scored evidence), conditional choices finally
documented, Field App P0 chassis, image-anchored background animation,
Find & Change, and zero open advisories.

**v0.9.95 was the verification release**:
dialog trees open up on the flowchart with their choice logic visible on the
edges, clustered beats behave exactly like free beats (one rendering path),
multi-language exports shrank from 170 MB to ~40 MB with translated
inventories, and version control speaks plain language — "Track versions"
sets up local-only history in one click, saves a First version immediately,
and never shows a git error to an author who chose to keep history on their
own machine. The flowchart remembers your zoom per project; cluster maps
render on cold start; menu Undo finally undoes the story.

**v0.9.94** changed where projects live.
On desktop, new projects are folders of ordinary files in
`~/Documents/ASAPS Projects/` — one file per beat, readable, git-able,
backed up by Time Machine like everything else — created silently on the
first named save, with a one-click "Move library to disk" for existing
projects and safety rails for synced folders (atomic writes,
external-change warnings). Project exports are now double-clickable
`.asaps` files (no more zip-viewer hijacking or Safari auto-extraction),
every import gap is closed (unzipped folders, bare project.json, recovered
debug dumps, duplicate-name handling), and the web build finally asks the
browser to protect its storage — with backup badges for work that exists
only in one browser.

**v0.9.93** made text formatting a real contract (markdown-lite everywhere
prose renders, with a formatting bar and translation-safe markers) and gave
multi-phase Dialog Trees their depth on the flowchart.

**v0.9.91** fixed macOS auto-update and stopped AI-generated and injected
stories failing silently: broken links are shown in a banner and marked ⚠ in
the graph, and the same validation runs on every import path.

**v0.9.90** made HUDs and the stage aware of
each other: screen-docked meter, inventory and mood frames now appear in the
Visual Editor, so what you arrange is what plays; beat text is laid out clear
of them instead of underneath; device-size presets scale to fit rather than
cropping the corners the HUDs sit in; and an exported story keeps its HUDs
aligned with the stage at any window size and flows them around the page's own
language panel. On phone-landscape, choices wrap into two columns and content
steps around a corner HUD rather than being pushed off the screen. Two new
authoring warnings — a counter shown twice on one beat, and a HUD stack too
tall for a small screen — flag what the runtime cannot fix for you.

**v0.9.89** before it added counter binding: a counter can be a *display*
rather than a mechanic. Bind one to a character's sentiment, emotion or mood
and it becomes a read-only window onto that state, so a simple trust bar can
front a full affect model instead of competing with it. Bipolar meters grow
outward from zero, optional word ladders replace raw numbers, and HUD meter
frames name the character they belong to. Existing counters are untouched.

**v0.9.88** was a security release with no feature changes: the
desktop runtime moved to **Electron 43**, external links became
scheme-validated before being handed to the operating system, and the build
toolchain moved to **vite 8** — open dependency alerts dropping from 39 to 9.

> **macOS users on v0.9.85 or earlier**: your installed (unsigned) build
> cannot auto-update across the signing boundary — download v0.9.86 once
> manually; auto-update works from then on. Windows auto-updates normally.

## Feature Matrix (archive, up to v0.9.89)

This table was kept until v0.9.89 and is no longer updated. The release
summaries above cover everything since, one paragraph per release; the table
stays for the detail it holds on the earlier versions.

| Feature | Status |
|---------|--------|
| **Counter binding — meters that read affect state** | **v0.9.89**: a counter can be a *display* rather than a mechanic. A new optional `source` turns one into a read-only window onto a character's **sentiment**, **emotion level** or **mood**; the value is projected on every draw and can't be assigned (write surfaces show derived counters disabled with the affect effect that *does* move them, while conditions keep reading them freely). *One projection rule, no setting*: the bar originates at zero wherever zero falls in `[min, max]` — `min: 0` keeps the familiar left-filling gauge, `min: -100` grows outward from the centre so distrust reads as distrust rather than as "less trust"; `min` therefore declares whether the quantity has an opposite. Range defaults never hide state (signed stores default bipolar). *Qualitative bands*: author-set thresholds render a phrase (*strong distrust · wary · neutral · trusting · deep trust*) via `numericFormat: 'band'`, with ladders suggested per source kind — bipolar ones carry a neutral band because sentiments start at zero for everyone. *Authoring*: source picker phrased about the fiction ("you set it at moments" vs "it responds to what happens"), an interactive projection preview (no runtime value exists at authoring time, so a "live" readout would be fiction), and a `min: 0` hint when a sentiment is named after a palette emotion. *Opening stances*: `suggestOpeningStance` proposes a starting sentiment from Agreeableness (NEO-PI-R facet A1 *is* Trust), capped at ±0.35 — suggested only, and silent for characters with no personality so the affect opt-out survives. *HUD*: meter frames now name the character they belong to (two stacked frames were indistinguishable, and only one moved). *Ships with*: starter template "Counters that read affect", character template "Character with affect meters", and a worked example. Two latent defects fixed: exported stories rendered every placed meter at 0 (the player never set a counter resolver — only the Preview Window did), and float noise (`-43.99999999999999`) reached players verbatim. Character templates also now disclose the personality they carry |
| **Security: Electron 43, vite 8, URL scheme hardening** | **v0.9.88**: security-only release, open dependency alerts **39 → 9**. *Electron 40 → 43.3.0* — 40 reached end of life, so GHSA-9f4c-93c8-jc8g (sandboxed iframe bypasses `allow-popups`, high) had no backport; it matters here because `webviewTag` is enabled for the WebView beat, exactly the scenario the advisory covers. *URL scheme validation* — both `setWindowOpenHandler`s and the `shell:open-external` IPC handler passed untrusted URLs straight to `shell.openExternal`, which lets the OS launch a protocol handler for `file:`/`smb:`/custom schemes; now http/https only. *vite 5 → 8.2.1* across 9 workspaces (+ plugin-react 6, vite-plugin-dts 5, vite-plugin-electron 1.1), clearing 27 vite + 1 esbuild advisories that had no 5.x backport; two real breakages fixed — Rolldown's stricter CJS handling exposed a missing `react/jsx-runtime` external in the library builds, and stale nested vite@5 lock entries npm refused to prune. Remaining 9 = `@capacitor/cli` tar chain (mobile build CLI) + unreachable `uuid` |
| **Ink & Brass theme, unified HUD layout, HUD explanations** | **v0.9.87**: *New default theme "Ink & Brass"* — literary dark ground (`#14161f`), Georgia titles, brass pill buttons; every visible beat and HUD swept to fit across device sizes and both layout modes (last hardcoded blues gone, speaker labels honour `nameColor`, HUDs render in slot mode). *Unified screen-HUD layout*: `layoutScreenHuds` is the single packer for timer / countdown / mood / meter / inventory — groups by corner, orders by kind, stacks so nothing overlaps **across types**; global HUDs are reserved obstacles; the Character Editor shows an author-facing schematic driven by the same function. *Distraction-free title screens*: screen HUDs hidden on `titleScreen` by default, `hudOverlays.showOnTitleScreen` opts back in. *HUD explanation system*: callouts over the real packed HUD positions, as a standalone `explanation` beat or an `explainHuds` overlay on any beat; beat held `inert` until acknowledged so the player can't click past it; captions default per HUD kind and are author-overridable and translatable. Character counters seed the runtime store and resolve scoped-first in meter frames |
| **API-key relay, signed macOS builds, real transitions** | **v0.9.86**: *API-key relay for public AI stories*: new "Use a relay" export mode — the story POSTs `{provider, body}` to a generated same-origin Netlify function; the key lives in host env vars and **never ships in the HTML**; upstream endpoints hardcoded (relay can't be redirected); **streaming end-to-end for both providers** (SSE piped through the function, reassembled client-side into the plain response shape) so long generations survive serverless timeouts (Netlify's ~10 s buffered cap killed aiDialogTree); the export is **one deploy-ready zip** (story as index.html + function + netlify.toml + README with three walkthroughs: browser-only GitHub+Netlify, Netlify CLI, and a **shared classroom relay** via `ALLOWED_ORIGINS` with exact origins / dot-boundary `*.suffix` wildcards so student stories stay drag-and-drop). Validated in three live field rounds; generated-function behavior pinned by tests (CORS boundary, lookalike rejection, SSE pass-through). *macOS signing + notarization*: CI signs (Developer ID) and notarizes (ASC Team Key) every build — Gatekeeper says "Notarized Developer ID", entitlements cover camera/mic/location beats, `codesign`/`spctl`/`stapler` verify step proves each build, and **Mac auto-update finally works** (electron-updater refuses unsigned builds; one-time manual download crossing the boundary). App icon recovered (gitignore had kept it out of CI builds since the start). *Transitions get real*: dissolve is a true blur-dissolve, slide direction authorable, easing honored; verified with a new Panorama & Transitions kit (equirect + cylindrical fixtures), round 1 PASS. *aiDialogTree must branch*: prompt now hard-requires 2–3 choices per node (models were sacrificing branching for depth → single-choice "choices"); validator warns on under-branched nodes. *First-touch batch*: start-screen Import tile activated, template naming step, chat-view speaker portraits, playSound effect on every effect host, GPS point-set binding UI in XRLocationsEditor, complete rehearsal-template display settings, User Guide QA pass + 5 new screenshots |
| **Experimental-beats protocol closed (AR Scene + Indoor Location)** | **v0.9.85**: *Verification protocol complete — no beat carries the EXP badge anymore.* **AR Scene** passed three iPhone field rounds, each exposing a real bug: exports silently dropped the compiled `.mind` tracker (AssetResolver folder list predated projectZipManager — `other/`/`videos/` missing), and importing ANY project destroyed arBeat's authored exits (`updateParameters` answered every anchors update with `clearConnections()`; now only re-points edges at replaced anchor targets). Kit ships with a deterministic seeded marker + tracker compiled at kit-build time. **Indoor Location** passed a full beacon-zone mock pass (floor plan + 3 zones + equidistant determinism probe); found + fixed: Mock Sensors panel was gated on GPS-only settings so indoor-only projects couldn't be tested. *Claude 5 family support*: single-segment model ids (claude-sonnet-5 / opus-5 / fable-5) were misclassified into the legacy thinking shape → guaranteed 400 with reasoning effort; classifier fixed, default model → claude-sonnet-5. *AI failures diagnose themselves*: refusals fail fast (nonRetryable) with an actionable message; thinking-ate-the-budget says what to change; corrupted stored dates no longer crash the Projects menu. *Fixed-layout overflow contained*: title-aware collision pass, per-box `maxHeight` with indicator scroll, measured button labels, whole choice stack shifts as a unit — long runtime AI text can no longer overlap titles or push buttons off-stage |
| **Camera & embed beats graduate (QR Scan + Web View)** | **v0.9.84**: *Verification-driven release* — both beats passed full manual rounds and dropped their EXP pill; bundled importable kits ship in `examples/`. *QR Scan*: 4-station story (asaps:// beat-jump with dashed flowchart jump edges, variable + inventory URIs condition-verified, raw payload + regex accept-pattern with rejection probe) + a printable code sheet generated with the in-repo qrcode lib; CI test pins printed payloads to story beat ids. Verified desktop + iOS. *Web View*: kit with 3 deployable test pages + `${baseUrl}`-substituted story; the round exposed that the **Electron `<webview>` path had never run** (`isElectron()` failed under contextIsolation; no `webviewTag`) — fixed (userAgent detection + webviewTag on main/preview windows), giving the desktop app real `did-navigate` exit-URL matching and X-Frame-Options bypass; **postMessage exits now work in webviews** via a guest preload bridge (`webview-bridge.js` → `sendToHost` relay; same page protocol as iframes); action rows honor schema-declared buttons (no phantom "Play Again"); prompt-clipping fixed. *Web View first-class in the editor*: VE tab for webView/qrScan/arBeat, panel slot rows for surface slots, author-sized frame ("Height" slider via `slotIntent.heightPercent`, smarter fill default ~71%), and fixed-canvas support (initializer bakes prompt + 900×480 frame, migrator converts, VE shows a no-load placeholder while authoring). Fixture-lesson baked in: verification kits always close the replay loop back to the start |
| **Location-based storytelling logic + multi-language video** | **v0.9.83**: *Set GPS Location beat*: new invisible logic beat writes named GPS point sets into story state (new `geoPoints` primitive, save-serialized) in four modes — **capture** the player's live position (authored fallback when no fix), **explicit** lat/lng, **scatter** N points uniformly-by-area within a radius of the current position / another point set / explicit coords, **preset** (author-curated). GpsLocation entries bind to a set via `pointName` — one entry expands into a geofence per stored point (inherits target/radius/effects) — closing the loop: scatter → geofence → `gpsProximity` condition (the geocaching mechanic). *Walkable placement*: scatter's `placement:'walkable'` samples points ALONG footways/paths/pedestrian streets and INSIDE parks from OpenStreetMap Overpass (no API key; accessible-by-construction; uniform top-up when coverage is thin or offline); the same sampler powers preset mode's authoring **map curator** (Leaflet: center+radius, "Generate on streets & parks", drag/remove/add pins — human review filters walkable≠safe). *Field-verified* on iOS + Android + macOS with a location-agnostic field kit (zero authored coordinates); the round surfaced + fixed a real bug — GPS/Indoor skip exits (permission denied, empty point store) returned the FIRST connection = the arrival target, masquerading as success; skip exits now prefer `defaultTarget`, and the kit's fail screen documents iOS's no-prompt-when-pre-denied state. Importable verification fixtures + CI validity tests. *Multi-language video*: VideoBeat gains `videoTranslations` ({lang→videoAssetId}, applied at the data layer in export's per-language pass + preview switching; localized videos ship in exports and survive import remapping) and **captions** — cue rows authored once in the VE, translated via the standard pipeline (`captions.N.displayText`), rendered as an auto-generated WebVTT `<track>` per language in preview + exports. ~90 new tests |
| **AI Conversation first-class fixed mode + stance-aware Co-Designer** | **v0.9.82**: *AI Conversation Chat vs Dialog*: new per-beat **presentation** choice (default `chat`, existing conversations unchanged) — `chat` renders the responsive scrolling `ChatDialogView` panel; `dialog` renders a positioned back-and-forth NPC dialog box with a free-text reply (the live mic/STT input reused), like a Dialog Tree and placeable on a fixed canvas. Gained a Visual Editor tab (was missing from `visualBeatTypes`), wired into the layout migrator + SchemaLocationInitializer (dialog bakes `text`/`input` positions; chat short-circuits), and the toggle lives in the VE "Conversation Settings" (schema param `ui.scope: 've-left'`, Inspector skips it). Faithful both modes: dialog paint now renders a stage-filling background + drops the drop-shadow + styles from `theme.textBox`; chat no longer shows slot rows over a blank stage — it uses the VBE `ChatDialogView` preview seeded with the opening line; switching Chat↔Dialog re-bakes/clears the positioned elements live. *AI Dialog Tree picker fixed*: `AIDialogTreeBeat` got the v0.9.62 `layoutTemplate` unification it never received — the picker read a non-existent field and always showed "Stacked" while the beat ran from the legacy `presentationMode` (a stored `chat-scroll` beat showed "Stacked" but ran as chat); now an authoritative `layoutTemplate` with legacy migration + runtime driven from it. *Co-Designer stance-aware + undoable*: the `updateCharacter` proposal (was displayName/description/color only) now sees traits/variants/stances/policy in the story digest, proposes stance/trait/variant/`variantSelectionPolicy` changes, and derives each variant's E/A from base traits + stance at apply time; Co-Designer character edits are now undoable (routed through `UpdateCharactersCommand`, one undo step per batch) |
| **Glanceable mood HUD + AI learns the stance model** | **v0.9.81**: *Mood display redesign*: the on-stage mood HUD (a shrunk circumplex disc — a dot to hunt, no mobile scaling, overlapping cards for several characters) becomes a glanceable **CharacterMoodToken** (SVG, no canvas/DPR bugs): a coloured gradient blob sitting IN the mood's quadrant over a dark ground so position AND hue name the mood, clean-grey neutral (no muddy tint blend), four-corner quadrant compass, and a one-word self-teaching label (moodWord). **MoodRail** lays several screen-docked characters out in a wrapping per-corner row instead of stacking; the token clamps into the stage (fixes mobile clip) and takes mobileFontScale. New per-character `moodFrame.displayStyle: token\|disc` (default token; existing HUDs auto-upgrade, disc kept as detail tier), Display select in the editor; wired into all three render paths. Tap-to-expand + first-encounter reveal deferred to phase 2. *AI generation learns stance/policy*: `stance` (circumplex coords + E/A-consistency rule) and `variantSelectionPolicy: random` (rehearsal variety) added to affectPrompt.ts (canonical), storyGenerationEnhanced.ts (first variant JSON shape example), both MCP servers (exact-match, no drift), and the Ideator synthesis prompt — the import path already preserved both fields, prompts were the only gap. 12 new tests |
| **Background fit + one-name rename + VE/Preview parity** | **v0.9.80**: *Background fit*: the "Background fit" select (Contain — letterbox / Cover — crop) next to "Change Background" now appears for EVERY beat type except panorama (was spatial-only); `spatialFit` became a base Beat field (generic parse, renderer-state push that also clears stale values between beats, base toJSON persistence), SlotFlowView gained `backgroundFit` with theme-colored letterbox bars; honored in VE, Preview, and HTML exports. *VE/Preview parity*: the VE's responsive slot preview now resolves backgroundAssetId → asset URL (asset-backed backgrounds were invisible in the VE for all slot beats); root-caused the deeper divergence to React's shorthand/longhand hazard — removing a `background` shorthand between renders wipes every background longhand and the diff doesn't re-set "unchanged" ones (VE's two-phase mount triggered it; Preview never transitioned) — fixed longhands-only with a documented house rule. *One-name rename*: header title box and Browser-card rename both write project name AND story title; header renames now reach the library card/banner/window title, and Browser renames of the open project survive auto-save. *Polish*: StancePad enlarged (220-240px, ~2× axis labels); User Guide screenshots for template gallery, stance pad, and AI helper (images 45, 48-51) |
| **Project templates (.asapst) + stance visualization** | **v0.9.79**: *Templates*: "Start from a template" 4th card in the new-project picker → gallery (description, "what this shows", tags, AI badge); adaptive template shelf in the Project Browser (full cards for small libraries, slim browse-line once established); `.asapst` format à la Word's .dotx — `projectType:'template'` flag is the source of truth (extension the affordance), importing ALWAYS instantiates a fresh copy (flag stripped, overwrite impossible) so distributed masters can't be edited; "Export as Template (.asapst)" completes the teacher loop; Electron file association added; first bundled template "Rehearsal: The Difficult Client" (briefing → AI conversation with a client in 4 stance-grounded disposition variants drawn at random → debrief) with CI consistency tests. *StancePad*: interactive Leary's Rose (warmth × dominance, octant labels) in variant cards (drag writes stance + re-derives E/A — sliders follow; trait-drift ghost marker), base personality (two-way lens via full-scale inverse rotation), and AI-helper preview cards (base drag re-derives all variants). *Fixes*: Windows/cold-start double-click file-open (argv parsing + signal-based pending-open IPC handshake; macOS cold-start no longer dropped); preview debug panel badges mid-story-start injected beats as "seeded"; AI-conversation topic keywords now match case-insensitively (explicit MATCHING RULES in the LLM eval prompt). User Guide audited/updated for v0.9.78+79. 54 new tests |
| **AI character helper + disposition variants** | **v0.9.78**: *Variant selection policy*: per-character `fixed`\|`random` — with `random`, story start draws uniformly from the character's variants and every restart re-draws (rehearsal variety); authored setCharacterVariant effects still override (instructor-controlled sessions); "At story start" dropdown in the CharacterEditor variants section. *Character development helper*: CharacterDevelopmentDialog — seeded plain-language brief + disposition chips (Cooperative/Hostile/Avoidant/Ambivalent/custom) → optional AI follow-up questions with tappable answers (always skippable) → preview cards refined by free-text direction, never sliders; accept writes a real Character (base owns identity, personality per-variant; 2+ variants default to random policy). Two entry points: "✨ Develop character with AI…" in the AI-conversation beat's NPC field (seeded from scenario+personality, links the result back to the beat) and "Generate with AI" in the Character Manager template picker. *Interpersonal stance model*: dispositions are stances on the Leary/Wiggins circumplex (warmth × dominance) with Brown-Levinson politeness manifestation hints in the prompts; variant agreeableness/extraversion DERIVED from base traits + circumplex rotation (McCrae & Costa 1989) so a shy person stays shy when hostile — one Big Five model for AI-generated and hand-authored characters alike; `stance` persisted per variant; theory + refs in docs/Interpersonal-Stance-Model.md. 40 new tests |
| **Workspace flexibility + project setup up front** | **v0.9.77**: *Vertical resize (finding 9)*: Inspector AI-suggestions footer gets a drag divider (double-click resets, persisted); sidebar cluster/unclustered divider position persisted. *Large dialog editor (finding 10)*: "Open large editor" opens the same DialogTreeEditor in a max-w-6xl modal — shared render helper, same onChange path, dormant `expanded` prop now drives scroll-box height + wider indentation. *Language up front (finding 14)*: Story Language select in the New Project dialog writes translation.sourceLanguage; shared languageCatalog.ts feeds LanguageSelector + dialog + settings select; TranslationContext gains sourceLanguage synced from globalSettings — Header selector and manifest stop hardcoding English. *Cultural setting*: collapsed optional New-Project section (profile dropdown + culture/region/community fields via shared CultureSettingFields); filling it writes globalSettings.culture AND enables features.showKnowledgeGraph — declaring a culture IS the KG opt-in, resolving the per-project-flag catch-22 |
| **Stakeholder-review response — scope clarity + HIGH bugs** | **v0.9.76**: Response to the Södertörn University expert review. *Scope/outcome clarity*: AI Suggestions renamed "Suggest Next Beat" with an explicit "creates a new beat after this one — never edits the selected beat" hint; Add emotion scrolls/focuses/selects the new row and the palette header names its project-wide scope; character delete confirmation names the character; translation add-menu actions labeled **AI**/**Manual** with legend; language search moved to the top, always visible, auto-focused. *HIGH bugs*: loading an AI-generated story now asks before replacing a non-empty workspace (the old project always survived in the library — the silent swap read as "AI deleted my beats"); dead "+ Add" on AI-generated Movement Choice beats fixed (text-derived choice ids collided on duplicate text → duplicate React keys/index desync; ids now unique + collision-proof row keys); ghost "Unclustered Beats" verified already-solved (list derives live) with an adjacent leak fixed — deleteBeat now prunes spatial-cluster containerBeatPositions |
| **Co-Designer — AI collaborator for the OPEN story** | **v0.9.75**: Design-phase counterpart to the Ideator (AI menu → "Design with Co-Designer"). Teal pop-out chat grounded in a live snapshot of the open project: FULL beat text (240k-char budget; huge stories degrade to marked snippets + a `get_beat_content` tool that fetches any beat's complete content mid-conversation), plus a systemic-KG STORY STRUCTURE section (counter/variable owners+writers+gates, choice inventory, narrative vectors, FLOW WARNINGS incl. dead ends). ↻ refreshes the snapshot from live state; menu-reopen and applies refresh automatically. On explicit request the model emits reviewable change proposals (editText / updateParams / addBeat with wiring / addNote) — per-item checkboxes, validated against live state, stale-project batches refused, auto library-backup before the first apply per day (skipped under VCS), every change one undo step. Per-project session history. *Fixes en route*: Ideator/Co-Designer pop-out refs could be hijacked by an open Preview window (capture now type-gated); preview start silently ignored clicks when the engine wasn't ready (now a visible banner) |
| **AI on existing stories: transformations + beat suggestions repaired** | **v0.9.74**: Helper-command AI parse was broken on every modern model (deprecated `temperature` to Claude — the sixth body the v0.9.53 sweep missed; `max_tokens`+`temperature` to gpt-5.x; no proxy support) — now routed through the providers' generateConversationTurn. Beat suggestions fixed (5 causes: gpt-5.x reasoning-token starvation on default budgets — effectiveMaxTokens floor now blanket-applies to all OpenAI-path defaults; Local/Ollama configs never auto-restored ("AI Not Configured"); 150KB schema dumped into every prompt → ~10KB digest; params not normalized → now via core normalizeBeat; fake story metadata). New schema-derived beat vocabulary (`beatSchemaVocabulary.ts`) feeds the deterministic parser, AI prompts, and suggestions — all 32 beat types targetable/suggestable, aliases from ids+displayNames+shorthands. Verified live on Claude Opus 4.8 AND Ollama. *Export*: `<noscript>` explainer for iOS QuickLook (file attachments in Messages/Mail render with JS disabled — recipients saw an eternal spinner). *Maintenance*: 17 runtime-adapter pinning tests; undici bump clears 3 Dependabot alerts |
| **GPT-5.6 family + pro reasoning, beat multi-selection, cluster fixes, unified AI adapter** | **v0.9.73**: *AI*: OpenAI GPT-5.6 tiers supported (Sol default / Terra / Luna); opt-in "Reasoning mode: Pro" routes through OpenAI's Responses API for GPT-5.6's deepest tier, triple-gated (explicit opt-in + 5.6 model + official endpoint) so Ollama/Kimi/custom endpoints are untouched. All ~6 drifted runtime AI adapter copies consolidated into @asaps/core (runtimeAdapter + jsonExtraction, −1,655 lines); exported players inherit thinking-block stripping, reasoning-token headroom, and vision parity; two latent JSON-repair bugs fixed (key-corrupting interior-quote pass, wrong-order truncation closing). *Graph editor*: multi-selection (shift-marquee / cmd-click), group drag incl. dropping several beats into a cluster at once, "Duplicate N beats" with internal connections rewired to the copies, "Delete N beats", ghost Backspace-delete removed. *Clusters*: autosize to the member grid (drop/merge/AI pipeline), AI-generated stories auto-arrange so clusters stop overlapping beats, cluster delete no longer crashes (beats survive), beats removable via hover ⏏ or drag to "Unclustered Beats". *Layout modes*: responsive→static conversion no longer triggers the false "corrupted project — legacy format" repair alert (migrator bakes canonical kind locations). *HUD/preview*: screen-docked counter meter frames hoisted to the top-level overlay — render in both layout modes, on every beat, and in HTML exports for the first time; preview mood tracker only shows when the story actually uses affect. *Docs*: User Guide audited/updated for v0.9.70–0.9.73 features |
| **Static-project VE options + clearer layout choice** | **v0.9.72**: After switching a project to Fixed canvas (static), the Visual Editor now shows the static option set (baked element rows with z-order/lock on the pixel stage) instead of the responsive slot controls — VisualPropertiesPanel suppresses slot rows in absolute mode and its layoutMode prop now mirrors the canvas gates (projectIsResponsive || !beatHasAuthorLocations). New Project dialog explains Responsive vs Static (fixed canvas) in author terms with best-for hints and a switch-later note |
| **Story Merge + setVariable calculations + i18n completion** | **v0.9.71**: *Story Merge* (Import → Merge Story): combine another exported .asaps story into the open project — incoming beats arrive as their own cluster beside the existing graph, character collisions decided per character (same person = references rewired; keep both = renamed "Elena 2"/`elena_2`), all beat/character/asset IDs and references remapped conflict-free, variables unioned by name. *setVariable calculations*: values starting with '=' evaluate as arithmetic (`= (var1 + var2) / 100`) with variables, counters, and character-scoped counters (`alice.trust`); safe evaluator, clean fallback on div-by-zero/unknown names, existing stories unaffected. *Fixes*: text-box visibility/opacity settings honored in Preview Window + exported player + slot mode (were VE-only); character images survive .asaps export across machines (orphan-asset safety net accepted only UUID ids; all in-app uploads use timestamp ids) + video assets no longer vanish on import; runtime UI-string catalog completes translation coverage (renderer chrome, AI loading messages, inventory HUD, multiChoice labels, aiConversation openingLine, AR anchor labels) in preview AND exports |
| **Input Image beat — AI vision analysis of player photos** | **v0.9.70**: New beat type: the player submits a photo (camera on mobile via the file-input `capture` attribute, file picker on desktop), a vision-capable AI model analyzes it against an author-defined analysis prompt, and the answer text is stored in a story variable. Photos are downscaled client-side to 1568px JPEG before upload (fits vision-API limits; the image itself is never stored — only the analysis text). Every failure mode — no vision provider, player skip, timeout, API error — resolves to an author-set fallback value so the story never stalls. Works in the Preview Window and HTML exports (all three AI runtime adapters gained `analyzeImage`); Claude (all current models), OpenAI (GPT-4o+), and local/Ollama vision models supported. Branching composes with the AI Condition beat. New `imageInput` slot role + `ImageInputElement` in the renderer, editor-mode placeholder, schema-driven inspector, palette entry with AI badge. 15 new unit tests |
| **OpenAI request correctness — Ideator + packaged-app fixes** | **v0.9.69**: Ideator story generation now works with OpenAI models — the tool-call loop and conversation turns sent the legacy `max_tokens` field (rejected by GPT-5 / o-series / gpt-4o) and forced `response_format: json_object` on free-text replies; both now route through the shared request builder (Claude unaffected — separate provider). AI beat-schema fetch fixed under `file://` in the packaged app (was 404ing and silently using a stale fallback); translate/export OpenAI paths hardened with the same token-param + "json"-in-messages guards. Zscaler/corporate-proxy blocking of `api.openai.com` diagnosed as network policy (not an app bug) — workaround is the Local (Ollama) provider |
| **Corrupted-project auto-repair + AI beat fixes** | **v0.9.68**: Projects with structural damage (partial `globalSettings`, legacy `type`-format layout elements) previously crashed the preview and Settings panel or rendered blank — now detected on load, settings reset to defaults preserving valid values, beat layouts salvaged (`type`→`kind` upgrade), unrecoverable elements dropped so they regenerate, author notified once. AI Dialog Tree no longer collapses to one level (choice matching by text fallback + bigger token budget + nesting-forcing prompt). AI Conversation: comma-separated keywords, deterministic variable/turn-count exits, interactor message appears instantly. Knowledge-graph cultural-adaptation scaffold landed behind a settings flag. Core+renderer+builder test suites now run in CI |
| **Visual-editor fixes + QR/ASML correctness** | **v0.9.67**: Element-add buttons (Character/Prop/Text) restored in slot/spatial beats (were gated to absolute mode); toolbar Characters button no longer crashes on selection; character-card edit button restored. QR-Scan target-beat handling clarified with QR jumps drawn as dashed flowchart edges. ASML importer round-trips project/variable metadata it previously dropped. ~280 new tests across renderer views, camera/AR beats, STT/TTS providers, hooks, and undo/redo commands. Two web-service security advisories cleared |
| **Test-coverage hardening + bug-fix release** | **v0.9.66**: Stability release, no new authoring features. Test suite grew 2788 → **4728 passing** across core/builder/renderer; the breadth-first coverage push surfaced and fixed **nine real bugs** plus one user-facing hang. Headline runtime fix: `ClaudeProvider.generateStory` now **streams** (`messages.stream().finalMessage()`) so long high-effort generations no longer stall past the Anthropic SDK's 10-minute request timeout (the "stuck at 21 minutes" report). Other fixes: `disconnectBeats` not actually removing the edge; Claude thinking-config misclassification for date-suffixed / 4.5 model ids (default model → `claude-sonnet-4-6`); silent asset-load failure after untitled→named save (`metadata.path` not rewritten on reassociation); `DeterministicCommandParser` plural-element matching; Ren'Py author dropped for canonical `_p("""...""")`; EndScreen/AISummary phantom-restart loop on empty action. ~3700 lines of dead code removed |
| **Ideator sessions UI + Markdown export** | **v0.9.57**: The IndexedDB-backed session store scaffolded in v0.9.53 is now wired up. New SessionsPanel (history icon, opens a modal listing past conversations newest-first with timestamp, status badge — In progress / Has draft prompt / Handed off — turn count, first-user-message preview, and Load / Export / Delete actions per row). Autosave on every assistant turn, on synthesized-prompt creation, and on GENERATION_COMPLETE. New "Export" button downloads the current transcript as Markdown (`ideator-YYYY-MM-DD-HH-MM-<slug>.md`) including metadata header, every turn as readable dialogue, web-search chips as blockquotes, and the synthesized prompt + knobs if reached. New "New" button cleanly starts a fresh conversation while preserving the current in Sessions. Per-machine scoping (not per-project, since Ideator output creates new projects on handoff). Progress strip's "30-90 seconds" estimate updated to "1-3 minutes; 5-10+ for reasoning models" |
| **HTML export runtime fixes (rich-affect stories)** | **v0.9.57**: A single test export of "The Weight of Late Light" (38 beats, rich affect, AI-generated) reproduced three independent runtime bugs that didn't show in the in-app Preview Window. (1) `calculateSmartTextBoxDimensions` used charWidth = fontSize * 0.42 — same outdated multiplier the v0.9.55 SchemaLocationInitializer fix already corrected to 0.58. The runtime kept the old value; for twine theme Courier monospace at 18px it estimated ~79 chars/line when reality is ~55, so auto-grown text boxes ended up too short and overflowed into the action button. Bumped to 0.58 — matches both proportional and monospace. (2) `DefaultLocationGenerator` placed `creditsButton` at currentY (in the text area) while `restartButton` was anchored at the bottom, so both centered at the same x and rendered on top of each other ("Begredagain"). Now side-by-side at stageHeight-100 (restart right, credits left). (3) `LOCATION_TYPE_MAP.message` had a legacy fontSize 24 — sized for "The End." placeholders but 33% bigger than the body-text `text` (18). AI-generated literary endings rendered visibly oversized vs surrounding story and pushed smart-sizing to grow into 921×631. Aligned to 18 |
| **AI runtime beat hardening** | **v0.9.57**: Two layers, both from the same field report. (1) `WebAIProvider.generateContent` had no reasoning-model headroom — AIInfoTextBeat asks for maxTokens: 250 (sized for 2-3 sentences) but on GPT-5 / Kimi-K2 / o-series the hidden reasoning_content consumes that budget entirely, returning truncated JSON. Mirrored the v0.9.54 PreviewWindow shim: `effectiveMaxTokens(model, requested)` floors reasoning-model budgets at 4096, leaves non-reasoning models untouched. Lives inline in WebAIProvider (no cross-package dep on builder). (2) `AIInfoTextBeat.generateText` previously leaked raw JSON braces to the screen on parse failure — two failure paths both set `text = rawResponse`. New two-stage extraction: full JSON.parse on a `{…"text"…}` block, fallback to tolerant regex salvaging just the "text" field even from truncated JSON, then authored `fallbackText` if both fail. Under no path does raw JSON reach the user |
| **Story-gen craft: traits + variants required at rich tier** | **v0.9.57**: Strengthened the rich-affect prompt rules after observing real gaps in an AI-generated rich-tier story — zero traits on any character (collapsing rich into decorated-standard since runtime emotion modulation requires populated traits) and zero variants despite an explicit `bookmarkAffectState` naming a character transition (the bookmark captures the runtime snapshot but the variant captures the authorial shift the player sees). Both `affectPrompt.ts` (the core "rich tier" guidance) and `storyGenerationEnhanced.ts` (the Anti-Patterns section) now require: every recurring character has at least 3 Big Five trait dimensions populated (with explicit mapping examples — "disciplined" → high conscientiousness, "depressive silences" → high neuroticism), and every bookmark whose name describes a character transition pairs with a variant on that character (visibly distinct displayName, shifted mood/sentiments, setCharacterVariant Effect at the transition). Mirrored to both MCP server copies |
| **Dialog-tree text/dialog/npc false-positive fix** | **v0.9.57**: PositionedBeatView's text-element fallback matched any location whose name contained the substrings "text", "dialog", or "npc" and returned the dialog narrative. The bug surfaced on a `dialogTree` beat with a choice text *"Say no, warmly. Tell him you'll be asleep, and to text you the score with the first coffee."* — the word "text" inside the choice label hijacked the branch, so the third button rendered the speaker text instead of the choice label. Gated the keyword fallback on `loc.kind !== 'button'`; explicit-kind buttons now route to the button-label path correctly. Same fix covers "dialog" and "npc" substring collisions |
| **HTML export endless-loading fixes** | **v0.9.56**: Targeted bug-fix release driven by a field report — exports deployed to web servers were producing endless loading screens. Three independent failure modes, all fixed. (1) Folder-mode export was only running 9 of the 12 `.replace()` calls the HTML template requires; `{{TTS_CONFIG}}`, `{{TTS_LANGUAGE}}`, and `{{SHOW_SESSION_LOG}}` were emitted verbatim into the inline `window.ASAPS_CONFIG = {…}` block, producing `Unexpected token '{'` and leaving ASAPS_CONFIG undefined — every downstream access threw. Single-file mode was unaffected. (2) Cloudflare Rocket Loader was rewriting inline scripts on Cloudflare-fronted deployments, mangling the config literal AND loading the base64-data-URL player bundle before its config script. Added `data-cfasync="false"` to all 9 `<script>` tags in both export templates — Cloudflare's documented opt-out, harmless on non-Cloudflare deployments. (3) `WebPlayer` URL-fetch branch hung silently on bad zip downloads (HTML SPA fallback, slow/incomplete responses). Added a 30s AbortController fetch timeout and a ZIP magic-byte check (`PK` at offset 0) with specific error messages — "server returned an HTML page instead of the zip" when the first byte is `<`, hex preview of the first 16 bytes otherwise |
| **Visual-first-impression layout pass** | **v0.9.55**: A focused visual-quality release for AI-generated stories. People see before they think — bad layouts hurt first-impression credibility even when content is fine. Six iterations of calibration on the title→text→button stack in `SchemaLocationInitializer.ts` produced layouts that read cleanly at preview scale: `autoSizeText` charWidth multiplier 0.42→0.58 (titles stop wrapping spontaneously); TitleScreen title + author default to ≥75% stage width as visual centerpieces; text-box height clamped to availableHeight as hard ceiling (was Math.max — could overflow); title→text gap calibrated through 5 rounds to +50 (comfortable rhythm); button minWidth 120→160 ("Learn More" / "Continue" / "Play Again" stop wrapping to 2 lines); action buttons moved stageHeight-150→stageHeight-100 to use the dead air below. Plus `requireScrollToBottom` extended to OnlineContent / AIInfoText so long AI-fetched content scrolls with the existing gradient indicator + button-gate machinery instead of overflowing into the button area. New **Reset Layout** button in the Visual Editor toolbar (LayoutGrid icon) so existing beats can opt into new layout math without delete-and-re-add — re-runs `initializeLocationsFromSchema` with confirmation + undo support |
| **Long-title handling (prompt + defensive font shrink)** | **v0.9.55**: Two-pronged. Prompt-side: `storyGenerationEnhanced.ts` tells the AI explicit title-length limits — `titleScreen.title` 2-5 words ≤40 chars, `titleScreen.author` ≤40 chars, `onlineContent.title` 2-5 words ≤35 chars — with concrete short-and-good examples ("Bergen Transport") and the long-title counterexample ("Transport options in Bergen, Norway's Coastal Hub", 49 chars). Layout-side defensive backstop: if the AI ignores the rule and emits a long title anyway, the title font size auto-shrinks in 2px steps until the text fits the box's inner width, down to a 14px floor. Short titles render at full size unchanged. Logs the shrink decision so anomalies are visible |
| **gpt-5.5 default + Claude max effort tier** | **v0.9.55**: Default OpenAI model bumped `gpt-5.2 → gpt-5.5` across 8 callsites (config dialog, providers, AIService, PreviewWindow, StoryPreview, HtmlExportDialog, HtmlExporter, ai.ts comment). Verified per `developers.openai.com/api/docs/guides/reasoning` that GPT-5 reasoning levels are `none | minimal | low | medium | high | xhigh` — no `max` upstream. New `max` effort tier exposed in the UI dropdown labelled "Max (Claude 4.5+ only)" since Anthropic adaptive thinking supports five tiers (`low | medium | high | xhigh | max`). ClaudeProvider passes `max` through unchanged on adaptive; legacy `enabled`-shape models cap at xhigh's 32000 budget. Default `max_tokens` for `max` effort = 128k since thinking spans are larger. OpenAI defensive cap: if a user sets `max` globally and switches to an OpenAI provider, the effort is downgraded to `xhigh` before sending so the request doesn't 400 |
| **Ideator follow-ups: clean project independence + variant naming** | **v0.9.55**: The v0.9.54 cleanup continued. Ideator's system-prompt context line "The author is working in an ASAPS project called X" was misleading — the conversation doesn't depend on the open project's content, and the generated story creates a NEW project on handoff (not modifying the open one). Both the visible subtitle and the model-side context line are now gone; the conversation has zero anchor to the open project's identity. Plus a new craft rule in `storyGenerationEnhanced.ts`: every character variant's `displayName` must be visibly distinct from the base character's name (triggered by "How to Hold Someone" generating Sam's variant with displayName="Sam", which made the variant dropdown show "Sam" twice with no visual distinction; correct shape is "Sam (after disclosure)") |
| **Kimi end-to-end + Claude Opus 4.7 thinking** | **v0.9.54**: Kimi K2.6 now works fully end-to-end (Ideator interview, story generation, runtime AI beats) — forward `reasoning_content` on tool-call replays (Kimi rejects requests without it), use `max_completion_tokens` per Moonshot docs, tool-loop honours user `maxTokens` (was hardcoded 1500 which silently truncated reasoning models mid-arguments-JSON). Claude Opus 4.7 / Sonnet 4.6 / Haiku 4.5+ now use Anthropic's new `thinking.type='adaptive'` + `output_config.effort` shape (the legacy `thinking.type='enabled'` was deprecated upstream between sessions); older models keep the legacy `budget_tokens` shape. `max_tokens` scales with reasoning effort because thinking tokens count against it in adaptive mode (xhigh→96k, high→64k, medium→48k, low/none→32k). xhigh effort preserved correctly (low/medium/high/xhigh/max are all valid per Anthropic docs). Truncation errors now report duration, accumulated length, configured cap, and a thinking-eats-budget hint when relevant |
| **Story-gen prompt craft rules** | **v0.9.54**: Four new craft rules added to `storyGenerationEnhanced.ts`. Three universal anti-patterns: (1) transitional infoText required when invisible beats connect dialog scenes with different speakers or locations — no more characters teleporting between beats; (2) escalate or complicate prior information, don't echo it across beats with different wording; (3) choice text declaring "let it go" / "drop the case" must produce a narratively distinct path, not just flip a flag while the next beat behaves identically. One genre-gated for mystery / detective / thriller / crime / noir: evidence beats distribute fragments across discoveries; full reveal reserved for after at least two evidence beats + a path commitment; suspects don't confess the central secret on first meeting |
| **Ideator: provider-agnostic tool-use + interview tightening + Affect Depth in handoff** | **v0.9.54**: Ideator's tool-use loop (Brave Search) now works on **any tool-calling provider** — Claude, OpenAI, Kimi, Moonshot, any OpenAI-compatible — not just Claude. The OpenAIProvider's tool-use path translates between Anthropic and OpenAI function-calling schemas. Interview-loop tightened without disturbing Claude: dropped "err on the side of one more question" (which Kimi read as a hard rule and over-asked), added a recap-then-final-grounding-question pattern, added "do not loop on dimensions already covered" with explicit dimension list. Synthesis now maps content to length/complexity (multi-month + 3+ characters → long, mental-health/relationships foregrounded → complex) instead of reflexively defaulting to medium/moderate. New Affect Depth dropdown in the prompt-preview handoff form (was missing relative to the direct StoryGenerator path); synthesizer pre-populates based on conversation content (rich for emotional drama / mental health, sparse for puzzles / educational). Synthesis maxTokens 4000 → 8000 to give reasoning models room |
| **Runtime AI: Opus 4.7 AI Summary + Kimi reasoning headroom + proxy endpoint** | **v0.9.54**: Three runtime-only AI fixes. Claude `generateContent` and `generateConversationTurn` in the runtime adapter now strip `<thinking>` / `<reasoning>` blocks — fixed AI Summary on Opus 4.7 rendering as title + empty box because unstripped tags reached the renderer and the unknown elements collapsed. Runtime AI adapter uses the same-origin proxy when the Vite dev server is serving (was hardcoded `:3001` which required a separately-running `dev:api` and produced ERR_CONNECTION_REFUSED at play time). `AIInfoTextBeat`'s 250-token budget got an `effectiveMaxTokens(model, requested)` shim that bumps to 4096 floor for reasoning models — visible content was previously empty because `reasoning_content` consumed the whole budget |
| **Ideator: Conversational Ideation Tool** | **v0.9.53**: A pop-out conversational ideation assistant that interviews authors about a complex issue they want to represent with IDN, then synthesizes the transcript into a `StoryGenerationRequest` that flows through the existing AI generator. Built in collaboration with @ChidaluOC on a v0.9.33 fork; integrated into current main with the v0.9.51 schema-driven pipeline + v0.9.52 streaming + Cancel button intact. Conversation runs through Claude with optional Brave Search tool-use (visible search-query chips inline in the transcript), falls back to plain conversation when Brave key isn't set or active provider isn't Claude. Per-project session storage so authors can leave and resume a conversation later. Hand-off message protocol (SUBMIT_REQUEST / GENERATION_COMPLETE / GENERATION_FAILED) via cross-window postMessage. Plus the back-channel recovery fix for the case where the main builder is hard-reloaded mid-flow — the manager captures event.source on every incoming message so a reload doesn't permanently break the GENERATION_COMPLETE return path. Bonus: Claude `temperature` param removed from all five Claude request bodies (newer Anthropic models reject it as deprecated; @ChidaluOC's branch had this fix and was right) |
| **Character ID Clarity** | **v0.9.53**: Character Editor now shows a read-only ID field at the top of the Basic tab (the canonical reference key, frozen because conditions / sentiment refs / AI prompts / saved-state snapshots all key off it). Renamed the misleading "Internal Name" label to "Code Name" with helper text explaining it's a separate, editable label distinct from the ID. Inspector's sentiment-target autocomplete option labels expanded from `"Elena"` → `"Elena (player character)"` so Chrome's two-line `<datalist>` rendering reads as one descriptive entry instead of looking like duplicate `elena` / `Elena` items. Runtime was already tolerant via characterRef.resolveCharacter's id → name → displayName cascade — this release is purely UI clarification |
| **Streaming Generation + Live Progress** | **v0.9.52**: AI story generation now streams content tokens through a Server-Sent-Events proxy path. Two real wins: (1) connection stays warm during long reasoning pauses on slow models, eliminating the 504 timeouts seen with the buffered path (verified live on Kimi: 7,490 upstream chunks over 144s without a single timeout); (2) the StoryGenerator dialog button shows "Generating… N chars" with the count ticking up live, throttled to 10Hz so React 18's automatic batching doesn't swallow the updates. Provider-side: OpenAIProvider.makeProxyRequest gained a streaming branch that reads response.body via getReader() + TextDecoder, accumulates content, and wraps the assembled string in the same shape the buffered path returns so downstream code (schema-driven pipeline, JSON parse, normalize) is identical. Cheap version per the original task scope — no incremental JSON parsing yet. Also fixed: ConditionBeat.updateParameters didn't persist sentimentTarget / sentimentEmotion / moodAxis / emotionName, so AI-generated sentiment conditions showed empty Toward/Emotion fields in the Inspector despite correct values in the saved debug. Plus updateAffect.effects declared in schema (silences the v0.9.45+ multi-row affect-bundle warning) and tolerant non-JSON error bodies on upstream 5xx (Envoy "upstream connect error" plaintext now surfaces as a readable message instead of SyntaxError) |
| **Schema-Driven Normalize/Validate Pipeline** | **v0.9.51**: Architectural release. The four ad-hoc cleaners scattered across OpenAIProvider, AIService (×2), and App.tsx — each with its own hardcoded rules for flattening AI output into canonical shape — replaced with a single schema-driven pipeline in `@asaps/core/normalize`. New beat types and condition variants are now schema-only edits. Schema bumped 2.2 → 2.3 with a `conditionTypes` registry (16 condition variants, each with required/optional/aliases), per-beat `nested` blocks declaring how to flatten, and per-parameter `aliases` / `coerce` / `references` metadata. Pipeline runs at all four entry points: AI generation, MCP injection, zip-import, and project-load. Plus a working Cancel button (was a non-functional placeholder — now plumbs AbortSignal through providers and short-circuits the retry loop), robust 5xx error handling for upstream gateway 503s with plaintext bodies, and a schema-source-of-truth fix that resolved drift across four copies of core-beats.json (root file, public/, dist/, electron build dir) plus the Electron API server's stale in-memory cache. 25 new golden-file regression tests against real captured AI debugs catch any future divergence. Net code reduction: −67 lines in App.tsx alone, plus several hundred lines of duplicated cleanup logic deleted from AIService and AIValidator. 2,541 tests passing across core + builder, 0 failures |
| **AI Generation Fidelity Fixes** | **v0.9.50**: Several fields the AI was emitting got silently dropped before the project saved. Characters: `handleStoryGenerated` never called `setCharacters`, so the AI's character definitions vanished and `syncProjectData` then wrote whatever was in `charactersRef.current` (usually the *previous* project's characters) into the new project — explaining the long-standing "Character Editor empty / shows characters from another story" report. Affect-stack condition subfields: `sentimentTarget`, `sentimentEmotion`, `moodAxis`, `emotionName`, `traitName`, `goalId`, `goalStatus`, `variantId`, `baseline`, plus XR-condition fields, were nested under `condition.*` but neither flattening pass copied them to top-level params before `delete params.condition` — Inspector showed half-filled forms. Cluster strings: AI emits `cluster: "Act II - …"` per beat; builder never created Cluster container objects, so groupings sat unattached. Per-beat author notes (the AI's `notes: "AFFECT BOOKMARK …"` reasoning annotations) reached `beat.notes` for the first time. Inventory `quantity`: schema declares string (so authors can write `$gold`), AI emits number — generic `autoCoerceParameterPrimitives()` pass coerces primitive values to the schema-declared type. AI validator: per-condition-type required-field map replaces the flat list that emitted bogus warnings. EndScreen `connection` aliased to `restartConnection`. Translator `max_tokens` 8192 → 32768 with explicit truncation diagnostic for Brahmic / CJK / RTL targets |
| **Test-Suite Repair** | **v0.9.47**: Hotfix for two production bugs and a sweep of stale tests. ConditionBeat: timeline-reporting code (`context.getStory().getBeat(targetId)` for the diagnostic display) was throwing in story-less contexts and the throw was caught by the outer try/catch that wrapped the whole condition evaluation, returning `getNextBeat(context)` (null) instead of the correctly-computed `trueTarget` / `falseTarget`. Wrapped the timeline reporting in its own defensive try/catch. EndScreenBeat: `reset: true` only fired on the restart path; with `showRestart: false`, exiting the story left state intact. Now applies reset on every exit path. Plus stale-test alignment for TTS providers (streaming-mode result shape, `eleven_v3` default), TTSService (`playSoundFromBlobAndWait` not `playSoundFromBlob`), ConversationPromptBuilder (`CONVERSATION GOALS` not `CONVERSATION RULES`), and ttsWait. Full test suite green for the first time on this branch — 2,384 tests passing |
| **Affect-Aware AI Generation** | **v0.9.46**: Both AI generation paths (in-app providers and the standalone MCP servers) now teach the LLM the full Layer-2 + affect stack — characters as runtime entities, mood / sentiments / emotions / traits / goals / variants / dossier policies, baseline-relative conditions, bookmarks, the symmetry rule between Effects and Conditions. Tiered always-on with an `affectDepth` dial (Auto / Sparse / Standard / Rich): Auto reads the user prompt and picks (state-capitals quiz → sparse; "interactive drama about a friend's mental health crisis" → rich). Single shared module in `@asaps/core/prompts` is the source of truth; MCP servers carry manually-synced copies. Validated across 8 generation runs on GPT-5.4 + 5.5 with various reasoning levels. New `asaps_get_affect_guide` MCP tool for Claude Desktop |
| **Auto-Fix Orphan Bookmark References** | **v0.9.46**: Weaker AI models reliably author `baseline:{bookmark:"X"}` refs without the upstream `bookmarkAffectState` Effect that takes the snapshot. New `autoFixOrphanBookmarkReferences` validator pass detects orphan refs and converts them to `baseline:'initial'` — preserves the delta-from-snapshot intent while sidestepping the runtime-zero bug. Mirrors `autoFixEndingRestartConnections` / `autoFixAiSummaryMaxLength` patterns. 9 unit tests including effect-discovery via choice effects, nested dialogNode choices, and updateAffect.effects[] |
| **Project-Name Uniquify** | **v0.9.46**: AI generation was bypassing the duplicate-name check that other create paths used; convergent AI titles silently collided. New `findUniqueProjectName` helper wired into `createProject` so every entry point benefits — AI gen, manual create, ASML import, Twine import. Returns the desired name if free, else "X 1", "X 2", … skipping holes. Case-insensitive, whitespace-trimmed |
| **Calendar-Day Date Formatter** | **v0.9.46**: Fixed `Today HH:mm / Yesterday / N days ago` labels in the Project Library that used rolling-24h diffs (mislabelled yesterday-evening timestamps as "Today"). Replaced with calendar-day comparison in local timezone; added time-of-day to the Yesterday branch; switched to 24h notation throughout |
| **Affect-Effect Authoring UX** | **v0.9.45**: Inline labels on every numeric input (val/aro/Δ/sal/→) with hover tooltips, palette-backed combobox auto-complete on emotion and target fields, library of 8 intent-shaped effect templates ("empathetic — full support", "pushy / dismissive", "boundary respecting", etc.) accessible via "+ apply template…", and a live "what does this choice do?" plain-language summary block under the rows. Authors can compose multi-row affect bundles in seconds with a sanity check that updates as they tweak |
| **Baseline-Relative Conditions + Bookmarks + Templates** | **v0.9.45**: Mood/emotion/sentiment conditions get a "Compared to" switch — literal threshold (default), delta from initial (story-start / first-touch), or delta from a named bookmark. Runtime captures initials lazily *and* at seed time so off-neutral seeded characters get the right baseline. New `bookmarkAffectState` Effect snapshots affect state under an author-named handle for later comparison. 28-template library covering threshold *and* delta-from-initial flavours across mood/emotion/sentiment/trait/goal/variant, accessible from both the ConditionBeat editor and the per-beat Requirements editor. UpdateAffectBeat (the standalone affect-update beat) also migrated to the ChoiceEffectsEditor surface so it gains all 8 effect templates, the live summary, and bookmark support too — legacy single-row params auto-migrate. Closes the "has X improved?" authoring question without needing absolute thresholds |
| **Affect Condition Operators in Editor** | **v0.9.44**: The six new ConditionBeat operators introduced in v0.9.43 (mood, sentiment, emotion, trait, goal, characterVariant) are now first-class in both the Inspector's ConditionBeat type-dropdown AND the per-beat Requirements editor. Per-type forms with cascading character → goals/variants/traits dropdowns. User Guide updated with fresh screenshots and a broader content audit (Debug Tools section rebuilt, Speaker Display moved to its real home, Settings catalog restructured, Asset Manager tabs corrected). 8 stale images refreshed, 8 new images added |
| **Character Variants** | **v0.9.43**: A single Character record can carry multiple persona overlays (e.g., "introvert Alex" / "extrovert Alex" — same id, same beats, only the affect / portrait / displayName slice swaps). `setCharacterVariant` Effect for player-driven picks at story-start, `characterVariant` ConditionBeat operator for branching, atomic re-seed of mood + sentiments on switch. Linked sub-cards in the Character Manager grid with per-variant inline trait/mood/sentiment editors and portrait override |
| **Mood HUD Overlay** | **v0.9.43**: 2D mood pad on Russell's circumplex mountable as a per-character on-stage HUD or screen-docked overlay. Card layout with portrait + name header, colour-coded quadrant tints (yellow-joy / red-fear / blue-sad / green-serene), emotion-palette markers, optional qualitative descriptor ("pleased, alert"). Available in Preview Window AND deployed standalone web exports |
| **Goals + GAMYGDALA Emotion Firing** | **v0.9.43**: Authored `Character.goals[]` with optional satisfaction predicates. Runtime tracks status (open / met / failed / abandoned) and auto-fires pride+joy on met / shame+sadness on failed (scaled by goal priority, routed through trait modulation). New `setGoalStatus` Effect, new `goal` ConditionBeat operator |
| **Dossier Policy Fork** | **v0.9.43**: Per-character `dossierPolicy: 'reAnchor' \| 'reflection'` switch. Mode A rebuilds dossier from structured state every turn (no drift). Mode B accumulates per-turn reflections so the character grows. `Reflection` runtime state, 32-entry per-character cap with salience-aware eviction, new `addReflection` Effect |
| **Personality Traits + Archetypes** | **v0.9.43**: Static Big Five trait bag per character. Traits modulate emotion deltas at runtime via project-level TraitModulationProfile. New `trait` ConditionBeat operator. 10 psychology-grounded archetype presets (narcissist, anxious-introvert, conscientious-leader, free-spirit, recluse, hothead, peacekeeper, stoic, trickster, balanced) loadable from the editor with self-directed sentiment seeds |
| **Emotion Nodes + Author-Editable Palette** | **v0.9.43**: Per-character runtime emotion levels in [0, 1] decaying each beat. `fireEmotion` Effect auto-nudges mood via palette weights. Default Ekman 6 + pride/shame/interest. EmotionPaletteEditor in the Character Manager lets authors rename/reweight/add/remove |
| **2D Mood Pad in Editor** | **v0.9.43**: Russell's circumplex MoodPad in the Character Editor's Affect tab — click/drag to set initial mood, emotion-palette markers show emotional geography, sliders below for fine-tune |
| **Affect-Driven Story Endings** | **v0.9.43**: Example "Standing Beside Alex" project demonstrates mood+trust gating, three counter buckets (max/partial/failed) tracking choice quality, AI-summary beats writing tier-specific friendship retrospectives via dossier injection |
| **Asset Deletion Round-Trip** | **v0.9.36**: Removing an asset in the UI now removes the binary on disk and prunes the manifest entry for directory-format projects, so deleted assets stop being re-pushed to GitHub |
| **Git LFS Off for Assets** | **v0.9.36**: Auto-generated `.gitattributes` no longer routes assets through LFS — fixes clone/pull losing assets entirely on systems with `git-lfs` installed. Existing projects auto-migrate on next save |
| **History Tab Project Switch** | **v0.9.36**: Switching/cloning into a new repo no longer briefly shows the previous project's commit log — HistoryTab clears state synchronously on `projectPath` change |
| **Missing Assets Dialog Fix** | **v0.9.36**: Locate / Relocate All / Remove Missing now actually persist (manifest path was wrong); Remove Missing also closes the dialog on success so the popup stops re-appearing on every launch |
| **DialogTree NPC Delete** | **v0.9.36**: NPC responses now have an X button — removes the NPC line plus any nested player choices below it; preserves the preceding player choice with its target reset |
| **Background Sound Picker** | **v0.9.36**: Standalone Inspector mount now receives asset handlers, so uploading an MP3 from the Background Sound picker no longer fails with "r is not a function". Also dropped the misleading `sfx` subtype filter |
| **Cluster Drag-Into-Flowchart** | **v0.9.36**: Beats can be dragged directly onto an expanded cluster in the flowchart (not just from the sidebar). Cluster `+ Beat` buttons removed — beat creation is via the sidebar palette |
| **Electron Parity: PW Trace** | **v0.9.35**: Live red flowchart trace now works in the desktop app — added bidirectional IPC channel (`preview:send-to-main`) so the PW's VISITED_BEATS_UPDATE messages reach the main builder window in Electron, not just the web build |
| **Electron Parity: Debug Window** | **v0.9.35**: Pop-out Debug window now opens correctly in the desktop app — full Electron IPC plumbing (`createDebugWindow`, `debug:*` channels, preload `debug` object, `electronWindowOpen` ready-gate) mirroring the Preview Window setup. Was previously rejected by the main window's `setWindowOpenHandler` |
| **Path Tree: Decision Path Panel** | **v0.9.35**: Sticky right-side panel summarises committed selections from the tree as a numbered linear list (same shape as the backward analyzer's decision path), with effects pills per entry and final accumulated state |
| **State Requirements (Runtime)** | **v0.9.34**: `requires` is now a first-class authoring primitive — declare a beat's prerequisite, pick a fallback beat, and the engine redirects at runtime when the requirement is unmet. AND/OR combine modes. Universal Inspector section with condition picker + explanation + fallback + severity |
| **Requirements on the Flowchart** | **v0.9.34**: Requirement redirects render as dashed amber edges labelled with the explanation; analyzers (Reachability, BackwardAnalyzer, PathTree) now treat fallback targets as real edges so gated-only beats aren't mis-flagged as orphaned |
| **Live Current-Beat Marker** | **v0.9.34**: PW red trace now paints on beat *enter* (not after leaving), and the currently-executing beat stands out with a thicker, brighter, pulsing border |
| **Inspector State Dropdowns** | **v0.9.34**: Dropdowns populate from the full working set of items/counters/variables referenced anywhere in the story — not just character/globalSettings declarations. AI-generated stories no longer produce empty pickers |
| **Character & Asset Delete Buttons** | **v0.9.34**: Trash buttons in the character editor (both grid and list views, including selection mode) and in the asset picker. Confirmation prompts prevent accidental deletes |
| **InputText Fixes** | **v0.9.34**: Character dropdown now populated with every project character (including the player); input value no longer leaks between consecutive inputText beats without placeholders |
| **Analyzer Accuracy** | **v0.9.34**: Hub-option retry now scans 6 beats ahead for state-dependent targets (not just immediate conditionBeats); `requires-unfulfillable` is a structural ancestor-writes-state check, not simulation-based; Forward Analysis "Outcomes" count explains its breakdown (endings vs cycles vs dead-ends) |
| **AI Generation Robustness** | **v0.9.34**: `aiSummary.maxLength` numeric values (220, 400, etc.) now auto-coerced to `"short"`/`"medium"`/`"long"` enum instead of bouncing validation |
| **PathTree Analyzer** | **v0.9.33**: New Tree tab in Path Analysis — collapsed tree over simulated paths with hub detection, radio/checkbox selections, scope-aware additive state composition, and state-aware conditional branch rendering |
| **Hub Visit Log** | **v0.9.33**: Interactive visit cards for hub nodes — pick options + items across multiple visits, see accumulated state per visit, visit counterfactual scenarios no single simulator path realises |
| **Story Soft-Lock Detection** | **v0.9.33**: New StoryWarnings analyzer flags keypad soft-locks, ungated puzzles, unfulfillable `requires`, and paths that violate `requires` — with inline warnings on visit chains showing exactly where players get stuck |
| **`requires` Annotations** | **v0.9.33**: New Level-2 `StateRequirement` type on beats — authors (and AI) declare narrative gates; the analyzer validates them against path reachability |
| **Pop-Out Debug Window** | **v0.9.33**: Story Debug Tools (Reachability / Path Analysis / Story Logic) now open in a separate browser window — drag it to a second monitor while editing |
| **Preview Window Trace** | **v0.9.33**: Beats visited during a preview session are painted live on the main flowchart with a red highlight; complements the existing yellow debug highlight |
| **Claude Extended Thinking** | **v0.9.33**: AI Config Dialog exposes extended-thinking effort levels for Claude (minimal…xhigh), mapped to `thinking.budget_tokens`; Max Tokens now visible for all providers |
| **AI Prompt `requires` Teaching** | **v0.9.33**: Internal + MCP generation prompts teach the `requires` convention so AI-authored stories declare narrative gates instead of producing soft-locks |
| **Kimi K2.5 Support** | **v0.9.32**: Full end-to-end support for Kimi K2.5 as an OpenAI-compatible story generation provider (reasoning model handling, 10-minute proxy timeout, JSON repair for unescaped dialogue quotes) |
| **AI Prompt Fixes** | **v0.9.32**: EndScreen/aiSummary now get explicit restart edges to beat_0 (prompt + auto-fix); dialogTree is the default multi-choice beat, movementChoice reserved for spatial hotspots |
| **Undo/Redo for Characters & Global Settings** | **v0.9.32**: Character Editor and Global Settings edits now flow through the command system — Ctrl/Cmd+Z works for these too |
| **InputText Auto-Focus** | **v0.9.32**: Text input beats auto-focus and select sample text on entry — no extra click needed, works for consecutive InputText beats and in HTML exports |
| **SetTimer Expiry Fix** | **v0.9.32**: SetTimer continue connection no longer silently drops on save/load; keypad and inputText beats no longer block the engine on cancel |
| **AI Conversation Beat** | **v0.9.31**: Real-time AI conversations with author-defined steering rules (directions, triggers, actions) and free-form/voice input |
| **Speech-to-Text** | **v0.9.31**: Voice input for AI Conversation beats — Web Speech API (browser-native), whisper.cpp, Vosk, or OpenAI Whisper |
| **NPC Auto-Exit** | **v0.9.31**: DialogTree/AIDialogTree nodes can auto-advance without showing choices (NPC dismissals, forced exits) |
| **VideoBeat VE** | **v0.9.31**: Video selection and playback config fully in Visual Editor, respects position/size, first-frame preview in editor |
| **Local TTS/STT** | **v0.9.31**: Optional self-hosted voice via mlx-audio (Kokoro TTS) and whisper.cpp STT — zero cloud dependency for fully offline stories |
| **LLM Eval Harness** | **v0.9.31**: Automated test suites for benchmarking local LLMs (embedded playback + story generation) |
| **AI Prompt Checklist** | **v0.9.31**: Verification checklist in AI generation prompts (structural integrity, reachability, connection rules) |
| **AI Prefetching** | **v0.9.30**: Background content generation for AI beats — starts while user reads previous beat, hides API latency |
| **Session Logging** | **v0.9.30**: Exportable play session logs (beat path, choices, AI outputs, branch decisions) in PW and HTML exports |
| **Rich Text** | **v0.9.30**: Markdown-lite formatting (**bold**, *italic*, ~~strikethrough~~) in text boxes — VE and Preview |
| **VE Translation** | **v0.9.30**: Visual Editor shows translated text when a translation language is active |
| **AI Dialog Reasoning** | **v0.9.30**: Routing plans, exit reasons, personalization improvements for AIDialogTree |
| **Text-to-Speech** | **v0.9.29**: Cloud TTS (OpenAI, ElevenLabs) and Web Speech API with streaming audio, per-speaker voice routing |
| **Speaker System** | **v0.9.29**: Per-beat speaker assignment with portrait display, translatable names, TTS voice mapping |
| **TTS in HTML Export** | **v0.9.29**: Embedded TTS with language-aware voice switching on translation change |
| **EndScreen Reset Fix** | **v0.9.29**: State properly resets on restart, deferred to Play Again click, selective reset working |
| **Directory Project Safety** | **v0.9.29**: Full disk read on session restore prevents data loss from stale IndexedDB |
| **360° Panorama Beat** | **v0.9.28**: New interactive beat type with hotspot navigation, equirectangular/cylindrical projections, Photo Sphere Viewer |
| **Panorama Visual Editor** | **v0.9.28**: Drag-and-drop hotspot placement, location assignment, image markers, per-element overrides |
| **Panorama HTML Export** | **v0.9.28**: Fixed asset ID extraction, environment node URL resolution, and blob URL handling for file:// contexts |
| **Electron 40** | **v0.9.27**: Upgraded from EOL Electron 33 to latest Electron 40 (Chromium 144, Node 24, supported until June 2026) |
| **MCP SDK Security** | **v0.9.27**: Bumped @modelcontextprotocol/sdk to 1.25.2, fixing 4 high-severity alerts |
| **InputText Autofocus** | **v0.9.27**: Input fields autofocus on render — interactors can type immediately |
| **Debug Analyzer: Variable Recognition** | **v0.9.26**: inputText/keypad beats now recognized as variable/counter setters — no more false "never set" warnings |
| **Debug Analyzer: Keypad Connections** | **v0.9.26**: Keypad failTarget connections visible in flowchart and traversed by reachability analyzer |
| **Translation Bleed Fix** | **v0.9.26**: Translations from open project no longer bleed into AI-generated stories |
| **Translation Staleness Fixes** | **v0.9.26**: Fixed 99% stuck progress, false stale markers on directory load and git reset |
| **AI Generation Safety** | **v0.9.26**: Auto-save paused during AI generation, directory/git projects protected from overwrite |
| **Git Force Push** | **v0.9.26**: Force push option in push rejection dialog, improved git reset stability |
| **AI Prompt Sync (Keypad + Credits)** | **v0.9.25**: Both AI generation systems now document keypad beat and endScreen credits page parameters |
| **HTML Export Credits Translation** | **v0.9.25**: Credits page fields (title, body, close text) now extracted for AI on-the-fly translation |
| **EndScreen Credits Translation** | **v0.9.25**: Credits page fields translatable, continue button translation, language deletion |
| **Visual Editor HUD Fix** | **v0.9.25**: HUD overlays (timer, countdown, fictional time) now render in the Visual Editor |
| **Language-Aware AI Beats** | **v0.9.24**: AI beats generate content in the active translation language with translated preview UI |
| **Bi-directional Textbox Expansion** | **v0.9.24**: Text boxes grow upward when downward space is limited (mirrors horizontal xOffset pattern) |
| **Button Auto-Height** | **v0.9.24**: Buttons with stored dimensions auto-expand height to prevent text clipping |
| **Unified Layout Engine** | **v0.9.23**: Visual Editor and Preview now use identical smart sizing and collision detection |
| **EndScreen Credits Page** | **v0.9.23**: Customizable scrollable credits page for EndScreen beats |
| **Visual Editor Undo/Redo** | **v0.9.23**: Full undo/redo for element moves, resizes, text edits |
| **Granular EndScreen Reset** | **v0.9.23**: Reset variables, inventory, timers independently |
| **Timer Interrupt Fix** | **v0.9.23**: Engine loop no longer stalls on timer interrupt during performAction |
| **Project Switch Fix** | **v0.9.22**: Clear UI state on project switch to prevent cross-project beat leakage |
| **Advisory Editing Locks** | **v0.9.22**: Beat-level editing locks for Git collaboration — purple canvas indicators + Inspector warnings |
| **EndScreen Variables** | **v0.9.22**: `${variable}` interpolation now works in EndScreen button text |
| **MovementChoice/PickProp** | **v0.9.22**: Question text now appears correctly in the Visual Editor |
| **Mobile Font Scaling** | **v0.9.21**: Font scaling decoupled from cover mode — readable text on mobile without edge cropping |
| **Native Mobile Mode** | **v0.9.21**: New option for projects designed at mobile dimensions — disables all mobile adaptations |
| **Mobile Renderer** | **v0.9.21**: Improved mobile-responsive rendering for HUD overlays, inventory, meters, and dialogs |
| **Translation + Undo Fix** | **v0.9.20**: Undo no longer overwrites translations when a translation language is active |
| **Undo/Redo** | **v0.9.19**: All beat operations (edit, add, delete, move) now support Ctrl+Z / Cmd+Z undo/redo |
| **History Panel** | **v0.9.19**: Clickable history dropdown in toolbar — view, jump to, and clear command history |
| **Translation Persistence** | **v0.9.18**: Translations load on startup, survive push/pull, VCS-aware with staleness detection |
| **Multi-Language AI** | **v0.9.18**: AI can generate stories in multiple languages with translation output |
| **Windows Fixes** | **v0.9.18**: EPERM home dir fix, single-instance lock, translation loading on startup |
| **Build Numbering** | **v0.9.18**: CI-driven build numbers for version tracking (v0.9.18.{build}) |
| **Windows Git VCS Fix** | **FIX in v0.9.17**: Git version control now works on Windows (path separators, auto-detect git.exe) |
| **Stability Fixes** | **FIX in v0.9.17**: Cluster crash, VCS double-init, asset loading, UI reset, re-render reduction |
| **AI Prompt Sync** | **v0.9.18**: Internal and MCP prompts fully synchronized with translation support |
| **Test Coverage** | **v0.9.18**: 148 new tests (122 from v0.9.17 + 26 for translation wiring, expandPath, beat extraction) |
| **Fictional Time System** | In-story date/time tracking with set/advance/subtract, condition checking, and Timer HUD display (v0.9.15) |
| **Timer/Countdown HUD** | Timer HUD (countdown, fictional time, or narrative text) and Countdown Meter HUD overlays (v0.9.15) |
| **Recursive Dialog Trees** | `__self__` target for looping dialogs with per-choice visited tracking (v0.9.15) |
| **Keypad Beat** | Numeric keypad for phone, safe lock, PIN entry with code validation (v0.9.15) |
| **Visual Editor UX** | Multi-select, alignment/distribute tools, snap guides, element grouping (v0.9.15) |
| **Choice Effects** | Unified variable/counter/inventory effects on dialog and movement choices (v0.9.15) |
| **Git VCS Integration** | Full Git version control — commit, push, pull, branch, merge conflicts, clone repository (v0.9.14) |
| **AI Dialog Fix** | Fixed AIDialogTree generation across all players, updated OpenAI defaults to GPT-5.2 (v0.9.13) |
| **HTML Export** | Export stories as standalone HTML files with splash screen, counter HUD, and inventory icons (v0.9.12) |
| **Unified Rendering** | WYSIWYG alignment between visual editor and preview (v0.9.12) |
| **Independent Preview Window** | Preview in separate window with path-based presets and InputText value entry (v0.9.11) |
| **UI Tooltips** | Descriptive tooltips throughout app to help beginners (v0.9.11) |
| **Transformation Commands** | Bulk rename/delete/merge for characters, variables, beats (v0.9.9) |
| **AI Runtime Beats** | aiInfoText, aiDurScreen for dynamic AI-generated content during playback (v0.9.9) |
| **Text Variations** | Random text selection for Info Text and Duration Screen beats (v0.9.9) |
| **AI-Based Beats** | AI Summary, Online Content, AI Condition, AI Dialog Tree beats for dynamic content |
| Assets (graphics, sounds, sprite animations) | Fully implemented |
| Visual dialog editor | Supports all phases of dialog trees (v0.9.4) |
| Project switching | Fixed in v0.9.22 — UI state properly cleared on switch |
| Animation system | Fully implemented with visual path editor (v0.9.1) |
| Character meter frames | HUD overlays for counters (v0.9.2) |
| Chat-style dialog mode | New presentation modes for DialogTree (v0.9.3) |
| DialogTree Merge Tool | Auto-detection of mergeable beats, visual merge UI (v0.9.4) |
| Search & Replace | Project-wide search across beats, characters, assets (v0.9.4) |
| Twine Import | Import SugarCube and Harlowe stories with proper boolean handling (v0.9.6) |
| Beat Notes | Author annotations for beats (not shown to players) (v0.9.6) |
| Timer Progress Bar | Visual timer for default target delays (v0.9.6) |
| Visual Inventory System | Interactor-facing inventory display with configurable HUD overlay (v0.9.6) |
| Path Analysis | StateSimulationAnalyzer for accurate hub-and-spoke patterns (v0.9.10) |
| Cluster system (collapsible beat groups) | Implemented: collapsible flowchart clusters, folder view in sidebar, draggable beats in containers |
| Legacy ASML import | Improved in v0.9.0; older format files should now import correctly |

## Feature Deep-Dives by Version

### 🌐 Multi-Language Translation (v0.9.18)

Create interactive narratives in multiple languages with both manual and AI-assisted translation:

- **AI-Generated Translations**: Tell the AI to generate a story in multiple languages (e.g., English + German + French) and it produces the full story with translations included
- **Manual Translation Workflow**: Add target languages, translate strings in the inspector, track completion per language
- **Staleness Detection**: When source text is edited, translations are automatically marked as stale with visual indicators on beats
- **VCS-Aware Persistence**: Translations survive git push/pull cycles, load on startup, and integrate with the version control panel
- **Beat-Level Indicators**: Amber triangle on beats with stale translations, alongside green/orange VCS change dots
- **Full Round-Trip**: Generate → edit → translate → save → reload → edit — translations persist across the entire workflow

### ⏱️ Timer HUD, Fictional Time & Countdown Meter (v0.9.15)

Persistent HUD overlays that display across all beats:

- **Timer HUD**: Auto-detects content — countdown timer, fictional time, manual text, or static text
- **Fictional Time**: Track in-story date/time (e.g. "4 April 1968, 9:00 AM") with set/advance/subtract operations and condition-based branching
- **Countdown Meter**: Counter-driven progress bar with warning/critical color thresholds
- **Per-beat control**: `timeDisplayMode` (fictionalTime / manual / none) on each beat
- **Configurable**: Position, colors, opacity, labels — all in the new Global Settings HUD tab

### 🔢 Keypad Beat (v0.9.15)

New beat type for numeric input interactions:

- **3 layouts**: Numeric, Phone, PIN — each with appropriate button labels
- **Code validation**: Set a correct code with max attempts and fail-target beat
- **Masked input**: Show dots for PIN entry, configurable digit display
- **Full editor support**: Interactive keypad in both visual editor and preview

### 🎨 Visual Editor UX (v0.9.15)

Major usability improvements to the visual beat editor:

- **Multi-select**: Shift+click or rubber-band selection, alignment and distribute tools
- **Snap guides**: Smart alignment guides when dragging elements
- **Element grouping**: Group elements that move together
- **Choice effects**: Set variables, counters, and inventory directly from dialog/movement choices

### 🔀 Git Version Control (v0.9.14)

Collaborative story authoring with built-in Git support in the desktop app:

- **VCS panel**: View pending changes, commit history, and branch info in the sidebar
- **Full Git workflow**: Commit, push, pull, branch, and merge — all from within the app
- **Clone Repository**: Clone a remote repo directly from the File menu
- **Merge conflict resolution**: Detect and resolve conflicts with guided UI
- **Directory format**: Projects saved as individual JSON files for clean diffs

### 📦 HTML Export (v0.9.12)

Export your stories as self-contained HTML files that run anywhere:

- **Splash screen**: Professional loading experience
- **Counter HUD**: Visual display of counters/stats during gameplay
- **Inventory icons**: Visual inventory system with item icons
- **Tailwind CSS**: Modern styling that works across browsers
- **Zero dependencies**: Single HTML file runs offline in any browser

**Note**: AI-based beats (aiInfoText, aiDurScreen, aiSummary, aiCondition) are not yet supported in HTML export. aiDialogTree now works in the web player (v0.9.13). Stories using unsupported AI beats will show fallback text instead.

### 🖥️ Independent Preview Window (v0.9.11)

The preview system has been completely redesigned:

- **Separate window**: Preview now opens in its own dedicated window for side-by-side editing and testing
- **Path-based presets**: Automatically analyzes all paths to a beat and generates state presets
- **InputText value entry**: Enter custom values when paths include inputText beats (instead of auto-generated placeholders)
- **Debug panel**: Real-time display of current beat, visited beats, variables, and counters
- **Keyboard shortcuts**: Space (pause/resume), Escape (stop), I (toggle inventory)

**UI Tooltips**: Descriptive tooltips throughout the app help beginners understand beat types, settings, and controls.

### 🚀 Productivity Features (v0.9.9)

**Transformation Commands** - Bulk operations for efficient story editing:
- Rename/delete/merge characters, variables, and beats across entire story
- Deterministic parsing ensures reliable operation without AI hallucination

**Inventory Quantity Functions** - Enhanced inventory system:
- `getInventoryQuantity(item)`, `setInventoryQuantity(item, n)`, `addInventoryQuantity(item, n)`, `removeInventoryQuantity(item, n)`
- Use in conditions or arithmetic operations

**Text Variations** - Random text selection for replay value:
- Add multiple text variations to Info Text and Duration Screen beats
- One randomly selected at runtime for narrative variety

### 🤖 AI-Based Beats (v0.9.8+)

AI beats enable dynamic, personalized story experiences that respond to player choices in real-time:

- **AI Info Text**: AI-generated contextual text with Continue button (v0.9.9)
- **AI Duration Screen**: AI-generated text with auto-advance based on reading speed (v0.9.9)
- **AI Summary Beat**: Generates a narrative summary of the player's journey at story end
- **Online Content Beat**: Fetches and displays real-time information from the web (weather, news, facts)
- **AI Condition Beat**: Uses AI to evaluate complex conditions based on story context
- **AI Dialog Tree Beat**: Dynamically generates dialog choices and responses

**AI Provider Recommendations**:

| Use Case | Recommended Models |
|----------|-------------------|
| AI beats during playback | **Gemma 3 4B** via Ollama (fast, local, capable) |
| Story generation | **Claude**, **GPT**, or **Kimi K2** (superior creative writing) |

Configure AI providers in **Settings → AI Configuration**. Local models via Ollama are recommended for playback to ensure fast response times.

## Older Release Notes

For recent releases, see [`Progress.md`](Progress.md) (narrative notes with
rationale). The entries below preserve the earlier, bullet-style release notes
from before `Progress.md` existed.

### v0.9.18 (2026-02-17)
- **Multi-Language Interactive Narratives**: Support for manual and AI-based translations to create multi-language interactive narratives
  - AI can generate complete stories in multiple languages (e.g., "Create a mystery in English, German, and French")
  - Translation persistence: load on startup, survive git push/pull, persist across sessions
  - Staleness detection: source edits automatically flag affected translations
  - Internal and MCP AI prompts fully synchronized with translation key format documentation
- **Windows Fixes**: EPERM home directory resolution, single-instance lock (no duplicate windows), translation loading on startup
- **CI Build Numbering**: Automatic build number tracking for version identification (v0.9.18.{build})
- **26 New Tests**: expandPath async resolution, extractBeatSourceStrings for all beat types, DirectoryAdapter translation wiring

### v0.9.10 (2026-01-26)
- **Improved Path Analysis**: New StateSimulationAnalyzer for accurate hub-and-spoke story patterns
  - Simulates actual gameplay with full state tracking
  - Correctly handles patterns where players visit multiple locations in any order
  - Finds all valid orderings (e.g., 24 orderings × 4 endings = 96 paths)
  - Properly highlights condition-gated beats (e.g., `beat_incomplete`)
- **ASML Fix**: Parse `<connection>` elements within titleScreen beats

### v0.9.9 (2026-01-25)
- **Transformation Commands**: Bulk rename/delete/merge operations for characters, variables, and beats
  - Deterministic sentence-based parsing for reliable operation
  - Full undo support for all transformation commands
- **Inventory Quantity Functions**: Enhanced inventory with quantity tracking
  - `getInventoryQuantity`, `setInventoryQuantity`, `addInventoryQuantity`, `removeInventoryQuantity`
  - Use in conditions and arithmetic expressions
- **Text Variations**: Random text selection for Info Text and Duration Screen beats
  - Add multiple text variations that combine with main text
  - One randomly selected at runtime for narrative variety
- **AI Info Text Beat**: AI-generated contextual text with Continue button
  - Personalized narrative that adapts to player state
  - Response caching based on context hash
- **AI Duration Screen Beat**: AI-generated text with auto-advance
  - Calculates display time based on reading speed (words per minute)
  - Configurable min/max duration bounds
- **Beat Rename**: introText → infoText (automatic migration for existing projects)
- **Documentation**: Comprehensive USER_GUIDE.md replaces tutorial folder

### v0.9.7 (2026-01-16)
- **AI Provider Improvements**: Fixed external AI providers (OpenAI, Claude, Kimi) in desktop app
  - Proxy now works for default OpenAI endpoint (not just custom URLs)
  - Added default base URLs for OpenAI and Claude APIs
  - GPT-5 reasoning models: increased token limit to 32000 for output
  - Added 5-minute timeout for slow AI responses
- **MCP Integration Toggle**: New app settings option to enable/disable MCP WebSocket
  - Disabled by default to reduce console noise
  - Access via app menu (macOS) or Settings menu (Windows/Linux)
  - Setting persists across app restarts
- **Ren'Py Theme Import (Initial)**: Early support for importing Ren'Py visual novel themes
  - Parse gui.rpy for colors, fonts, and textbox positioning
  - Extract and apply textbox.png frame graphics
  - Map Ren'Py color variables to ASAPS theme system
- **AI Config Dialog**: Fixed scrolling on smaller screens
- **Example Stories**: Removed from git tracking (will be re-added with project storage integration)

### v0.9.6 (2026-01-13)
- **Visual Inventory System**: Implemented interactor-facing inventory display with configurable HUD overlay
  - Grid layout with item icons, names, and quantity badges
  - Configurable positioning (dock to character or screen anchor)
  - Style options: background, border, opacity, item size
- **Beat Notes**: Author annotations for any beat (not shown to players)
  - Collapsible section at bottom of Inspector
  - Persists with beat and exports to ASML
- **Timer Progress Bar**: Visual progress indicator for default target delays
  - Horizontal bar at top of preview stage
  - Color gradient from green to red as time expires
- **Twine Import Fixes**: Critical bug fixes for variable handling
  - Fixed boolean type consistency between set and check operations
  - Fixed empty parameters in additional beats (ConditionBeat)
  - Fixed boolean `false` display in SetVariable inspector
- **ConditionBeat Cleanup**: Removed deprecated `left`/`right` properties (use `variableName`/`value`)
- **Test Coverage**: Added comprehensive tests for ConditionBeat, SetVariableBeat, SetTimerBeat, AddRemoveInventoryBeat, MovementChoiceBeat, RandomTargetBeat, StoryContext, BackwardAnalyzer

### v0.9.5 (2026-01-12)
- **Twine Import**: Import interactive fiction stories from Twine (SugarCube 2.x and Harlowe 3.x formats)
  - Automatic beat type classification from passage analysis
  - Variable conversion from Twine `$var` to ASAPS `$var$` format
  - Conditional branching support with ConditionBeat conversion
  - Link position detection (inline vs. end-of-passage choices)
- **AI Documentation**: Enhanced MCP server documentation for better story generation
  - Animation system overview, expanded beat type descriptions
  - DialogTree presentation modes, visited beat tracking
- **Bug fixes**: Fixed Twine import project naming, paused auto-save during preview

### v0.9.4 (2026-01-10)
- **DialogTree Merge Tool**: New tool to consolidate multiple DialogTree beats into nested conversations
  - Auto-detection of mergeable beat groups (DialogTree→DialogTree with single incoming links)
  - Suggested merges displayed in purple-highlighted section
  - Manual selection with drag-to-reorder and live preview
  - Visual Editor properly updates after merge with correct phases
- **Project-wide Search & Replace**: Find and replace text across all story content
  - Search options: case-sensitive, whole word, regex
  - Scope toggles: beats, characters, assets, metadata
  - Results with context highlighting, click to navigate
- **Chat dialog mode fix**: Fixed subsequent NPC messages not appearing after player choices
- **Visual Editor improvements**: Beat version tracking for reliable UI updates, improved button autosizing

### v0.9.3 (2026-01-09)
- **Bug fixes and stability improvements**:
  - Fixed cluster naming modal not appearing in Electron app (replaced `prompt()` with custom modal)
  - Fixed MovementChoice/PickProp targets not being added when set after initial beat creation
  - Fixed backgrounds persisting between beats (centralized background clearing in Beat.execute)
  - Fixed chat dialog mode not showing NPC text after first message (proper chat history management)
- **Centralized background handling**: Background state now managed in base Beat class, eliminating redundant code in individual beats
- **Chat mode improvements**: Added `clearChatHistory` to IRenderer interface for proper message reset between dialogs

### v0.9.2 (2026-01-07)
- **Character meter frame HUD**: Configurable overlay for displaying character counters (health, energy, etc.) as visual bars
- **Meter frame docking**: Dock to character (8 anchor positions) or fixed to screen corners
- **Meter frame styling**: Background, border, opacity, meter dimensions, and label visibility options
- **Simplified counter display**: All visible counters auto-appear when meter frame is enabled
- **Character image fix**: Fixed character images not showing in Character Manager grid/list view

### v0.9.1 (2026-01-05)
- **Path animation system**: Complete implementation for moving elements along curves during playback
- **Visual animation editor**: PathCanvas with actual element rendering, bezier curve editing
- **Waypoint controls**: Duration, easing, scale, rotation, opacity, flip H/V per waypoint
- **Animation playback**: RequestAnimationFrame-based engine with play/pause/stop/seek
- **Transform interpolation**: Smooth interpolation of all transform properties along paths

### v0.9.0 (2024-12-29)
- **Unified Import/Export menus**: Dropdown menus in header consolidating all import/export options, including new "Export ASML with Assets" option that creates a ZIP with organized asset folders
- **Enhanced beat selection**: Cyan highlighting for selected beats (distinct from path analysis highlighting), auto-center and zoom (80%) when selecting beats in flowchart
- **Visual editor resize handles**: Corner resize handles for elements in the visual editor, allowing direct drag-to-resize
- **Project Library improvements**: Select All checkbox in list view, individual checkboxes always visible in list view for quick multi-select
- **Auto-save fix**: Empty default projects (only title/intro/end beats) no longer auto-saved, reducing clutter
- **Cluster beat collision detection**: Beats inside clusters are properly spaced during auto-arrange to prevent overlapping
- **Legacy ASML import fixes**: globalTimer beats now correctly mapped to setTimer, timer values auto-converted from milliseconds to seconds, endScreen title/button elements properly parsed
- **Button sound completion**: Button sounds now play completely before transitioning to the next beat

### v0.8.9 (2024-12-24)
- **Theme system**: Comprehensive theme management with built-in presets (Visual Novel, Text Adventure, Point & Click), custom theme creation, and theme inheritance
- **Built-in theme presets**: Three professionally designed themes matching popular interactive fiction styles
- **Theme UI**: Theme selector dropdown in Global Settings, "Save as Theme" button, modified indicator
- **Hotspot visibility controls**: New settings for hotspot opacity, show/hide hotspots, show/hide labels, and preview mode visibility (visible, on hover, invisible)
- **Per-element hotspot overrides**: Individual hotspots can override global visibility settings
- **Custom tooltips**: Themed tooltips replace browser native tooltips with immediate display
- **Typewriter text animation**: True character-by-character text reveal with stable positioning (no text shifting)
- **Sequential title animation**: Title animates first, then author, with configurable speed
- **Database upgrade**: IndexedDB v3 with theme storage (themes, theme-assets, theme-asset-metadata stores)

### v0.8.8 (2024-12-12)
- **Preview zoom controls**: Add zoom in/out buttons, percentage indicator, and "Fit" button for auto-scale to window
- **Preview scaling**: Stage automatically scales to fit dialog window while maintaining aspect ratio
- **Default theme change**: New projects now use a light blue background (#87CEEB) with white text boxes and black text instead of dark theme
- **Theme settings applied before preview**: Global settings (colors, backgrounds) are now applied before preview starts
- **Self-contained stories**: Environment.nodes populated from builder assets for standalone story support
- **ReactRenderer refactoring**: Simplified and cleaned up rendering code

### v0.8.7 (2025-12-11)
- **Cluster background images**: Add optional floorplan/map images to clusters with independent scale and opacity
- **Cluster map UI**: Popover controls for selecting, scaling, and adjusting opacity of cluster background images
- **ASML cluster map support**: Serialize mapScale and mapOpacity attributes for cluster background images
- **Beat positions persistence**: Fix beat positions within clusters not saving after project reload
- **Beat renaming fix**: Fix beat name changes not persisting (name field now triggers immediate update)
- **Flowchart stability**: Fix flowchart becoming empty after closing Asset Manager (ref pattern fix)
- **Type consistency**: Fix containerBeatPositions fallback from object to array format

### v0.8.6 (2025-12-10)
- **Enhanced cluster system**: Clusters are containers to help organize projects into sections (e.g., "In the House", "In the Forest"). They appear as collapsible mini-flowcharts in the main graph and as folders in the sidebar.
- **Cluster UI controls**: Mini-flowchart view with zoom controls, fit view, and auto-arrange buttons
- **Cluster internal connections**: Visual connections between beats inside clusters with proper handle alignment
- **Cluster external connections**: Visual indicators for connections entering/leaving clusters
- **Edge routing around clusters**: Returning connections automatically route above or below clusters instead of through them
- **Cluster drag improvements**: Fix beat drag constraints allowing positioning at cluster top edge
- **Cluster resize fix**: Fix resize jump issue when starting to drag cluster viewport
- **Sidebar cluster folders**: Collapsible folder view showing beats organized by cluster
- **Drag beats to clusters**: Drag beats from sidebar into cluster folders or expanded cluster viewports
- **AI cluster awareness**: AI story generation (both internal and MCP) now understands clusters and can organize stories into sections

### v0.8.5 (2025-12-09)
- **Auto-layout**: Add auto-layout button for automatic flowchart arrangement
- **Tree layout algorithm**: Improved Reingold-Tilford layout with external connections support
- **Test suites**: Comprehensive test coverage for MCP servers and AI functions
- **Bulk delete**: Add bulk delete for projects in project modal
- **Local LLM support**: Add Ollama/Local LLM preset option to AI configuration
- **MCP connection fixes**: Fix dialogTree connections not being extracted from MCP-injected stories
- **AI validation**: Improved AI story validation and debug tools
- **Fresh clone fixes**: Fix build issues on fresh clone (generate-beat-types.ts now tracked)
- **UI improvements**: Various UI fixes and empty project handling
- **ConditionBeat fix**: Fix counter conditions not exporting/validating correctly (variableName/value fields)
- **setVariable AI prompts**: Clarify that setVariable beats can only modify one variable per beat (prevents AI misgeneration)

### v0.8.0 (2025-12-07)
- Initial beta release
- Visual story builder with drag-and-drop interface
- Graph-based story editor with ReactFlow
- 14+ beat types for interactive narratives
- AI-assisted content generation (OpenAI, Anthropic)
- MCP server integration for AI assistants
- ASML XML import/export
- Legacy ASML file support with automatic migration
