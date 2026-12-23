import { useEffect, useEffectEvent, type ReactNode } from 'react'
import s from './Ask.module.css'

type AskProps = { title: string; children?: ReactNode; stay?: string; go: string; onGo: () => void; onClose: () => void }

export function Ask({ title, children, stay, go, onGo, onClose }: AskProps) {
  const onKey = useEffectEvent((e: KeyboardEvent) => {
    if (e.key !== 'Escape') return
    e.stopImmediatePropagation()
    onClose()
  })
  useEffect(() => {
    const listen = (e: KeyboardEvent) => onKey(e)
    addEventListener('keydown', listen, true)
    return () => removeEventListener('keydown', listen, true)
  }, [])
  return (
    <div className={s.veil} role="dialog" aria-label={title}>
      <div className={s.ask}>
        <h2>{title}</h2>
        {children && <div className={s.text}>{children}</div>}
        <div className={s.answers}>
          {stay && (
            <button type="button" autoFocus onClick={onClose}>
              {stay}
            </button>
          )}
          <button type="button" className={s.go} autoFocus={!stay} onClick={onGo}>
            {go}
          </button>
        </div>
      </div>
    </div>
  )
}
