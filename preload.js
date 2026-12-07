const { contextBridge, ipcRenderer } = require('electron');
contextBridge.exposeInMainWorld('fly', {
  onOpenUrl: (cb) => ipcRenderer.on('open-url', (_, u) => cb(u)),
  news: (topic) => ipcRenderer.invoke('news', topic)
});
