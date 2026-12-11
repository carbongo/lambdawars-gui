import { useEffect, useRef, useState, type CSSProperties, type KeyboardEvent } from 'react'
import type { ChatChannel, ChatMessage } from '../../data/types'
import { cx } from '../../lib/cx'
import styles from './ChatBox.module.css'

const channels: { id: ChatChannel; label: string; colour: string }[] = [
  { id: 'everyone', label: 'Everyone', colour: '#ffb067' },
  { id: 'friends', label: 'Friends', colour: '#6fe3a0' },
]
const colourOf = (c: ChatChannel = 'everyone') => channels.find(x => x.id === c)!.colour
const now = () => new Date().toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' })

type ChatBoxProps = { open: boolean; author: string; initial: ChatMessage[]; onClose: () => void }

export function ChatBox({ open, author, initial, onClose }: ChatBoxProps) {
  const [messages, setMessages] = useState(initial)
  const [text, setText] = useState('')
  const [channel, setChannel] = useState(0)
  const input = useRef<HTMLInputElement>(null)
  const log = useRef<HTMLOListElement>(null)
  const current = channels[channel]

  useEffect(() => {
    if (open) input.current?.focus()
  }, [open])

  useEffect(() => {
    log.current?.scrollTo({ top: log.current.scrollHeight })
  }, [messages, open])

  const onKey = (e: KeyboardEvent) => {
    if (e.key === 'Tab') {
      e.preventDefault()
      setChannel(c => (c + 1) % channels.length)
    }
    if (e.key === 'Escape') {
      e.stopPropagation()
      onClose()
    }
    if (e.key !== 'Enter') return
    e.preventDefault()
    if (!text.trim()) return onClose()
    setMessages(m => [...m, { id: crypto.randomUUID(), author, text: text.trim(), time: now(), channel: current.id }])
    setText('')
  }

  return (
    <section className={cx(styles.box, open && styles.open)} aria-label="Chat" aria-hidden={!open} inert={!open}>
      <ol ref={log} className={styles.log}>
        {messages.map(m => (
          <li key={m.id} style={{ '--channel': colourOf(m.channel) } as CSSProperties}>
            {m.system ? (
              <span className={styles.system}>{m.text}</span>
            ) : (
              <>
                <span className={styles.channel}>[{channels.find(c => c.id === (m.channel ?? 'everyone'))!.label}]</span>{' '}
                <b className={cx(m.author === author && styles.me)}>{m.author}:</b> {m.text}
              </>
            )}
          </li>
        ))}
      </ol>
      <label className={styles.entry} style={{ '--channel': current.colour } as CSSProperties}>
        <span className={styles.channel}>[{current.label}]:</span>
        <input
          ref={input}
          value={text}
          onChange={e => setText(e.target.value)}
          onKeyDown={onKey}
          onBlur={() => !text && onClose()}
          placeholder="Tab to switch channel"
          className={styles.input}
        />
      </label>
    </section>
  )
}
