import { Button, Chip, Modal, ModalBody, ModalContent, ModalFooter, ModalHeader, Tab, Tabs } from '@heroui/react'
import { useEffect, useMemo, useState } from 'react'

type TEvent = {
    id: string
    filePath: string
    kind: 'local' | 'git'
    ts: number
    meta?: { message?: string; author?: string; sha?: string }
}

export function TimelineModal({ isOpen, onClose, path }: { isOpen: boolean; onClose: () => void; path: string }) {
    const [events, setEvents] = useState<TEvent[]>([])
    const [filter, setFilter] = useState<'all' | 'local' | 'git'>('all')
    const [previewId, setPreviewId] = useState<string | null>(null)
    const [content, setContent] = useState<string>('')

    useEffect(() => {
        if (!isOpen || !path) return
            ; (async () => {
                try {
                    await (window as any).timeline?.watchLocal?.(path)
                    const evs = (await (window as any).timeline?.getEvents?.(path)) || []
                    setEvents(evs.sort((a: TEvent, b: TEvent) => b.ts - a.ts))
                } catch { }
            })()
    }, [isOpen, path])

    useEffect(() => {
        if (!previewId) return
            ; (async () => {
                try {
                    const text = await (window as any).timeline?.getLocalContentAt?.(path, previewId)
                    setContent(text || '')
                } catch { }
            })()
    }, [previewId, path])

    const shown = useMemo(() => events.filter(e => filter === 'all' ? true : e.kind === filter), [events, filter])

    return (
        <Modal isOpen={isOpen} onOpenChange={() => undefined} hideCloseButton className="dark max-w-4xl">
            <ModalContent>
                {() => (
                    <>
                        <ModalHeader className="flex items-center justify-between text-zinc-200 gap-2">
                            Timeline
                            <Tabs size="sm" selectedKey={filter} onSelectionChange={(k) => setFilter(k as any)}>
                                <Tab key='all' title='All' />
                                <Tab key='local' title='Local' />
                                <Tab key='git' title='Git' />
                            </Tabs>
                        </ModalHeader>
                        <ModalBody>
                            <div className="grid grid-cols-2 gap-4">
                                <div className="space-y-2 max-h-[60vh] overflow-auto">
                                    {shown.map(e => (
                                        <button key={e.id} className="w-full text-left px-3 py-2 rounded-medium hover:bg-default-200/40" onClick={() => setPreviewId(e.id)}>
                                            <div className="flex items-center gap-2">
                                                <Chip size="sm" color={e.kind === 'git' ? 'secondary' : 'default'}>{e.kind}</Chip>
                                                <span className="text-tiny text-default-500">{new Date(e.ts).toLocaleString('vi-VN', { timeZone: 'Asia/Ho_Chi_Minh' })}</span>
                                            </div>
                                            {e.meta?.message && <div className="text-sm text-default-700 truncate">{e.meta.message}</div>}
                                            {e.meta?.author && <div className="text-tiny text-default-500">{e.meta.author}</div>}
                                        </button>
                                    ))}
                                </div>
                                <div className="max-h-[60vh] overflow-auto">
                                    <pre className="whitespace-pre-wrap text-xs p-3 rounded-medium bg-default-50 border border-white/10 min-h-[200px]">
                                        {content}
                                    </pre>
                                </div>
                            </div>
                        </ModalBody>
                        <ModalFooter>
                            <Button variant="light" onPress={onClose}>Close</Button>
                        </ModalFooter>
                    </>
                )}
            </ModalContent>
        </Modal>
    )
}
