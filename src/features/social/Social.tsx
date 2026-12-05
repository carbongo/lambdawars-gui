import { MessagesSquare, Users } from 'lucide-react'
import { useState } from 'react'
import { DiscordIcon } from '../../components/ui/DiscordIcon'
import type { Tab } from '../../components/ui/Tabs'
import type { ChatMessage, DiscordServer, Person } from '../../data/types'
import { useHotkeys } from '../../hooks/useHotkeys'
import { ChatPanel } from './ChatPanel'
import { DiscordPanel } from './DiscordPanel'
import { FriendsList } from './FriendsList'
import { SocialDrawer } from './SocialDrawer'
import { SocialRail } from './SocialRail'
import type { SocialTab } from './types'

type SocialProps = { playerName: string; friends: Person[]; chat: ChatMessage[]; discord: DiscordServer }

export function Social({ playerName, friends, chat, discord }: SocialProps) {
  const [open, setOpen] = useState<SocialTab | null>(null)
  const [unread, setUnread] = useState(3)
  const online = friends.filter(f => f.presence !== 'offline')

  const show = (tab: SocialTab) => {
    if (tab === 'chat') setUnread(0)
    setOpen(tab)
  }
  useHotkeys({ Escape: () => setOpen(null) })

  const tabs: Tab<SocialTab>[] = [
    { id: 'friends', label: 'Friends', icon: Users },
    { id: 'chat', label: 'Chat', icon: MessagesSquare, badge: unread },
    { id: 'discord', label: 'Discord', icon: DiscordIcon },
  ]

  return (
    <>
      <SocialRail online={online} unread={unread} discordOnline={discord.online} active={open} onOpen={show} />
      <SocialDrawer tabs={tabs} tab={open} onTab={show} onClose={() => setOpen(null)}>
        {open === 'friends' && <FriendsList friends={friends} />}
        {open === 'chat' && <ChatPanel author={playerName} initial={chat} />}
        {open === 'discord' && <DiscordPanel server={discord} />}
      </SocialDrawer>
    </>
  )
}
