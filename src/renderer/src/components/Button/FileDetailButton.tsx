import { ActionButton, ActionButtonProps } from '@/components'
import { selectedNoteAtom } from '@renderer/store'
import { useAtomValue } from 'jotai'
import { useEffect, useState } from 'react'
import { LuInfo } from 'react-icons/lu'
import { ExportDetailModal } from '../Detail/ExportDetailModal'

export function FileDetailButton({ ...props }: ActionButtonProps) {
    const note = useAtomValue(selectedNoteAtom)
    const [open, setOpen] = useState(false)
    const [path, setPath] = useState<string | null>(null)

    // Reset tracked path when note changes
    useEffect(() => {
        setPath(null)
    }, [note?.title])

    useEffect(() => {
        const handler = (e: Event) => {
            const ce = e as CustomEvent
            const p = ce.detail?.path as string | undefined
            if (p) setPath(p)
        }
        window.addEventListener('export:completed', handler as EventListener)
        return () => window.removeEventListener('export:completed', handler as EventListener)
    }, [])

    return (
        <>
            <ActionButton onClick={() => setOpen(true)} isDisabled={!path} {...props}>
                <LuInfo className="w-4 h-4 text-zinc-300" />
            </ActionButton>
            <ExportDetailModal path={path} isOpen={open} onClose={() => setOpen(false)} />
        </>
    )
}
