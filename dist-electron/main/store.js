"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.LocalDataStore = void 0;
const node_fs_1 = __importDefault(require("node:fs"));
const node_path_1 = __importDefault(require("node:path"));
const sampleData_1 = require("../shared/sampleData");
/**
 * Atomic JSON file store for local research tracker persistence.
 */
class LocalDataStore {
    filePath;
    backupDir;
    constructor(baseDir) {
        this.filePath = node_path_1.default.join(baseDir, 'research-tracker-data.json');
        this.backupDir = node_path_1.default.join(baseDir, 'backups');
    }
    getDataFilePath() {
        return this.filePath;
    }
    load() {
        if (!node_fs_1.default.existsSync(this.filePath)) {
            const initial = (0, sampleData_1.createEmptyAppData)();
            this.save(initial);
            return initial;
        }
        const raw = node_fs_1.default.readFileSync(this.filePath, 'utf-8');
        const parsed = JSON.parse(raw);
        return this.normalize(parsed);
    }
    save(data) {
        const dir = node_path_1.default.dirname(this.filePath);
        node_fs_1.default.mkdirSync(dir, { recursive: true });
        const normalized = this.normalize(data);
        const serialized = JSON.stringify(normalized, null, 2);
        const tmpPath = `${this.filePath}.tmp`;
        node_fs_1.default.writeFileSync(tmpPath, serialized, 'utf-8');
        node_fs_1.default.renameSync(tmpPath, this.filePath);
        return new Date().toISOString();
    }
    createBackup() {
        if (!node_fs_1.default.existsSync(this.filePath)) {
            return null;
        }
        node_fs_1.default.mkdirSync(this.backupDir, { recursive: true });
        const stamp = new Date().toISOString().replace(/[:.]/g, '-');
        const target = node_path_1.default.join(this.backupDir, `backup-${stamp}.json`);
        node_fs_1.default.copyFileSync(this.filePath, target);
        return target;
    }
    normalize(input) {
        const fallback = (0, sampleData_1.createEmptyAppData)();
        return {
            version: 1,
            targetJournalCount: typeof input.targetJournalCount === 'number' && input.targetJournalCount > 0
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
exports.LocalDataStore = LocalDataStore;
