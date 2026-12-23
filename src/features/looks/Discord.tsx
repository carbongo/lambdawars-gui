import { DiscordIcon } from '../../components/ui/DiscordIcon'
import { discord } from '../../data/mock'
import s from './Discord.module.css'

const SERVER = '267398998506209280'

/** Invites run out, so ask the server for its current one. */
const openDiscord = async () => {
  const invite = await fetch(`https://discord.com/api/guilds/${SERVER}/widget.json`)
    .then(r => r.json())
    .then((w: { instant_invite?: string }) => w.instant_invite)
    .catch(() => undefined)
  window.open(invite ?? `https://discord.com/widget?id=${SERVER}`, '_blank', 'noopener')
}

export function Discord() {
  return (
    <button type="button" className={s.discord} title="Opens Discord in your browser" onClick={openDiscord}>
      <DiscordIcon size={32} aria-hidden /> Join our community <small>{discord.online} there now</small>
    </button>
  )
}
