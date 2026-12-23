import { Send, Smile } from 'lucide-react'
import { useEffect, useRef, useState, type KeyboardEvent } from 'react'
import { cx } from '../../lib/cx'
import { Emojis } from './Emojis'
import e from './Emojis.module.css'
import s from './Say.module.css'

/** What is in the field as text, pictures as their codes. */
const read = (field: HTMLElement) =>
  [...field.childNodes]
    .map((n, i, all) => (n instanceof HTMLImageElement ? n.alt + (/^\w/.test(all[i + 1]?.textContent ?? '') ? ' ' : '') : n.textContent))
    .join('')
    .replace(/\s+/g, ' ')
    .trim()

/** The message field: an editable line, because an input can't show pictures. */
export function Say({ hint, focused, onSay }: { hint: string; focused?: boolean; onSay: (text: string) => void }) {
  const box = useRef<HTMLDivElement>(null)
  const field = useRef<HTMLDivElement>(null)
  const [picking, setPicking] = useState(false)

  useEffect(() => {
    if (focused) field.current!.focus()
  }, [focused])

  const send = () => {
    const text = read(field.current!)
    if (text) onSay(text)
    field.current!.replaceChildren()
    setPicking(false)
  }
  const add = ({ code, picture }: { code: string; picture: string }) => {
    const img = Object.assign(new Image(), { src: picture, alt: code, className: e.emoji })
    const selection = getSelection()!
    if (!field.current!.contains(selection.anchorNode)) selection.selectAllChildren(field.current!)
    const at = selection.getRangeAt(0)
    if (document.activeElement === field.current) at.deleteContents()
    else at.collapse(false)
    at.insertNode(img)
    selection.collapse(img.parentNode, [...img.parentNode!.childNodes].indexOf(img) + 1)
    img.scrollIntoView({ block: 'nearest', inline: 'nearest' })
  }
  const onKey = (k: KeyboardEvent) => {
    if (k.key === 'Escape' && picking) {
      k.stopPropagation()
      setPicking(false)
    }
    if (k.key !== 'Enter' || k.target !== field.current || k.nativeEvent.isComposing) return
    k.preventDefault()
    send()
  }

  return (
    <div ref={box} className={s.say} onKeyDown={onKey} onBlur={b => b.relatedTarget && !box.current!.contains(b.relatedTarget) && setPicking(false)}>
      <div
        ref={field}
        className={s.field}
        role="textbox"
        tabIndex={0}
        aria-label={hint}
        data-say
        data-hint={hint}
        contentEditable="plaintext-only"
        suppressContentEditableWarning
        onInput={i => !i.currentTarget.textContent && !i.currentTarget.querySelector('img') && i.currentTarget.replaceChildren()}
      />
      <button type="button" aria-label="Emojis" aria-expanded={picking} className={cx(picking && s.picking)} onPointerDown={d => d.preventDefault()} onClick={() => (setPicking(!picking), field.current!.focus())}>
        <Smile size={24} />
      </button>
      <button type="button" aria-label="Send" onClick={send}>
        <Send size={24} />
      </button>
      {picking && <Emojis onPick={add} />}
    </div>
  )
}
