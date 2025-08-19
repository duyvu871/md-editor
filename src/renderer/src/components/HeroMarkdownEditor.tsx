import { defaultScales, settingsAtom } from '@/store/settings'
import { markdown, markdownLanguage } from '@codemirror/lang-markdown'
import { languages } from '@codemirror/language-data'
import { oneDark } from '@codemirror/theme-one-dark'
import { Tab, Tabs } from '@heroui/react'
import { useMarkdownEditor } from '@renderer/hooks/useMarkdownEditor'
import { cn } from '@renderer/utils'
import { EditorContent, useEditor } from '@tiptap/react'
import StarterKit from '@tiptap/starter-kit'
import CodeMirror from '@uiw/react-codemirror'
import 'highlight.js/styles/atom-one-dark.css'
import { useAtomValue } from 'jotai'
import { marked } from 'marked'
import { useEffect, useMemo, useRef, useState } from 'react'
import { FiCheck, FiCode, FiCopy, FiEdit, FiEye, FiLayout } from 'react-icons/fi'
import ReactMarkdown from 'react-markdown'
import rehypeAutolinkHeadings from 'rehype-autolink-headings'
import rehypeHighlight from 'rehype-highlight'
import rehypeSlug from 'rehype-slug'
import remarkGfm from 'remark-gfm'
import { Markdown as TipTapMarkdown } from 'tiptap-markdown'
import TurndownService from 'turndown'
import { TiptapToolbar } from './TiptapToolbar'

type Mode = 'edit' | 'code' | 'preview' | 'split'

export const HeroMarkdownEditor = () => {
  const settings = useAtomValue(settingsAtom)
  const { selectedNote, handleAutoSaving, handleBlur, markDirty } = useMarkdownEditor()
  const [mode, setMode] = useState<Mode>('edit')
  const [md, setMd] = useState<string>(selectedNote?.content ?? '')
  const monacoValueRef = useRef<string>('')
  const codeWrapRef = useRef<HTMLDivElement | null>(null)
  const previewWrapRef = useRef<HTMLDivElement | null>(null)
  const syncingRef = useRef<null | 'code' | 'preview'>(null)
  const turndown = useMemo(() => new TurndownService({ headingStyle: 'atx' }), [])

  // No Monaco prefetch needed when using CodeMirror

  const editor = useEditor({
    extensions: [
      StarterKit,
      TipTapMarkdown.configure({
        // keep defaults; can tune bullet/ordered/task lists, fences, etc.
      })
    ],
    content: selectedNote?.content ? (marked.parse(selectedNote.content) as string) : undefined,
    onUpdate: ({ editor }) => {
      const getMd = (editor as any)?.storage?.markdown?.getMarkdown
      const newMd = typeof getMd === 'function'
        ? getMd()
        : (() => {
          const html = editor.getHTML()
          return turndown.turndown(html)
        })()
      setMd(newMd)
      markDirty()
      handleAutoSaving(newMd)
    }
  })

  useEffect(() => {
    return () => {
      handleBlur()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // no-op

  useEffect(() => {
    if (!selectedNote) return
    // update TipTap and state content when note changes
    const html = (marked.parse(selectedNote.content) as string) ?? ''
    editor?.commands.setContent(html)
    monacoValueRef.current = selectedNote.content
    setMd(selectedNote.content)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedNote?.path, selectedNote?.title])

  // Sync scroll between CodeMirror scroller and Preview container in split mode
  useEffect(() => {
    if (mode !== 'split') return
    let disposed = false
    let codeEl: HTMLElement | null = null
    const prevEl = previewWrapRef.current as HTMLElement | null
    if (!prevEl) return

    // Retry to find CodeMirror scroller after it mounts
    let tries = 0
    const findAndAttach = () => {
      if (disposed) return
      codeEl = (codeWrapRef.current?.querySelector('.cm-scroller') as HTMLElement | null) ?? null
      if (!codeEl && tries < 20) {
        tries += 1
        setTimeout(findAndAttach, 50)
        return
      }
      if (!codeEl) return // give up

      const syncFrom = (from: 'code' | 'preview') => {
        const src = from === 'code' ? codeEl! : prevEl!
        const dst = from === 'code' ? prevEl! : codeEl!
        const srcMax = Math.max(1, src.scrollHeight - src.clientHeight)
        const dstMax = Math.max(1, dst.scrollHeight - dst.clientHeight)
        const ratio = src.scrollTop / srcMax
        dst.scrollTop = ratio * dstMax
      }

      const onCodeScroll = () => {
        if (syncingRef.current === 'preview') return
        syncingRef.current = 'code'
        syncFrom('code')
        requestAnimationFrame(() => { syncingRef.current = null })
      }
      const onPrevScroll = () => {
        if (syncingRef.current === 'code') return
        syncingRef.current = 'preview'
        syncFrom('preview')
        requestAnimationFrame(() => { syncingRef.current = null })
      }

      codeEl!.addEventListener('scroll', onCodeScroll, { passive: true })
      prevEl!.addEventListener('scroll', onPrevScroll, { passive: true })

      const cleanup = () => {
        codeEl && codeEl.removeEventListener('scroll', onCodeScroll)
        prevEl && prevEl.removeEventListener('scroll', onPrevScroll)
      }

        ; (findAndAttach as any).cleanup = cleanup
    }

    findAndAttach()

    return () => {
      disposed = true
      if ((findAndAttach as any).cleanup) (findAndAttach as any).cleanup()
    }
  }, [mode, selectedNote?.title])

  const preview = useMemo(() => {
    const text = md
    // map text scale to Tailwind prose size utility
    // const scaleClass = settings.previewScale === 'sm' ? 'prose-sm' : settings.previewScale === 'lg' ? 'prose-lg' : settings.previewScale === 'xl' ? 'prose-xl' : ''
    const scaleClass = defaultScales[settings.previewScale] || ""
    return (
      <div className={cn("prose prose-invert max-w-none px-8 py-6", scaleClass)}>
        <ReactMarkdown
          remarkPlugins={[remarkGfm]}
          rehypePlugins={[
            rehypeSlug,
            [rehypeAutolinkHeadings, { behavior: 'wrap' }],
            [rehypeHighlight, { detect: true, ignoreMissing: true }]
          ]}
          components={{
            // Show a language header above code blocks while preserving highlight markup
            pre: (props: any) => {
              const { children, ...rest } = props
              const [copied, setCopied] = useState(false)
              const rootRef = useRef<HTMLDivElement | null>(null)
              const child: any = Array.isArray(children) ? (children as any[]).find((c: any) => c?.props?.className) ?? children[0] : (children as any)
              const cls = child?.props?.className || ''
              const match = /language-([^\s]+)/.exec(cls)
              const lang = (match?.[1] || 'code').toUpperCase()
              const onCopy = async () => {
                try {
                  const codeEl = rootRef.current?.querySelector('code') as HTMLElement | null
                  const text = codeEl?.innerText ?? ''
                  if (text) {
                    await navigator.clipboard.writeText(text)
                    setCopied(true)
                    setTimeout(() => setCopied(false), 1200)
                  }
                } catch { }
              }
              return (
                <div ref={rootRef} className="not-prose my-4 overflow-hidden rounded-medium border border-white/10 bg-default-50">
                  <div className="flex items-center justify-between px-3 py-1.5 text-[11px] uppercase tracking-wide text-default-500 bg-default-100 border-b border-white/10">
                    <span>{lang}</span>
                    <button
                      type="button"
                      onClick={onCopy}
                      className="flex items-center gap-1 rounded-small border border-white/10 bg-default-50 px-2 py-0.5 text-[11px] text-default-600 hover:bg-default-100 active:scale-[0.98] cursor-pointer transition-colors duration-100"
                      aria-label="Copy code"
                    >
                      {copied ? <FiCheck className="text-success" /> : <FiCopy />}
                      <span>{copied ? 'Copied' : 'Copy'}</span>
                    </button>
                  </div>
                  <pre className="!m-0" {...rest}>{children}</pre>
                </div>
              )
            },
            code: (props: any) => {
              const { inline, className, children, ...rest } = props
              if (inline) {
                return (
                  <code className="px-1 py-0.5 rounded-small bg-default-100 text-default-700" {...rest}>
                    {children}
                  </code>
                )
              }
              return (
                <code className={className} {...rest}>
                  {children}
                </code>
              )
            }
          } as any}
        >
          {text}
        </ReactMarkdown>
      </div>
    )
  }, [md, settings.previewScale])

  if (!selectedNote) return null

  return (
    <div className="flex h-full flex-col">

      <div className="sticky top-0 z-10 flex flex-col items-center gap-2 border-b border-white/10 bg-background/70 px-2 backdrop-blur">
        <div className="ml-auto p-2">
          <TiptapToolbar editor={editor} />
        </div>
      </div>

      <div className="flex-1 min-h-0 relative">
        <div className='absolute bottom-0 right-0 z-10 flex items-center gap-2 p-2'>
          <Tabs
            aria-label="Editor modes"
            isVertical={false}
            size='sm'
            selectedKey={mode}
            onSelectionChange={(k) => setMode(k as Mode)}
            classNames={{ tabList: 'bg-background p-1', cursor: 'bg-default-50', tab: "p-2" }}
          >
            <Tab key="edit" title={<FiEdit />} />
            <Tab key="code" title={<FiCode />} />
            <Tab key="preview" title={<FiEye />} />
            <Tab key="split" title={<FiLayout />} />
          </Tabs>
        </div>
        {mode === 'edit' && (
          <div className="h-full overflow-auto">
            <EditorContent
              editor={editor}
              spellCheck={false}
              className={cn(
                'outline-none focus:outline-none focus-visible:outline-none focus-within:outline-none ring-0 focus:ring-0 focus-within:ring-0 max-w-none text-lg px-8 py-5 caret-yellow-500',
                'prose prose-invert prose-p:my-3 prose-p:leading-relaxed prose-headings:my-4 prose-blockquote:my-4 prose-ul:my-2 prose-li:my-0',
                defaultScales[settings.previewScale] || ""
              )}
            />
            {/* <MarkdownEditor /> */}
          </div>
        )}

        {mode === 'code' && (
          <div className="h-full">
            <CodeMirror
              className='h-full bg-background/60'
              height="100%"
              theme={oneDark}
              value={md}
              style={{ fontSize: `${settings.editorFontSize}px` }}
              extensions={[
                markdown({ base: markdownLanguage, codeLanguages: languages })
              ]}
              basicSetup={{
                lineNumbers: true,
                foldGutter: true,
                highlightActiveLine: true
              }}
              onChange={(value) => {
                const text = value ?? ''
                monacoValueRef.current = text
                setMd(text)
                markDirty()
                handleAutoSaving(text)
                const html = (marked.parse(text) as string) ?? ''
                editor?.commands.setContent(html)
              }}
            />
          </div>
        )}

        {mode === 'preview' && <div className="h-full overflow-auto">{preview}</div>}

        {mode === 'split' && (
          <div className="h-full grid grid-cols-2">
            <div ref={codeWrapRef} className="h-full min-h-0">
              <CodeMirror
                className='h-full bg-background/60'
                height="100%"
                theme={oneDark}
                value={md}
                style={{ fontSize: `${settings.editorFontSize}px` }}
                extensions={[
                  markdown({ base: markdownLanguage, codeLanguages: languages })
                ]}
                basicSetup={{
                  lineNumbers: true,
                  foldGutter: true,
                  highlightActiveLine: true
                }}
                onChange={(value) => {
                  const text = value ?? ''
                  monacoValueRef.current = text
                  setMd(text)
                  markDirty()
                  handleAutoSaving(text)
                  const html = (marked.parse(text) as string) ?? ''
                  editor?.commands.setContent(html)
                }}
              />
            </div>
            <div ref={previewWrapRef} className="h-full overflow-auto border-l border-white/10">
              {preview}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

export default HeroMarkdownEditor
