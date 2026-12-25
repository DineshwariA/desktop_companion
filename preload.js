const { contextBridge, ipcRenderer } = require('electron');
contextBridge.exposeInMainWorld('pet', {
  send: (name) => ipcRenderer.send(name),
  ask: (history) => ipcRenderer.invoke('ask', history),
  onVisit: (fn) => ipcRenderer.on('visit', fn),
  onWalk: (fn) => ipcRenderer.on('walk', (e, info) => fn(info))
});
