const { app, BrowserWindow, dialog, ipcMain } = require('electron')
const path = require('path')

// Configuration
const CONFIG = {
  WINDOW: {
    width: 1024,
    height: 768
  },
  WEB_PREFERENCES: {
    nodeIntegration: false,
    contextIsolation: true,
    webSecurity: false,
    preload: path.join(__dirname, 'preload.js')
  },
  DEV_TOOLS: {
    mode: 'detach'
  }
}

const PATHS = {
  distHtml: path.join(__dirname, 'dist', 'photo-ui', 'index.html')
}

const ENV = {
  devServerURL: process.env.ELECTRON_DEV_SERVER_URL || ''
}

// Window creation
function createWindow() {
  const window = new BrowserWindow({
    ...CONFIG.WINDOW,
    webPreferences: CONFIG.WEB_PREFERENCES
  })

  loadContent(window)
  return window
}

// Content loading
async function loadContent(window) {
  try {
    if (ENV.devServerURL) {
      await window.loadURL(ENV.devServerURL)
    } else {
      await window.loadFile(PATHS.distHtml)
    }
    window.webContents.openDevTools(CONFIG.DEV_TOOLS)
  } catch (error) {
    console.error('Failed to load content:', error)
  }
}

// IPC Handlers
ipcMain.handle('select-folder', async (event, options = {}) => {
  const window = BrowserWindow.fromWebContents(event.sender)
  const result = await dialog.showOpenDialog(window || null, {
    properties: ['openDirectory'],
    title: options.title || 'Select Folder',
    defaultPath: options.defaultPath,
    buttonLabel: 'Select'
  })

  if (result.canceled || result.filePaths.length === 0) {
    return null
  }

  return result.filePaths[0]
})

// App lifecycle
app.whenReady().then(() => {
  createWindow()

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createWindow()
    }
  })
})

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit()
  }
})