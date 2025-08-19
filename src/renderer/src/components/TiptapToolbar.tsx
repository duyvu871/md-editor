import type { Editor } from '@tiptap/react'
import {
    MdCode,
    MdFormatBold,
    MdFormatItalic,
    MdFormatListBulleted,
    MdFormatListNumbered,
    MdFormatQuote,
    MdHorizontalRule,
    MdIntegrationInstructions,
    MdLooks3,
    MdLooksOne,
    MdLooksTwo,
    MdRedo,
    MdStrikethroughS,
    MdUndo
} from 'react-icons/md'

type Props = {
    editor: Editor | null
    className?: string
}

const Btn = ({
    onPress,
    isActive = false,
    label,
    icon
}: {
    onPress: () => void
    isActive?: boolean
    label: string
    icon: JSX.Element
}) => (
    <button
        type="button"
        aria-pressed={isActive}
        onClick={onPress}
        className={[
            'inline-flex items-center gap-1 rounded-md border px-2 py-1 text-xs',
            'transition-colors duration-100',
            isActive
                ? 'bg-zinc-700 text-white border-zinc-600'
                : 'bg-zinc-800/50 text-zinc-200 border-zinc-700 hover:bg-zinc-700/70'
        ].join(' ')}
    >
        <span className="text-base leading-none">{icon}</span>
        <span>{label}</span>
    </button>
)

export const TiptapToolbar = ({ editor, className }: Props) => {
    return (
        <div className={`flex flex-wrap items-center gap-1 ${className ?? ''}`}>
            <Btn
                onPress={() => editor?.chain().focus().toggleBold().run()}
                isActive={!!editor?.isActive('bold')}
                label="Bold"
                icon={<MdFormatBold />}
            />
            <Btn
                onPress={() => editor?.chain().focus().toggleItalic().run()}
                isActive={!!editor?.isActive('italic')}
                label="Italic"
                icon={<MdFormatItalic />}
            />
            <Btn
                onPress={() => editor?.chain().focus().toggleStrike().run()}
                isActive={!!editor?.isActive('strike')}
                label="Strike"
                icon={<MdStrikethroughS />}
            />
            <Btn
                onPress={() => editor?.chain().focus().toggleCode().run()}
                isActive={!!editor?.isActive('code')}
                label="Code"
                icon={<MdCode />}
            />

            <Btn
                onPress={() => editor?.chain().focus().toggleHeading({ level: 1 }).run()}
                isActive={!!editor?.isActive('heading', { level: 1 })}
                label="H1"
                icon={<MdLooksOne />}
            />
            <Btn
                onPress={() => editor?.chain().focus().toggleHeading({ level: 2 }).run()}
                isActive={!!editor?.isActive('heading', { level: 2 })}
                label="H2"
                icon={<MdLooksTwo />}
            />
            <Btn
                onPress={() => editor?.chain().focus().toggleHeading({ level: 3 }).run()}
                isActive={!!editor?.isActive('heading', { level: 3 })}
                label="H3"
                icon={<MdLooks3 />}
            />

            <Btn
                onPress={() => editor?.chain().focus().toggleBulletList().run()}
                isActive={!!editor?.isActive('bulletList')}
                label="List"
                icon={<MdFormatListBulleted />}
            />
            <Btn
                onPress={() => editor?.chain().focus().toggleOrderedList().run()}
                isActive={!!editor?.isActive('orderedList')}
                label="OL"
                icon={<MdFormatListNumbered />}
            />
            <Btn
                onPress={() => editor?.chain().focus().toggleBlockquote().run()}
                isActive={!!editor?.isActive('blockquote')}
                label="Quote"
                icon={<MdFormatQuote />}
            />
            <Btn
                onPress={() => editor?.chain().focus().toggleCodeBlock().run()}
                isActive={!!editor?.isActive('codeBlock')}
                label="CodeBlock"
                icon={<MdIntegrationInstructions />}
            />
            <Btn onPress={() => editor?.chain().focus().setHorizontalRule().run()} label="HR" icon={<MdHorizontalRule />} />

            <div className="mx-1 h-6 w-px bg-zinc-700" />

            <Btn onPress={() => editor?.commands.undo()} label="Undo" icon={<MdUndo />} />
            <Btn onPress={() => editor?.commands.redo()} label="Redo" icon={<MdRedo />} />
        </div>
    )
}

export default TiptapToolbar
