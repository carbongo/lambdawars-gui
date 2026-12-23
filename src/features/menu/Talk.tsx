import { Send } from 'lucide-react'
import type { ReactNode } from 'react'
import { player } from '../../data/mock'
import { cx } from '../../lib/cx'
import { Scroll } from './kit'
import type { useTalk } from './useTalk'
import s from './Talk.module.css'

type TalkProps = Pick<ReturnType<typeof useTalk>, 'lines' | 'onSay'> & { title: ReactNode; hint: string; focused?: boolean; className?: string }

export function Talk({ title, hint, focused, className, lines, onSay }: TalkProps) {
  const say = (form: FormData) => {
    const text = String(form.get('text')).trim()
    if (text) onSay(text)
  }
  return (
    <section className={cx(s.talk, className)}>
      <header>{title}</header>
      <Scroll latest className={s.lines}>
        {lines.toReversed().map((l, i) => (
          <p key={lines.length - i}>
            <b className={cx(l.who === player.name && s.self)}>{l.who}</b> {l.text}
          </p>
        ))}
      </Scroll>
      <form className={s.say} action={say}>
        <input name="text" placeholder={hint} autoComplete="off" autoFocus={focused} />
        <button type="submit" aria-label="Send">
          <Send size={24} />
        </button>
      </form>
    </section>
  )
}
