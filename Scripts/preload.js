const { contextBridge, ipcRenderer } = require("electron");

contextBridge.exposeInMainWorld("electronAPI", {
  openPage: (page) => ipcRenderer.send("open-page", page),
  saveMatchesSummary: (data) => ipcRenderer.invoke("save-match-summary", data),
  closeWindow: () => ipcRenderer.send("close-window"),
});
