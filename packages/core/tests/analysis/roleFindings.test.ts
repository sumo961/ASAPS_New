import { describe, it, expect } from 'vitest';
import { analyzeRoleFindings } from '../../src/analysis/roleFindings';


const roles = [{ id: 'confidant', candidates: ['char_a', 'char_b'] }];
const chars = [{ id: 'char_a', displayName: 'Ana' }, { id: 'char_b', displayName: 'Ben' }, { id: 'char_c', displayName: 'Cleo' }];

describe('role findings', () => {
  it('flags @references and ${@…} placeholders to undeclared roles', () => {
    const beats = [
      { id: 'b1', name: 'Talk', type: 'infoText', speaker: '@ghost', parameters: { text: 'Hi ${@confidant.name}, ${@nobody.they} left.' } },
    ];
    const f = analyzeRoleFindings(beats, roles, chars);
    expect(f.map(x => x.problem + ':' + x.role).sort()).toEqual(['unknown-role:ghost', 'unknown-role:nobody']);
  });

  it('flags casting a character who is not a candidate', () => {
    const beats = [{ id: 'b1', name: 'Pick', type: 'multiChoice', parameters: { choices: [
      { id: 'c', text: 'x', target: 'b2', effects: [{ type: 'castRole', target: 'confidant', character: 'char_c' }] },
    ] } }];
    const f = analyzeRoleFindings(beats, roles, chars);
    expect(f).toHaveLength(1);
    expect(f[0].message).toContain('Cleo');
  });

  it('flags a non-recastable role cast in two beats, not alternatives within one beat', () => {
    const cast = (who: string) => ({ type: 'castRole', target: 'confidant', character: who });
    const one = { id: 'b1', name: 'One', type: 'multiChoice', parameters: { choices: [
      { id: 'x', text: 'A', target: 'b2', effects: [cast('char_a')] }, { id: 'y', text: 'B', target: 'b2', effects: [cast('char_b')] },
    ] } };
    expect(analyzeRoleFindings([one], roles, chars)).toEqual([]);
    const two = { id: 'b2', name: 'Two', type: 'chooseCharacter', parameters: { role: 'confidant', choices: [{ id: 'z', character: 'char_a', target: 'b3' }] } };
    expect(analyzeRoleFindings([one, two], roles, chars).map(f => f.problem)).toEqual(['recast']);
    expect(analyzeRoleFindings([one, two], [{ ...roles[0], recastable: true }], chars)).toEqual([]);
  });

  it('Story Warnings report them for a hand-written story', async () => {
    const { detectStoryWarnings } = await import('../../src/analysis/StoryWarnings');
    const { Story } = await import('../../src/engine/Story');
    const { createTestBeat } = await import('../test-utils');
    const story = new Story({ title: 't', firstBeatId: 'b1' });
    story.setSettings({ roles });
    story.setCharacters(chars as any);
    story.addBeat(createTestBeat({ id: 'b1', name: 'Start', type: 'infoText', speaker: '@ghost', parameters: { text: 'x' } } as any));
    const w = detectStoryWarnings({ paths: [], story });
    expect(w.map((x) => [x.code, x.severity, x.beatName])).toEqual([['role', 'error', 'Start']]);
  });
});

describe('role findings: order and AI partners', () => {
  const said = (id: string, text: string, next?: string) => ({ id, name: id, type: 'infoText', parameters: { text }, connections: next ? [{ targetId: next }] : [] });
  const pick = (id: string, next: string) => ({ id, name: id, type: 'chooseCharacter', parameters: { role: 'confidant', choices: [{ id: 'a', character: 'char_a', target: next }] } });

  it('flags a role read before anything casts it (no default)', () => {
    const beats = [said('b1', '${@confidant} waves.', 'b2'), pick('b2', 'b3'), said('b3', 'ok')];
    const f = analyzeRoleFindings(beats, roles, chars, 'b1');
    expect(f.map(x => x.problem)).toEqual(['before-cast']);
    expect(f[0].message).toContain('Ana');
  });

  it('is quiet when the cast comes first, or the role has a default', () => {
    const beats = [pick('b1', 'b2'), said('b2', '${@confidant} waves.')];
    expect(analyzeRoleFindings(beats, roles, chars, 'b1')).toEqual([]);
    const early = [said('b1', '${@confidant} waves.', 'b2'), pick('b2', 'b3'), said('b3', 'ok')];
    expect(analyzeRoleFindings(early, [{ ...roles[0], defaultCharacterId: 'char_b' }], chars, 'b1')).toEqual([]);
  });

  it('flags an AI partner role whose candidates have no description and no scene notes', () => {
    const conv = { id: 'c', name: 'Talk', type: 'aiConversation', parameters: { npcName: '@confidant', npcPersonality: '' } };
    const withDesc = chars.map(c => c.id === 'char_a' ? { ...c, description: 'A doctor.' } : c);
    const f = analyzeRoleFindings([conv], [{ ...roles[0], defaultCharacterId: 'char_a' }], withDesc, 'c');
    expect(f.map(x => x.problem)).toEqual(['bare-npc']);
    expect(f[0].message).toContain('Ben');
    expect(analyzeRoleFindings([{ ...conv, parameters: { ...conv.parameters, npcPersonality: 'Tired.' } }], roles, withDesc, null)).toEqual([]);
  });
});

describe('a Restore Snapshot that brings back roles (2026-12-08)', () => {
  const link = (id: string, to: string, effects?: any[], extra: any = {}) =>
    ({ id, name: id, type: 'infoText', parameters: { text: id }, connections: [{ targetId: to, ...(effects ? { effects } : {}) }], ...extra });
  const cast = { type: 'castRole', target: 'confidant', character: 'char_b' };
  const save = { type: 'saveSnapshot', target: 'top' };
  // save, then cast, then restore, then the role is used.
  const loop = (restore: any) => [
    link('start', 'pick', [save]),
    link('pick', 'rewind', [cast]),
    link('rewind', 'talk', [restore]),
    { ...link('talk', 'end'), speaker: '@confidant' },
    { id: 'end', name: 'end', type: 'endScreen', parameters: { message: 'e' } },
  ];
  const problems = (beats: any[], r: any[] = roles) =>
    analyzeRoleFindings(beats, r, chars, 'start').map((x) => `${x.problem}@${x.beatId}`).sort();

  it('names the casting it undoes, and the role read uncast after it', () => {
    const f = analyzeRoleFindings(loop({ type: 'restoreSnapshot', target: 'top' }), roles, chars, 'start');
    expect(f.map((x) => `${x.problem}@${x.beatId}`).sort()).toEqual(['before-cast@talk', 'recast@rewind']);
    const recast = f.find((x) => x.problem === 'recast')!;
    expect(recast.message).toContain('"top"');
    expect(recast.message).toContain('"pick"');
    expect(f.find((x) => x.problem === 'before-cast')!.message).toContain('Ana');
  });

  it('says nothing when the restore leaves roles out', () => {
    expect(problems(loop({ type: 'restoreSnapshot', target: 'top', parts: ['variables', 'counters'] }))).toEqual([]);
  });

  it('says nothing when the role was cast before the snapshot was saved', () => {
    const beats = [
      link('start', 'saved', [cast]),
      link('saved', 'rewind', [save]),
      link('rewind', 'talk', [{ type: 'restoreSnapshot', target: 'top' }]),
      { ...link('talk', 'end'), speaker: '@confidant' },
      { id: 'end', name: 'end', type: 'endScreen', parameters: { message: 'e' } },
    ];
    expect(problems(beats)).toEqual([]);
  });

  it('says nothing about a snapshot with another name', () => {
    expect(problems(loop({ type: 'restoreSnapshot', target: 'other' }))).toEqual([]);
  });

  it('a role that can be recast is not called a recast, but is still read uncast', () => {
    const recastable = [{ id: 'confidant', candidates: ['char_a', 'char_b'], recastable: true }];
    expect(problems(loop({ type: 'restoreSnapshot', target: 'top' }), recastable)).toEqual(['before-cast@talk']);
  });
});
