import { app, BrowserWindow, shell } from 'electron'
import { join } from 'node:path'
import { startFramegrabServer } from '../server.mjs'

const isDev = process.argv.includes('--dev')
let service
let quitting = false

app.setName('Framegrab')

async function createWindow() {
  service = await startFramegrabServer({
    port: 0,
    isDev,
    root: app.getAppPath(),
    ytDlpPath: isDev ? join(app.getAppPath(), 'bin', 'yt-dlp') : join(process.resourcesPath, 'bin', 'yt-dlp'),
  })

  const window = new BrowserWindow({
    width: 1280,
    height: 860,
    minWidth: 760,
    minHeight: 650,
    title: 'Framegrab',
    backgroundColor: '#f3f0e8',
    show: false,
    webPreferences: {
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
    },
  })

  window.once('ready-to-show', () => window.show())
  window.webContents.setWindowOpenHandler(({ url }) => {
    if (url.startsWith('https://')) shell.openExternal(url)
    return { action: 'deny' }
  })
  await window.loadURL(service.url)
}

app.whenReady().then(async () => {
  await createWindow()
  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow()
  })
})

app.on('window-all-closed', () => app.quit())
app.on('before-quit', event => {
  if (quitting || !service) return
  event.preventDefault()
  quitting = true
  service.close().finally(() => app.quit())
})
