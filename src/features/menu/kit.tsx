import { ChevronDown, Ellipsis } from 'lucide-react'
import { use, useEffect, useLayoutEffect, useRef, useState, type FocusEvent, type KeyboardEvent, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import mark from '../../assets/mark.png'
import { cx } from '../../lib/cx'
import { Stage } from './stage'
import s from './kit.module.css'

/** A picture, because Chrome draws small vector shapes with visible stairs. */
export function Mark({ size }: { size: number }) {
  return <img src={mark} alt="Lambda Wars" width={size} className={s.mark} />
}

/** Softens whichever edge has more to scroll to. `latest` keeps the last line in view, as in a chat. */
export function Scroll({ className, latest, children }: { className?: string; latest?: boolean; children: ReactNode }) {
  const box = useRef<HTMLDivElement>(null)
  const mark = () => {
    const el = box.current!
    const room = el.scrollHeight - el.clientHeight
    const above = latest ? room + el.scrollTop : el.scrollTop
    el.toggleAttribute('data-above', above > 2)
    el.toggleAttribute('data-below', room - above > 2)
  }
  useLayoutEffect(mark)
  return (
    <div ref={box} className={cx(s.scroll, latest && s.latest, className)} onScroll={mark}>
      {children}
    </div>
  )
}

type DropProps = {
  label: string
  value: ReactNode
  disabled?: boolean
  /** a menu on a name, or on a whole row, instead of a choice */
  on?: 'name' | 'row'
  children: ReactNode
}

/** A list that opens over everything, so scrolling panels never cut it off. */
export function Drop({ label, value, disabled, on, children }: DropProps) {
  const [shown, setShown] = useState(false)
  const box = useRef<HTMLDivElement>(null)
  const list = useRef<HTMLDivElement>(null)
  const stage = use(Stage)
  const close = () => setShown(false)
  const onKey = (e: KeyboardEvent) => {
    if (e.key !== 'Escape' || !shown) return
    e.stopPropagation()
    close()
  }
  const onBlur = (e: FocusEvent) => {
    const to = e.relatedTarget as Node | null
    if (!box.current?.contains(to) && !list.current?.contains(to)) close()
  }

  useLayoutEffect(() => {
    if (!shown || !stage.current) return
    const frame = stage.current.getBoundingClientRect()
    const scale = frame.width / stage.current.offsetWidth
    const at = box.current!.getBoundingClientRect()
    const el = list.current!
    const top = (at.bottom - frame.top) / scale
    const fits = top + el.offsetHeight < stage.current.offsetHeight - 16
    if (on !== 'row') el.style.minWidth = `${at.width / scale}px`
    el.style.left = `${on === 'row' ? (at.right - frame.left) / scale - el.offsetWidth - 20 : (at.left - frame.left) / scale}px`
    el.style.top = `${fits ? top : (at.top - frame.top) / scale - el.offsetHeight}px`
  }, [shown, stage, on])

  useEffect(() => {
    if (!shown) return
    const root = stage.current
    const onScroll = (e: Event) => e.target !== list.current && close()
    root?.addEventListener('scroll', onScroll, true)
    return () => root?.removeEventListener('scroll', onScroll, true)
  }, [shown, stage])

  return (
    <div ref={box} className={cx(s.drop, on && s.quiet, on === 'row' && s.whole)} onBlur={onBlur} onKeyDown={onKey}>
      <button type="button" aria-label={label} aria-expanded={shown} disabled={disabled} onClick={() => setShown(!shown)}>
        {value}
        {!disabled && (on ? <Ellipsis size={26} aria-hidden /> : <ChevronDown size={20} aria-hidden />)}
      </button>
      {shown &&
        stage.current &&
        createPortal(
          <div ref={list} className={s.options} onClick={close}>
            {children}
          </div>,
          stage.current,
        )}
    </div>
  )
}

export function Choice({ options, value, onChange }: { options: { id: string; label: string }[]; value: string; onChange: (id: string) => void }) {
  return (
    <div className={s.choice}>
      {options.map(o => (
        <button key={o.id} type="button" className={cx(o.id === value && s.chosen)} onClick={() => onChange(o.id)}>
          {o.label}
        </button>
      ))}
    </div>
  )
}
