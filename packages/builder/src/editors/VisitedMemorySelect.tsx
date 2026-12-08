/**
 * A visited-beat check's "which record": what the story remembers (the
 * default), what really happened, or what happened and was forgotten. Only
 * a story that restores snapshots can forget, so the choice is offered only
 * there, or where a check already carries one.
 */
import React, { useMemo } from 'react';
import { snapshotUse } from '../utils/snapshotUse';

type Memory = 'actual' | 'forgotten' | undefined;

export const VisitedMemorySelect: React.FC<{
  value: unknown;
  onChange: (memory: Memory) => void;
  beats: ReadonlyArray<any> | undefined;
  className?: string;
}> = ({ value, onChange, beats, className }) => {
  const forgets = useMemo(() => snapshotUse(beats).forgets, [beats]);
  const current = value === 'actual' || value === 'forgotten' ? value : '';
  if (!forgets && !current) return null;
  return (
    <select
      value={current}
      onChange={(e) => onChange((e.target.value || undefined) as Memory)}
      className={className ?? 'px-1.5 py-1 border border-gray-300 rounded text-xs bg-white'}
      title="Which record counts. A Restore Snapshot can take a visit out of the story's memory, though it happened: 'forgotten' is true for exactly those visits (déjà vu)."
      data-testid="visited-memory"
    >
      <option value="">as remembered</option>
      <option value="actual">remembered or not</option>
      <option value="forgotten">forgotten</option>
    </select>
  );
};
