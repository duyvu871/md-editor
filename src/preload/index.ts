import { CreateNote, DeleteNote, GetNotes, ReadNote, WriteNote } from '@shared/types';
import { contextBridge, ipcRenderer } from 'electron';

if (!process.contextIsolated) {
  throw new Error('contextIsolation must be enabled in the BrowserWindow')
}

try {
  contextBridge.exposeInMainWorld('context', {
    locale: navigator.language,
    getNotes: (...args: Parameters<GetNotes>) => ipcRenderer.invoke('getNotes', ...args),
    readNote: (...args: Parameters<ReadNote>) => ipcRenderer.invoke('readNote', ...args),
    writeNote: (...args: Parameters<WriteNote>) => ipcRenderer.invoke('writeNote', ...args),
    createNote: (...args: Parameters<CreateNote>) => ipcRenderer.invoke('createNote', ...args),
    deleteNote: (...args: Parameters<DeleteNote>) => ipcRenderer.invoke('deleteNote', ...args),
    exportMdToPdf: (markdown: string, suggestedName?: string, notePath?: string) =>
      ipcRenderer.invoke('export:md-to-pdf', markdown, suggestedName, notePath),
    getExportByPath: (absPath: string) => ipcRenderer.invoke('export:get-by-path', absPath),
    deleteExportByPath: (absPath: string) => ipcRenderer.invoke('export:delete-by-path', absPath),
    openExternal: (url: string) => ipcRenderer.invoke('open:external', url)
    ,
    // Fallback path-based note APIs under context
    openNote: () => ipcRenderer.invoke('note:open') as Promise<{ canceled?: boolean; ok?: boolean; note?: { title: string; lastEditTime: number; path?: string } }>,
    readNoteByPath: (absPath: string) => ipcRenderer.invoke('note:readByPath', absPath) as Promise<string>,
    writeNoteByPath: (absPath: string, content: string) => ipcRenderer.invoke('note:writeByPath', absPath, content) as Promise<void>,
    deleteNoteByPath: (absPath: string) => ipcRenderer.invoke('note:deleteByPath', absPath) as Promise<{ ok?: boolean }>,
    removeNoteByPath: (absPath: string) => ipcRenderer.invoke('note:removeByPath', absPath) as Promise<{ ok?: boolean }>
  })

  contextBridge.exposeInMainWorld('notesByPath', {
    getAll: () => ipcRenderer.invoke('notes:getAll') as Promise<Array<{ title: string; lastEditTime: number; path?: string }>>,
    open: () => ipcRenderer.invoke('note:open') as Promise<{ canceled?: boolean; ok?: boolean; note?: { title: string; lastEditTime: number; path?: string } }>,
    read: (absPath: string) => ipcRenderer.invoke('note:readByPath', absPath) as Promise<string>,
    write: (absPath: string, content: string) => ipcRenderer.invoke('note:writeByPath', absPath, content) as Promise<void>,
    delete: (absPath: string) => ipcRenderer.invoke('note:deleteByPath', absPath) as Promise<{ ok?: boolean }>,
    remove: (absPath: string) => ipcRenderer.invoke('note:removeByPath', absPath) as Promise<{ ok?: boolean }>
  })

  // Timeline APIs
  contextBridge.exposeInMainWorld('timeline', {
    getEvents: (absPath: string) => ipcRenderer.invoke('timeline:getEvents', absPath) as Promise<any[]>,
    getLocalContentAt: (absPath: string, eventId: string) => ipcRenderer.invoke('timeline:getLocalContentAt', absPath, eventId) as Promise<string>,
    watchLocal: (absPath: string) => ipcRenderer.invoke('timeline:watchLocal', absPath) as Promise<boolean>,
    loadGit: (repoRoot: string, absPath: string) => ipcRenderer.invoke('timeline:loadGit', repoRoot, absPath) as Promise<boolean>
  })

  // Window controls exposed for renderer UI header
  contextBridge.exposeInMainWorld('controls', {
    minimize: () => ipcRenderer.invoke('window:minimize'),
    toggleMaximize: () => ipcRenderer.invoke('window:toggleMaximize') as Promise<boolean>,
    close: () => ipcRenderer.invoke('window:close'),
    isMaximized: () => ipcRenderer.invoke('window:isMaximized') as Promise<boolean>
  })
} catch (error) {
  console.error(error)
}
