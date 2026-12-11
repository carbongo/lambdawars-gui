const cache = new Map<string, Promise<string>>()

const BLUR = 18
const SHARP_WIDTH = 2560
const BLURRED_WIDTH = 640

async function grade(src: string, blurred: boolean) {
  const img = new Image()
  img.src = src
  await img.decode()
  const width = Math.min(img.naturalWidth, blurred ? BLURRED_WIDTH : SHARP_WIDTH)
  const height = Math.round((img.naturalHeight * width) / img.naturalWidth)
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  const ctx = canvas.getContext('2d')!
  const filter = getComputedStyle(document.documentElement).getPropertyValue('--art-filter').trim()
  const radius = (BLUR * width) / innerWidth
  ctx.filter = blurred ? `${filter} blur(${radius.toFixed(1)}px)` : filter
  const bleed = blurred ? radius * 2 : 0
  ctx.drawImage(img, -bleed, -bleed, width + bleed * 2, height + bleed * 2)
  const blob = await new Promise<Blob>(done => canvas.toBlob(b => done(b!), 'image/jpeg', 0.9))
  return URL.createObjectURL(blob)
}

export function gradeArt(src: string, blurred: boolean) {
  const key = `${blurred}:${src}`
  if (!cache.has(key)) cache.set(key, grade(src, blurred).catch(() => src))
  return cache.get(key)!
}
