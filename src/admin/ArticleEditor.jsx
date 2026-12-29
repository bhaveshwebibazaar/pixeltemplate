'use client'

import { useEffect, useRef, useState } from 'react'
import { Bold, ImagePlus, Italic, Link2, List, ListOrdered, Redo2, Undo2, Unlink } from 'lucide-react'
import { send } from './api'

/**
 * Text editor for articles, made with the browser's own editing. The server cleans what it gets
 * (cleanHtml in blog.js), so only headings, paragraphs, lists, quotes, links and photos are kept.
 */
const TYPES = [['p', 'Paragraph'], ['h2', 'Heading'], ['h3', 'Small heading'], ['blockquote', 'Quote']]
const KEEP = { H1: 'h2', H2: 'h2', H3: 'h3', H4: 'h4', H5: 'h4', H6: 'h4', P: 'p', DIV: 'p', BLOCKQUOTE: 'blockquote', UL: 'ul', OL: 'ol', LI: 'li', STRONG: 'strong', B: 'strong', EM: 'em', I: 'em', A: 'a', BR: 'br' }
const SKIP = new Set(['SCRIPT', 'STYLE', 'HEAD', 'META', 'LINK', 'TITLE', 'NOSCRIPT', 'TEMPLATE', 'IFRAME', 'SVG', 'svg'])
const escape = (text) => text.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c])

const textsIn = (box) => {
  const walker = document.createTreeWalker(box, NodeFilter.SHOW_TEXT)
  const list = []
  while (walker.nextNode()) list.push(walker.currentNode)
  return list
}
/** A place in the text as a number of characters from the start, and back. Null when it is not in words (an empty line). */
function placeOf(box, node, offset) {
  const texts = textsIn(box)
  const at = texts.indexOf(node)
  return at < 0 ? null : texts.slice(0, at).reduce((sum, item) => sum + item.length, offset)
}
function nodeAt(box, place) {
  let left = place
  const texts = textsIn(box)
  const node = texts.find((item) => {
    if (left <= item.length) return true
    left -= item.length
    return false
  })
  return node ? [node, left] : [box, 0]
}

/** Pasted text (Word, Google Docs, web pages) without its own look. */
function cleanPaste(node) {
  if (node.nodeType === 3) return escape(node.data.replace(/\s+/g, ' '))
  if (node.nodeType !== 1 || SKIP.has(node.tagName)) return ''
  const inner = [...node.childNodes].map(cleanPaste).join('')
  let tag = KEEP[node.tagName]
  if (['strong', 'em'].includes(tag) && /^(normal|400)$/.test(node.style.fontWeight)) tag = null // Google Docs wraps everything in such a <b>
  if (node.tagName === 'SPAN' && (node.style.fontWeight === 'bold' || Number(node.style.fontWeight) >= 600)) tag = 'strong'
  if (node.tagName === 'DIV' && /<(p|h\d|ul|ol|blockquote)>/.test(inner)) tag = null
  if (tag === 'br') return '<br>'
  if (!tag || !inner.trim()) return inner
  if (tag === 'a') {
    const href = node.getAttribute('href') ?? ''
    return /^(https?:|mailto:|tel:|\/(?!\/))/i.test(href) ? `<a href="${escape(href)}">${inner}</a>` : inner
  }
  return `<${tag}>${inner}</${tag}>`
}

export default function ArticleEditor({ html, bad, onChange }) {
  const box = useRef(null)
  const range = useRef(null) // the place in the text while a field of the toolbar is used
  const file = useRef(null)
  const [type, setType] = useState('p')
  const [on, setOn] = useState({})
  const [ask, setAsk] = useState(null) // { kind: 'link', href } or { kind: 'photo', src, …, alt }
  const [note, setNote] = useState(null)

  useEffect(() => {
    box.current.innerHTML = html || '<p><br></p>'
    document.execCommand('defaultParagraphSeparator', false, 'p')
    document.execCommand('styleWithCSS', false, false)
  }, []) // eslint-disable-line react-hooks/exhaustive-deps -- only the text it opens with

  const remember = () => {
    const selection = document.getSelection()
    const inside = selection.rangeCount > 0 && Boolean(box.current?.contains(selection.anchorNode))
    if (inside) range.current = selection.getRangeAt(0).cloneRange()
    return inside
  }
  useEffect(() => {
    const onSelect = () => {
      if (!remember()) return
      const selection = document.getSelection()
      const start = selection.anchorNode.nodeType === 1 ? selection.anchorNode : selection.anchorNode.parentElement
      const block = start.closest('h2, h3, blockquote')
      setType(block && box.current.contains(block) ? block.tagName.toLowerCase() : 'p')
      setOn({
        bold: document.queryCommandState('bold'), italic: document.queryCommandState('italic'),
        ul: document.queryCommandState('insertUnorderedList'), ol: document.queryCommandState('insertOrderedList'),
        link: Boolean(start.closest('a')),
      })
    }
    document.addEventListener('selectionchange', onSelect)
    return () => document.removeEventListener('selectionchange', onSelect)
  }, [])

  const back = () => { // to the place in the text
    if (document.activeElement === box.current && remember()) return // still there
    box.current.focus()
    if (!range.current) return
    const selection = document.getSelection()
    selection.removeAllRanges()
    selection.addRange(range.current)
  }
  const changed = () => onChange(box.current.innerHTML)
  const run = (command, value) => {
    back()
    document.execCommand(command, false, value)
    changed()
  }
  // Chrome puts the new list inside the paragraph and moves the cursor to its start: both are put right
  const makeList = (command) => {
    back()
    const { anchorNode, anchorOffset, focusNode, focusOffset } = document.getSelection()
    const from = placeOf(box.current, anchorNode, anchorOffset)
    const to = placeOf(box.current, focusNode, focusOffset)
    document.execCommand(command)
    for (const list of box.current.querySelectorAll('p > ul, p > ol')) list.parentElement.replaceWith(...list.parentElement.childNodes)
    if (from !== null && to !== null) document.getSelection().setBaseAndExtent(...nodeAt(box.current, from), ...nodeAt(box.current, to))
    changed()
  }
  const changeType = (next) => {
    back()
    if (type === 'blockquote' && next !== 'blockquote') document.execCommand('outdent')
    document.execCommand('formatBlock', false, next)
    changed()
  }

  const askLink = () => {
    remember()
    const selection = document.getSelection()
    const inside = range.current && (range.current.startContainer.nodeType === 1 ? range.current.startContainer : range.current.startContainer.parentElement).closest('a')
    if (!inside && (!range.current || range.current.collapsed || !box.current.contains(selection.anchorNode))) {
      setNote('Select the words for the link first.')
      return
    }
    if (inside) {
      range.current = document.createRange()
      range.current.selectNodeContents(inside)
    }
    setNote(null)
    setAsk({ kind: 'link', href: inside?.getAttribute('href') ?? '' })
  }
  async function upload(photo) {
    if (!photo) return
    const body = new FormData()
    body.set('photo', photo)
    setNote('Uploading the photo…')
    try {
      const sent = await send('POST', 'photo/?kind=article', body)
      setNote(null)
      setAsk({ kind: 'photo', ...sent, alt: '' })
    } catch (error) {
      setNote(error.message)
    }
  }
  const finish = () => {
    if (ask.kind === 'photo') {
      run('insertHTML', `<p><img src="${ask.src}" alt="${escape(ask.alt.trim())}" width="${ask.width}" height="${ask.height}"></p><p><br></p>`)
    } else {
      const typed = ask.href.trim()
      const href = /^(https?:|mailto:|tel:|\/(?!\/))/i.test(typed) ? typed : `https://${typed}`
      if (!typed || /\s/.test(typed)) { setNote('Write a web address. Example: https://store.com or /themes'); return }
      run('createLink', href)
    }
    setNote(null)
    setAsk(null)
  }
  const onPaste = (event) => {
    event.preventDefault()
    const rich = event.clipboardData.getData('text/html')
    const plain = event.clipboardData.getData('text/plain')
    const clean = rich
      ? cleanPaste(new DOMParser().parseFromString(rich, 'text/html').body).trim()
      : plain.includes('\n') ? plain.split(/\n+/).filter((line) => line.trim()).map((line) => `<p>${escape(line.trim())}</p>`).join('') : escape(plain)
    document.execCommand('insertHTML', false, clean)
    changed()
  }

  const tool = (label, Icon, action, active) => (
    <button type="button" title={label} aria-label={label} aria-pressed={active} onMouseDown={(event) => event.preventDefault()} onClick={action}><Icon size={18} aria-hidden="true" /></button>
  )

  return (
    <div className={`adm-editor${bad ? ' is-bad' : ''}`}>
      <div className="adm-toolbar" role="toolbar" aria-label="Text tools">
        <select aria-label="Kind of text" value={type} onChange={(event) => changeType(event.target.value)}>
          {TYPES.map(([value, label]) => <option key={value} value={value}>{label}</option>)}
        </select>
        {tool('Bold', Bold, () => run('bold'), on.bold)}
        {tool('Italic', Italic, () => run('italic'), on.italic)}
        {tool('List', List, () => makeList('insertUnorderedList'), on.ul)}
        {tool('Numbered list', ListOrdered, () => makeList('insertOrderedList'), on.ol)}
        {tool('Link', Link2, askLink, on.link)}
        {on.link && tool('Remove link', Unlink, () => { askLink(); setAsk(null); run('unlink') })}
        {tool('Photo', ImagePlus, () => file.current.click())}
        {tool('Undo', Undo2, () => run('undo'))}
        {tool('Redo', Redo2, () => run('redo'))}
        <input ref={file} type="file" accept="image/*" hidden onChange={(event) => { upload(event.target.files[0]); event.target.value = '' }} />
        {ask && (
          <div className="adm-toolbar-ask">
            <input type="text" autoFocus aria-label={ask.kind === 'link' ? 'Link address' : 'What the photo shows'}
              placeholder={ask.kind === 'link' ? 'https://… or /themes' : 'What does the photo show?'} value={ask.kind === 'link' ? ask.href : ask.alt}
              onChange={(event) => setAsk({ ...ask, [ask.kind === 'link' ? 'href' : 'alt']: event.target.value })}
              onKeyDown={(event) => {
                if (event.key === 'Enter') { event.preventDefault(); finish() }
                if (event.key === 'Escape') { setAsk(null); back() }
              }} />
            <button type="button" className="adm-btn" onClick={finish}>{ask.kind === 'link' ? 'Set link' : 'Insert photo'}</button>
            <button type="button" className="adm-btn is-plain" onClick={() => { setAsk(null); back() }}>Cancel</button>
          </div>
        )}
        {note && <p className="adm-unsaved" role="status">{note}</p>}
      </div>
      <div ref={box} className="adm-prose" contentEditable suppressContentEditableWarning role="textbox" aria-multiline="true" aria-label="Article text" data-field="html"
        onInput={changed} onBlur={remember} onPaste={onPaste} onDrop={(event) => {
          const photo = [...event.dataTransfer.files].find((item) => item.type.startsWith('image/'))
          if (event.dataTransfer.files.length) event.preventDefault()
          upload(photo)
        }} />
    </div>
  )
}
