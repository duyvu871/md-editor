import { NewNoteButton, OpenNoteButton } from '@/components'
import { ComponentProps } from 'react'
import { twMerge } from 'tailwind-merge'

export const ActionButtonsRow = ({ ...props }: ComponentProps<'div'>) => {
  return (
    <div {...props} className={twMerge('', props.className)} >
      <OpenNoteButton className="mr-1 w-full" radius='sm' />
      <NewNoteButton className="mr-1 w-full" radius='sm' />
      {/* <ExportPdfButton isIconOnly /> */}
    </div>
  )
}
