import type { ReactNode } from 'react'
import { player } from '../../data/mock'
import { cx } from '../../lib/cx'
import { Said } from './Emojis'
import { Scroll } from './kit'
import { Say } from './Say'
import type { useTalk } from './useTalk'
import s from './Talk.module.css'

type TalkProps = Pick<ReturnType<typeof useTalk>, 'lines' | 'onSay'> & { title: ReactNode; hint: string; focused?: boolean; className?: string }

export function Talk({ title, hint, focused, className, lines, onSay }: TalkProps) {
  return (
    <section className={cx(s.talk, className)}>
      <header>{title}</header>
      <Scroll latest className={s.lines}>
        {lines.toReversed().map((l, i) => (
          <p key={lines.length - i} className={cx(!l.who && s.note)}>
            {l.who && <b className={cx(l.who === player.name && s.self)}>{l.who}</b>} <Said text={l.text} />
          </p>
        ))}
      </Scroll>
      <Say hint={hint} focused={focused} onSay={onSay} />
    </section>
  )
}
