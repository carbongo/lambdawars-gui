// Headless screenshots of routes at 4:3, 16:9, 16:10, 21:9 and 32:9.
// node scripts/shots.mjs [--url http://localhost:5173] [--out .shots] [--sizes 4x3,16x9,16x10,21x9,32x9] [--frames 8 --every 120] [--eval "js" --after 700] [--wait 900] route...
import { chromium } from 'playwright-core'
import { execFileSync } from 'node:child_process'
import { mkdirSync, rmSync } from 'node:fs'

const args = process.argv.slice(2)
const opt = (name, fallback) => {
  const i = args.indexOf(`--${name}`)
  return i < 0 ? fallback : args.splice(i, 2)[1]
}
const url = opt('url', 'http://localhost:5173')
const out = opt('out', '.shots')
const frames = Number(opt('frames', 0))
const every = Number(opt('every', 120))
const wait = Number(opt('wait', 900))
const script = opt('eval', '')
const after = Number(opt('after', 700))
const only = opt('sizes', '')
const routes = args.length ? args : ['home']

const sizes = [
  { name: '4x3', width: 1024, height: 768 },
  { name: '16x9', width: 1920, height: 1080 },
  { name: '16x10', width: 1440, height: 900 },
  { name: '21x9', width: 2560, height: 1080 },
  { name: '32x9', width: 3840, height: 1080 },
].filter(s => !only || only.split(',').includes(s.name))

mkdirSync(out, { recursive: true })
const browser = await chromium.launch({ channel: 'chrome', headless: true })

for (const size of sizes) {
  const page = await browser.newPage({ viewport: { width: size.width, height: size.height } })
  page.on('pageerror', e => console.error(`[${size.name}] ${e.message}`))
  for (const route of routes) {
    const file = `${out}/${route.replace(/[^a-z0-9-]+/gi, '_')}-${size.name}`
    await page.goto(`${url}/#/${route}`)
    await page.waitForTimeout(wait)
    if (script) await page.evaluate(script)
    if (!frames) {
      await page.waitForTimeout(script ? after : 0)
      await page.screenshot({ path: `${file}.png` })
      console.log(`${file}.png`)
      continue
    }
    const dir = `${file}-frames`
    rmSync(dir, { recursive: true, force: true })
    mkdirSync(dir)
    for (let i = 0; i < frames; i++) {
      await page.screenshot({ path: `${dir}/${String(i).padStart(2, '0')}.png` })
      await page.waitForTimeout(every)
    }
    const cols = Math.ceil(Math.sqrt(frames))
    execFileSync('ffmpeg', ['-loglevel', 'error', '-y', '-pattern_type', 'glob', '-i', `${dir}/*.png`, '-vf', `scale=640:-1,tile=${cols}x${Math.ceil(frames / cols)}:padding=6`, `${file}-sheet.png`])
    console.log(`${file}-sheet.png`)
  }
  await page.close()
}
await browser.close()
