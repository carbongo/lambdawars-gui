import { useState } from 'react'
import type { SocialTab } from './types'

export function useSocial(initialUnread: number) {
  const [tab, setTab] = useState<SocialTab | null>(null)
  const [unread, setUnread] = useState(initialUnread)

  const show = (next: SocialTab) => {
    if (next === 'chat') setUnread(0)
    setTab(next)
  }

  return { tab, unread, show, close: () => setTab(null) }
}
