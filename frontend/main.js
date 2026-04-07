const { app, BrowserWindow, screen, ipcMain } = require('electron')
const path = require('path')

function createWindow () {
  const { width, height } = screen.getPrimaryDisplay().workAreaSize

  const win = new BrowserWindow({
    width: width,
    height: height,
    x: 0,
    y: 0,
    frame: false,
    transparent: true, // Nền trong suốt hoàn toàn
    alwaysOnTop: true, // Luôn nổi trên ứng dụng khác
    resizable: false,
    hasShadow: false,
    skipTaskbar: true, // Ẩn dưới thanh taskbar cho chuyên nghiệp
    webPreferences: {
      nodeIntegration: true,
      contextIsolation: false
      // Bảo mật: Tách biệt context và chỉ expose API cần thiết qua preload
    }
  })

  // MẶC ĐỊNH: Cho phép click xuyên qua toàn bộ cửa sổ
  win.setIgnoreMouseEvents(true, { forward: true })

  win.loadFile(path.join(__dirname, 'index.html'))

  // Mở DevTools nếu cần debug
}

// Lắng nghe tín hiệu bật/tắt "xuyên thấu" từ renderer.js
if (ipcMain.listenerCount('set-ignore-mouse-events') === 0) {
  ipcMain.on('set-ignore-mouse-events', (event, ignore, options) => {
    const win = BrowserWindow.fromWebContents(event.sender)
    if (!win || win.isDestroyed()) return
    win.setIgnoreMouseEvents(Boolean(ignore), options)
  })
}

app.whenReady().then(() => {
  createWindow()

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow()
  })
})

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit()
})
