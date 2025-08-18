const { app, BrowserWindow, ipcMain, screen } = require('electron');
const path = require('path');
const XLSX = require("xlsx");

let mainWindow;

ipcMain.handle("save-match-summary", async (event, matchResults) => {
  try {
    const ws = XLSX.utils.json_to_sheet(matchResults);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Results");

    const filePath = path.join(__dirname, "../Output/matchResults.xlsx");
    XLSX.writeFile(wb, filePath);

    return { success: true, filePath };
  } catch (error) {
    return { success: false, error: error.message };
  }
});

const fs = require("fs");

ipcMain.handle("load-slideshow-images", async () => {
  const folderPath = path.join(__dirname, "../Gallery/Photos");

  try {
    const allFiles = fs.readdirSync(folderPath);
    const imageFiles = allFiles
      .filter(file => /\.(jpg|jpeg|png|gif|bmp|webp)$/i.test(file))
      .map(file => path.join(folderPath, file));

    return { folderPath, files: imageFiles };
  } catch (err) {
    fs.appendFileSync(logFilePath, errorLog);
    return { folderPath, files: [] };
  }
});

ipcMain.handle("write-tournament-configuration", async (event, data) => {
  const fs = require("fs");
  const path = require("path");
  const tournamentFilePath = path.join(__dirname, "../tournamentconfiguration.js");

  try {
    const jsonData = `const tournamentConfig = ${JSON.stringify(data, null, 2)};`;
    fs.writeFileSync(tournamentFilePath, jsonData, "utf-8");
    return { success: true };
  } catch (err) {
    return { success: false, error: err.message };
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

  mainWindow.loadFile('../index.html');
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

let scoreControllerWindow = null;

function createScoreBoardController() {
  // Prevent multiple windows
  if (scoreControllerWindow && !scoreControllerWindow.isDestroyed()) {
    scoreControllerWindow.focus();
    return scoreControllerWindow;
  }

  scoreControllerWindow = new BrowserWindow({
    width: 800,
    height: 700,
    frame: false,      // removes native [X], minimize, maximize
    resizable: false,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
    },
  });

  // Use path.join to handle spaces in folder names
  const controlsPath = path.join(
    __dirname,
    '..', // adjust if necessary to reach project root
    'Master',
    'Pages',
    'scoreboardcontrol.html'
  );

  scoreControllerWindow.loadFile(controlsPath); // works even with spaces

  // Block native [X] close
  scoreControllerWindow.on('close', (event) => {
    event.preventDefault(); // [X] does nothing
    scoreControllerWindow.webContents.send('close-blocked');
  });

  scoreControllerWindow.on('closed', () => {
    scoreControllerWindow = null;
  });

  return scoreControllerWindow;
}

// IPC to open the window from renderer
ipcMain.on('open-scoreboard-controller', () => {
  createScoreBoardController();
});

// IPC to force close the window (Exit button)
ipcMain.on('force-close-scoreboard-controller', () => {
  if (scoreControllerWindow && !scoreControllerWindow.isDestroyed()) {
    scoreControllerWindow.destroy();
  }
});


function createCreateTournamentWindow() {
  const win = new BrowserWindow({
    width: 1200,
    height: 800,
    webPreferences: {
      preload: path.join(__dirname, "preload.js")
    }
  });

  win.loadFile("../Master/Pages/createtournament.html");
}

function createMasterOperatorWindow() {
  const primaryDisplay = screen.getPrimaryDisplay();

  win = new BrowserWindow({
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

  win.loadFile("../Master/Pages/masteroperator.html");
}

// ---- IPC LISTENERS ----
ipcMain.on("open-create-tournament", () => {
  createCreateTournamentWindow();
});

ipcMain.on("open-master-operator", () => {
  createMasterOperatorWindow();
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});

ipcMain.on("close-window", (event) => {
  const win = BrowserWindow.fromWebContents(event.sender);
  if (win) win.close();
});
