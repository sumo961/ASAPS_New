import { describe, it, expect } from 'vitest';
import { findClockProseMismatches, namedTimeOfDay } from '../clockProseFindings';
import { analyzeStoryFindings } from '../generationReview';
import { offersTimeDisplay } from '../timeDisplay';

const set = (id: string, h: number, m: number, to: string) => ({ id, name: id, type: 'setVariable', parameters: { type: 'fictionalTime', operation: 'set', timeYear: 2024, timeMonth: 5, timeDay: 13, timeHour: h, timeMinute: m, connection: { target: to } } });
const advance = (id: string, value: number, timeUnit: string, to: string) => ({ id, name: id, type: 'setVariable', parameters: { type: 'fictionalTime', operation: 'advance', value, timeUnit, connection: { target: to } } });
const text = (id: string, t: string, to?: string, extra: Record<string, unknown> = {}) => ({ id, name: id, type: 'infoText', parameters: { text: t, ...(to ? { connection: { target: to } } : {}) }, ...extra });
const ending = (id: string, message: string, extra: Record<string, unknown> = {}) => ({ id, name: id, type: 'endScreen', parameters: { message, ...extra } });
const choice = (id: string, q: string, targets: string[]) => ({ id, name: id, type: 'multiChoice', parameters: { question: q, choices: targets.map((t, i) => ({ id: `c${i}`, text: t, target: t })) } });
const story = (beats: any[]) => ({ metadata: { title: 't' }, beats });
const ids = (s: any) => findClockProseMismatches(s, s.beats[0].id).map((m) => m.beatId);

describe('namedTimeOfDay', () => {
  it('reads a time the text opens with', () => {
    expect(namedTimeOfDay('01:30. The phone buzzes.')).toEqual([90, 810]);
    expect(namedTimeOfDay('23:48. Your desk lamp')).toEqual([1428]);
    expect(namedTimeOfDay('At 6:00 the alarm goes off')).toEqual([360, 1080]);
    expect(namedTimeOfDay('At 9 a.m. the exam starts')).toEqual([540]);
    expect(namedTimeOfDay("It's 11:15 pm.")).toEqual([1395]);
  });
  it('ignores counts and times later in the text', () => {
    expect(namedTimeOfDay('At 6 people arrive')).toBeNull();
    expect(namedTimeOfDay('The alarm is set for 6:00.')).toBeNull();
    expect(namedTimeOfDay('3 apples')).toBeNull();
  });
});

describe('findClockProseMismatches', () => {
  it('flags an ending that names the morning while a way in leaves the clock at night (The Reliable One)', () => {
    const s = story([
      set('clock', 23, 48, 'night'),
      choice('night', '23:48. Danny calls.', ['late', 'drive']),
      set('late', 1, 30, 'text130'),
      text('text130', '01:30. The phone buzzes again.', 'end'),
      set('drive', 5, 40, 'end'),
      ending('end', 'At 6:00 the alarm goes off.'),
    ]);
    const found = findClockProseMismatches(s, 'clock');
    expect(found).toHaveLength(1);
    expect(found[0]).toMatchObject({ beatId: 'end', named: 360, shown: [90] });
  });

  it('follows minute and hour advances; day advances keep the time of day', () => {
    const s = story([
      set('clock', 23, 0, 'wait'),
      advance('wait', 90, 'minutes', 'a'),
      text('a', '00:30. Still awake.', 'days'),
      advance('days', 2, 'days', 'b'),
      text('b', '00:30. Two nights later.'),
    ]);
    expect(ids(s)).toEqual([]);
  });

  it('stays quiet when the clock is hidden on the beat or only shows the date', () => {
    const night = [set('clock', 1, 30, 'end')];
    expect(ids(story([...night, ending('end', 'At 6:00 the alarm.', { timeDisplayMode: 'none' })]))).toEqual([]);
    expect(ids(story([...night, { ...ending('end', 'At 6:00 the alarm.'), timeDisplayMode: 'none' }]))).toEqual([]);
    expect(ids(story([...night, ending('end', 'At 6:00 the alarm.')]))).toEqual(['end']);
    const dateOnly: any = story([...night, ending('end', 'At 6:00 the alarm.')]);
    dateOnly.globalSettings = { hudOverlays: { fictionalTime: { displayFormat: 'date' } } };
    expect(ids(dateOnly)).toEqual([]);
  });

  it('stays quiet before the story sets its clock, and in stories without one', () => {
    expect(ids(story([text('a', 'At 6:00 the alarm.', 'clock'), set('clock', 1, 0, 'b'), text('b', 'Later.')]))).toEqual([]);
    expect(ids(story([text('a', 'At 6:00 the alarm.')]))).toEqual([]);
  });

  it('allows half an hour of leeway', () => {
    expect(ids(story([set('clock', 5, 40, 'end'), ending('end', 'At 6:00 the alarm.')]))).toEqual([]);
    expect(ids(story([set('clock', 5, 20, 'end'), ending('end', 'At 6:00 the alarm.')]))).toEqual(['end']);
  });

  it('becomes a review finding with advice', () => {
    const findings = analyzeStoryFindings(story([set('clock', 1, 30, 'end'), ending('end', 'At 6:00 the alarm goes off.')]));
    const f = findings.find((x) => x.kind === 'clock-prose');
    expect(f?.message).toContain('says it is 6:00, but the story clock can show 1:30');
    expect(f?.message).toContain('Time Display: None');
    // A beat type without the Time Display setting gets only the clock advice.
    const onPanorama = analyzeStoryFindings(story([set('clock', 1, 30, 'b'), { id: 'b', name: 'b', type: 'panorama', parameters: { text: 'At 6:00 the sun rises.' } }]));
    expect(onPanorama.find((x) => x.kind === 'clock-prose')?.message).toMatch(/Set the clock just before this beat\.$/);
  });

  it('offers the Time Display setting on auto-advance types, End Screens and Multiple Choice', () => {
    for (const t of ['infoText', 'dialogTree', 'endScreen', 'multiChoice']) expect(offersTimeDisplay(t)).toBe(true);
    for (const t of ['panorama', 'setVariable', undefined]) expect(offersTimeDisplay(t)).toBe(false);
  });

  describe('snapshots (2026-12-09): a restore puts the clock back', () => {
    // title → set 03:00 → (save) hub "03:00" → set 04:00 → strike → (restore) hub
    const loop = (restoreEffect: any) => story([
      set('init', 3, 0, 'hub'),
      { id: 'hub', name: 'hub', type: 'infoText', parameters: { text: '03:00. The ward is quiet.', connection: { target: 'late' } } },
      set('late', 4, 0, 'strike'),
      { id: 'strike', name: 'strike', type: 'infoText', parameters: { text: '04:00. The clock strikes four.' }, connections: [{ targetId: 'hub', effects: [restoreEffect] }] },
    ].map((b: any) => (b.id === 'init' ? { ...b, parameters: { ...b.parameters, connection: { target: 'hub', effects: [{ type: 'saveSnapshot', target: 'top' }] } } } : b)));

    it('a time loop back to its first hour is not a mismatch', () => {
      expect(ids(loop({ type: 'restoreSnapshot', target: 'top' }))).toEqual([]);
      expect(ids(loop({ type: 'restoreSnapshot', target: 'top', parts: ['clock', 'counters'] }))).toEqual([]);
    });

    it('a restore that leaves the clock alone still is', () => {
      expect(ids(loop({ type: 'restoreSnapshot', target: 'top', parts: ['variables'] }))).toEqual(['hub']);
      expect(ids(loop({ type: 'incrementCounter', target: 'loops', value: 1 }))).toEqual(['hub']);
    });

    it('a restore of a name nothing saves does nothing, so the clock carries on', () => {
      expect(ids(loop({ type: 'restoreSnapshot', target: 'never' }))).toEqual(['hub']);
    });
  });

});
