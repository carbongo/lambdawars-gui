import { settings } from '../features/settings/store'

const SOUNDS = { hover: 0.03, click: 0.045, report: 0.8, respond: 0.8, pulse: 0.58 }
export type Sound = keyof typeof SOUNDS

let ctx: AudioContext | undefined
let out: GainNode
const buffers = new Map<Sound, AudioBuffer>()

const setVolume = () => void (out.gain.value = (settings.get().values.volume as number) / 80)

/** Browsers allow sound only after the first input. */
export function unlockSounds() {
  if (ctx) return void ctx.resume()
  ctx = new AudioContext()
  out = ctx.createGain()
  out.connect(ctx.destination)
  setVolume()
  settings.subscribe(setVolume)
  for (const name of Object.keys(SOUNDS) as Sound[])
    load(name).then(buffer => {
      buffers.set(name, buffer)
      if (name === 'pulse') sound()
    })
}

const load = (path: string) =>
  fetch(`${import.meta.env.BASE_URL}sfx/${path}.ogg`)
    .then(r => r.arrayBuffer())
    .then(data => ctx!.decodeAudioData(data))

function source(name: Sound) {
  const buffer = buffers.get(name)
  return buffer && wire(buffer, SOUNDS[name])
}

function wire(buffer: AudioBuffer, volume: number) {
  if (!ctx) return
  const node = ctx.createBufferSource()
  const gain = ctx.createGain()
  gain.gain.value = volume
  node.buffer = buffer
  node.connect(gain).connect(out)
  return node
}

export const playSound = (name: Sound) => source(name)?.start()

let speaking: { node?: AudioBufferSourceNode } | undefined

export function hush() {
  speaking?.node?.stop()
  speaking = undefined
}

/** Says a unit's line, cutting off the one before; resolves when it ends. */
export async function speak(line: string) {
  hush()
  if (!ctx) return
  const turn: typeof speaking = (speaking = {})
  const buffer = await load(`units/${line}`)
  if (speaking !== turn) return
  const node = wire(buffer, SOUNDS.report)
  if (!node) return
  turn.node = node
  await new Promise(done => {
    node.onended = done
    node.start()
  })
}

export const PULSE = 1.6
let pulse: { since: number; node?: AudioBufferSourceNode } | undefined

/** How far into a pulse the sound is, in seconds. */
export const pulsePhase = () => (pulse ? ((performance.now() - pulse.since) / 1000) % PULSE : 0)

function sound() {
  if (!pulse || pulse.node) return
  pulse.node = source('pulse')
  if (!pulse.node) return
  pulse.node.loop = true
  pulse.node.loopEnd = PULSE
  pulse.node.start(0, pulsePhase())
}

/** Sounds until stopped. It loops inside the audio itself, so it keeps time while the window is in the background. */
export function startPulse() {
  pulse = { since: performance.now() }
  sound()
  return () => {
    pulse?.node?.stop()
    pulse = undefined
  }
}
