import { useLayoutEffect, useRef, type ReactNode } from 'react'
import { cx } from '../../lib/cx'
import s from './Tabs.module.css'

type TabsProps<Id> = { tabs: { id: Id; label: ReactNode }[]; value: Id; onChange: (id: Id) => void; className?: string }

/** One underline that glides to the chosen tab. */
export function Tabs<Id extends string>({ tabs, value, onChange, className }: TabsProps<Id>) {
  const row = useRef<HTMLElement>(null)
  const line = useRef<HTMLElement>(null)

  useLayoutEffect(() => {
    const place = () => {
      const on = row.current!.querySelector<HTMLElement>('[aria-selected=true]')!
      line.current!.style.transform = `translateX(${on.offsetLeft}px) scaleX(${on.offsetWidth / 1000})`
    }
    place()
    const observer = new ResizeObserver(place)
    row.current!.querySelectorAll('button').forEach(b => observer.observe(b))
    return () => observer.disconnect()
  }, [value])

  return (
    <nav ref={row} role="tablist" className={cx(s.tabs, className)}>
      {tabs.map(t => (
        <button key={t.id} type="button" role="tab" aria-selected={t.id === value} onClick={() => onChange(t.id)}>
          {t.label}
        </button>
      ))}
      <i ref={line} className={s.line} aria-hidden />
    </nav>
  )
}
