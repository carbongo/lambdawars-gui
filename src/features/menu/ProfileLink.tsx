import type { ReactNode } from 'react'
import { cx } from '../../lib/cx'
import { openProfile } from './open'
import s from './ProfileLink.module.css'

/** A person's name that opens their profile. */
export function ProfileLink({ name, className, children = name }: { name: string; className?: string; children?: ReactNode }) {
  return (
    <button type="button" className={cx(s.link, className)} title="View profile" onClick={openProfile(name)}>
      {children}
    </button>
  )
}
