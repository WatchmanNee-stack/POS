const { app, BrowserWindow, Menu, ipcMain } = require('electron')
const fs = require('node:fs')
const path = require('node:path')
const { pathToFileURL } = require('node:url')
const { normaliseServerUrl } = require('./server-url')

const SETUP_PAGE = pathToFileURL(path.join(__dirname, 'setup.html')).href
const configFile = () => path.join(app.getPath('userData'), 'config.json')

let window
let problem = ''

function savedUrl() {
  if (process.env.POS_SERVER_URL) return normaliseServerUrl(process.env.POS_SERVER_URL)
  try {
    return normaliseServerUrl(JSON.parse(fs.readFileSync(configFile(), 'utf8')).serverUrl)
  } catch {
    return null
  }
}

function showSetup(message = '') {
  problem = message
  window.loadURL(SETUP_PAGE)
}

function openServer(url) {
  // A failed load is handled by did-fail-load below.
  window.loadURL(url).catch(() => {})
}

function createWindow() {
  window = new BrowserWindow({
    width: 1440,
    height: 1000,
    minWidth: 380,
    minHeight: 560,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
    },
  })

  // The window may only show the branch server or our own setup page.
  window.webContents.on('will-navigate', (event, target) => {
    const server = savedUrl()
    if (target !== SETUP_PAGE && !(server && new URL(target).origin === server)) event.preventDefault()
  })
  window.webContents.setWindowOpenHandler(() => ({ action: 'deny' }))
  window.webContents.on('did-fail-load', (_event, code, _description, _url, isMainFrame) => {
    // -3 means the load was replaced by another one.
    if (isMainFrame && code !== -3) showSetup('Cannot reach the server. Check that the branch computer is on and the network is connected.')
  })

  const url = savedUrl()
  if (url) openServer(url)
  else showSetup()
}

// Only the setup page may read or change the server address.
const fromSetup = (event) => event.senderFrame?.url === SETUP_PAGE

ipcMain.handle('setup:state', (event) => (fromSetup(event) ? { url: savedUrl() ?? '', problem } : null))
ipcMain.handle('setup:connect', (event, input) => {
  if (!fromSetup(event)) return false
  const url = normaliseServerUrl(input)
  if (!url) return false
  fs.writeFileSync(configFile(), JSON.stringify({ serverUrl: url }))
  openServer(url)
  return true
})

if (!app.requestSingleInstanceLock()) app.quit()
else {
  app.on('second-instance', () => {
    if (window?.isMinimized()) window.restore()
    window?.focus()
  })
  app.whenReady().then(() => {
    Menu.setApplicationMenu(
      Menu.buildFromTemplate([
        {
          label: 'App',
          submenu: [
            { label: 'Server address…', accelerator: 'CmdOrCtrl+Shift+S', click: () => showSetup() },
            { role: 'reload' },
            { role: 'togglefullscreen' },
            { type: 'separator' },
            { role: 'quit' },
          ],
        },
        { role: 'editMenu' },
      ]),
    )
    createWindow()
  })
  app.on('window-all-closed', () => app.quit())
}
