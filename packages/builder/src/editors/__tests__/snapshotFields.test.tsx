/**
 * The editors' snapshot fields (2026-12-08): Restore Snapshot's parts and
 * character limit, the names offered, the visited check's memory option,
 * and the one-line summary.
 */
import { describe, it, expect, vi } from 'vitest';
import { render, fireEvent } from '@testing-library/react';
import type { Condition, Effect } from '@asaps/core';
import { ChoiceEffectsEditor } from '../ChoiceEffectsEditor';
import { ChoiceConditionsEditor } from '../ChoiceConditionsEditor';
import { SnapshotNamesContext } from '../../contexts/SnapshotNamesContext';
import { snapshotUse } from '../../utils/snapshotUse';
import { summarizeChoiceEffects } from '../summarizeChoiceEffects';

const mountEffects = (effect: Partial<Effect>) => {
  const onChange = vi.fn();
  const utils = render(
    <ChoiceEffectsEditor
      effects={[{ type: 'restoreSnapshot', target: 'top', ...effect } as Effect]}
      onChange={onChange}
      availableCounters={[]}
      availableVariables={[]}
      availableCharacters={[{ id: 'char_mara', displayName: 'Mara' }]}
    />,
  );
  const box = () => utils.container.querySelector('[data-testid="restore-snapshot-parts"]') as HTMLElement;
  const tick = (label: string) => Array.from(box().querySelectorAll('label')).find((l) => l.textContent?.trim() === label)!.querySelector('input')!;
  return { ...utils, onChange, box, tick, last: () => onChange.mock.calls.at(-1)![0][0] as Effect };
};

describe('Restore Snapshot in the effects editor', () => {
  it('is "Everything" until that is unticked, then lists every part', () => {
    const { box, tick, last } = mountEffects({});
    expect(tick('Everything').checked).toBe(true);
    expect(box().querySelectorAll('input[type="checkbox"]')).toHaveLength(1);
    fireEvent.click(tick('Everything'));
    expect(last().parts).toHaveLength(8);
  });

  it('unticking a part stores the rest; the last one cannot be unticked', () => {
    const { tick, last } = mountEffects({ parts: ['variables', 'experience'] });
    fireEvent.click(tick('Variables'));
    expect(last().parts).toEqual(['experience']);
    const one = mountEffects({ parts: ['experience'] });
    expect(one.tick('What the story remembers').disabled).toBe(true);
  });

  it('ticking "Everything" clears the list', () => {
    const { tick, last } = mountEffects({ parts: ['variables'] });
    fireEvent.click(tick('Everything'));
    expect(last().parts).toBeUndefined();
  });

  it('offers the one-character limit only while characters come back, and drops it with them', () => {
    const { container, tick, last } = mountEffects({ parts: ['characters', 'items'], character: 'char_mara' });
    const select = container.querySelector('[data-testid="restore-snapshot-character"]') as HTMLSelectElement;
    expect(select.value).toBe('char_mara');
    fireEvent.click(tick('Characters'));
    expect(last().parts).toEqual(['items']);
    expect(last().character).toBeUndefined();
    const none = mountEffects({ parts: ['items'] });
    expect(none.container.querySelector('[data-testid="restore-snapshot-character"]')).toBeNull();
  });

  it('switching to another effect type drops the parts', () => {
    const { container, last } = mountEffects({ parts: ['items'] });
    const type = Array.from(container.querySelectorAll('select')).find((s) => s.value === 'restoreSnapshot')!;
    fireEvent.change(type, { target: { value: 'setVariable' } });
    expect(last().type).toBe('setVariable');
    expect(last().parts).toBeUndefined();
  });

  it('offers the names the story saves', () => {
    const use = snapshotUse([{ id: 'a', connections: [{ targetId: 'b', effects: [{ type: 'saveSnapshot', target: 'loopStart' }] }] }]);
    const { container } = render(
      <SnapshotNamesContext.Provider value={() => use}>
        <ChoiceEffectsEditor effects={[{ type: 'restoreSnapshot', target: '' } as Effect]} onChange={() => {}} availableCounters={[]} availableVariables={[]} />
      </SnapshotNamesContext.Provider>,
    );
    expect(container.innerHTML).toContain('loopStart');
  });
});

describe('snapshotUse', () => {
  it('finds names on links, choices and requirements, and whether anything is forgotten', () => {
    const beats = [
      { id: 'a', connections: [{ targetId: 'b', effects: [{ type: 'saveSnapshot', target: 'top' }] }] },
      { id: 'b', parameters: { choices: [{ id: 'c', effects: [{ type: 'restoreSnapshot', target: 'top', parts: ['variables'] }] }] } },
    ];
    expect(snapshotUse(beats)).toEqual({ saved: ['top'], restored: ['top'], forgets: false });
    (beats[1].parameters!.choices[0].effects[0] as any).parts = undefined;
    expect(snapshotUse(beats).forgets).toBe(true);
    expect(snapshotUse([{ getParameters: () => ({ effects: [{ type: 'restoreSnapshot', target: 'x', parts: ['experience'] }] }) }]).forgets).toBe(true);
    expect(snapshotUse(undefined)).toEqual({ saved: [], restored: [], forgets: false });
  });
});

describe('the visited check\'s memory option', () => {
  const mount = (cond: Partial<Condition>, beats: any[]) => {
    const onChange = vi.fn();
    const utils = render(
      <ChoiceConditionsEditor
        value={[{ type: 'visitedBeat', operator: '==', beatId: 'b', ...cond } as Condition]}
        onChange={onChange}
        allBeats={beats}
        availableCounters={[]}
        availableVariables={[]}
        availableInventoryItems={[]}
      />,
    );
    return { ...utils, onChange, select: () => utils.container.querySelector('[data-testid="visited-memory"]') as HTMLSelectElement | null };
  };
  const forgetting = [{ id: 'b', name: 'B', type: 'infoText', parameters: {}, connections: [{ targetId: 'b', effects: [{ type: 'restoreSnapshot', target: 't' }] }] }];
  const plain = [{ id: 'b', name: 'B', type: 'infoText', parameters: {}, connections: [] }];

  it('is not shown in a story that never forgets', () => {
    expect(mount({}, plain).select()).toBeNull();
  });

  it('is shown where a restore forgets, and stores the choice', () => {
    const { select, onChange } = mount({}, forgetting);
    fireEvent.change(select()!, { target: { value: 'forgotten' } });
    expect(onChange.mock.calls.at(-1)![0][0].memory).toBe('forgotten');
  });

  it('stays visible on a check that already carries one, and can be cleared', () => {
    const { select, onChange } = mount({ memory: 'actual' } as any, plain);
    expect(select()!.value).toBe('actual');
    fireEvent.change(select()!, { target: { value: '' } });
    expect(onChange.mock.calls.at(-1)![0][0].memory).toBeUndefined();
  });
});

describe('summary of snapshot effects', () => {
  it('names the snapshot and the parts', () => {
    const text = summarizeChoiceEffects([
      { type: 'saveSnapshot', target: 'top' },
      { type: 'restoreSnapshot', target: 'top', parts: ['experience'] },
    ] as Effect[]);
    expect(text).toContain('save snapshot "top"');
    expect(text).toContain('restore snapshot "top" (what the story remembers)');
  });
});

describe('a variable picker shows the name alone (2026-12-08)', () => {
  it('keeps the description out of the option text and offers it as a tooltip', async () => {
    const { SmartNameDropdown } = await import('../SmartNameDropdown');
    const { render: r } = await import('@testing-library/react');
    const { container } = r(<SmartNameDropdown value="knowsCombination" onChange={() => {}}
      options={[{ name: 'knowsCombination', displayName: 'knowsCombination', description: 'The player has read the numbers.' }]} />);
    const option = container.querySelector('option[value="knowsCombination"]') as HTMLOptionElement;
    expect(option.textContent).toBe('knowsCombination');
    expect(option.title).toBe('The player has read the numbers.');
    expect((container.querySelector('select') as HTMLSelectElement).title).toBe('The player has read the numbers.');
  });
});
