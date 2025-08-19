import { Button, Divider, Link, Modal, ModalBody, ModalContent, ModalFooter, ModalHeader } from '@heroui/react'
import { useEffect, useMemo, useState } from 'react'

export type ExportDetailModalProps = {
    path: string | null
    isOpen: boolean
    onClose: () => void
}

export function ExportDetailModal({ path, isOpen, onClose }: ExportDetailModalProps) {
    const [loading, setLoading] = useState(false)
    const [data, setData] = useState<any | null>(null)

    const href = useMemo(() => (path ? encodeURI('file:///' + path.replace(/\\/g, '/')) : undefined), [path])

    useEffect(() => {
        let ignore = false
        if (!isOpen || !path) return
        setLoading(true)
        window.context
            .getExportByPath(path)
            .then((res) => {
                if (!ignore) setData(res)
            })
            .finally(() => !ignore && setLoading(false))
        return () => {
            ignore = true
        }
    }, [isOpen, path])

    const handleOpen = () => {
        if (href) window.context.openExternal(href)
    }

    const handleDelete = async () => {
        if (!path) return
        const res = await window.context.deleteExportByPath(path)
        if (res?.ok) onClose()
    }

    return (
        <Modal isOpen={isOpen} onOpenChange={() => undefined} hideCloseButton className="dark">
            <ModalContent>
                {() => (
                    <>
                        <ModalHeader className="flex flex-col gap-1 text-zinc-200">Export Detail</ModalHeader>
                        <ModalBody>
                            {loading ? (
                                <p className="text-sm">Loading…</p>
                            ) : data ? (
                                <div className="space-y-2 text-sm">
                                    <div className="flex items-center justify-between">
                                        <span className="text-zinc-400">Name</span>
                                        <span className="text-zinc-200">{data.name}</span>
                                    </div>
                                    <div className="flex items-center justify-between gap-2">
                                        <span className="text-zinc-400">Path</span>
                                        {href ? (
                                            <Link className="text-xs break-all" href={href} onClick={(e) => { e.preventDefault(); handleOpen() }}>
                                                {path}
                                            </Link>
                                        ) : (
                                            <span className="text-xs break-all text-zinc-500">{path}</span>
                                        )}
                                    </div>
                                    <Divider className="my-1" />
                                    <div className="flex items-center justify-between">
                                        <span className="text-zinc-400">Exists</span>
                                        <span className="text-zinc-200">{data.exists ? 'Yes' : 'No'}</span>
                                    </div>
                                    {data.fileStats && (
                                        <div className="flex items-center justify-between">
                                            <span className="text-zinc-400">Size</span>
                                            <span className="text-zinc-200">{(data.fileStats.size / 1024).toFixed(1)} KB</span>
                                        </div>
                                    )}
                                    {data.export?.note && (
                                        <div className="flex flex-col gap-1">
                                            <span className="text-zinc-400">Note</span>
                                            <span className="text-zinc-200">{data.export.note.title}</span>
                                        </div>
                                    )}
                                </div>
                            ) : (
                                <p className="text-sm text-zinc-500">No data</p>
                            )}
                        </ModalBody>
                        <ModalFooter>
                            <Button variant="light" onPress={onClose}>Close</Button>
                            <Button color="primary" onPress={handleOpen} isDisabled={!href}>Open</Button>
                            <Button color="danger" onPress={handleDelete}>Delete</Button>
                        </ModalFooter>
                    </>
                )}
            </ModalContent>
        </Modal>
    )
}
