import { useEffect, useState } from 'react'
import { FiMinus, FiSquare, FiX } from 'react-icons/fi'
import { FloatingNoteTitle } from './FloatingNoteTitle'

export const DraggableTopBar = () => {
  const [maximized, setMaximized] = useState(false)

  useEffect(() => {
    let mounted = true
    // initialize state
    window.controls
      ?.isMaximized()
      .then((v) => mounted && setMaximized(!!v))
      .catch(() => { })
    return () => {
      mounted = false
    }
  }, [])

  const onMinimize = () => window.controls?.minimize()
  const onToggleMax = async () => {
    const state = await window.controls?.toggleMaximize()
    if (typeof state === 'boolean') setMaximized(state)
  }
  const onClose = () => window.controls?.close()

  return (
    <header className="fixed top-0 left-0 right-0 h-8 z-50 bg-background backdrop-blur border-b border-white/10 flex items-center select-none rounded-t-2xl">
      {/* App name (left) */}
      <div className="px-3 text-xs text-foreground/80 font-medium truncate">MD Editor</div>

      {/* Centered current note title */}
      <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
        <FloatingNoteTitle className="text-xs text-default-500" />
      </div>

      {/* Window controls (right) */}
      <div className="flex items-center gap-1 pr-1 ml-auto">
        <button
          aria-label="Minimize"
          className="no-drag size-8 grid place-items-center text-foreground/70 hover:text-foreground hover:bg-white/10 rounded"
          onClick={onMinimize}
        >
          <FiMinus size={14} />
        </button>
        <button
          aria-label="Maximize"
          className="no-drag size-8 grid place-items-center text-foreground/70 hover:text-foreground hover:bg-white/10 rounded"
          onClick={onToggleMax}
        >
          <FiSquare size={12} className={maximized ? 'opacity-100' : 'opacity-80'} />
        </button>
        <button
          aria-label="Close"
          className="no-drag size-8 grid place-items-center text-foreground/70 hover:text-white hover:bg-red-500/80 rounded"
          onClick={onClose}
        >
          <FiX size={14} />
        </button>
      </div>
    </header>
  )
}
