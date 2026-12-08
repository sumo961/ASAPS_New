/**
 * What a story does with snapshots (the saveSnapshot / restoreSnapshot
 * effects), for the editors: the names in use, and whether anything is ever
 * restored. Accepts Beat instances or plain beat data.
 */
import { SNAPSHOT_PARTS, type SnapshotPart } from '@asaps/core';

export interface SnapshotUse {
  /** Names some beat saves. */
  saved: string[];
  /** Names some beat restores. */
  restored: string[];
  /** A restore that takes memories away ('experience', or everything). */
  forgets: boolean;
}

export function snapshotUse(beats: ReadonlyArray<any> | undefined): SnapshotUse {
  const saved = new Set<string>();
  const restored = new Set<string>();
  let forgets = false;
  const walk = (v: any) => {
    if (Array.isArray(v)) { v.forEach(walk); return; }
    if (!v || typeof v !== 'object') return;
    if (typeof v.target === 'string' && v.target) {
      if (v.type === 'saveSnapshot') saved.add(v.target);
      if (v.type === 'restoreSnapshot') {
        restored.add(v.target);
        if (!Array.isArray(v.parts) || v.parts.length === 0 || v.parts.includes('experience')) forgets = true;
      }
    }
    for (const k of Object.keys(v)) walk(v[k]);
  };
  for (const beat of beats ?? []) {
    if (!beat) continue;
    walk(typeof beat.getParameters === 'function' ? beat.getParameters() : beat.parameters);
    walk(beat.connections);
    walk(beat.requires);
  }
  return { saved: [...saved].sort(), restored: [...restored].sort(), forgets };
}

/** The parts of a Restore Snapshot, in the author's words. */
export const SNAPSHOT_PART_LABELS: Record<SnapshotPart, { label: string; help: string }> = {
  variables: { label: 'Variables', help: 'Story variables go back to their saved values.' },
  counters: { label: 'Counters', help: "Story counters and the characters' counters go back to their saved values." },
  items: { label: 'Items', help: "The player's and the characters' inventories go back to what they held." },
  characters: { label: 'Characters', help: 'Feelings, moods, goals and the active variant of each character go back.' },
  roles: { label: 'Roles', help: 'Every role goes back to whoever played it when the snapshot was saved.' },
  clock: { label: 'Story clock', help: 'The fictional time goes back.' },
  timers: { label: 'Timers', help: 'Set Timer countdowns go back to the time they had left; timers started since are stopped.' },
  experience: { label: 'What the story remembers', help: 'Visited beats, taken choices and conversations since the snapshot are forgotten. They still happened: a visited check can ask for that.' },
};

export const ALL_SNAPSHOT_PARTS: readonly SnapshotPart[] = SNAPSHOT_PARTS;
