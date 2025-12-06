const { app, BrowserWindow, ipcMain } = require('electron');
const path = require('path');
// SQLite removido - datos vienen del backend HTTP
// const Database = require('better-sqlite3');

let mainWindow;
// let db;

// SQLite functions removed - use HTTP backend instead
/*
function createDatabase() {
    const dbPath = path.join(app.getPath('userData'), 'vortix.db');
    db = new Database(dbPath);
    ... (rest of DB code commented out)
*/

function createWindow() {
    mainWindow = new BrowserWindow({
        width: 1600,
        height: 900,
        minWidth: 1200,
        minHeight: 700,
        backgroundColor: '#050811',
        webPreferences: {
            nodeIntegration: true,
            contextIsolation: false,
            enableRemoteModule: true,
        },
        icon: path.join(__dirname, '../build/icon.png'),
        title: 'VORTIX - Sistema de Monitoreo Eléctrico Industrial',
    });

    // En desarrollo, cargar desde Vite
    if (process.env.NODE_ENV !== 'production') {
        mainWindow.loadURL('http://localhost:5173');
        mainWindow.webContents.openDevTools();
    } else {
        mainWindow.loadFile(path.join(__dirname, '../dist/index.html'));
    }

    mainWindow.on('closed', () => {
        mainWindow = null;
    });
}

app.whenReady().then(() => {
    // db = createDatabase(); // Removed - use HTTP backend
    createWindow();

    app.on('activate', () => {
        if (BrowserWindow.getAllWindows().length === 0) {
            createWindow();
        }
    });
});

app.on('window-all-closed', () => {
    // if (db) db.close(); // Removed
    if (process.platform !== 'darwin') {
        app.quit();
    }
});

// IPC Handlers simplificados - datos vienen del backend HTTP
ipcMain.handle('db:query', async (event, sql, params = []) => {
    return { message: 'Use HTTP API at localhost:3001' };
});

ipcMain.handle('db:get', async (event, sql, params = []) => {
    return { message: 'Use HTTP API at localhost:3001' };
});
