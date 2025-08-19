import {
    Button,
    Link,
    Modal,
    ModalBody,
    ModalContent,
    ModalFooter,
    ModalHeader,
    Progress
} from '@heroui/react'
import { useExport } from '@renderer/providers/ExportProvider'
import { selectedNoteAtom } from '@renderer/store'
import { useAtomValue } from 'jotai'

type ExportState =
    | { phase: 'idle' }
    | { phase: 'running'; canceled: boolean }
    | { phase: 'done'; ok: boolean; filePath?: string; error?: string }

export const ExportPdfModal = () => {
    const note = useAtomValue(selectedNoteAtom)
    const { open, setOpen, startExport, handleCancel, handleClose, state, canExport, fileHref } = useExport()

    return (
        <>
            <Modal
                isOpen={open}
                onOpenChange={() => undefined}
                hideCloseButton
                className='dark'
            >
                <ModalContent>
                    {() => (
                        <>
                            <ModalHeader className="flex flex-col gap-1 text-zinc-200">Export to PDF</ModalHeader>
                            <ModalBody>
                                {state.phase === 'running' && (
                                    <div className="space-y-2">
                                        <p className="text-sm">Generating PDF…</p>
                                        <Progress aria-label="Exporting" isIndeterminate className="w-full" color='default' />
                                    </div>
                                )}
                                {state.phase === 'done' && state.ok && (
                                    <div className="space-y-1">
                                        <p className="text-sm text-green-400">Exported successfully.</p>
                                        {state.filePath && (
                                            <p className="text-xs text-zinc-500 break-all">
                                                Saved to: {" "}
                                                {fileHref ? (
                                                    <Link
                                                        href={fileHref}
                                                        target="_blank"
                                                        rel="noreferrer"
                                                        size="sm"
                                                        className="break-all"
                                                        onClick={(e) => {
                                                            e.preventDefault()
                                                            if (fileHref) {
                                                                window.context.openExternal(fileHref)
                                                            }
                                                        }}
                                                    >
                                                        {state.filePath}
                                                    </Link>
                                                ) : (
                                                    state.filePath
                                                )}
                                            </p>
                                        )}
                                    </div>
                                )}
                                {state.phase === 'done' && !state.ok && (
                                    <div className="space-y-1">
                                        <p className="text-sm text-red-400">Export failed.</p>
                                        {state.error && <p className="text-xs text-zinc-500">{state.error}</p>}
                                    </div>
                                )}
                            </ModalBody>
                            <ModalFooter>
                                {state.phase === 'running' ? (
                                    <Button color="danger" variant="light" onPress={handleCancel}>
                                        Cancel
                                    </Button>
                                ) : (
                                    <Button color="primary" onPress={handleClose}>
                                        OK
                                    </Button>
                                )}
                            </ModalFooter>
                        </>
                    )}
                </ModalContent>
            </Modal>
        </>
    )
}
// no default export
