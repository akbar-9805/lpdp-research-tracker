import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { afterEach, describe, expect, it } from 'vitest';
import { LocalDataStore } from '../src/main/store';
import { createSampleAppData } from '../src/shared/sampleData';

const tempDirs: string[] = [];

function makeTempDir(): string {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'lpdp-tracker-test-'));
  tempDirs.push(dir);
  return dir;
}

afterEach(() => {
  for (const dir of tempDirs.splice(0, tempDirs.length)) {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

describe('LocalDataStore', () => {
  it('initializes empty data when file does not exist', () => {
    const dir = makeTempDir();
    const store = new LocalDataStore(dir);
    const data = store.load();

    expect(data.version).toBe(1);
    expect(data.targetJournalCount).toBe(20);
    expect(data.journals).toEqual([]);
    expect(fs.existsSync(store.getDataFilePath())).toBe(true);
  });

  it('saves and reloads data atomically and creates backups', () => {
    const dir = makeTempDir();
    const store = new LocalDataStore(dir);
    const sample = createSampleAppData();

    store.save(sample);
    const loaded = store.load();

    expect(loaded.journals).toHaveLength(sample.journals.length);
    expect(loaded.professors[0].name).toBe(sample.professors[0].name);

    const backupPath = store.createBackup();
    expect(backupPath).not.toBeNull();
    expect(fs.existsSync(backupPath!)).toBe(true);
  });
});
