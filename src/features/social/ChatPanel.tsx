import { Send } from 'lucide-react'
import { useEffect, useRef, useState, type FormEvent } from 'react'
import { Button } from '../../components/ui/Button'
import type { ChatMessage } from '../../data/types'
import styles from './ChatPanel.module.css'

const now = () => new Date().toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' })

export function ChatPanel({ author, initial }: { author: string; initial: ChatMessage[] }) {
  const [messages, setMessages] = useState(initial)
  const [text, setText] = useState('')
  const end = useRef<HTMLLIElement>(null)

  useEffect(() => {
    end.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  const send = (e: FormEvent) => {
    e.preventDefault()
    if (!text.trim()) return
    setMessages(m => [...m, { id: crypto.randomUUID(), author, text: text.trim(), time: now() }])
    setText('')
  }

  return (
    <div className={styles.chat}>
      <ul className={styles.log}>
        {messages.map(m => (
          <li key={m.id} className={styles.message}>
            {m.system ? (
              <span className={styles.system}>{m.text}</span>
            ) : (
              <>
                <span className={styles.time}>{m.time}</span>
                <span className={styles[m.faction ?? 'self']}>{m.author}</span>
                <span className={styles.text}>{m.text}</span>
              </>
            )}
          </li>
        ))}
        <li ref={end} />
      </ul>
      <form className={styles.form} onSubmit={send}>
        <input value={text} onChange={e => setText(e.target.value)} placeholder="Message everyone" className={styles.input} />
        <Button type="submit" variant="accent" icon={Send} label="Send" />
      </form>
    </div>
  )
}
