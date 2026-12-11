// Snapshot of the game's Steam events and announcements into src/data/events.json.
// node scripts/steam-events.mjs
import { writeFileSync } from 'node:fs'

const APP = 270370
const COUNT = 20
const res = await fetch(`https://store.steampowered.com/events/ajaxgetadjacentpartnerevents/?appid=${APP}&count_before=0&count_after=${COUNT}`)
const { events } = await res.json()

const kinds = { 10: 'release', 11: 'event', 12: 'update', 13: 'update', 14: 'update', 28: 'news' }
const clanImage = (clan, file) => `https://clan.akamai.steamstatic.com/images/${clan}/${file}`
const entities = s => s.replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>')
const plain = s => entities(s.replace(/\[\/?[a-z0-9*]+(=[^\]]*)?\]/gi, '')).replace(/\s+/g, ' ').trim()

function blocks(body, clan) {
  const out = []
  const src = body.replace(/\{STEAM_CLAN_IMAGE\}/g, 'https://clan.akamai.steamstatic.com/images')
  const parts = src.split(/(\[img[^\]]*\][\s\S]*?\[\/img\]|\[img src="[^"]+"\]|\[h\d\][\s\S]*?\[\/h\d\]|\[\*\][\s\S]*?(?=\[\*\]|\[\/list\]|$)|\[p\][\s\S]*?\[\/p\]|\n)/)
  for (const part of parts) {
    if (!part?.trim()) continue
    const img = part.match(/\[img(?: src="([^"]+)")?\]([^[]*)/)
    if (img) {
      const url = img[1] || img[2]
      if (url) out.push({ t: 'img', src: url.startsWith('http') ? url : clanImage(clan, url) })
      continue
    }
    const text = plain(part)
    if (!text) continue
    out.push({ t: /^\[h\d\]/.test(part) ? 'h' : /^\[\*\]/.test(part) ? 'li' : 'p', text })
  }
  return out
}

const out = events.map(e => {
  const json = JSON.parse(e.jsondata || '{}')
  const body = e.announcement_body ?? {}
  const clan = body.clanid
  const capsule = json.localized_capsule_image?.[0]
  const content = blocks(body.body ?? '', clan)
  return {
    id: e.gid,
    kind: kinds[e.event_type] ?? 'news',
    title: e.event_name.trim(),
    subtitle: json.localized_subtitle?.[0] ?? '',
    summary: json.localized_summary?.[0] ?? content.find(b => b.t === 'p')?.text ?? '',
    date: new Date(e.rtime32_start_time * 1000).toISOString(),
    image: capsule ? clanImage(clan, capsule) : content.find(b => b.t === 'img')?.src ?? null,
    url: `https://store.steampowered.com/news/app/${APP}/view/${e.gid}`,
    body: content,
  }
})

writeFileSync(new URL('../src/data/events.json', import.meta.url), JSON.stringify(out, null, 1) + '\n')
console.log(`${out.length} events`)
