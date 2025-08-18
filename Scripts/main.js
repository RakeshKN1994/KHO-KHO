const { app, BrowserWindow, ipcMain, screen } = require('electron');
const path = require('path');
const XLSX = require("xlsx");

let mainWindow;

ipcMain.handle("save-match-summary", async (event, matchResults) => {
  try {
    const ws = XLSX.utils.json_to_sheet(matchResults);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Results");

    const filePath = path.join(__dirname, "../matchResults.xlsx");
    XLSX.writeFile(wb, filePath);

    return { success: true, filePath };
  } catch (error) {
    return { success: false, error: error.message };
  }
});

function createMainWindow() {
  const primaryDisplay = screen.getPrimaryDisplay();

  mainWindow = new BrowserWindow({
    x: primaryDisplay.bounds.x,
    y: primaryDisplay.bounds.y,
    width: primaryDisplay.bounds.width,
    height: primaryDisplay.bounds.height,
    frame: false,
    fullscreen: true,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
    },
  });

  mainWindow.loadFile('Pages/master.html');
}

let scoreboardWindow = null;

function openNewWindow(page) {
  const displays = screen.getAllDisplays();
  const secondDisplay = displays.length > 1 ? displays[1] : displays[0];

  scoreboardWindow = new BrowserWindow({
    x: secondDisplay.bounds.x,
    y: secondDisplay.bounds.y,
    width: secondDisplay.bounds.width,
    height: secondDisplay.bounds.height,
    frame: false,
    fullscreen: true,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
    },
  });

  scoreboardWindow.loadFile(page);

  // Optional: handle scoreboard window closed manually
  scoreboardWindow.on('closed', () => {
    scoreboardWindow = null;
  });

  return scoreboardWindow;
}


app.whenReady().then(() => {
  createMainWindow();

  ipcMain.on('open-page', (event, page) => {
    openNewWindow(page);
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});

ipcMain.on("close-window", (event) => {
  const win = BrowserWindow.fromWebContents(event.sender);
  if (win) win.close();
});
