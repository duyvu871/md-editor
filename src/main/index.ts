import { createNote, deleteNote, getNotes, readNote, writeNote } from '@/lib'
import { electronApp, is, optimizer } from '@electron-toolkit/utils'
import { CreateNote, DeleteNote, GetNotes, ReadNote, WriteNote } from '@shared/types'
import type { MenuItemConstructorOptions } from 'electron'
import { BrowserWindow, Menu, app, dialog, ipcMain, shell } from 'electron'
import { mdToPdf } from 'md-to-pdf'
import { join } from 'path'
import icon from '../../resources/icon.png?asset'
import { getPrisma } from './db'

let mainWindowRef: BrowserWindow | null = null

function createWindow(): void {
  // Create the browser window.
  const mainWindow = new BrowserWindow({
    width: 900,
    height: 670,
    show: false,
    title: 'MD Editor',
    frame: true,
    hasShadow: true,
    center: true,
    autoHideMenuBar: false,
    ...(process.platform === 'linux' ? { icon } : {}),
    vibrancy: 'under-window',
    roundedCorners: true,
    backgroundColor: '#00000000',
    // backgroundMaterial: 'acrylic',
    resizable: true,
    visualEffectState: 'active',
    titleBarStyle: 'hidden',
    transparent: true,
    trafficLightPosition: { x: 15, y: 10 },
    webPreferences: {
      preload: join(__dirname, '../preload/index.js'),
      sandbox: true,
      contextIsolation: true
    }
  })
  mainWindowRef = mainWindow
  const isMac = process.platform === 'darwin';
  // const isWin = process.platform === 'win32';

  // const mainWindow = new BrowserWindow({
  //   width: 900,
  //   height: 670,
  //   show: false,
  //   title: 'MD Editor',
  //   center: true,
  //   frame: true,           // để OS vẽ shadow
  //   hasShadow: true,
  //   resizable: true,       // bật shadow của OS
  //   autoHideMenuBar: true,
  //   ...(process.platform === 'linux' ? { icon } : {}),

  //   // ⚠️ OS-specific:
  //   ...(isMac
  //     ? {
  //       // macOS: vibrancy + rounded + transparent ok, vẫn có shadow
  //       transparent: true,
  //       backgroundColor: '#00000000',
  //       vibrancy: 'under-window',
  //       visualEffectState: 'active',
  //       titleBarStyle: 'hiddenInset',
  //       roundedCorners: true,
  //       trafficLightPosition: { x: 15, y: 10 }
  //     }
  //     : isWin
  //       ? {
  //         // Windows: KHÔNG dùng vibrancy/titleBarStyle của macOS
  //         // Không dùng transparent nếu muốn shadow của OS
  //         transparent: true,
  //         backgroundColor: '#00000000',
  //         vibrancy: 'under-window',
  //         visualEffectState: 'active',
  //         titleBarStyle: 'hiddenInset',
  //         roundedCorners: true,
  //         trafficLightPosition: { x: 15, y: 10 }
  //         // Windows 11: dùng mica/acrylic để có “kính” + vẫn giữ shadow
  //         // backgroundMaterial: 'mica', // hoặc 'acrylic'
  //       }
  //       : {
  //         // Linux: shadow phụ thuộc WM. Giữ frame:true để hy vọng có shadow,
  //         // nếu không có, sẽ phải vẽ shadow bằng CSS trong renderer.
  //         transparent: false,
  //         backgroundColor: '#ffffff'
  //       }),

  //   webPreferences: {
  //     preload: join(__dirname, '../preload/index.js'),
  //     sandbox: true,
  //     contextIsolation: true
  //   }
  // });

  mainWindow.on('ready-to-show', () => {
    mainWindow.show()
  })

  mainWindow.webContents.setWindowOpenHandler((details) => {
    shell.openExternal(details.url)
    return { action: 'deny' }
  })

  // HMR for renderer base on electron-vite cli.
  // Load the remote URL for development or the local html file for production.
  if (is.dev && process.env['ELECTRON_RENDERER_URL']) {
    mainWindow.loadURL(process.env['ELECTRON_RENDERER_URL'])
  } else {
    mainWindow.loadFile(join(__dirname, '../renderer/index.html'))
  }

  const template: MenuItemConstructorOptions[] = [
    // App menu (macOS)
    ...(isMac
      ? [
        {
          label: app.name,
          submenu: [
            { role: 'about' },
            { type: 'separator' },
            { role: 'services' },
            { type: 'separator' },
            { role: 'hide' },
            { role: 'hideOthers' },
            { role: 'unhide' },
            { type: 'separator' },
            { role: 'quit' }
          ] as MenuItemConstructorOptions[]
        }
      ]
      : []),
    {
      label: 'File',
      submenu: [
        {
          label: 'New Note',
          accelerator: 'CmdOrCtrl+N',
          click: () => mainWindow.webContents.send('menu:action', 'new-note')
        },
        {
          label: 'Delete Note',
          accelerator: isMac ? 'Cmd+Backspace' : 'Delete',
          click: () => mainWindow.webContents.send('menu:action', 'delete-note')
        },
        { type: 'separator' },
        isMac ? { role: 'close' } : { role: 'quit' }
      ] as MenuItemConstructorOptions[]
    },
    {
      label: 'Edit',
      submenu: [
        { role: 'undo' },
        { role: 'redo' },
        { type: 'separator' },
        { role: 'cut' },
        { role: 'copy' },
        { role: 'paste' },
        { role: 'delete' },
        { type: 'separator' },
        { role: 'selectAll' }
      ] as MenuItemConstructorOptions[]
    },
    {
      label: 'Editor',
      submenu: [
        {
          label: 'Edit Mode',
          accelerator: 'CmdOrCtrl+1',
          click: () => mainWindow.webContents.send('menu:action', 'editor:mode:edit')
        },
        {
          label: 'Code Mode',
          accelerator: 'CmdOrCtrl+2',
          click: () => mainWindow.webContents.send('menu:action', 'editor:mode:code')
        },
        {
          label: 'Preview Mode',
          accelerator: 'CmdOrCtrl+3',
          click: () => mainWindow.webContents.send('menu:action', 'editor:mode:preview')
        }
      ] as MenuItemConstructorOptions[]
    },
    {
      label: 'View',
      submenu: [
        { role: 'reload' },
        { role: 'forceReload' },
        { role: 'toggleDevTools' },
        { type: 'separator' },
        { role: 'resetZoom' },
        { role: 'zoomIn' },
        { role: 'zoomOut' },
        { type: 'separator' },
        { role: 'togglefullscreen' }
      ] as MenuItemConstructorOptions[]
    },
    {
      role: 'window',
      submenu: [
        { role: 'minimize' },
        { role: 'zoom' },
        ...(isMac
          ? ([{ type: 'separator' }, { role: 'front' }] as MenuItemConstructorOptions[])
          : ([{ role: 'close' }] as MenuItemConstructorOptions[]))
      ] as MenuItemConstructorOptions[]
    },
  ]
  const menu = Menu.buildFromTemplate(template)

  if (isMac) {
    // macOS: menu xuất hiện ở thanh menu hệ thống
    Menu.setApplicationMenu(menu)
  } else {
    // Windows/Linux: gắn menu vào chính cửa sổ
    mainWindow.setMenu(menu)
    mainWindow.setMenuBarVisibility(false) // đảm bảo hiển thị
    mainWindow.autoHideMenuBar = false // không ẩn theo phím Alt
  }

  // Expose window control IPC for custom header UI
  ipcMain.handle('window:minimize', () => {
    mainWindow.minimize()
  })
  ipcMain.handle('window:toggleMaximize', () => {
    if (mainWindow.isMaximized()) {
      mainWindow.unmaximize()
      return false
    } else {
      mainWindow.maximize()
      return true
    }
  })
  ipcMain.handle('window:close', () => {
    mainWindow.close()
  })
  ipcMain.handle('window:isMaximized', () => {
    return mainWindow.isMaximized()
  })

  // Open external links in default browser/app via IPC
  ipcMain.handle('open:external', async (_evt, url: string) => {
    if (!url || typeof url !== 'string') return
    try {
      await shell.openExternal(url)
    } catch (e) {
      console.error('Failed to open external URL:', url, e)
    }
  })
}

// This method will be called when Electron has finished
// initialization and is ready to create browser windows.
// Some APIs can only be used after this event occurs.
app.whenReady().then(() => {
  // Set app user model id for windows
  electronApp.setAppUserModelId('com.electron')

  // Default open or close DevTools by F12 in development
  // and ignore CommandOrControl + R in production.
  // see https://github.com/alex8088/electron-toolkit/tree/master/packages/utils
  app.on('browser-window-created', (_, window) => {
    optimizer.watchWindowShortcuts(window)
  })

  ipcMain.handle('getNotes', (_, ...args: Parameters<GetNotes>) => getNotes(...args))
  ipcMain.handle('readNote', (_, ...args: Parameters<ReadNote>) => readNote(...args))
  ipcMain.handle('writeNote', (_, ...args: Parameters<WriteNote>) => writeNote(...args))
  ipcMain.handle('createNote', async (_, ...args: Parameters<CreateNote>) => {
    const title = await createNote(...args)
    if (title) {
      // also persist into Prisma with absolute path so it appears on next launch
      const { getRootDir } = await import('./lib')
      const prisma = getPrisma()
      const absPath = `${getRootDir()}/${title}.md`
      const noteExisting = await prisma.note.findFirst({ where: { path: absPath } })
      if (!noteExisting) {
        await prisma.note.create({ data: { title, content: '', path: absPath } })
      }
    }
    return title
  })
  ipcMain.handle('deleteNote', async (_, ...args: Parameters<DeleteNote>) => {
    const title = args[0]
    const res = await deleteNote(...args)
    try {
      const { getRootDir } = await import('./lib')
      const prisma = getPrisma()
      const absPath = `${getRootDir()}/${title}.md`
      await prisma.note.deleteMany({ where: { path: absPath } })
    } catch { }
    return res
  })

  // New: list all notes from DB (path-based)
  ipcMain.handle('notes:getAll', async () => {
    const prisma = getPrisma()
    const notes = await prisma.note.findMany({ orderBy: { updatedAt: 'desc' } })
    const fs = await import('fs/promises')
    return Promise.all(
      notes.map(async (n) => {
        let lastEditTime = Date.now()
        try {
          if (n.path) {
            const s = await fs.stat(n.path)
            lastEditTime = Number(s.mtimeMs)
          }
        } catch { }
        return { title: n.title, lastEditTime, path: n.path }
      })
    )
  })

  // New: open any markdown file, persist in DB, and return its info
  ipcMain.handle('note:open', async () => {
    const { canceled, filePaths } = await dialog.showOpenDialog({
      title: 'Open Markdown file',
      properties: ['openFile'],
      filters: [{ name: 'Markdown', extensions: ['md', 'markdown'] }]
    })
    if (canceled || !filePaths?.[0]) return { canceled: true }
    const absPath = filePaths[0]
    const nodePath = await import('path')
    const title = nodePath.parse(absPath).name
    const prisma = getPrisma()
    const fs = await import('fs/promises')
    // Create or update note by path
    const existing = await prisma.note.findFirst({ where: { path: absPath } })
    if (existing) {
      await prisma.note.update({ where: { id: existing.id }, data: { title, updatedAt: new Date() } })
    } else {
      await prisma.note.create({ data: { title, content: '', path: absPath } })
    }
    let lastEditTime = Date.now()
    try {
      const s = await fs.stat(absPath)
      lastEditTime = Number(s.mtimeMs)
    } catch { }
    return { ok: true, note: { title, lastEditTime, path: absPath } }
  })

  ipcMain.handle('note:readByPath', async (_evt, absPath: string) => {
    const fs = await import('fs/promises')
    const data = await fs.readFile(absPath, { encoding: 'utf-8' })
    return data
  })
  ipcMain.handle('note:writeByPath', async (_evt, absPath: string, content: string) => {
    const fs = await import('fs/promises')
    await fs.writeFile(absPath, content, { encoding: 'utf-8' })
    const prisma = getPrisma()
    const existing = await prisma.note.findFirst({ where: { path: absPath } })
    if (existing) {
      await prisma.note.update({ where: { id: existing.id }, data: { updatedAt: new Date() } })
    }
  })
  ipcMain.handle('note:deleteByPath', async (_evt, absPath: string) => {
    const fs = await import('fs/promises')
    try {
      await fs.unlink(absPath)
    } catch (e: any) {
      if (e?.code !== 'ENOENT') {
        return { error: String(e?.message || e) }
      }
    }
    const prisma = getPrisma()
    await prisma.note.deleteMany({ where: { path: absPath } })
    return { ok: true }
  })

  // Remove only from DB (keep file on disk)
  ipcMain.handle('note:removeByPath', async (_evt, absPath: string) => {
    const prisma = getPrisma()
    await prisma.note.deleteMany({ where: { path: absPath } })
    return { ok: true }
  })

  // Timeline IPC
  ipcMain.handle('timeline:getEvents', async (_evt, absPath: string) => {
    const { getLocalEvents } = await import('./timeline-store')
    // For now, return local events sorted by ts asc; renderer can reverse/group
    return getLocalEvents(absPath)
  })
  ipcMain.handle('timeline:getLocalContentAt', async (_evt, absPath: string, eventId: string) => {
    const { getContentAtEvent } = await import('./timeline-store')
    return getContentAtEvent(absPath, eventId)
  })
  ipcMain.handle('timeline:watchLocal', async (_evt, absPath: string) => {
    try {
      const { watchFileForLocalHistory } = await import('./timeline-local')
      watchFileForLocalHistory(absPath)
      return true
    } catch (e) {
      console.error('timeline:watchLocal error', e)
      return false
    }
  })
  ipcMain.handle('timeline:loadGit', async (_evt, repoRoot: string, absPath: string) => {
    try {
      const { loadGitHistory } = await import('./timeline-git')
      await loadGitHistory(repoRoot, absPath)
      return true
    } catch (e) {
      console.error('timeline:loadGit error', e)
      return false
    }
  })

  // Export Markdown to PDF using md-to-pdf
  ipcMain.handle('export:md-to-pdf', async (_evt, markdown: string, suggestedName?: string, notePath?: string) => {
    try {
      const { canceled, filePath } = mainWindowRef
        ? await dialog.showSaveDialog(mainWindowRef, {
          title: 'Export to PDF',
          defaultPath: `${suggestedName || 'note'}.pdf`,
          filters: [{ name: 'PDF', extensions: ['pdf'] }]
        })
        : await dialog.showSaveDialog({
          title: 'Export to PDF',
          defaultPath: `${suggestedName || 'note'}.pdf`,
          filters: [{ name: 'PDF', extensions: ['pdf'] }]
        })
      if (canceled || !filePath) return { canceled: true }

      const { content } = await mdToPdf({ content: markdown }, {
        // You can tweak pdf_options (margins, format) here
        pdf_options: { format: 'A4', printBackground: true },
        // base path in case of relative images
        basedir: process.cwd()
      })
      if (!content) throw new Error('Failed to generate PDF')
      const fs = await import('fs/promises')
      const data = content instanceof Buffer ? new Uint8Array(content) : (content as any)
      await fs.writeFile(filePath, data)

      // Persist export metadata to SQLite via Prisma
      const prisma = getPrisma()
      // Prefer identifying notes by file path when provided
      const title = suggestedName || 'note'
      // Store last 200 chars as summary/desc
      const summary = markdown.replace(/\s+/g, ' ').slice(0, 200)
      const stats = await fs.stat(filePath)

      // Find by path first if given; fallback to title; content is not stored here to keep DB small
      let note = notePath
        ? await prisma.note.findFirst({ where: { path: notePath } })
        : await prisma.note.findFirst({ where: { title } })
      if (note) {
        note = await prisma.note.update({ where: { id: note.id }, data: { updatedAt: new Date(), summary, path: note.path ?? notePath } })
      } else {
        note = await prisma.note.create({ data: { title, content: '', summary, path: notePath } })
      }

      await prisma.export.create({
        data: {
          type: 'pdf',
          path: filePath,
          size: Number(stats.size),
          noteId: note.id
        }
      })

      return { ok: true, filePath }
    } catch (error: any) {
      return { error: String(error?.message || error) }
    }
  })

  // Get export metadata by file path
  ipcMain.handle('export:get-by-path', async (_evt, absPath: string) => {
    const prisma = getPrisma()
    const path = absPath
    const fs = await import('fs/promises')
    const nodePath = await import('path')
    const rec = await prisma.export.findFirst({
      where: { path },
      include: { note: true }
    })
    let exists = false
    let stats: any = null
    try {
      const s = await fs.stat(path)
      stats = { size: Number(s.size), mtimeMs: Number(s.mtimeMs) }
      exists = true
    } catch { }
    return {
      exists,
      name: nodePath.basename(path),
      export: rec,
      fileStats: stats
    }
  })

  // Delete export by file path: remove file (if exists) and DB record
  ipcMain.handle('export:delete-by-path', async (_evt, absPath: string) => {
    const prisma = getPrisma()
    const path = absPath
    const fs = await import('fs/promises')
    try {
      // Best effort remove file
      await fs.unlink(path).catch(() => { })
      await prisma.export.deleteMany({ where: { path } })
      return { ok: true }
    } catch (e: any) {
      return { error: String(e?.message || e) }
    }
  })

  createWindow()

  app.on('activate', function () {
    // On macOS it's common to re-create a window in the app when the
    // dock icon is clicked and there are no other windows open.
    if (BrowserWindow.getAllWindows().length === 0) createWindow()
  })
})

// Quit when all windows are closed, except on macOS. There, it's common
// for applications and their menu bar to stay active until the user quits
// explicitly with Cmd + Q.
app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit()
  }
})

// In this file you can include the rest of your app"s specific main process
// code. You can also put them in separate files and require them here.
