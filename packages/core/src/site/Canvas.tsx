'use client'
import { Editor } from '@tiptap/react'
import StarterKit from '@tiptap/starter-kit'
import React, { useCallback, useEffect, useRef, useState } from 'react'
import { getPath } from '../lib/blocks'
import type { BlockData, FromCanvas, ToCanvas } from '../lib/editor-types'
import { deepTokens, type SharedValues } from '../lib/tokens'
import { safeHref } from '../lib/href'
import { isRTL, words, type Words } from '../lib/words'

type Component = React.ComponentType<Record<string, unknown> & { data?: unknown }>
type Props = { components: Record<string, Component>; values: SharedValues; loaderBlocks: string[] }

const send = (msg: FromCanvas) => window.parent.postMessage(msg, window.location.origin)

class Guard extends React.Component<{ children: React.ReactNode; watch: unknown; message: string }, { failed: boolean }> {
  state = { failed: false }
  static getDerivedStateFromError = () => ({ failed: true })
  componentDidUpdate(prev: { watch: unknown }) {
    if (this.state.failed && prev.watch !== this.props.watch) this.setState({ failed: false })
  }
  render() {
    return this.state.failed ? <p className="wn-broken">{this.props.message}</p> : this.props.children
  }
}

/** The page inside the editor: the site's real blocks and styles, with selection and in-place editing on top. */
export function Canvas({ components, values, loaderBlocks }: Props) {
  const [state, setState] = useState<Omit<ToCanvas, 'type'>>({ blocks: [], selected: null, labels: {}, lang: '', saves: 0 })
  const _ = words(state.lang)
  const [loaded, setLoaded] = useState<Record<string, unknown>>({})
  const [dropAt, setDropAt] = useState<number | null>(null)
  // The block being typed in keeps the DOM it had when typing started; everything else re-renders freely.
  const [editing, setEditing] = useState<string | null>(null)
  const [versions, setVersions] = useState<Record<string, number>>({})
  const [rich, setRich] = useState<Editor | null>(null)
  const [, setTick] = useState(0)
  const frozen = useRef<BlockData | null>(null)
  const latest = useRef(state)
  const finish = useRef<(() => void) | null>(null)
  latest.current = state

  useEffect(() => {
    const onMessage = (e: MessageEvent<ToCanvas>) => {
      if (e.origin !== window.location.origin || e.source !== window.parent || e.data?.type !== 'wn:state') return
      setState({ blocks: e.data.blocks, selected: e.data.selected, labels: e.data.labels, lang: e.data.lang, saves: e.data.saves })
    }
    const onKey = (e: KeyboardEvent) => {
      if (!(e.ctrlKey || e.metaKey)) return
      const key = e.code === 'KeyS' ? 'save' : e.code === 'KeyZ' && !finish.current ? (e.shiftKey ? 'redo' : 'undo') : null
      if (!key) return
      e.preventDefault()
      send({ type: 'wn:key', key })
    }
    window.addEventListener('message', onMessage)
    window.addEventListener('keydown', onKey)
    send({ type: 'wn:ready' })
    return () => {
      window.removeEventListener('message', onMessage)
      window.removeEventListener('keydown', onKey)
    }
  }, [])

  // Blocks such as "latest posts" bring their own data. Ask the server for it when their settings change, and after a save.
  const needs = JSON.stringify(state.blocks.filter((b) => loaderBlocks.includes(b.blockType)))
  useEffect(() => {
    const list = JSON.parse(needs) as BlockData[]
    if (!list.length) return
    const stop = new AbortController()
    const timer = setTimeout(async () => {
      for (const block of list) {
        const res = await fetch('/editor-canvas/data', { method: 'POST', body: JSON.stringify({ block }), signal: stop.signal }).catch(() => null)
        if (!res?.ok) continue
        const { data } = await res.json()
        setLoaded((all) => ({ ...all, [block.id]: data }))
      }
    }, 250)
    return () => {
      clearTimeout(timer)
      stop.abort()
    }
  }, [needs, state.saves])

  const startEditing = useCallback((block: BlockData, el: HTMLElement) => {
    finish.current?.()
    const isRich = el.dataset.wnRichtext !== undefined
    const path = (isRich ? el.dataset.wnRichtext : el.dataset.wnField)!
    frozen.current = block
    setEditing(block.id)
    const raw = getPath(block, path)

    if (isRich) {
      el.replaceChildren()
      const editor = new Editor({
        element: el,
        extensions: [StarterKit.configure({ heading: { levels: [2, 3, 4] }, link: { openOnClick: false, autolink: true } })],
        content: (raw as object) ?? { type: 'doc', content: [{ type: 'paragraph' }] },
        onUpdate: ({ editor: ed }) => send({ type: 'wn:field', id: block.id, path, value: ed.getJSON() }),
        // The toolbar shows which marks are on, so it re-renders with every change.
        onTransaction: () => setTick((n) => n + 1),
      })
      // Focus now, not through `autofocus`, which waits a moment and loses whatever is typed meanwhile.
      editor.commands.setTextSelection(editor.state.doc.content.size)
      editor.view.focus()
      setRich(editor)
      finish.current = () => { editor.destroy(); done() }
      return
    }

    // Show the raw text, so {{shared values}} can be edited rather than their result.
    el.textContent = String(raw ?? '')
    el.setAttribute('contenteditable', 'plaintext-only')
    if (el.contentEditable !== 'plaintext-only') el.contentEditable = 'true'
    el.focus()
    const range = document.createRange()
    range.selectNodeContents(el)
    range.collapse(false)
    window.getSelection()?.removeAllRanges()
    window.getSelection()?.addRange(range)
    const onInput = () => send({ type: 'wn:field', id: block.id, path, value: el.innerText.replace(/\n$/, '') })
    const onEnd = () => finish.current?.()
    const onEsc = (e: KeyboardEvent) => { if (e.key === 'Escape') el.blur() }
    el.addEventListener('input', onInput)
    el.addEventListener('blur', onEnd)
    el.addEventListener('keydown', onEsc)
    finish.current = () => {
      el.removeEventListener('input', onInput)
      el.removeEventListener('blur', onEnd)
      el.removeEventListener('keydown', onEsc)
      done()
    }

    function done() {
      finish.current = null
      frozen.current = null
      setRich(null)
      setEditing(null)
      // Typing changed the DOM behind React's back, so mount this block afresh.
      setVersions((v) => ({ ...v, [block.id]: (v[block.id] ?? 0) + 1 }))
    }
  }, [])

  const onClick = (e: React.MouseEvent, block: BlockData) => {
    e.stopPropagation()
    if (editing === block.id) return
    e.preventDefault()
    finish.current?.()
    send({ type: 'wn:select', id: block.id })
    const target = (e.target as HTMLElement).closest<HTMLElement>('[data-wn-field],[data-wn-richtext]')
    if (target) startEditing(block, target)
  }

  const onDragOver = (e: React.DragEvent<HTMLElement>) => {
    e.preventDefault()
    // The new place is before the first block whose middle is below the pointer.
    const rects = [...e.currentTarget.querySelectorAll(':scope > .wn-block')].map((el) => el.getBoundingClientRect())
    const next = rects.findIndex((r) => e.clientY < r.top + r.height / 2)
    setDropAt(next < 0 ? rects.length : next)
  }

  const onDrop = (e: React.DragEvent) => {
    e.preventDefault()
    const at = dropAt ?? state.blocks.length
    setDropAt(null)
    const slug = e.dataTransfer.getData('text/wn-insert')
    const moved = e.dataTransfer.getData('text/wn-move')
    if (slug) send({ type: 'wn:insert', slug, at })
    else if (moved) send({ type: 'wn:move', id: moved, to: at })
  }

  return (
    <div className="wn-canvas" style={{ '--wn-write': JSON.stringify(_('Click to write')) } as React.CSSProperties} onClick={() => { finish.current?.(); send({ type: 'wn:select', id: null }) }} onDragOver={onDragOver} onDrop={onDrop} onSubmit={(e) => e.preventDefault()}>
      {state.lang && state.blocks.length === 0 && <p className="wn-empty" dir="auto">{_('The page is empty. Choose a block from the list, or drag one here.')}</p>}
      {state.blocks.map((live, index) => {
        const block = editing === live.id && frozen.current ? frozen.current : live
        const Component = components[block.blockType]
        const selected = state.selected === block.id
        const act = (action: 'up' | 'down' | 'duplicate' | 'remove') => (e: React.MouseEvent) => {
          e.stopPropagation()
          finish.current?.()
          send({ type: 'wn:action', id: block.id, action })
        }
        return (
          <div key={block.id} className="wn-block" data-selected={selected || undefined} data-block={block.blockType} onClick={(e) => onClick(e, live)}>
            {dropAt === index && <i className="wn-drop" />}
            {selected && (
              <div className="wn-toolbar" dir={isRTL(state.lang) ? 'rtl' : 'ltr'} role="toolbar" aria-label={_('Block actions')} onClick={(e) => e.stopPropagation()}>
                <span draggable className="wn-handle" title={_('Drag')} onDragStart={(e) => e.dataTransfer.setData('text/wn-move', block.id)}>⠿ {state.labels[block.blockType]}</span>
                <button type="button" onClick={act('up')} disabled={index === 0} aria-label={_('Move up')}>↑</button>
                <button type="button" onClick={act('down')} disabled={index === state.blocks.length - 1} aria-label={_('Move down')}>↓</button>
                <button type="button" onClick={act('duplicate')}>{_('Duplicate')}</button>
                <button type="button" onClick={act('remove')}>{_('Delete')}</button>
                {editing === block.id && rich && <RichToolbar editor={rich} _={_} />}
              </div>
            )}
            <Guard watch={block} message={_('This block cannot be shown. You can keep editing the rest of the page.')}>
              {Component ? <Component key={versions[block.id] ?? 0} {...deepTokens(block, values)} data={loaded[block.id]} /> : <p className="wn-broken">{_('The block "{name}" is no longer part of this site.', { name: block.blockType })}</p>}
            </Guard>
            {dropAt === state.blocks.length && index === state.blocks.length - 1 && <i className="wn-drop wn-drop-end" />}
          </div>
        )
      })}
    </div>
  )
}

function RichToolbar({ editor, _ }: { editor: Editor; _: Words }) {
  const button = (label: string, title: string, active: boolean, run: () => void) => (
    <button type="button" title={title} aria-label={title} aria-pressed={active} onMouseDown={(e) => { e.preventDefault(); run() }}>{label}</button>
  )
  const chain = () => editor.chain().focus()
  const link = () => {
    const now = editor.getAttributes('link').href ?? ''
    const href = window.prompt(_('Link address (leave empty to remove the link)'), now)
    if (href === null) return
    if (href.trim()) chain().extendMarkRange('link').setLink({ href: safeHref(href) }).run()
    else chain().extendMarkRange('link').unsetLink().run()
  }
  return (
    <>
      {button('B', _('Bold'), editor.isActive('bold'), () => chain().toggleBold().run())}
      {button('I', _('Italic'), editor.isActive('italic'), () => chain().toggleItalic().run())}
      {button('H2', _('Heading'), editor.isActive('heading', { level: 2 }), () => chain().toggleHeading({ level: 2 }).run())}
      {button('H3', _('Subheading'), editor.isActive('heading', { level: 3 }), () => chain().toggleHeading({ level: 3 }).run())}
      {button('•', _('Bulleted list'), editor.isActive('bulletList'), () => chain().toggleBulletList().run())}
      {button('1.', _('Numbered list'), editor.isActive('orderedList'), () => chain().toggleOrderedList().run())}
      {button('❝', _('Quote'), editor.isActive('blockquote'), () => chain().toggleBlockquote().run())}
      {button('🔗', _('Link'), editor.isActive('link'), link)}
    </>
  )
}
