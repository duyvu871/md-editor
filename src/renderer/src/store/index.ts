import { NoteContent, NoteInfo } from '@shared/models'
import { atom } from 'jotai'
import { unwrap } from 'jotai/utils'

const loadNotes = async () => {
  // Prefer DB-backed list (path-based). Fallback to filesystem list.
  const notesFromDb = await (window as any).notesByPath?.getAll?.()
  const notes = Array.isArray(notesFromDb) && notesFromDb.length >= 0
    ? notesFromDb
    : await window.context.getNotes()

  // sort them by most recently edited
  return notes.sort((a, b) => b.lastEditTime - a.lastEditTime)
}

const notesAtomAsync = atom<NoteInfo[] | Promise<NoteInfo[]>>(loadNotes())

export const notesAtom = unwrap(notesAtomAsync, (prev) => prev)

export const selectedNoteIndexAtom = atom<number | null>(null)

// Dirty status per note (keyed by absolute path when available, else title)
export const dirtyKeysAtom = atom<Set<string>>(new Set<string>())
export const markDirtyAtom = atom(null, (get, set, key: string) => {
  const s = new Set(get(dirtyKeysAtom))
  s.add(key)
  set(dirtyKeysAtom, s)
})
export const clearDirtyAtom = atom(null, (get, set, key: string) => {
  const s = new Set(get(dirtyKeysAtom))
  s.delete(key)
  set(dirtyKeysAtom, s)
})

const selectedNoteAtomAsync = atom(async (get) => {
  const notes = get(notesAtom)
  const selectedNoteIndex = get(selectedNoteIndexAtom)

  if (selectedNoteIndex == null || !notes) return null

  const selectedNote = notes[selectedNoteIndex]

  let noteContent: string
  if (selectedNote.path) {
    const reader = window.notesByPath?.read ?? window.context.readNoteByPath
    noteContent = await reader(selectedNote.path)
  } else {
    noteContent = await window.context.readNote(selectedNote.title)
  }

  return {
    ...selectedNote,
    content: noteContent
  }
})

export const selectedNoteAtom = unwrap(
  selectedNoteAtomAsync,
  (prev) =>
    prev ?? {
      title: '',
      content: '',
      lastEditTime: Date.now()
    }
)

export const saveNoteAtom = atom(null, async (get, set, newContent: NoteContent) => {
  const notes = get(notesAtom)
  const selectedNote = get(selectedNoteAtom)

  if (!selectedNote || !notes) return

  // save on disk (prefer absolute path when available)
  if ((selectedNote as any).path) {
    const writer = (window as any).notesByPath?.write ?? window.context.writeNoteByPath
    await writer((selectedNote as any).path, newContent)
  } else {
    await window.context.writeNote(selectedNote.title, newContent)
  }

  // update the saved note's last edit time
  set(
    notesAtom,
    notes.map((note) => {
      // identify note by path when present, else fallback to title
      const match = (selectedNote as any).path
        ? note.path === (selectedNote as any).path
        : note.title === selectedNote.title
      if (match) {
        return {
          ...note,
          lastEditTime: Date.now()
        }
      }

      return note
    })
  )

  // clear dirty badge for this note
  const key = ((selectedNote as any).path as string) || selectedNote.title
  const s = new Set(get(dirtyKeysAtom))
  if (s.has(key)) {
    s.delete(key)
    set(dirtyKeysAtom, s)
  }
})

export const createEmptyNoteAtom = atom(null, async (get, set) => {
  const notes = get(notesAtom)

  if (!notes) return

  const title = await window.context.createNote()

  if (!title) return

  // After creation, refresh from DB so we get the correct path + ordering
  const refreshed = await ((window as any).notesByPath?.getAll?.() ?? window.context.getNotes())
  set(notesAtom, refreshed.sort((a: NoteInfo, b: NoteInfo) => b.lastEditTime - a.lastEditTime))

  set(selectedNoteIndexAtom, 0)
})

export const deleteNoteAtom = atom(null, async (get, set) => {
  const notes = get(notesAtom)
  const selectedNote = get(selectedNoteAtom)

  if (!selectedNote || !notes) return

  let isDeleted = false
  if ((selectedNote as any).path) {
    const deleter = (window as any).notesByPath?.delete ?? window.context.deleteNoteByPath
    const res = await deleter((selectedNote as any).path)
    isDeleted = !!res?.ok
  } else {
    isDeleted = await window.context.deleteNote(selectedNote.title)
  }

  if (!isDeleted) return

  // After deletion, refresh from DB (or FS fallback) to sync with source of truth
  const refreshed = await ((window as any).notesByPath?.getAll?.() ?? window.context.getNotes())
  set(notesAtom, refreshed.sort((a: NoteInfo, b: NoteInfo) => b.lastEditTime - a.lastEditTime))

  // de select any note
  set(selectedNoteIndexAtom, null)
})

export const exportDetailAtom = atom<{ path: string | null; isOpen: boolean }>({
  path: null,
  isOpen: false
})
