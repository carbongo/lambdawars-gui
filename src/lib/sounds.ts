import { settings } from '../features/settings/store'

const SOUNDS = { hover: 0.03, click: 0.045, report: 0.8, respond: 0.8, pulse: 0.28 }
export type Sound = keyof typeof SOUNDS

let ctx: AudioContext | undefined
const buffers = new Map<Sound, AudioBuffer>()

/** Browsers allow sound only after the first input. */
export function unlockSounds() {
  if (ctx) return void ctx.resume()
  ctx = new AudioContext()
  for (const name of Object.keys(SOUNDS) as Sound[])
    fetch(`${import.meta.env.BASE_URL}sfx/${name}.ogg`)
      .then(r => r.arrayBuffer())
      .then(data => ctx!.decodeAudioData(data))
      .then(buffer => buffers.set(name, buffer))
}

export function playSound(name: Sound) {
  const buffer = buffers.get(name)
  if (!ctx || !buffer) return
  const source = ctx.createBufferSource()
  const gain = ctx.createGain()
  gain.gain.value = SOUNDS[name] * ((settings.get().values.volume as number) / 80)
  source.buffer = buffer
  source.connect(gain).connect(ctx.destination)
  source.start()
}
