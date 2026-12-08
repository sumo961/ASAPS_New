/**
 * RequirementsEditor — universal UI for a beat's state prerequisites.
 *
 * A requirement has a condition, a human-readable explanation, a severity used
 * by the path analyzer, and an optional `fallbackTarget` beat. At runtime, when
 * a beat is entered and a requirement is unmet, the engine redirects to the
 * fallbackTarget (or just logs a warning if none is set).
 */

import { VisitedMemorySelect } from './VisitedMemorySelect';
import { BeatPicker } from '../components/common/BeatPicker';
import { RoleHolderConditionFields } from './RoleHolderConditionFields';
import React from 'react';
import { VariableValueInput, valueForPickedVariable } from './VariableValueInput';
import { Plus, Trash2, ShieldCheck } from 'lucide-react';
import { isTextForCounter } from '@asaps/core';
import type { Beat } from '@asaps/core';
import type { StateRequirement, Condition } from '@asaps/core';
import { SmartNameDropdown } from './SmartNameDropdown';
import {
  groupConditionTemplates,
  findConditionTemplate,
} from './conditionTemplates';

interface AvailableOption {
  name: string;
  displayName: string;
  characterName?: string;
  /** Declared type (Project Settings variables) — picks the value control. */
  type?: 'string' | 'number' | 'boolean';
}

interface RequirementsEditorProps {
  value: StateRequirement[] | undefined;
  onChange: (value: StateRequirement[]) => void;
  /** How multiple requirements combine: 'all' (AND) or 'any' (OR). */
  mode?: 'all' | 'any';
  onModeChange?: (mode: 'all' | 'any') => void;
  allBeats: Beat[];
  availableCounters: AvailableOption[];
  availableVariables: AvailableOption[];
  availableInventoryItems: AvailableOption[];
  /** Project characters (Big Five traits / variants / goals are read off
   *  these to populate dependent dropdowns). Optional — when omitted, the
   *  affect-stack types just show free-text inputs. */
  availableCharacters?: ReadonlyArray<{
    id: string;
    name?: string;
    displayName?: string;
    traits?: Record<string, number>;
    variants?: Array<{ id: string; name?: string; traits?: Record<string, number> }>;
    goals?: Array<{ id: string; name?: string }>;
  }>;
}

type CondType = 'inventory' | 'counter' | 'variable' | 'visitedBeat'
  | 'mood' | 'emotion' | 'trait' | 'sentiment' | 'goal' | 'characterVariant'
  | 'roleHolder'
  // XR / sensor condition operators (v0.9.48 / S3+).
  | 'gpsProximity' | 'indoorProximity' | 'permissionGranted';

/**
 * Render the v0.9.45 "Compared to" baseline switch for an affect
 * condition (mood / emotion / sentiment). The control resolves the
 * current baseline mode from `cond.baseline` and writes the new value
 * back via `onChange`. Bookmark mode reveals a name input below.
 */
function renderBaselinePicker(
  cond: Condition,
  onChange: (baseline: Condition['baseline']) => void,
): React.ReactNode {
  const baseline = (cond as any).baseline as Condition['baseline'];
  const mode: 'literal' | 'initial' | 'bookmark' =
    !baseline || baseline === 'literal' ? 'literal'
    : baseline === 'initial' ? 'initial' : 'bookmark';
  const bookmarkName = mode === 'bookmark' && typeof baseline === 'object'
    ? (baseline as any).bookmark || '' : '';
  return (
    <div className="border-t border-dashed border-gray-200 pt-1.5 mt-1.5 space-y-1">
      <div>
        <label className="block text-[11px] font-medium text-gray-700 mb-0.5">
          Compared to
          <span className="text-[10px] text-gray-500 ml-1">
            {mode === 'literal'
              ? '(literal threshold)'
              : '(value above is a delta — improved/dropped by X since the baseline)'}
          </span>
        </label>
        <select
          value={mode}
          onChange={(e) => {
            const m = e.target.value as 'literal' | 'initial' | 'bookmark';
            if (m === 'literal') onChange(undefined);
            else if (m === 'initial') onChange('initial');
            else onChange({ bookmark: bookmarkName });
          }}
          className="w-full px-2 py-1 border border-gray-300 rounded text-xs"
        >
          <option value="literal">literal value (default)</option>
          <option value="initial">delta from initial (story-start / first-touch)</option>
          <option value="bookmark">delta from a named bookmark</option>
        </select>
      </div>
      {mode === 'bookmark' && (
        <input
          type="text"
          value={bookmarkName}
          onChange={(e) => onChange({ bookmark: e.target.value })}
          placeholder="bookmark name (must match a bookmarkAffectState effect)"
          className="w-full px-2 py-1 border border-gray-300 rounded text-xs font-mono"
        />
      )}
    </div>
  );
}

function emptyRequirement(): StateRequirement {
  return {
    condition: { type: 'inventory', operator: '==', item: '', value: true } as any,
    explanation: '',
    severity: 'error',
  };
}

/** Narrow guard so we can read the `type` field off any Condition shape. */
function condType(c: Condition): CondType {
  const t = (c as any).type;
  if (t === 'counter' || t === 'variable' || t === 'inventory' || t === 'visitedBeat') return t;
  if (t === 'mood' || t === 'emotion' || t === 'trait' || t === 'sentiment'
      || t === 'goal' || t === 'characterVariant') return t;
  if (t === 'roleHolder') return t;
  if (t === 'gpsProximity' || t === 'indoorProximity' || t === 'permissionGranted') return t;
  return 'inventory';
}

export const RequirementsEditor: React.FC<RequirementsEditorProps> = ({
  value,
  onChange,
  mode = 'all',
  onModeChange,
  allBeats,
  availableCounters,
  availableVariables,
  availableInventoryItems,
  availableCharacters,
}) => {
  const items = value ?? [];

  const update = (idx: number, patch: Partial<StateRequirement>) => {
    const next = items.map((r, i) => (i === idx ? { ...r, ...patch } : r));
    onChange(next);
  };

  const updateCondition = (idx: number, patch: Partial<Condition>) => {
    const current = items[idx]?.condition ?? ({} as Condition);
    const next = items.map((r, i) =>
      i === idx ? { ...r, condition: { ...current, ...patch } as Condition } : r,
    );
    onChange(next);
  };

  const remove = (idx: number) => onChange(items.filter((_, i) => i !== idx));
  const add = () => onChange([...items, emptyRequirement()]);

  /** Swap the condition type and reset shape-specific fields so we don't leave
   *  stale properties from the previous type. */
  const changeType = (idx: number, newType: CondType) => {
    let newCond: Condition;
    switch (newType) {
      case 'counter':
        newCond = { type: 'counter', operator: '>=', variableName: '', value: 1 } as any;
        break;
      case 'variable':
        newCond = { type: 'variable', operator: '==', variableName: '', value: true } as any;
        break;
      case 'inventory':
        newCond = { type: 'inventory', operator: '==', item: '', value: true } as any;
        break;
      case 'visitedBeat':
        newCond = { type: 'visitedBeat', beatId: '', value: true } as any;
        break;
      case 'mood':
        newCond = { type: 'mood', operator: '>=', character: '', moodAxis: 'valence', value: 0 } as any;
        break;
      case 'emotion':
        newCond = { type: 'emotion', operator: '>=', character: '', emotionName: '', value: 0 } as any;
        break;
      case 'trait':
        newCond = { type: 'trait', operator: '>=', character: '', traitName: '', value: 0.5 } as any;
        break;
      case 'sentiment':
        newCond = { type: 'sentiment', operator: '>=', character: '', sentimentTarget: '', value: 0 } as any;
        break;
      case 'goal':
        newCond = { type: 'goal', operator: '==', character: '', goalId: '', goalStatus: 'met' } as any;
        break;
      case 'characterVariant':
        newCond = { type: 'characterVariant', operator: '==', character: '', variantId: '' } as any;
        break;
      case 'roleHolder':
        newCond = { type: 'roleHolder', operator: '==', role: '', character: '' } as any;
        break;
      // XR / sensor conditions (S3+).
      case 'gpsProximity':
        newCond = {
          type: 'gpsProximity', operator: '==',
          targetLat: 0, targetLng: 0, radiusMeters: 25, proximityMode: 'within',
        } as any;
        break;
      case 'indoorProximity':
        newCond = {
          type: 'indoorProximity', operator: '==',
          beaconUuid: '', minRssi: -65,
        } as any;
        break;
      case 'permissionGranted':
        newCond = {
          type: 'permissionGranted', operator: '==', permissions: ['gps'],
        } as any;
        break;
    }
    update(idx, { condition: newCond });
  };

  return (
    <div className="space-y-3">
      {items.length === 0 && (
        <p className="text-xs text-gray-500 italic">
          No requirements declared. Use Requirements to gate a beat behind state — e.g. "player
          must have the lantern", "code has been discovered", "counter ≥ 3". When unmet at
          runtime, the engine redirects to the requirement's fallback beat.
        </p>
      )}

      {/* Combination mode — only shown when there are 2+ requirements */}
      {items.length >= 2 && onModeChange && (
        <div className="flex items-center gap-2 text-xs bg-gray-50 border border-gray-200 rounded px-2 py-1.5">
          <span className="font-medium text-gray-700">Combine with:</span>
          <label className="flex items-center gap-1 cursor-pointer">
            <input
              type="radio"
              checked={mode === 'all'}
              onChange={() => onModeChange('all')}
              className="accent-amber-600"
            />
            <span>AND (all must hold)</span>
          </label>
          <label className="flex items-center gap-1 cursor-pointer">
            <input
              type="radio"
              checked={mode === 'any'}
              onChange={() => onModeChange('any')}
              className="accent-amber-600"
            />
            <span>OR (any is enough)</span>
          </label>
        </div>
      )}

      {items.map((req, idx) => {
        const cond = req.condition;
        const t = condType(cond);

        return (
          <div
            key={idx}
            className="border border-amber-300 bg-amber-50/40 rounded-lg p-3 space-y-2"
          >
            <div className="flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-amber-600 flex-shrink-0" />
              <span className="text-xs font-medium text-amber-800">Requirement {idx + 1}</span>
              <button
                type="button"
                onClick={() => remove(idx)}
                className="ml-auto p-1 text-gray-500 hover:text-red-600 rounded"
                title="Remove this requirement"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>

            {/* v0.9.45 — apply a condition template to seed every field at
                once. Authors fine-tune from there; the select resets after
                each pick. Templates that target a character read the
                current 'character' field (or empty) as their target. */}
            <div className="bg-blue-50 border border-blue-200 rounded p-1.5 space-y-1">
              <label className="block text-[11px] font-medium text-blue-800">
                Apply a template (presets the fields below)
              </label>
              <select
                value=""
                onChange={(e) => {
                  const tmplId = e.target.value;
                  if (!tmplId) return;
                  const tmpl = findConditionTemplate(tmplId);
                  if (!tmpl) return;
                  const targetChar = ((cond as any).character || '') as string;
                  const newCond = tmpl.forge({ target: targetChar, playerRef: 'player' });
                  update(idx, { condition: newCond });
                  e.target.value = '';
                }}
                className="w-full px-2 py-1 border border-blue-300 rounded text-xs bg-white"
              >
                <option value="">— pick a template —</option>
                {groupConditionTemplates().map((g) => (
                  <optgroup key={g.category} label={g.label}>
                    {g.members.map((t) => (
                      <option key={t.id} value={t.id} title={t.description}>
                        {t.name}
                      </option>
                    ))}
                  </optgroup>
                ))}
              </select>
            </div>

            {/* Condition type */}
            <div>
              <label className="block text-[11px] font-medium text-gray-700 mb-0.5">
                Condition
              </label>
              <select
                value={t}
                onChange={e => changeType(idx, e.target.value as CondType)}
                className="w-full px-2 py-1 border border-gray-300 rounded text-xs"
              >
                <option value="inventory">Has item</option>
                <option value="counter">Counter compared to value</option>
                <option value="variable">Variable equals value</option>
                <option value="visitedBeat">Visited beat</option>
                <optgroup label="Character affect">
                  <option value="mood">Mood (axis ≷ value)</option>
                  <option value="emotion">Emotion intensity ≷ value</option>
                  <option value="trait">Trait ≷ value</option>
                  <option value="sentiment">Sentiment toward target ≷ value</option>
                  <option value="goal">Goal status</option>
                  <option value="characterVariant">Active variant</option>
                  <option value="roleHolder">Who plays a role</option>
                </optgroup>
                <optgroup label="XR / sensors">
                  <option value="gpsProximity">GPS proximity (within / outside radius)</option>
                  <option value="indoorProximity">Indoor proximity (beacon RSSI)</option>
                  <option value="permissionGranted">Permission granted</option>
                </optgroup>
              </select>
            </div>

            {/* Per-type condition body */}
            {t === 'inventory' && (
              <div className="grid grid-cols-2 gap-2">
                <SmartNameDropdown
                  value={(cond as any).item || ''}
                  onChange={v => updateCondition(idx, { item: v || '' } as any)}
                  options={availableInventoryItems}
                  placeholder="item name"
                  newItemLabel="+ New item…"
                  noSelectionLabel="Select item…"
                  className="w-full"
                />
                <select
                  value={(cond as any).operator || '=='}
                  onChange={e => updateCondition(idx, { operator: e.target.value } as any)}
                  className="w-full px-2 py-1 border border-gray-300 rounded text-xs"
                >
                  <option value="==">Has</option>
                  <option value="!=">Does not have</option>
                </select>
              </div>
            )}

            {t === 'counter' && (
              <div className="grid grid-cols-[1fr_auto_auto] gap-2 items-center">
                <SmartNameDropdown
                  value={(cond as any).variableName || ''}
                  onChange={v => updateCondition(idx, { variableName: v || '' } as any)}
                  options={availableCounters}
                  placeholder="counter"
                  newItemLabel="+ New counter…"
                  noSelectionLabel="Select counter…"
                  className="w-full"
                />
                <select
                  value={(cond as any).operator || '>='}
                  onChange={e => updateCondition(idx, { operator: e.target.value } as any)}
                  className="px-2 py-1 border border-gray-300 rounded text-xs"
                >
                  <option value=">=">≥</option>
                  <option value=">">&gt;</option>
                  <option value="<=">≤</option>
                  <option value="<">&lt;</option>
                  <option value="==">=</option>
                  <option value="!=">≠</option>
                </select>
                {isTextForCounter((cond as any).value) ? (
                  <button
                    type="button"
                    title={`A counter holds a number, so it never matches the text "${String((cond as any).value)}"`}
                    onClick={() => updateCondition(idx, { type: 'variable' } as any)}
                    className="px-1.5 py-1 border border-red-300 bg-red-50 text-red-800 rounded text-xs"
                  >
                    Text: change to variable
                  </button>
                ) : (
                  <input
                    type="number"
                    value={(cond as any).value ?? 0}
                    onChange={e =>
                      updateCondition(idx, { value: parseInt(e.target.value, 10) || 0 } as any)
                    }
                    className="w-16 px-2 py-1 border border-gray-300 rounded text-xs"
                  />
                )}
              </div>
            )}

            {t === 'variable' && (
              <div className="grid grid-cols-[1fr_auto_1fr] gap-2 items-center">
                <SmartNameDropdown
                  value={(cond as any).variableName || ''}
                  onChange={v => {
                    const picked = availableVariables.find(o => o.name === v)?.type;
                    updateCondition(idx, { variableName: v || '', value: valueForPickedVariable(picked, (cond as any).value) } as any);
                  }}
                  options={availableVariables}
                  placeholder="variable"
                  newItemLabel="+ New variable…"
                  noSelectionLabel="Select variable…"
                  className="w-full"
                />
                <select
                  value={(cond as any).operator || '=='}
                  onChange={e => updateCondition(idx, { operator: e.target.value } as any)}
                  className="px-2 py-1 border border-gray-300 rounded text-xs"
                >
                  <option value="==">=</option>
                  <option value="!=">≠</option>
                </select>
                {(() => {
                  const varType = availableVariables.find(v => v.name === (cond as any).variableName)?.type;
                  if (varType === 'boolean') {
                    return (
                      <VariableValueInput
                        variableType="boolean"
                        value={(cond as any).value}
                        onChange={v => updateCondition(idx, { value: v } as any)}
                        className="w-full px-2 py-1 border border-gray-300 rounded text-xs"
                      />
                    );
                  }
                  return (
                    <input
                      type="text"
                      value={String((cond as any).value ?? '')}
                      onChange={e => {
                        const raw = e.target.value;
                        // A text variable keeps what was typed ("5" stays
                        // "5"); otherwise best-effort: true/false → boolean,
                        // number-ish → number. The runtime compares "5" and 5
                        // alike either way.
                        let coerced: any = raw;
                        if (varType !== 'string') {
                          if (raw === 'true') coerced = true;
                          else if (raw === 'false') coerced = false;
                          else if (raw !== '' && !isNaN(Number(raw))) coerced = Number(raw);
                        }
                        updateCondition(idx, { value: coerced } as any);
                      }}
                      placeholder="value (true/false/number/text)"
                      className="w-full px-2 py-1 border border-gray-300 rounded text-xs"
                    />
                  );
                })()}
              </div>
            )}

            {t === 'visitedBeat' && (
              <>
                <BeatPicker
                  value={(cond as any).beatId || ''}
                  onChange={(targetId) => updateCondition(idx, { beatId: targetId } as any)}
                  beats={allBeats}
                  emptyLabel="Select beat…"
                  className="w-full px-2 py-1 border border-gray-300 rounded text-xs"
                />
                <VisitedMemorySelect
                  value={(cond as any).memory}
                  beats={allBeats}
                  onChange={(memory) => updateCondition(idx, { memory } as any)}
                />
              </>
            )}

            {t === 'roleHolder' && (
              <div className="flex flex-wrap gap-1 items-center">
                <RoleHolderConditionFields
                  role={(cond as any).role}
                  character={(cond as any).character}
                  operator={(cond as any).operator}
                  characters={availableCharacters}
                  onChange={patch => updateCondition(idx, patch as any)}
                />
              </div>
            )}

            {/* ===== Affect-stack condition operators ===== */}
            {(t === 'mood' || t === 'emotion' || t === 'trait' || t === 'sentiment'
              || t === 'goal' || t === 'characterVariant') && (() => {
              const charId = (cond as any).character || '';
              const selectedChar = (availableCharacters || []).find((c) => c.id === charId);
              const numericOps = (
                <select
                  value={(cond as any).operator || '>='}
                  onChange={e => updateCondition(idx, { operator: e.target.value } as any)}
                  className="px-2 py-1 border border-gray-300 rounded text-xs"
                >
                  <option value=">=">≥</option>
                  <option value=">">&gt;</option>
                  <option value="<=">≤</option>
                  <option value="<">&lt;</option>
                  <option value="==">=</option>
                  <option value="!=">≠</option>
                </select>
              );
              const eqOps = (
                <select
                  value={(cond as any).operator || '=='}
                  onChange={e => updateCondition(idx, { operator: e.target.value } as any)}
                  className="px-2 py-1 border border-gray-300 rounded text-xs"
                >
                  <option value="==">is</option>
                  <option value="!=">is not</option>
                </select>
              );
              const charDropdown = (
                <select
                  value={charId}
                  onChange={e => updateCondition(idx, { character: e.target.value } as any)}
                  className="w-full px-2 py-1 border border-gray-300 rounded text-xs"
                >
                  <option value="">— pick a character —</option>
                  <option value="player">Player</option>
                  {(availableCharacters || []).map((c) => (
                    <option key={c.id} value={c.id}>{c.displayName || c.name || c.id}</option>
                  ))}
                </select>
              );
              return (
                <>
                  {charDropdown}
                  {t === 'mood' && (
                    <>
                      <div className="grid grid-cols-[1fr_auto_auto] gap-2 items-center">
                        <select
                          value={(cond as any).moodAxis || 'valence'}
                          onChange={e => updateCondition(idx, { moodAxis: e.target.value } as any)}
                          className="px-2 py-1 border border-gray-300 rounded text-xs"
                        >
                          <option value="valence">valence (sad↔happy)</option>
                          <option value="arousal">arousal (calm↔excited)</option>
                        </select>
                        {numericOps}
                        <input
                          type="number" step={0.05} min={-1} max={1}
                          value={(cond as any).value ?? 0}
                          onChange={e => updateCondition(idx, { value: parseFloat(e.target.value) } as any)}
                          className="w-20 px-2 py-1 border border-gray-300 rounded text-xs"
                        />
                      </div>
                      {renderBaselinePicker(cond, (b) => updateCondition(idx, { baseline: b } as any))}
                    </>
                  )}
                  {t === 'emotion' && (
                    <>
                      <div className="grid grid-cols-[1fr_auto_auto] gap-2 items-center">
                        <input
                          type="text"
                          value={(cond as any).emotionName || ''}
                          onChange={e => updateCondition(idx, { emotionName: e.target.value } as any)}
                          placeholder="emotion name"
                          className="px-2 py-1 border border-gray-300 rounded text-xs font-mono"
                        />
                        {numericOps}
                        <input
                          type="number" step={0.05} min={-1} max={1}
                          value={(cond as any).value ?? 0}
                          onChange={e => updateCondition(idx, { value: parseFloat(e.target.value) } as any)}
                          className="w-20 px-2 py-1 border border-gray-300 rounded text-xs"
                        />
                      </div>
                      {renderBaselinePicker(cond, (b) => updateCondition(idx, { baseline: b } as any))}
                    </>
                  )}
                  {t === 'trait' && (() => {
                    const traitNames = selectedChar?.traits ? Object.keys(selectedChar.traits) : [];
                    const variantTraits = selectedChar?.variants?.flatMap((v: any) => v.traits ? Object.keys(v.traits) : []) || [];
                    const allTraits = Array.from(new Set([...traitNames, ...variantTraits])).sort();
                    return (
                      <div className="grid grid-cols-[1fr_auto_auto] gap-2 items-center">
                        {allTraits.length > 0 ? (
                          <select
                            value={(cond as any).traitName || ''}
                            onChange={e => updateCondition(idx, { traitName: e.target.value } as any)}
                            className="px-2 py-1 border border-gray-300 rounded text-xs"
                          >
                            <option value="">— pick a trait —</option>
                            {allTraits.map((tr) => (
                              <option key={tr} value={tr}>{tr}</option>
                            ))}
                          </select>
                        ) : (
                          <input
                            type="text"
                            value={(cond as any).traitName || ''}
                            onChange={e => updateCondition(idx, { traitName: e.target.value } as any)}
                            placeholder={charId ? "trait name" : "pick character first"}
                            className="px-2 py-1 border border-gray-300 rounded text-xs font-mono"
                          />
                        )}
                        {numericOps}
                        <input
                          type="number" step={0.05} min={0} max={1}
                          value={(cond as any).value ?? 0.5}
                          onChange={e => updateCondition(idx, { value: parseFloat(e.target.value) } as any)}
                          className="w-20 px-2 py-1 border border-gray-300 rounded text-xs"
                        />
                      </div>
                    );
                  })()}
                  {t === 'sentiment' && (
                    <div className="space-y-2">
                      <input
                        type="text"
                        list="rmt-sentiment-targets"
                        value={(cond as any).sentimentTarget || ''}
                        onChange={e => updateCondition(idx, { sentimentTarget: e.target.value } as any)}
                        placeholder="toward (player / character / item / tag)"
                        className="w-full px-2 py-1 border border-gray-300 rounded text-xs font-mono"
                      />
                      <datalist id="rmt-sentiment-targets">
                        <option value="player">Player</option>
                        {(availableCharacters || []).map((c) => (
                          <option key={c.id} value={c.id}>{c.displayName || c.name || c.id}</option>
                        ))}
                      </datalist>
                      <input
                        type="text"
                        value={(cond as any).sentimentEmotion || ''}
                        onChange={e => updateCondition(idx, { sentimentEmotion: e.target.value } as any)}
                        placeholder="emotion (optional — empty sums all emotions toward target)"
                        className="w-full px-2 py-1 border border-gray-300 rounded text-xs font-mono"
                      />
                      <div className="grid grid-cols-[auto_1fr] gap-2 items-center">
                        {numericOps}
                        <input
                          type="number" step={0.05} min={-1} max={1}
                          value={(cond as any).value ?? 0}
                          onChange={e => updateCondition(idx, { value: parseFloat(e.target.value) } as any)}
                          className="w-20 px-2 py-1 border border-gray-300 rounded text-xs"
                        />
                      </div>
                      {renderBaselinePicker(cond, (b) => updateCondition(idx, { baseline: b } as any))}
                    </div>
                  )}
                  {t === 'goal' && (() => {
                    const goals = selectedChar?.goals || [];
                    return (
                      <div className="space-y-2">
                        {goals.length > 0 ? (
                          <select
                            value={(cond as any).goalId || ''}
                            onChange={e => updateCondition(idx, { goalId: e.target.value } as any)}
                            className="w-full px-2 py-1 border border-gray-300 rounded text-xs"
                          >
                            <option value="">— pick a goal —</option>
                            {goals.map((g: any) => (
                              <option key={g.id} value={g.id}>{g.name || g.id}</option>
                            ))}
                          </select>
                        ) : (
                          <input
                            type="text"
                            value={(cond as any).goalId || ''}
                            onChange={e => updateCondition(idx, { goalId: e.target.value } as any)}
                            placeholder={charId ? "goal id" : "pick character first"}
                            className="w-full px-2 py-1 border border-gray-300 rounded text-xs font-mono"
                          />
                        )}
                        <div className="grid grid-cols-[auto_1fr] gap-2 items-center">
                          {eqOps}
                          <select
                            value={(cond as any).goalStatus || 'met'}
                            onChange={e => updateCondition(idx, { goalStatus: e.target.value } as any)}
                            className="w-full px-2 py-1 border border-gray-300 rounded text-xs"
                          >
                            <option value="open">open</option>
                            <option value="met">met</option>
                            <option value="failed">failed</option>
                            <option value="abandoned">abandoned</option>
                          </select>
                        </div>
                      </div>
                    );
                  })()}
                  {t === 'characterVariant' && (() => {
                    const variants = selectedChar?.variants || [];
                    return (
                      <div className="grid grid-cols-[auto_1fr] gap-2 items-center">
                        {eqOps}
                        {variants.length > 0 ? (
                          <select
                            value={(cond as any).variantId || ''}
                            onChange={e => updateCondition(idx, { variantId: e.target.value } as any)}
                            className="w-full px-2 py-1 border border-gray-300 rounded text-xs"
                          >
                            <option value="">— pick a variant —</option>
                            {variants.map((v: any) => (
                              <option key={v.id} value={v.id}>{v.name || v.id}</option>
                            ))}
                          </select>
                        ) : (
                          <input
                            type="text"
                            value={(cond as any).variantId || ''}
                            onChange={e => updateCondition(idx, { variantId: e.target.value } as any)}
                            placeholder={charId ? "variant id" : "pick character first"}
                            className="w-full px-2 py-1 border border-gray-300 rounded text-xs font-mono"
                          />
                        )}
                      </div>
                    );
                  })()}
                </>
              );
            })()}

            {/* ===== XR / sensor condition operators (S3+) ===== */}
            {t === 'gpsProximity' && (
              <div className="space-y-2">
                <div className="grid grid-cols-2 gap-2">
                  <label className="text-xs text-gray-600">
                    Target lat
                    <input
                      type="number" step={0.000001}
                      value={(cond as any).targetLat ?? 0}
                      onChange={e => updateCondition(idx, { targetLat: parseFloat(e.target.value) || 0 } as any)}
                      className="mt-0.5 w-full px-2 py-1 border border-gray-300 rounded text-xs font-mono"
                    />
                  </label>
                  <label className="text-xs text-gray-600">
                    Target lng
                    <input
                      type="number" step={0.000001}
                      value={(cond as any).targetLng ?? 0}
                      onChange={e => updateCondition(idx, { targetLng: parseFloat(e.target.value) || 0 } as any)}
                      className="mt-0.5 w-full px-2 py-1 border border-gray-300 rounded text-xs font-mono"
                    />
                  </label>
                </div>
                <div className="grid grid-cols-[1fr_auto] gap-2 items-center">
                  <label className="text-xs text-gray-600">
                    Radius (metres)
                    <input
                      type="number" min={1} step={1}
                      value={(cond as any).radiusMeters ?? 25}
                      onChange={e => updateCondition(idx, { radiusMeters: parseFloat(e.target.value) || 0 } as any)}
                      className="mt-0.5 w-full px-2 py-1 border border-gray-300 rounded text-xs"
                    />
                  </label>
                  <select
                    value={(cond as any).proximityMode || 'within'}
                    onChange={e => updateCondition(idx, { proximityMode: e.target.value } as any)}
                    className="self-end px-2 py-1 border border-gray-300 rounded text-xs"
                    title="within = player is inside the radius (you've arrived); outside = player has left"
                  >
                    <option value="within">within radius</option>
                    <option value="outside">outside radius</option>
                  </select>
                </div>
              </div>
            )}

            {t === 'indoorProximity' && (
              <div className="space-y-2">
                <input
                  type="text"
                  value={(cond as any).beaconUuid || ''}
                  onChange={e => updateCondition(idx, { beaconUuid: e.target.value } as any)}
                  placeholder="beacon UUID (iBeacon / Eddystone)"
                  className="w-full px-2 py-1 border border-gray-300 rounded text-xs font-mono"
                />
                <div className="grid grid-cols-3 gap-2">
                  <label className="text-xs text-gray-600">
                    Major (optional)
                    <input
                      type="number"
                      value={(cond as any).beaconMajor ?? ''}
                      onChange={e => updateCondition(idx, { beaconMajor: e.target.value ? parseInt(e.target.value, 10) : undefined } as any)}
                      className="mt-0.5 w-full px-2 py-1 border border-gray-300 rounded text-xs"
                    />
                  </label>
                  <label className="text-xs text-gray-600">
                    Minor (optional)
                    <input
                      type="number"
                      value={(cond as any).beaconMinor ?? ''}
                      onChange={e => updateCondition(idx, { beaconMinor: e.target.value ? parseInt(e.target.value, 10) : undefined } as any)}
                      className="mt-0.5 w-full px-2 py-1 border border-gray-300 rounded text-xs"
                    />
                  </label>
                  <label className="text-xs text-gray-600">
                    Min RSSI (dBm)
                    <input
                      type="number" step={1}
                      value={(cond as any).minRssi ?? -65}
                      onChange={e => updateCondition(idx, { minRssi: parseFloat(e.target.value) || 0 } as any)}
                      className="mt-0.5 w-full px-2 py-1 border border-gray-300 rounded text-xs"
                      title="Closer to 0 = stronger signal. -65 ≈ within 1m. -85 ≈ within 10m."
                    />
                  </label>
                </div>
                <p className="text-[10px] text-gray-500 italic">
                  Bluetooth scanning ships in v2 (with the IndoorLocationBeat).
                  Authoring works now; runtime relies on a stub on Web.
                </p>
              </div>
            )}

            {t === 'permissionGranted' && (
              <div className="space-y-1.5">
                <div className="text-xs text-gray-600">Required permissions (all must be granted)</div>
                <div className="flex flex-wrap gap-2">
                  {(['gps', 'camera', 'orientation', 'beacons'] as const).map((p) => {
                    const list = ((cond as any).permissions || []) as string[];
                    const checked = list.includes(p);
                    return (
                      <label key={p} className="flex items-center gap-1 text-xs cursor-pointer">
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() => {
                            const next = checked ? list.filter((x) => x !== p) : [...list, p];
                            updateCondition(idx, { permissions: next } as any);
                          }}
                        />
                        <span>{p}</span>
                      </label>
                    );
                  })}
                </div>
                <p className="text-[10px] text-gray-500 italic">
                  Earlier in the story, an XR beat or a setup beat must run a permission probe (ensureXRPermission).
                  Untouched permissions evaluate as not-granted (fail-closed).
                </p>
              </div>
            )}

            {/* Explanation */}
            <div>
              <label className="block text-[11px] font-medium text-gray-700 mb-0.5">
                Explanation (shown to authors; drives AI + analyzer messages)
              </label>
              <textarea
                value={req.explanation}
                onChange={e => update(idx, { explanation: e.target.value })}
                placeholder="e.g. Player must have discovered the crypt code."
                className="w-full px-2 py-1 border border-gray-300 rounded text-xs resize-y min-h-[44px]"
                rows={2}
              />
            </div>

            {/* Fallback target */}
            <div>
              <label className="block text-[11px] font-medium text-gray-700 mb-0.5">
                If unmet, redirect to
              </label>
              <BeatPicker
                value={req.fallbackTarget || ''}
                onChange={(targetId) =>
                  update(idx, { fallbackTarget: targetId || undefined })
                }
                beats={allBeats}
                emptyLabel="— no redirect (log warning only) —"
                className="w-full px-2 py-1 border border-gray-300 rounded text-xs"
              />
            </div>

            {/* Severity */}
            <div>
              <label className="block text-[11px] font-medium text-gray-700 mb-0.5">
                Analyzer severity when no path satisfies this requirement
              </label>
              <select
                value={req.severity || 'error'}
                onChange={e =>
                  update(idx, { severity: e.target.value as 'warn' | 'error' })
                }
                className="w-full px-2 py-1 border border-gray-300 rounded text-xs"
              >
                <option value="error">Error (soft-lock)</option>
                <option value="warn">Warning</option>
              </select>
            </div>
          </div>
        );
      })}

      <button
        type="button"
        onClick={add}
        className="w-full py-1.5 px-3 border border-dashed border-amber-400 text-amber-700 rounded-lg text-xs hover:bg-amber-50 flex items-center justify-center gap-1.5"
      >
        <Plus className="w-3.5 h-3.5" />
        Add requirement
      </button>
    </div>
  );
};
