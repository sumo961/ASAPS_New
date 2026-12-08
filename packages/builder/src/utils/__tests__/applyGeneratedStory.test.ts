/**
 * applyGeneratedStory — the single AI-story → builder-state path. These
 * tests pin the behaviours the two old App.tsx handlers each had only half
 * of, so neither can silently regress again.
 */
import { describe, it, expect, vi } from 'vitest';
import {
  applyGeneratedStory,
  flattenConditionParams,
  withFictionalTimeHud,
  type ApplyGeneratedStoryDeps,
} from '../applyGeneratedStory';

vi.mock('../../themes/migration/GlobalSettingsAdapter', () => ({
  themeToGlobalSettings: (theme: any, existing: any) => ({ ...existing, themeId: theme.meta.id }),
}));

function fakeBeat(type: string, position: any, options: any) {
  return {
    id: options?.id,
    name: options?.name,
    type,
    x: position?.x,
    y: position?.y,
    speaker: undefined as string | undefined,
    params: {} as any,
    connections: [] as any[],
    updateParameters(p: any) { this.params = { ...this.params, ...p }; },
    adopted: undefined as any,
    adoptBaseParameters(p: any) { this.adopted = p; },
    addConnection(c: any) { this.connections.push(c); },
    getConnections() { return this.connections; },
    getConnectionsForEdit() { return this.connections; },
  };
}

function makeDeps(over: Partial<ApplyGeneratedStoryDeps> = {}) {
  const calls: string[] = [];
  let settings: any = { variables: [], hudOverlays: {} };
  const deps: ApplyGeneratedStoryDeps & { calls: string[]; loaded: any[]; settings: () => any } = {
    calls,
    loaded: [],
    settings: () => settings,
    actions: {
      createBeat: vi.fn((t, pos, opt) => { calls.push('createBeat'); return fakeBeat(t, pos, opt) as any; }),
      loadStoryData: vi.fn((d) => { calls.push('loadStoryData'); deps.loaded.push(d); }),
    },
    currentAuthor: 'Existing Author',
    getGlobalSettings: () => settings,
    commitGlobalSettings: vi.fn((next) => { calls.push('commit'); settings = next; }),
    setCharacters: vi.fn(() => calls.push('setCharacters')),
    reportImportValidation: vi.fn(() => calls.push('validate')),
    clearTranslations: vi.fn(() => calls.push('clearTranslations')),
    requestClusterArrange: vi.fn(() => calls.push('arrange')),
    beforeStateLoad: vi.fn(() => calls.push('beforeStateLoad')),
    ...over,
  };
  return deps;
}

const story = () => ({
  metadata: { title: 'The Ledger', author: 'AI', firstBeatId: 'b1' },
  beats: [
    { id: 'b1', type: 'infoText', name: 'Start', parameters: { text: 'Hi' }, cluster: ' Act 1 ', notes: 'author note' },
    { id: 'b2', type: 'dialogTree', label: 'Talk', parameters: { speaker: 'Interactor' } },
    { id: 'b3', type: 'conditionBeat', name: 'Gate', parameters: {
      condition: { type: 'variable', variable: 'trust', operator: '>=', value: 2 },
      trueConnection: { target: 'b2' }, falseConnection: { target: 'b1' },
    } },
  ],
  connections: [{ source: 'b1', target: 'b2', label: 'go' }, { sourceId: 'b1', targetId: 'b3' }],
  characters: [{ id: 'pc', name: 'Nia', displayName: 'Nia K.', role: 'player' }],
  clusters: [{ id: 'Act 1', name: 'Act 1' }],
  variables: [{ name: 'trust', type: 'number', initialValue: 0 }],
});

describe('applyGeneratedStory', () => {
  it('lands the whole story in ONE loadStoryData call, guarded by beforeStateLoad', async () => {
    const deps = makeDeps();
    const r = await applyGeneratedStory(story(), deps, { fallbackTitle: 'x' });
    expect(deps.actions.loadStoryData).toHaveBeenCalledTimes(1);
    const d = deps.loaded[0];
    expect(d.title).toBe('The Ledger');
    expect(d.author).toBe('AI');
    expect(d.beats.map((b: any) => b.id)).toEqual(['b1', 'b2', 'b3']);
    expect(d.clusters).toEqual([{ id: 'Act 1', name: 'Act 1' }]);
    expect(d.characters[0].id).toBe('pc');
    expect(deps.calls.indexOf('beforeStateLoad')).toBe(deps.calls.indexOf('loadStoryData') - 1);
    expect(deps.requestClusterArrange).toHaveBeenCalled();
    expect(r.beatCount).toBe(3);
    expect(r.clusterCount).toBe(1);
  });

  it('wires connections onto the source instances with a default label, and de-dupes spellings', async () => {
    const deps = makeDeps();
    await applyGeneratedStory(story(), deps, { fallbackTitle: 'x' });
    const b1 = deps.loaded[0].beats[0];
    expect(b1.connections).toEqual([
      { targetId: 'b2', label: 'go' },
      { targetId: 'b3', label: 'To Gate' },
    ]);
  });

  it('carries cluster membership (trimmed) and notes onto the beat instance', async () => {
    const deps = makeDeps();
    await applyGeneratedStory(story(), deps, { fallbackTitle: 'x' });
    const b1 = deps.loaded[0].beats[0];
    expect(b1.cluster).toBe('Act 1');
    expect(b1.notes).toBe('author note');
  });

  it('hands every beat its parameters for the settings all beats have (an ending hiding the clock)', async () => {
    const deps = makeDeps();
    const s = story();
    (s.beats[0].parameters as any).timeDisplayMode = 'none';
    await applyGeneratedStory(s, deps, { fallbackTitle: 'x' });
    expect(deps.loaded[0].beats[0].adopted).toMatchObject({ timeDisplayMode: 'none' });
  });

  it("keeps a beat's own clock text written beside its parameters (generation run, 2026-12-09)", async () => {
    const deps = makeDeps();
    const s = story();
    (s.beats[0] as any).timeDisplayMode = 'manual';
    (s.beats[0] as any).timeDisplayText = '04:00';
    await applyGeneratedStory(s, deps, { fallbackTitle: 'x' });
    expect(deps.loaded[0].beats[0].adopted).toMatchObject({ timeDisplayMode: 'manual', timeDisplayText: '04:00' });
  });

  it("keeps a beat's own look written beside its parameters (as a beat saves it)", async () => {
    const deps = makeDeps();
    const s = story();
    (s.beats[0] as any).look = { stageColor: '#000' };
    await applyGeneratedStory(s, deps, { fallbackTitle: 'x' });
    expect(deps.loaded[0].beats[0].adopted).toMatchObject({ look: { stageColor: '#000' } });
  });

  it('flattens nested conditionBeat params and extracts true/false targets', async () => {
    const deps = makeDeps();
    await applyGeneratedStory(story(), deps, { fallbackTitle: 'x' });
    const gate = deps.loaded[0].beats[2];
    expect(gate.params).toMatchObject({ conditionType: 'variable', variableName: 'trust', operator: '>=', value: 2, trueTarget: 'b2', falseTarget: 'b1' });
    expect(gate.params.condition).toBeUndefined();
    expect(gate.params.trueConnection).toBeUndefined();
  });

  it('migrates the legacy "Interactor" speaker to the player character', async () => {
    const deps = makeDeps();
    const s = story();
    // speaker lives on the instance; the fake copies params only, so seed it
    deps.actions.createBeat = vi.fn((t, pos, opt) => {
      const b = fakeBeat(t, pos, opt) as any;
      if (opt.id === 'b2') b.speaker = 'Interactor';
      return b;
    });
    await applyGeneratedStory(s, deps, { fallbackTitle: 'x' });
    expect(deps.loaded[0].beats[1].speaker).toBe('Nia K.');
  });

  it('always sets characters — an empty story clears the previous project\'s cast', async () => {
    const deps = makeDeps();
    const s = story(); delete (s as any).characters;
    await applyGeneratedStory(s, deps, { fallbackTitle: 'x' });
    expect(deps.setCharacters).toHaveBeenCalledWith([]);
    expect(deps.clearTranslations).toHaveBeenCalled();
  });

  it('merges variables, applies the suggested theme on top, then the fictional-time HUD', async () => {
    const deps = makeDeps({ resolveTheme: vi.fn(async (id) => ({ meta: { id, name: 'Ink & Brass' } })) });
    const s: any = story();
    s.suggestedTheme = { themeId: 'ink-brass', reason: 'noir' };
    s.beats.push({ id: 'b4', type: 'setVariable', parameters: { type: 'fictionalTime', operation: 'set', timeYear: 1923, timeMonth: 5, timeDay: 2, timeHour: 21 } });
    const r = await applyGeneratedStory(s, deps, { fallbackTitle: 'x' });
    const final = deps.settings();
    expect(final.variables.map((v: any) => v.name)).toEqual(['trust']);
    expect(final.themeId).toBe('ink-brass');
    expect(final.hudOverlays.fictionalTime).toMatchObject({ enabled: true, initialTime: { year: 1923, month: 5, day: 2, hour: 21, minute: 0 } });
    expect(final.hudOverlays.timerHud.enabled).toBe(true);
    expect(r.themeApplied).toBe('Ink & Brass');
    expect(r.fictionalTimeHudEnabled).toBe(true);
    expect(deps.commitGlobalSettings).toHaveBeenCalledTimes(3);
  });

  it('gives a story with no (or an unknown) suggested theme the default look, not the open project\'s', async () => {
    const known: Record<string, string> = { 'builtin-ink-and-brass': 'Ink & Brass' };
    const resolveTheme = vi.fn(async (id: string) => (known[id] ? { meta: { id, name: known[id] } } : null));
    for (const suggested of [undefined, { themeId: 'builtin-gone', reason: 'x' }]) {
      const deps = makeDeps({ resolveTheme });
      const s: any = story();
      if (suggested) s.suggestedTheme = suggested;
      const r = await applyGeneratedStory(s, deps, { fallbackTitle: 'x' });
      expect(deps.settings().themeId).toBe('builtin-ink-and-brass');
      expect(r.themeApplied).toBe('Ink & Brass');
    }
  });

  it('looks the schema up for beat types on every run, and survives it being unavailable', async () => {
    const loadSchema = vi.fn(async () => undefined);
    const deps = makeDeps({ loadSchema });
    const a = await applyGeneratedStory(story(), deps, { fallbackTitle: 'x' });
    const b = await applyGeneratedStory(story(), deps, { fallbackTitle: 'x', normalize: true });
    expect(loadSchema).toHaveBeenCalledTimes(2);
    expect(a.beatCount).toBe(3);
    expect(b.beatCount).toBe(3);
  });

  it('falls back to the given title and current author, and positions beats without coordinates', async () => {
    const deps = makeDeps();
    const s: any = { beats: [{ id: 'only', type: 'infoText' }] };
    const r = await applyGeneratedStory(s, deps, { fallbackTitle: 'Injected Story' });
    expect(r.title).toBe('Injected Story');
    expect(deps.loaded[0].author).toBe('Existing Author');
    const b = deps.loaded[0].beats[0];
    expect(typeof b.x).toBe('number');
    expect(typeof b.y).toBe('number');
  });

  it('reports unknown beat types instead of failing', async () => {
    const deps = makeDeps();
    const r = await applyGeneratedStory({ beats: [{ id: 'z', type: 'hologram' }] }, deps, { fallbackTitle: 'x' });
    expect(r.unknownBeatTypes).toEqual(['hologram']);
    expect(deps.loaded[0].beats).toHaveLength(1);
  });
});

describe('helpers', () => {
  it('flattenConditionParams leaves already-flat params alone', () => {
    expect(flattenConditionParams({ conditionType: 'inventory', item: 'key' })).toEqual({ conditionType: 'inventory', item: 'key' });
  });

  it('withFictionalTimeHud is a no-op without fictional time or when already enabled', () => {
    const prev: any = { hudOverlays: {} };
    expect(withFictionalTimeHud(prev, { beats: [{ type: 'infoText' }] })).toBe(prev);
    const on: any = { hudOverlays: { fictionalTime: { enabled: true } } };
    expect(withFictionalTimeHud(on, { beats: [{ type: 'conditionBeat', parameters: { conditionType: 'fictionalTime' } }] })).toBe(on);
    const off: any = { hudOverlays: { timerHud: { enabled: true, position: 'top-left' } } };
    const next: any = withFictionalTimeHud(off, { beats: [{ type: 'conditionBeat', parameters: { conditionType: 'fictionalTime' } }] });
    expect(next.hudOverlays.fictionalTime.enabled).toBe(true);
    expect(next.hudOverlays.timerHud.position).toBe('top-left'); // existing timer HUD kept
  });
});

describe('applyGeneratedStory — 2026-09-08 dragon-story regressions', () => {
  it('trusts the loaded schema for beat types instead of the hardcoded list', async () => {
    const deps = makeDeps({ loadSchema: vi.fn(async () => ({ beatTypes: { aiConversation: {}, aiSummary: {} } })) });
    const r = await applyGeneratedStory({ beats: [{ id: 'a', type: 'aiConversation' }, { id: 's', type: 'aiSummary' }, { id: 'z', type: 'hologram' }] }, deps, { fallbackTitle: 'x' });
    expect(r.unknownBeatTypes).toEqual(['hologram']);
  });

  it('builds cluster shells for beats whose cluster object is missing (repair dropped the array)', async () => {
    const deps = makeDeps();
    const s: any = story();
    s.beats.push({ id: 'b9', type: 'infoText', cluster: 'Finale' }); // no cluster object for Finale
    await applyGeneratedStory(s, deps, { fallbackTitle: 'x' });
    const loaded = deps.loaded[0];
    expect(loaded.clusters.map((c: any) => c.id).sort()).toEqual(['Act 1', 'Finale']);
    const finale = loaded.clusters.find((c: any) => c.id === 'Finale');
    expect(finale.containerBounds.width).toBeGreaterThan(0);
    expect(deps.requestClusterArrange).toHaveBeenCalled();
  });

  it('keeps effects on a linear beat\'s link (connections[] and parameters.connection)', async () => {
    const deps = makeDeps();
    const fx = [{ type: 'setCounter', target: 'Clock', value: 240 }];
    await applyGeneratedStory({
      metadata: { title: 'T', firstBeatId: 'a' },
      beats: [
        { id: 'a', type: 'infoText', parameters: { text: 'x' }, connections: [{ targetId: 'b', effects: fx }] },
        { id: 'b', type: 'infoText', parameters: { text: 'y', connection: { target: 'c', effects: fx } } },
        { id: 'c', type: 'endScreen', parameters: {} },
      ],
    } as any, deps, { fallbackTitle: 'x' });
    const beats = deps.loaded[0].beats as any[];
    expect(beats.find((b) => b.id === 'a').connections[0]).toMatchObject({ targetId: 'b', effects: fx });
    expect(beats.find((b) => b.id === 'b').connections[0]).toMatchObject({ targetId: 'c', effects: fx });
  });
});

describe('withFictionalTimeHud — display format (2026-09-26)', () => {
  const ft = (operation: string, timeUnit?: string) => ({ id: `ft_${operation}_${timeUnit}`, type: 'setVariable', parameters: { type: 'fictionalTime', operation, timeUnit, value: 1, timeYear: 2024, timeMonth: 9, timeDay: 12 } });
  it('a story that only moves in days shows the date only (no frozen clock time)', () => {
    const out: any = withFictionalTimeHud({} as any, { beats: [ft('set'), ft('advance', 'days'), ft('advance', 'weeks')] });
    expect(out.hudOverlays.fictionalTime.displayFormat).toBe('date');
  });
  it('advancing hours shows date and time', () => {
    const out: any = withFictionalTimeHud({} as any, { beats: [ft('set'), ft('advance', 'hours')] });
    expect(out.hudOverlays.fictionalTime.displayFormat).toBe('datetime-12h');
  });
  it("honours the generator's globalSettings.fictionalTime.displayFormat", () => {
    const out: any = withFictionalTimeHud({} as any, { beats: [ft('set'), ft('advance', 'hours')], globalSettings: { fictionalTime: { displayFormat: 'day-number' } } });
    expect(out.hudOverlays.fictionalTime.displayFormat).toBe('day-number');
  });
  it('reads the format where the prompt asks for it (globalSettings.hudOverlays.fictionalTime)', () => {
    const out: any = withFictionalTimeHud({} as any, { beats: [ft('set')], globalSettings: { hudOverlays: { fictionalTime: { enabled: true, displayFormat: 'time-24h' } } } });
    expect(out.hudOverlays.fictionalTime.displayFormat).toBe('time-24h');
  });
  it('setting the clock to different times of day counts as moving it (The Reliable One: 23:48 → 03:04)', () => {
    const at = (h: number, m: number) => ({ type: 'setVariable', parameters: { type: 'fictionalTime', operation: 'set', timeYear: 2024, timeMonth: 5, timeDay: 13, timeHour: h, timeMinute: m } });
    const out: any = withFictionalTimeHud({} as any, { beats: [at(23, 48), at(3, 4)] });
    expect(out.hudOverlays.fictionalTime.displayFormat).toBe('datetime-12h');
  });
});

describe('a generated story starts with its own story settings', () => {
  it("drops the open project's variables, roles and start beat; keeps the generated ones", async () => {
    const deps = makeDeps({
      getGlobalSettings: () => ({ variables: [{ name: 'oldVar', type: 'string' }], roles: [{ id: 'old', candidates: ['x'] }], debug: { firstbeat: 'old_beat', showvals: true } }) as any,
      resolveTheme: vi.fn(async () => ({ meta: { id: 'builtin-ink-and-brass', name: 'Ink & Brass' } })) as any,
    });
    let committed: any = null;
    (deps as any).commitGlobalSettings = vi.fn((next: any) => { committed = next; });
    await applyGeneratedStory({ ...story(), roles: [{ id: 'player', candidates: ['pc'] }] }, deps, { fallbackTitle: 'x' });
    expect(committed.variables.map((v: any) => v.name)).toEqual(['trust']);
    expect(committed.roles.map((r: any) => r.id)).toEqual(['player']);
    expect(committed.debug.firstbeat).toBe('');
  });

  it("sets the clock up from the story, not from the open project's clock", async () => {
    const at = (id: string, h: number) => ({ id, type: 'setVariable', name: id, parameters: { type: 'fictionalTime', operation: 'set', timeYear: 2024, timeMonth: 5, timeDay: 13, timeHour: h, timeMinute: 0 } });
    const deps = makeDeps({
      getGlobalSettings: () => ({ variables: [], hudOverlays: { fictionalTime: { enabled: true, displayFormat: 'date' }, timerHud: { enabled: true } } }) as any,
    });
    let committed: any = null;
    (deps as any).commitGlobalSettings = vi.fn((next: any) => { committed = next; });
    await applyGeneratedStory({ ...story(), beats: [at('t1', 23), at('t2', 3)] }, deps, { fallbackTitle: 'x' });
    expect(committed.hudOverlays.fictionalTime.displayFormat).toBe('datetime-12h');
    expect(committed.hudOverlays.timerHud.enabled).toBe(true);
  });
});

describe('roles a generated story forgot to declare', () => {
  it('are declared from Choose Your Character options and Cast Role effects', async () => {
    const deps = makeDeps();
    let committed: any = null;
    (deps as any).commitGlobalSettings = vi.fn((next: any) => { committed = next; });
    const s: any = story();
    s.beats.push(
      { id: 'pick', type: 'chooseCharacter', name: 'Pick', parameters: { role: 'player', choices: [{ id: 'a', character: 'pc', target: 'b1' }, { id: 'b', character: 'npc2', target: 'b1' }] } },
      { id: 'side', type: 'multiChoice', name: 'Side', parameters: { question: 'q', choices: [{ id: 'x', text: 'X', target: 'b1', effects: [{ type: 'castRole', target: 'confidant', character: 'npc3' }] }] } },
      { id: 'talk2', type: 'infoText', name: 'T', parameters: { text: '${@ghost} waves' } },
    );
    s.generationIssues = { findings: [{ id: 'role:unknown:pick:player', kind: 'role', problem: 'unknown-role', role: 'player', beatId: 'pick', message: 'm' }] };
    await applyGeneratedStory(s, deps, { fallbackTitle: 'x' });
    expect(committed.roles).toEqual([
      { id: 'player', candidates: ['pc', 'npc2'], selection: 'cast' },
      { id: 'confidant', candidates: ['npc3'], selection: 'cast' },
    ]);
    const reported = (deps.reportImportValidation as any).mock.calls[0][1];
    expect(reported.some((f: any) => f.role === 'player')).toBe(false);
  });

  it('takes the starts and marks of story counters, and never inherits the open project\'s marks (2026-12-08)', async () => {
    const withOld = makeDeps();
    (withOld as any).getGlobalSettings = () => ({ counters: [{ name: 'old', keepOnRestore: true }] });
    await applyGeneratedStory(story(), withOld, { fallbackTitle: 'x' });
    expect(withOld.settings()?.counters).toBeUndefined();

    const deps = makeDeps();
    await applyGeneratedStory({ ...story(), storyCounters: [
      { name: 'loops', keepOnRestore: true }, { name: ' loops ', initialValue: 9 }, { name: 'lives', initialValue: 5 },
      { name: 'plain' }, { name: 'bad', initialValue: 'many' }, 7, { name: '' },
    ] } as any, deps, { fallbackTitle: 'x' });
    expect(deps.settings().counters).toEqual([{ name: 'loops', keepOnRestore: true }, { name: 'lives', initialValue: 5 }]);
  });

});
