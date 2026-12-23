import type { ReactNode } from 'react'
import { player } from '../../data/mock'
import type { Line } from '../../data/types'
import { cx } from '../../lib/cx'
import { Said } from './Emojis'
import { Scroll } from './kit'
import { Say } from './Say'
import s from './Talk.module.css'

export type Chat = { id: string; lines: Line[]; onSay: (text: string) => void; title: ReactNode; hint: string }
type TalkProps = Chat & { focused?: boolean; className?: string }

/** One chat window: switching chats changes what is in it, never the window. */
export function Talk({ id, title, hint, focused, className, lines, onSay }: TalkProps) {
  return (
    <section className={cx(s.talk, className)}>
      <header>
        {title}
        <kbd aria-hidden>Tab</kbd>
      </header>
      <Scroll key={id} latest className={s.lines}>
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
