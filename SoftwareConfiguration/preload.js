const { contextBridge, ipcRenderer } = require("electron");

contextBridge.exposeInMainWorld("electronAPI", {
  openPage: (page) => ipcRenderer.send("open-page", page),
  saveMatchesSummary: (data) => ipcRenderer.invoke("save-match-summary", data),
  openCreateTournament: () => ipcRenderer.send("open-create-tournament"),
  openMasterOperator: () => ipcRenderer.send("open-master-operator"),
  closeWindow: () => ipcRenderer.send("close-window"),
  writeTournamentConfiguration: (data) => ipcRenderer.invoke("write-tournament-configuration", data),
  loadSlideshowImages: () => ipcRenderer.invoke("load-slideshow-images"),
  openScoreBoardControllerWindow: () => ipcRenderer.send('open-scoreboard-controller'),
  closeScoreboardControllerWindow: () => ipcRenderer.send('force-close-scoreboard-controller')
});
