import { useSyncExternalStore } from 'react'
import { getToasts, subscribe } from '../../components/ui/toast'
import s from './Notes.module.css'

export function Notes() {
  const list = useSyncExternalStore(subscribe, getToasts)
  return (
    <div className={s.notes} role="status">
      {list.slice(-2).map(({ id, title, text, icon: Icon, image }) => (
        <div key={id} className={s.note}>
          {image ? <img src={image} alt="" /> : <Icon size={30} aria-hidden />}
          <p>
            <b>{title}</b> {text}
          </p>
        </div>
      ))}
    </div>
  )
}
