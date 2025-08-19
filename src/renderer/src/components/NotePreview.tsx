import { Button, Dropdown, DropdownItem, DropdownMenu, DropdownTrigger, Link, Modal, ModalBody, ModalContent, ModalFooter, ModalHeader } from '@heroui/react'
import { useExport } from '@renderer/providers/ExportProvider'
import { dirtyKeysAtom, notesAtom, selectedNoteIndexAtom } from '@renderer/store'
import { cn, formatDateFromMs } from '@renderer/utils'
import { NoteInfo } from '@shared/models'
import { useAtom, useAtomValue } from 'jotai'
import { ComponentProps, useMemo, useState } from 'react'
import { LuFileDown, LuMoreVertical, LuTrash } from 'react-icons/lu'

export type NotePreviewProps = NoteInfo & {
  isActive?: boolean
} & ComponentProps<'div'>

export const NotePreview = ({
  title,
  content,
  lastEditTime,
  isActive = false,
  className,
  ...props
}: NotePreviewProps) => {
  const { startExport, state, canExport } = useExport()

  const date = formatDateFromMs(lastEditTime)
  const [open, setOpen] = useState(false)
  const [timelineOpen, setTimelineOpen] = useState(false)
  const fileHref = useMemo(() => (props.path ? encodeURI('file:///' + props.path.replace(/\\/g, '/')) : undefined), [props.path])
  const [notes, setNotes] = useAtom(notesAtom)
  const [selectedIdx, setSelectedIdx] = useAtom(selectedNoteIndexAtom)
  const dirtyKeys = useAtomValue(dirtyKeysAtom)
  const dirtyKey = (props as any).path || title
  const isDirty = dirtyKeys.has(dirtyKey)

  const removeFromList = (absPath?: string) => {
    if (!notes) return
    const idx = notes.findIndex(n => (absPath ? n.path === absPath : n.title === title))
    if (idx === -1) return
    const next = notes.filter((_, i) => i !== idx)
    setNotes(next)
    if (selectedIdx == null) return
    if (selectedIdx === idx) {
      setSelectedIdx(null)
    } else if (selectedIdx > idx) {
      setSelectedIdx(selectedIdx - 1)
    }
  }

  return (
    // <Badge isInvisible={!isDirty} color="danger" variant="solid" content="" classNames={{ base: "w-full" }}>
    <div className={cn('dark w-full px-2.5 py-1 rounded-medium transition-colors duration-75 group', { 'bg-default-300/50': isActive, 'hover:bg-default-200/40': !isActive }, className)} {...props}>
      <div className="flex items-center gap-2">
        <div className="flex-1 min-w-0 cursor-pointer">
          <h3 className="font-bold truncate text-default-700">{title}</h3>
          <div className="flex items-center gap-2">
            {/* <Badge isInvisible={!isDirty} color="warning" variant="flat" content="Unsaved"> */}
            <span className="inline-block text-tiny text-default-500">{date}</span>
            {/* </Badge> */}
          </div>
        </div>
        <Dropdown placement="bottom-end">
          <DropdownTrigger>
            <Button isIconOnly size="sm" variant="light" className="opacity-0 group-hover:opacity-100 transition-opacity">
              <LuMoreVertical className="w-4 h-4" />
            </Button>
          </DropdownTrigger>
          <DropdownMenu aria-label="Note actions" onAction={(key) => {
            if (key === 'details' || key === 'delete') setOpen(true)
            if (key === 'export') {
              canExport && startExport()
            }
          }}>
            <DropdownItem key="details">Details</DropdownItem>
            <DropdownItem key="export" startContent={<LuFileDown className="w-4 h-4" />}>
              {/* <ActionButton variant='light' startContent={<LuFileDown className="w-4 h-4" />} onPress={startExport} isLoading={state.phase === 'running'} disabled={!canExport}> */}
              Export to PDF
              {/* </ActionButton> */}
            </DropdownItem>
            <DropdownItem key="delete" className="text-danger" color="danger" startContent={<LuTrash className="w-4 h-4" />}>Delete</DropdownItem>
          </DropdownMenu>
        </Dropdown>
      </div>

      <Modal isOpen={open} onOpenChange={() => undefined} hideCloseButton className="dark">
        <ModalContent>
          {() => (
            <>
              <ModalHeader className="flex flex-col gap-1 text-zinc-200">Note Details</ModalHeader>
              <ModalBody>
                <div className="text-sm space-y-1">
                  <div className="flex items-center justify-between"><span className="text-zinc-400">Title</span><span className="text-zinc-200 truncate max-w-[60%] text-right">{title}</span></div>
                  {props.path && (
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-zinc-400">Path</span>
                      {fileHref ? (
                        <Link className="text-xs break-all" href={fileHref} onClick={(e) => { e.preventDefault(); window.context.openExternal(fileHref) }}>{props.path}</Link>
                      ) : (
                        <span className="text-xs break-all text-zinc-500">{props.path}</span>
                      )}
                    </div>
                  )}
                  <div className="flex items-center justify-between"><span className="text-zinc-400">Last Edit</span><span className="text-zinc-200">{date}</span></div>
                </div>
              </ModalBody>
              <ModalFooter>
                <Button variant="light" onPress={() => setOpen(false)}>Close</Button>
                {props.path && <Button onPress={() => setTimelineOpen(true)}>Timeline</Button>}
                <Button onPress={async () => {
                  try {
                    const absPath = (props as any).path as string | undefined
                    if (absPath) {
                      const res = await (window as any).notesByPath.remove(absPath)
                      if (!res?.ok) return
                      removeFromList(absPath)
                    } else {
                      // DB-only remove has no meaning without a path; fall back to deleting from legacy list
                      await window.context.deleteNote(title)
                      removeFromList()
                    }
                  } finally {
                    setOpen(false)
                  }
                }}>Remove</Button>
                <Button color="danger" onPress={async () => {
                  try {
                    const absPath = (props as any).path as string | undefined
                    if (absPath) {
                      const res = await (window as any).notesByPath.delete(absPath)
                      if (res?.error) {
                        alert('Delete failed: ' + res.error)
                        return
                      }
                      removeFromList(absPath)
                    } else {
                      const ok = await window.context.deleteNote(title)
                      if (!ok) return
                      removeFromList()
                    }
                  } finally {
                    setOpen(false)
                  }
                }}>Delete</Button>
              </ModalFooter>
            </>
          )}
        </ModalContent>
      </Modal>
      {/* {props.path && (
        <TimelineModal isOpen={timelineOpen} onClose={() => setTimelineOpen(false)} path={props.path} />
      )} */}
      {/* <ExportDetailModal path={exportDetail.path} isOpen={exportDetail.isOpen} onClose={() => setExportDetail({ path: null, isOpen: false })} /> */}
    </div>
    // </Badge>
  )
}
