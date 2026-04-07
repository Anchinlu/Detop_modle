 const { contextBridge, ipcRenderer, shell } = require('electron');

// Expose an object to the renderer process under `window.electronAPI`
contextBridge.exposeInMainWorld('electronAPI', {
  // Expose ipcRenderer.send safely
  send: (channel, ...args) => {
    const validChannels = ['set-ignore-mouse-events'];
    if (validChannels.includes(channel)) {
      ipcRenderer.send(channel, ...args);
    }
  },
  openExternal: (url) => shell.openExternal(url)
});
