import { settingsAtom, settingsModalOpenAtom, updateSettingsAtom, type TextScale } from '@/store/settings'
import { Button, Modal, ModalBody, ModalContent, ModalFooter, ModalHeader } from '@heroui/react'
import { useAtom } from 'jotai'
import { useEffect, useState } from 'react'

const scaleOptions: { label: string; value: TextScale }[] = [
    { label: 'Extra Small', value: 'xs' },
    { label: 'Small', value: 'sm' },
    { label: 'Normal', value: 'base' },
    { label: 'Large', value: 'lg' },
    { label: 'Extra Large', value: 'xl' }
]

export function SettingsModal() {
    const [open, setOpen] = useAtom(settingsModalOpenAtom)
    const [settings] = useAtom(settingsAtom)
    const [, update] = useAtom(updateSettingsAtom)

    const [draftScale, setDraftScale] = useState<TextScale>('base')
    const [draftFont, setDraftFont] = useState<number>(14)

    // When opening the modal, sync local draft with current settings
    useEffect(() => {
        if (open) {
            setDraftScale(settings.previewScale)
            setDraftFont(settings.editorFontSize)
        }
    }, [open, settings.previewScale, settings.editorFontSize])

    const onCancel = () => setOpen(false)
    const onSave = () => {
        update({ previewScale: draftScale, editorFontSize: draftFont })
        setOpen(false)
    }

    return (
        <Modal isOpen={open} onOpenChange={() => undefined} hideCloseButton className="dark">
            <ModalContent>
                {() => (
                    <div>
                        <ModalHeader className="text-zinc-200">Settings</ModalHeader>
                        <ModalBody>
                            <div className="space-y-4">
                                <div className="flex items-center justify-between gap-4">
                                    <label className="text-sm text-default-500">Markdown text size</label>
                                    <select
                                        value={draftScale}
                                        onChange={(e) => setDraftScale(e.target.value as TextScale)}
                                        className="bg-default-100 text-default-700 border border-white/10 rounded-medium px-2 py-1 text-sm"
                                    >
                                        {scaleOptions.map((opt) => (
                                            <option key={opt.value} value={opt.value}>
                                                {opt.label}
                                            </option>
                                        ))}
                                    </select>
                                </div>

                                <div className="flex items-center justify-between gap-4">
                                    <label className="text-sm text-default-500">Editor font size</label>
                                    <input
                                        type="number"
                                        min={10}
                                        max={28}
                                        step={1}
                                        value={draftFont}
                                        onChange={(e) => setDraftFont(Math.max(10, Math.min(28, Number(e.target.value) || 14)))}
                                        className="w-20 bg-default-100 text-default-700 border border-white/10 rounded-medium px-2 py-1 text-sm"
                                    />
                                </div>
                            </div>
                        </ModalBody>
                        <ModalFooter>
                            <Button variant="flat" onPress={onCancel}>
                                Cancel
                            </Button>
                            <Button color="primary" onPress={onSave}>
                                Save
                            </Button>
                        </ModalFooter>
                    </div>
                )}
            </ModalContent>
        </Modal>
    )
}
