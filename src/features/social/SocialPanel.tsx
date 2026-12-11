import { Users } from 'lucide-react'
import { DiscordIcon } from '../../components/ui/DiscordIcon'
import type { Tab } from '../../components/ui/Tabs'
import type { ChatMessage, DiscordServer, Person } from '../../data/types'
import { ChatBox } from './ChatBox'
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
    { id: 'discord', label: 'Discord', icon: DiscordIcon },
  ]

  return (
    <>
      <ChatBox open={social.chat} author={playerName} initial={chat} onClose={social.closeChat} />
      <SocialDrawer tabs={tabs} tab={social.tab} onTab={social.show} onClose={social.close}>
      {social.tab === 'friends' && <FriendsList friends={friends} />}
      {social.tab === 'discord' && <DiscordPanel server={discord} />}
      </SocialDrawer>
    </>
  )
}
