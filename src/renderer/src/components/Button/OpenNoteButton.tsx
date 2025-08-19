import { ActionButton, ActionButtonProps } from '@/components'
import { notesAtom, selectedNoteIndexAtom } from '@renderer/store'
import { NoteInfo } from '@shared/models'
import { useAtom, useSetAtom } from 'jotai'
import { LuFolderOpen } from 'react-icons/lu'

export function OpenNoteButton({ ...props }: ActionButtonProps) {
    const [notes, setNotes] = useAtom(notesAtom)
    const setSelected = useSetAtom(selectedNoteIndexAtom)

    const onOpen = async () => {
        const openApi = window.notesByPath?.open ?? window.context.openNote
        const res = await openApi()
        if (!res || res.canceled || !res.note) return
        const opened = res.note as NoteInfo
        // Insert at top and de-duplicate by path when present, else by title
        const list = notes ?? []
        const filtered = list.filter((n) => (opened.path ? n.path !== opened.path : n.title !== opened.title))
        setNotes([opened, ...filtered])
        setSelected(0)
    }

    return (
        <ActionButton onPress={onOpen} {...props} startContent={
            <LuFolderOpen className="w-4 h-4 text-zinc-300" />
        }>
            <span>Open Note</span>
        </ActionButton>
    )
}
