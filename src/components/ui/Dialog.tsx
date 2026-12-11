import { useEffect, useRef, type ReactNode } from 'react'
import type { Icon } from './icon'
import styles from './Dialog.module.css'

type DialogProps = {
  open: boolean
  title: string
  icon?: Icon
  tone?: 'default' | 'danger'
  onClose: () => void
  children?: ReactNode
  actions: ReactNode
}

export function Dialog({ open, title, icon: IconSvg, tone = 'default', onClose, children, actions }: DialogProps) {
  const ref = useRef<HTMLDialogElement>(null)

  useEffect(() => {
    const el = ref.current
    if (!el) return
    if (open && !el.open) el.showModal()
    if (!open && el.open) el.close()
  }, [open])

  return (
    <dialog
      ref={ref}
      className={styles.dialog}
      data-tone={tone}
      onCancel={e => (e.preventDefault(), onClose())}
      onClick={e => e.target === e.currentTarget && onClose()}
    >
      <div className={styles.body}>
        {IconSvg && (
          <span className={styles.icon}>
            <IconSvg size={30} aria-hidden />
          </span>
        )}
        <h2 className={styles.title}>{title}</h2>
        {children && <div className={styles.text}>{children}</div>}
        <div className={styles.actions}>{actions}</div>
      </div>
    </dialog>
  )
}
