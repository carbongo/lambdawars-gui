import type { CSSProperties, ReactNode } from 'react'
import { face } from '../../components/ui/logoShapes'
import { cx } from '../../lib/cx'
import { status } from './content'
import s from './shared.module.css'

type GoProps = { to?: string; className?: string; style?: CSSProperties; label?: string; children?: ReactNode }

export function Go({ to, label, className, ...props }: GoProps) {
  return <button type="button" aria-label={label} className={cx(s.go, className)} onClick={() => to && (location.hash = `/${to}`)} {...props} />
}

export function Scene({ image, children }: { image: string; children: ReactNode }) {
  return (
    <div className={s.scene}>
      <img src={image} alt="" />
      {children}
    </div>
  )
}

export function Status({ className }: { className?: string }) {
  return (
    <div className={cx(s.status, className)}>
      {status.map(x => (
        <Go key={x.label} to={x.to}>
          <small>{x.label}</small>
          {x.value}
        </Go>
      ))}
    </div>
  )
}

export function Mark({ size, className }: { size: number; className?: string }) {
  return (
    <svg width={size} height={size * 0.9} viewBox="20 0 670 600" className={className} role="img" aria-label="Lambda Wars">
      <path d={face} fill="currentColor" />
    </svg>
  )
}
