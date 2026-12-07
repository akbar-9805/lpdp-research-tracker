"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const electron_1 = require("electron");
const desktopApi = {
    loadData: () => electron_1.ipcRenderer.invoke('data:load'),
    saveData: (data) => electron_1.ipcRenderer.invoke('data:save', data),
    loadSampleData: () => electron_1.ipcRenderer.invoke('data:loadSample'),
    resetData: () => electron_1.ipcRenderer.invoke('data:reset'),
    openExternal: (url) => electron_1.ipcRenderer.invoke('shell:openExternal', url),
    openPdf: (filePath) => electron_1.ipcRenderer.invoke('shell:openPdf', filePath),
    pickPdf: () => electron_1.ipcRenderer.invoke('dialog:pickPdf'),
    exportFile: (options) => electron_1.ipcRenderer.invoke('dialog:exportFile', options)
};
electron_1.contextBridge.exposeInMainWorld('desktopApi', desktopApi);
