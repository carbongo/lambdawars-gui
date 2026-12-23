import { ArrowLeft } from 'lucide-react'
import type { ReactNode } from 'react'
import { backTo } from './open'
import s from './Head.module.css'

/** Title row under the top bar; what stands in it goes to the right. */
export function Head({ title, parent, onBack, children }: { title: ReactNode; parent?: string; onBack?: () => void; children?: ReactNode }) {
  return (
    <header className={s.head}>
      {(parent || onBack) && (
        <button type="button" className={s.back} aria-label="Back" onClick={onBack ?? backTo(parent!)}>
          <ArrowLeft size={30} />
        </button>
      )}
      {typeof title === 'string' ? <h1>{title}</h1> : title}
      {children && <div className={s.tools}>{children}</div>}
    </header>
  )
}
