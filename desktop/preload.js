const { contextBridge, ipcRenderer } = require('electron')

contextBridge.exposeInMainWorld('posSetup', {
  state: () => ipcRenderer.invoke('setup:state'),
  connect: (url) => ipcRenderer.invoke('setup:connect', url),
})
