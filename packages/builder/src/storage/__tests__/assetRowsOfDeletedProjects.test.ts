/**
 * The app lists a project's pictures and sounds by one row per asset id
 * (asset-metadata). A row left behind by a project that no longer exists hid
 * every asset of a project opened later with the same ids (2026-11-29).
 */
import { describe, it, expect, beforeEach } from 'vitest';
import { initDatabase, deleteDatabase } from '../schema';
import { StorageManager } from '../StorageManager';

const asset = (id: string, projectId: string) => ({
  id, projectId, type: 'image', filename: `${id}.png`, mimeType: 'image/png', size: 3,
  blob: new Blob(['png']), uploadedAt: new Date('2026-10-14T16:12:55Z'), lastUsedAt: new Date(),
});
const row = (id: string, projectId: string, extra: Record<string, unknown> = {}) => ({
  id, projectId, location: 'filesystem', path: `/gone/${id}.png`, size: 3, mimeType: 'image/png',
  filename: `${id}.png`, uploadedAt: '2026-10-14T16:12:55.000Z', ...extra,
});

describe('asset rows left by a project that no longer exists', () => {
  beforeEach(async () => { await deleteDatabase(); });

  it('are replaced by the stored asset\'s own row when the database opens', async () => {
    let db = await initDatabase();
    await db.put('projects', { id: 'gang-life', name: 'Gang Life' } as any);
    await db.put('assets', asset('asset_1', 'gang-life') as any);
    await db.put('asset-metadata', row('asset_1', 'qa-folder-test') as any); // its project is gone
    db.close();

    db = await initDatabase();
    const fixed = await db.get('asset-metadata', 'asset_1');
    expect(fixed).toMatchObject({ projectId: 'gang-life', location: 'indexeddb' });
    expect(await db.getAllFromIndex('asset-metadata', 'by-project', 'gang-life')).toHaveLength(1);
    db.close();
  });

  it('a row of a project that still exists is left alone', async () => {
    let db = await initDatabase();
    await db.put('projects', { id: 'gang-life', name: 'Gang Life' } as any);
    await db.put('projects', { id: 'other', name: 'Other' } as any);
    await db.put('assets', asset('asset_1', 'gang-life') as any);
    await db.put('asset-metadata', row('asset_1', 'other') as any);
    db.close();

    db = await initDatabase();
    expect(await db.get('asset-metadata', 'asset_1')).toMatchObject({ projectId: 'other', location: 'filesystem' });
    db.close();
  });

  it('a row that agrees with its asset keeps where its file lives', async () => {
    let db = await initDatabase();
    await db.put('projects', { id: 'gang-life', name: 'Gang Life' } as any);
    await db.put('assets', asset('asset_1', 'gang-life') as any);
    await db.put('asset-metadata', row('asset_1', 'gang-life', { location: 'cache-api', path: 'cache/asset_1' }) as any);
    db.close();

    db = await initDatabase();
    expect(await db.get('asset-metadata', 'asset_1')).toMatchObject({ location: 'cache-api', path: 'cache/asset_1' });
    db.close();
  });

  it('an asset with no row still gets one', async () => {
    let db = await initDatabase();
    await db.put('assets', asset('asset_2', 'p') as any);
    db.close();
    db = await initDatabase();
    expect(await db.get('asset-metadata', 'asset_2')).toMatchObject({ projectId: 'p', location: 'indexeddb' });
    db.close();
  });

  it('deleting a project takes its rows with it', async () => {
    const db = await initDatabase();
    await db.put('projects', { id: 'gone', name: 'Gone' } as any);
    await db.put('projects', { id: 'stays', name: 'Stays' } as any);
    await db.put('asset-metadata', row('asset_1', 'gone') as any);
    await db.put('asset-metadata', row('asset_2', 'stays') as any);
    db.close();

    const storage = new StorageManager();
    expect((await storage.deleteProject('gone')).success).toBe(true);

    const after = await initDatabase();
    expect(await after.get('asset-metadata', 'asset_1')).toBeUndefined();
    expect(await after.get('asset-metadata', 'asset_2')).toBeTruthy();
    after.close();
  });
});
