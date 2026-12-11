// CPU used by the whole browser (all processes) while a route idles and while the pointer moves.
// node scripts/perf.mjs [--url http://localhost:5173] [--seconds 5] route...
import { chromium } from 'playwright-core'

const args = process.argv.slice(2)
const opt = (name, fallback) => {
  const i = args.indexOf(`--${name}`)
  return i < 0 ? fallback : args.splice(i, 2)[1]
}
const url = opt('url', 'http://localhost:5173')
const seconds = Number(opt('seconds', 5))
const routes = args.length ? args : ['home']

const browser = await chromium.launch({ channel: 'chrome', args: ['--enable-gpu', '--use-angle=metal'] })
const page = await browser.newPage({ viewport: { width: 1920, height: 1080 } })
const cdp = await browser.newBrowserCDPSession()
const cpu = async () => (await cdp.send('SystemInfo.getProcessInfo')).processInfo.reduce((t, p) => t + p.cpuTime, 0)

const sample = async move => {
  const start = await cpu()
  const end = Date.now() + seconds * 1000
  for (let i = 0; Date.now() < end; i++) {
    if (move) await page.mouse.move(200 + ((i * 37) % 1500), 200 + ((i * 23) % 700))
    await page.waitForTimeout(move ? 16 : 250)
  }
  return (((await cpu()) - start) / seconds) * 100
}

console.log('route'.padEnd(28), 'idle %', 'pointer %')
for (const route of routes) {
  await page.goto(`${url}/#/${route}`)
  await page.waitForTimeout(2500)
  const idle = await sample(false)
  const moving = await sample(true)
  console.log(route.padEnd(28), idle.toFixed(0).padStart(6), moving.toFixed(0).padStart(9))
}
await browser.close()
