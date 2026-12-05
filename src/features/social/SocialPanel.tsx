import { MessagesSquare, Users } from 'lucide-react'
import { DiscordIcon } from '../../components/ui/DiscordIcon'
import type { Tab } from '../../components/ui/Tabs'
import type { ChatMessage, DiscordServer, Person } from '../../data/types'
import { ChatPanel } from './ChatPanel'
import { DiscordPanel } from './DiscordPanel'
import { FriendsList } from './FriendsList'
import { SocialDrawer } from './SocialDrawer'
import type { SocialTab } from './types'
import type { useSocial } from './useSocial'

type SocialPanelProps = {
  social: ReturnType<typeof useSocial>
  playerName: string
  friends: Person[]
  chat: ChatMessage[]
  discord: DiscordServer
}

export function SocialPanel({ social, playerName, friends, chat, discord }: SocialPanelProps) {
  const tabs: Tab<SocialTab>[] = [
    { id: 'friends', label: 'Friends', icon: Users },
    { id: 'chat', label: 'Chat', icon: MessagesSquare, badge: social.unread },
    { id: 'discord', label: 'Discord', icon: DiscordIcon },
  ]

  return (
    <SocialDrawer tabs={tabs} tab={social.tab} onTab={social.show} onClose={social.close}>
      {social.tab === 'friends' && <FriendsList friends={friends} />}
      {social.tab === 'chat' && <ChatPanel author={playerName} initial={chat} />}
      {social.tab === 'discord' && <DiscordPanel server={discord} />}
    </SocialDrawer>
  )
}
