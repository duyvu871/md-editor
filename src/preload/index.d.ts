import { CreateNote, DeleteNote, GetNotes, ReadNote, WriteNote } from '@shared/types'

declare global {
  interface Window {
    // electron: ElectronAPI
    context: {
      locale: string
      getNotes: GetNotes
      readNote: ReadNote
      writeNote: WriteNote
      createNote: CreateNote
      deleteNote: DeleteNote
      exportMdToPdf: (markdown: string, suggestedName?: string, notePath?: string) => Promise<{ ok?: boolean; canceled?: boolean; filePath?: string; error?: string }>
      getExportByPath: (absPath: string) => Promise<{ exists: boolean; name: string; export: any; fileStats: { size: number; mtimeMs: number } | null }>
      deleteExportByPath: (absPath: string) => Promise<{ ok?: boolean; error?: string }>
      openExternal: (url: string) => Promise<void>
      openNote: () => Promise<{ canceled?: boolean; ok?: boolean; note?: { title: string; lastEditTime: number; path?: string } }>
      readNoteByPath: (absPath: string) => Promise<string>
      writeNoteByPath: (absPath: string, content: string) => Promise<void>
      deleteNoteByPath: (absPath: string) => Promise<{ ok?: boolean }>
      removeNoteByPath: (absPath: string) => Promise<{ ok?: boolean }>
    }
    controls: {
      minimize: () => Promise<void>
      toggleMaximize: () => Promise<boolean>
      close: () => Promise<void>
      isMaximized: () => Promise<boolean>
    }
    notesByPath: {
      getAll: () => Promise<Array<{ title: string; lastEditTime: number; path?: string }>>
      open: () => Promise<{ canceled?: boolean; ok?: boolean; note?: { title: string; lastEditTime: number; path?: string } }>
      read: (absPath: string) => Promise<string>
      write: (absPath: string, content: string) => Promise<void>
      delete: (absPath: string) => Promise<{ ok?: boolean }>
      remove: (absPath: string) => Promise<{ ok?: boolean }>
    }
  }
}
