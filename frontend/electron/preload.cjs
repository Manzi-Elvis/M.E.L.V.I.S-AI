const { contextBridge } = require('electron');

// Bridge for main <-> renderer communication. Kept empty for now;
// Phase 4 (desktop automation) will expose specific, whitelisted
// IPC methods here (e.g. window.melvis.launchApp('vscode')).
contextBridge.exposeInMainWorld('melvis', {
  version: process.versions.electron,
});