import { useState } from 'react'
import type { SocialTab } from './types'

export function useSocial(initialUnread: number) {
  const [tab, setTab] = useState<SocialTab | null>(null)
  const [unread, setUnread] = useState(initialUnread)

  const [chat, setChat] = useState(false)

  const openChat = () => {
    setUnread(0)
    setTab(null)
    setChat(true)
  }

  return { tab, unread, chat, openChat, closeChat: () => setChat(false), show: (next: SocialTab) => (setChat(false), setTab(next)), close: () => setTab(null) }
}
