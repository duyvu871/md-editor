import { markDirtyAtom, saveNoteAtom, selectedNoteAtom } from '@renderer/store'
import { autoSavingTime } from '@shared/constants'
import { NoteContent } from '@shared/models'
import { useAtomValue, useSetAtom } from 'jotai'
import { throttle } from 'lodash'
import { useRef } from 'react'

export const useMarkdownEditor = () => {
  const selectedNote = useAtomValue(selectedNoteAtom)
  const saveNote = useSetAtom(saveNoteAtom)
  const lastContentRef = useRef<string | null>(null)
  const markDirty = useSetAtom(markDirtyAtom)

  const handleAutoSaving = throttle(
    async (content: NoteContent) => {
      if (!selectedNote) return

      console.info('Auto saving:', selectedNote.title)
      // keep latest content for blur fallback
      lastContentRef.current = content
      await saveNote(content)
    },
    autoSavingTime,
    {
      leading: false,
      trailing: true
    }
  )

  const handleBlur = async (contentFromEditor?: string) => {
    if (!selectedNote) return

    handleAutoSaving.cancel()
    const content = contentFromEditor ?? lastContentRef.current
    if (content != null) await saveNote(content)
  }

  return {
    selectedNote,
    handleAutoSaving,
    handleBlur,
    markDirty: () => {
      if (!selectedNote) return
      const key = ((selectedNote as any).path as string) || selectedNote.title
      markDirty(key)
    }
  }
}
