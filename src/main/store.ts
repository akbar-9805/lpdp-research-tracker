import fs from 'node:fs';
import path from 'node:path';
import type { AppData } from '../shared/types';
import { createEmptyAppData } from '../shared/sampleData';

/**
 * Atomic JSON file store for local research tracker persistence.
 */
export class LocalDataStore {
  private readonly filePath: string;
  private readonly backupDir: string;

  constructor(baseDir: string) {
    this.filePath = path.join(baseDir, 'research-tracker-data.json');
    this.backupDir = path.join(baseDir, 'backups');
  }

  getDataFilePath(): string {
    return this.filePath;
  }

  load(): AppData {
    if (!fs.existsSync(this.filePath)) {
      const initial = createEmptyAppData();
      this.save(initial);
      return initial;
    }

    const raw = fs.readFileSync(this.filePath, 'utf-8');
    const parsed = JSON.parse(raw) as Partial<AppData>;
    return this.normalize(parsed);
  }

  save(data: AppData): string {
    const dir = path.dirname(this.filePath);
    fs.mkdirSync(dir, { recursive: true });

    const normalized = this.normalize(data);
    const serialized = JSON.stringify(normalized, null, 2);
    const tmpPath = `${this.filePath}.tmp`;

    fs.writeFileSync(tmpPath, serialized, 'utf-8');
    fs.renameSync(tmpPath, this.filePath);

    return new Date().toISOString();
  }

  createBackup(): string | null {
    if (!fs.existsSync(this.filePath)) {
      return null;
    }
    fs.mkdirSync(this.backupDir, { recursive: true });
    const stamp = new Date().toISOString().replace(/[:.]/g, '-');
    const target = path.join(this.backupDir, `backup-${stamp}.json`);
    fs.copyFileSync(this.filePath, target);
    return target;
  }

  private normalize(input: Partial<AppData>): AppData {
    const fallback = createEmptyAppData();
    return {
      version: 1,
      targetJournalCount:
        typeof input.targetJournalCount === 'number' && input.targetJournalCount > 0
          ? input.targetJournalCount
          : fallback.targetJournalCount,
      journals: Array.isArray(input.journals) ? input.journals : [],
      learningNotes: Array.isArray(input.learningNotes) ? input.learningNotes : [],
      professors: Array.isArray(input.professors) ? input.professors : [],
      emailLogs: Array.isArray(input.emailLogs) ? input.emailLogs : [],
      milestones: Array.isArray(input.milestones) ? input.milestones : []
    };
  }
}
