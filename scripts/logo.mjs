// Builds src/assets/mark.png, the flat mark traced from the game's logo.
import { fileURLToPath } from 'node:url'
import { chromium } from 'playwright-core'

const OUTLINES = [
  'M40 166 L122 172 L186 352 L147 418 L75 214 L42 212 Z',
  'M230 188 L298 195 L384 404 L432 407 L420 453 L332 453 L298 352 L215 455 L162 455 L268 285 L262 240 L230 238 Z',
  'M455 205 L520 207 L522 245 L492 248 L440 386 L388 386 Z',
  'M158 118 C140 108 138 80 160 68 C220 30 290 14 330 16 L642 70 C672 76 682 102 674 126 L578 456 C552 526 474 570 402 582 C375 586 360 562 372 546 C380 532 395 530 410 524 C500 482 548 400 548 318 C548 205 470 112 360 88 C292 76 222 88 182 114 Z',
]
const BEVEL = 9

function norm([x, y]) {
  const l = Math.hypot(x, y)
  return [x / l, y / l]
}

function flatten(d, steps = 10) {
  const nums = d.match(/[MLCZ]|-?\d+(\.\d+)?/g)
  const pts = []
  let i = 0, cmd
  while (i < nums.length) {
    if (/[MLCZ]/.test(nums[i])) cmd = nums[i++]
    if (cmd === 'Z') break
    if (cmd === 'M' || cmd === 'L') pts.push([+nums[i++], +nums[i++]])
    else {
      const [x0, y0] = pts.at(-1)
      const [x1, y1, x2, y2, x3, y3] = nums.slice(i, i + 6).map(Number)
      i += 6
      for (let t = 1; t <= steps; t++) {
        const s = t / steps, u = 1 - s
        pts.push([u ** 3 * x0 + 3 * u * u * s * x1 + 3 * u * s * s * x2 + s ** 3 * x3, u ** 3 * y0 + 3 * u * u * s * y1 + 3 * u * s * s * y2 + s ** 3 * y3])
      }
    }
  }
  const area = pts.reduce((a, [x, y], k) => a + x * pts[(k + 1) % pts.length][1] - pts[(k + 1) % pts.length][0] * y, 0)
  return area < 0 ? pts.reverse() : pts
}

// outward normal of edge a→b for a clockwise (screen) polygon
const normal = (a, b) => norm([b[1] - a[1], a[0] - b[0]])

function inset(pts) {
  return pts.map((p, k) => {
    const prev = pts[(k - 1 + pts.length) % pts.length], next = pts[(k + 1) % pts.length]
    const n1 = normal(prev, p), n2 = normal(p, next)
    const bis = norm([n1[0] + n2[0], n1[1] + n2[1]])
    const cos = bis[0] * n1[0] + bis[1] * n1[1]
    const len = Math.min(BEVEL / Math.max(cos, 0.01), BEVEL * 2.2)
    return [p[0] - bis[0] * len, p[1] - bis[1] * len]
  })
}

const f = n => +n.toFixed(1)
const poly = ps => `M${ps.map(([x, y]) => `${f(x)} ${f(y)}`).join('L')}Z`

const smooth = OUTLINES.map(d => inset(flatten(d, 60)))
const [xs, ys] = [0, 1].map(i => smooth.flat().map(p => p[i]))
const [left, top] = [Math.min(...xs), Math.min(...ys)]
const [width, height] = [Math.max(...xs) - left, Math.max(...ys) - top]
const SIZE = 512
const browser = await chromium.launch({ channel: 'chrome' })
const page = await browser.newPage({ viewport: { width: SIZE, height: Math.round((SIZE * height) / width) } })
await page.setContent(`<body style="margin:0"><svg style="display:block" width="100%" viewBox="${left} ${top} ${width} ${height}"><path fill="#e49812" d="${smooth.map(poly).join('')}"/></svg>`)
await page.screenshot({ path: fileURLToPath(new URL('../src/assets/mark.png', import.meta.url)), omitBackground: true })
await browser.close()
