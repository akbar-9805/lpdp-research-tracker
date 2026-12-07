"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.registerIpcHandlers = registerIpcHandlers;
const node_fs_1 = __importDefault(require("node:fs"));
const electron_1 = require("electron");
const sampleData_1 = require("../shared/sampleData");
const ALLOWED_PROTOCOLS = new Set(['http:', 'https:', 'mailto:']);
function registerIpcHandlers(store, getWindow) {
    electron_1.ipcMain.handle('data:load', () => {
        return store.load();
    });
    electron_1.ipcMain.handle('data:save', (_event, data) => {
        const savedAt = store.save(data);
        return { ok: true, savedAt };
    });
    electron_1.ipcMain.handle('data:loadSample', () => {
        store.createBackup();
        const sample = (0, sampleData_1.createSampleAppData)();
        store.save(sample);
        return sample;
    });
    electron_1.ipcMain.handle('data:reset', () => {
        store.createBackup();
        const empty = (0, sampleData_1.createEmptyAppData)();
        store.save(empty);
        return empty;
    });
    electron_1.ipcMain.handle('shell:openExternal', async (_event, rawUrl) => {
        try {
            const parsed = new URL(rawUrl);
            if (!ALLOWED_PROTOCOLS.has(parsed.protocol)) {
                return { ok: false, error: 'Protokol tautan tidak diizinkan.' };
            }
            await electron_1.shell.openExternal(rawUrl);
            return { ok: true };
        }
        catch {
            return { ok: false, error: 'Format tautan atau alamat email tidak valid.' };
        }
    });
    electron_1.ipcMain.handle('shell:openPdf', async (_event, filePath) => {
        if (!filePath || !node_fs_1.default.existsSync(filePath)) {
            return { ok: false, error: 'File PDF tidak ditemukan di lokasi tersebut.' };
        }
        const err = await electron_1.shell.openPath(filePath);
        if (err) {
            return { ok: false, error: err };
        }
        return { ok: true };
    });
    electron_1.ipcMain.handle('dialog:pickPdf', async () => {
        const win = getWindow();
        const openOpts = {
            title: 'Pilih File PDF Jurnal',
            properties: ['openFile'],
            filters: [{ name: 'Dokumen PDF', extensions: ['pdf'] }]
        };
        const result = win
            ? await electron_1.dialog.showOpenDialog(win, openOpts)
            : await electron_1.dialog.showOpenDialog(openOpts);
        if (result.canceled || result.filePaths.length === 0) {
            return null;
        }
        return result.filePaths[0];
    });
    electron_1.ipcMain.handle('dialog:exportFile', async (_event, options) => {
        const win = getWindow();
        const saveOpts = {
            title: 'Simpan Ekspor Data',
            defaultPath: options.defaultName,
            filters: options.filters
        };
        const result = win
            ? await electron_1.dialog.showSaveDialog(win, saveOpts)
            : await electron_1.dialog.showSaveDialog(saveOpts);
        if (result.canceled || !result.filePath) {
            return { ok: false, canceled: true };
        }
        node_fs_1.default.writeFileSync(result.filePath, options.content, 'utf-8');
        return { ok: true, filePath: result.filePath };
    });
}
