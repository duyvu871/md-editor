import {
  ActionButtonsRow,
  Content,
  DraggableTopBar,
  HeroMarkdownEditor,

  NotePreviewList,
  RootLayout,
  Sidebar
} from '@/components'
import { useRef } from 'react'
import { ExportPdfModal } from './components/Model/ExportPdfModal'
import { SettingsButton } from './components/Setting/SettingsButton'
import { SettingsModal } from './components/Setting/SettingsModal'

const App = () => {
  const contentContainerRef = useRef<HTMLDivElement>(null)

  const resetScroll = () => {
    contentContainerRef.current?.scrollTo(0, 0)
  }

  return (
    <>
      <DraggableTopBar />
      <ExportPdfModal />
      <SettingsModal />
      <RootLayout>
        <Sidebar className="dark flex flex-col overflow-hidden">
          <div className="flex-1 min-h-0 overflow-auto">
            <ActionButtonsRow className="flex justify-between gap-1.5 px-2 border-b border-white/10 py-2" />
            <NotePreviewList className="p-2 space-y-1" onSelect={resetScroll} />
          </div>
          <div className="p-2 border-t border-white/10 flex justify-end">
            <SettingsButton isIconOnly />
          </div>
        </Sidebar>

        <Content ref={contentContainerRef} className="border-l border-l-white/10">
          <HeroMarkdownEditor />
        </Content>
      </RootLayout>
    </>
  )
}

export default App
