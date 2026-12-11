import { useSyncExternalStore } from 'react'
import { getToasts, subscribe } from './toast'
import styles from './Toasts.module.css'

export function Toasts() {
  const list = useSyncExternalStore(subscribe, getToasts)
  return (
    <div className={styles.stack} role="status">
      {list.map(({ id, title, text, icon: IconSvg, image }) => (
        <div key={id} className={styles.toast}>
          {image ? <img className={styles.image} src={image} alt="" /> : <IconSvg className={styles.icon} size={24} aria-hidden />}
          <div>
            <b>{title}</b>
            {text && <p>{text}</p>}
          </div>
        </div>
      ))}
    </div>
  )
}
