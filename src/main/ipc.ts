import fs from 'node:fs';
import { BrowserWindow, dialog, ipcMain, shell } from 'electron';
import type { AppData } from '../shared/types';
import { createEmptyAppData, createSampleAppData } from '../shared/sampleData';
import { LocalDataStore } from './store';

const ALLOWED_PROTOCOLS = new Set(['http:', 'https:', 'mailto:']);

export function registerIpcHandlers(store: LocalDataStore, getWindow: () => BrowserWindow | null): void {
  ipcMain.handle('data:load', () => {
    return store.load();
  });

  ipcMain.handle('data:save', (_event, data: AppData) => {
    const savedAt = store.save(data);
    return { ok: true, savedAt };
  });

  ipcMain.handle('data:loadSample', () => {
    store.createBackup();
    const sample = createSampleAppData();
    store.save(sample);
    return sample;
  });

  ipcMain.handle('data:reset', () => {
    store.createBackup();
    const empty = createEmptyAppData();
    store.save(empty);
    return empty;
  });

  ipcMain.handle('shell:openExternal', async (_event, rawUrl: string) => {
    try {
      const parsed = new URL(rawUrl);
      if (!ALLOWED_PROTOCOLS.has(parsed.protocol)) {
        return { ok: false, error: 'Protokol tautan tidak diizinkan.' };
      }
      await shell.openExternal(rawUrl);
      return { ok: true };
    } catch {
      return { ok: false, error: 'Format tautan atau alamat email tidak valid.' };
    }
  });

  ipcMain.handle('shell:openPdf', async (_event, filePath: string) => {
    if (!filePath || !fs.existsSync(filePath)) {
      return { ok: false, error: 'File PDF tidak ditemukan di lokasi tersebut.' };
    }
    const err = await shell.openPath(filePath);
    if (err) {
      return { ok: false, error: err };
    }
    return { ok: true };
  });

  ipcMain.handle('dialog:pickPdf', async () => {
    const win = getWindow();
    const openOpts = {
      title: 'Pilih File PDF Jurnal',
      properties: ['openFile'] as Array<'openFile'>,
      filters: [{ name: 'Dokumen PDF', extensions: ['pdf'] }]
    };
    const result = win
      ? await dialog.showOpenDialog(win, openOpts)
      : await dialog.showOpenDialog(openOpts);
    if (result.canceled || result.filePaths.length === 0) {
      return null;
    }
    return result.filePaths[0];
  });

  ipcMain.handle(
    'dialog:exportFile',
    async (
      _event,
      options: {
        defaultName: string;
        filters: Array<{ name: string; extensions: string[] }>;
        content: string;
      }
    ) => {
      const win = getWindow();
      const saveOpts = {
        title: 'Simpan Ekspor Data',
        defaultPath: options.defaultName,
        filters: options.filters
      };
      const result = win
        ? await dialog.showSaveDialog(win, saveOpts)
        : await dialog.showSaveDialog(saveOpts);
      if (result.canceled || !result.filePath) {
        return { ok: false, canceled: true };
      }
      fs.writeFileSync(result.filePath, options.content, 'utf-8');
      return { ok: true, filePath: result.filePath };
    }
  );
}
