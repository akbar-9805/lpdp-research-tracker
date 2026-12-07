import { contextBridge, ipcRenderer } from 'electron';
import type { AppData, DesktopApi } from '../shared/types';

const desktopApi: DesktopApi = {
  loadData: () => ipcRenderer.invoke('data:load'),
  saveData: (data: AppData) => ipcRenderer.invoke('data:save', data),
  loadSampleData: () => ipcRenderer.invoke('data:loadSample'),
  resetData: () => ipcRenderer.invoke('data:reset'),
  openExternal: (url: string) => ipcRenderer.invoke('shell:openExternal', url),
  openPdf: (filePath: string) => ipcRenderer.invoke('shell:openPdf', filePath),
  pickPdf: () => ipcRenderer.invoke('dialog:pickPdf'),
  exportFile: (options) => ipcRenderer.invoke('dialog:exportFile', options)
};

contextBridge.exposeInMainWorld('desktopApi', desktopApi);
