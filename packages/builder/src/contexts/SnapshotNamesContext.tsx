/**
 * The snapshot names the story uses, for the effects editor's Save /
 * Restore Snapshot name field. Read on demand (a function, not a list) so
 * editing a beat does not walk the story unless such a field is on screen.
 */
import { createContext, useContext } from 'react';
import type { SnapshotUse } from '../utils/snapshotUse';

const none: SnapshotUse = { saved: [], restored: [], forgets: false };
export const SnapshotNamesContext = createContext<() => SnapshotUse>(() => none);
export const useSnapshotUse = () => useContext(SnapshotNamesContext);
