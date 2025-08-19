import { selectedNoteAtom } from "@renderer/store";
import { useAtomValue } from "jotai";
import { createContext, useCallback, useContext, useMemo, useState } from "react";

export type ExportState =
    | { phase: 'idle' }
    | { phase: 'running'; canceled: boolean }
    | { phase: 'done'; ok: boolean; filePath?: string; error?: string }

export const ExportContext = createContext<{
    state: ExportState
    open: boolean
    canExport: boolean
    fileHref?: string
    setOpen: (open: boolean) => void
    startExport: () => Promise<void>
    handleCancel: () => void
    handleClose: () => void
}>({ state: { phase: 'idle' }, open: false, canExport: false, fileHref: undefined, setOpen: () => { }, startExport: async () => { }, handleCancel: () => { }, handleClose: () => { } })

export const ExportProvider = ({ children }: { children: React.ReactNode }) => {
    const note = useAtomValue(selectedNoteAtom)
    const [open, setOpen] = useState(false)
    const [state, setState] = useState<ExportState>({ phase: 'idle' })

    const canExport = useMemo(() => !!note?.content && note.content.trim().length > 0, [note])
    const fileHref = useMemo(() => {
        if (state.phase !== 'done' || !state.filePath) return undefined
        const normalized = state.filePath.replace(/\\/g, '/')
        return encodeURI(`file:///${normalized}`)
    }, [state])

    const startExport = useCallback(async () => {
        if (!note) return
        setState({ phase: 'running', canceled: false })
        setOpen(true)

        // Fire export; cancellation isn't supported by md-to-pdf, so we just ignore the result if canceled
        const result = await window.context.exportMdToPdf(note.content, note.title, (note as any).path)
        setState((prev) => {
            if (prev.phase === 'running' && prev.canceled) {
                return { phase: 'idle' }
            }
            if (result?.ok) {
                // broadcast a custom event so others can know last exported path
                if (result.filePath) {
                    window.dispatchEvent(new CustomEvent('export:completed', { detail: { path: result.filePath } }))
                }
                return { phase: 'done', ok: true, filePath: result.filePath }
            }
            if (result?.canceled) return { phase: 'idle' }
            return { phase: 'done', ok: false, error: result?.error || 'Export failed' }
        })

        // // If success, close progress dialog and open export detail modal directly
        // if (result?.ok && result.filePath) {
        //     setOpen(false)
        //     setState({ phase: 'idle' })
        //     setDetailOpen({ path: result.filePath, isOpen: true })
        // }
    }, [note, setOpen, setState])

    const handleCancel = useCallback(() => {
        setState((prev) => (prev.phase === 'running' ? { ...prev, canceled: true } : prev))
        setOpen(false)
    }, [setOpen, setState])

    const handleClose = useCallback(() => {
        setOpen(false)
        setState({ phase: 'idle' })
    }, [setOpen, setState])

    return (
        <ExportContext.Provider value={{ state, open, canExport, fileHref, setOpen, startExport, handleCancel, handleClose }}>
            {children}
        </ExportContext.Provider>
    )
}

export const useExport = () => {
    const context = useContext(ExportContext)
    if (!context) {
        throw new Error('useExport must be used within an ExportProvider')
    }
    return context
}
