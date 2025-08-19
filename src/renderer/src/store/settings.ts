import { atom } from 'jotai'

export type TextScale = 'xs' | 'sm' | 'base' | 'lg' | 'xl'

export type Settings = {
    previewScale: TextScale
    editorFontSize: number // px
}

const defaultSettings: Settings = {
    previewScale: 'base',
    editorFontSize: 14
}

export const defaultScales: Record<TextScale, string> = {
    'xs': 'prose-xs',
    'sm': 'prose-sm',
    'base': 'prose',
    'lg': 'prose-lg',
    'xl': 'prose-xl'
} as const;

function loadSettings(): Settings {
    try {
        const raw = typeof window !== 'undefined' ? window.localStorage.getItem('notemark:settings') : null
        if (!raw) return defaultSettings
        const parsed = JSON.parse(raw)
        return {
            ...defaultSettings,
            ...parsed
        }
    } catch {
        return defaultSettings
    }
}

export const settingsAtom = atom<Settings>(loadSettings())

export const updateSettingsAtom = atom(null, (get, set, next: Partial<Settings>) => {
    const merged = { ...get(settingsAtom), ...next }
    set(settingsAtom, merged)
    try {
        window.localStorage.setItem('notemark:settings', JSON.stringify(merged))
    } catch { }
})

// Global Settings modal visibility
export const settingsModalOpenAtom = atom<boolean>(false)
