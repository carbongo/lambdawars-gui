import type { Mode } from '../../../data/types'
import { cx } from '../../../lib/cx'
import type { Art, Plan } from './modes'
import s from './pictures.module.css'

export type Picture = (props: { mode: Mode; art: Art }) => React.ReactNode

function Symbol({ art: { symbol: Sign }, className }: { art: Art; className?: string }) {
  if (typeof Sign === 'string') return <img src={Sign} alt="" className={cx(s.symbol, className)} />
  return <Sign strokeWidth={1.6} className={cx(s.symbol, className)} aria-hidden />
}

export const Units: Picture = ({ art }) => (
  <span className={s.units}>
    <img src={art.unit} alt="" />
  </span>
)

export const Symbols: Picture = ({ art }) => (
  <span className={s.symbols}>
    <Symbol art={art} className={s.ghost} />
    <Symbol art={art} />
  </span>
)

export const Posters: Picture = ({ mode }) => (
  <span className={s.poster}>
    <img src={mode.image} alt="" />
  </span>
)

export const Tinted: Picture = ({ mode, art }) => (
  <span className={s.tinted}>
    <img src={mode.image} alt="" />
    <i className={s.wash} />
    <Symbol art={art} />
  </span>
)

export const Plans: Picture = ({ art }) => (
  <span className={s.plan}>
    <img src={art.map} alt="" />
    <Drawing plan={art.plan} />
  </span>
)

const HQ = ({ x, y, foe }: { x: number; y: number; foe?: boolean }) => <rect x={x - 5} y={y - 5} width={10} height={10} className={foe ? s.foe : s.own} transform={foe ? `rotate(45 ${x} ${y})` : undefined} />
const Arrow = ({ d, tip, turn, foe }: { d: string; tip: [number, number]; turn: number; foe?: boolean }) => (
  <g className={foe ? s.foeline : s.line}>
    <path d={d} pathLength={1} />
    <path d="M-6 -4.5 0 0 -6 4.5" className={s.tip} transform={`translate(${tip}) rotate(${turn})`} />
  </g>
)

const drawings: Record<Plan, React.ReactNode> = {
  attack: (
    <>
      <HQ x={18} y={70} />
      <HQ x={82} y={22} foe />
      <Arrow d="M25 66C40 62 44 40 72 26" tip={[72, 26]} turn={-27} />
      <Arrow d="M25 74C50 82 74 66 80 34" tip={[80, 34]} turn={-79} />
      <Arrow d="M75 17C58 10 38 18 30 34" tip={[30, 34]} turn={117} foe />
    </>
  ),
  defend: (
    <>
      <circle cx={50} cy={46} r={15} className={s.ring} />
      <HQ x={50} y={46} />
      <Arrow d="M8 16 30 32" tip={[30, 32]} turn={36} foe />
      <Arrow d="M92 14 70 32" tip={[70, 32]} turn={141} foe />
      <Arrow d="M6 60 28 52" tip={[28, 52]} turn={-20} foe />
      <Arrow d="M94 62 72 53" tip={[72, 53]} turn={-158} foe />
      <Arrow d="M50 6 50 24" tip={[50, 24]} turn={90} foe />
    </>
  ),
  route: (
    <>
      <HQ x={14} y={64} />
      <Arrow d="M21 62C36 56 28 30 46 32S58 60 78 28" tip={[78, 28]} turn={-58} />
      <path d="M84 32V12L96 17 84 22" className={s.flag} />
    </>
  ),
  build: (
    <>
      <path d="M50 24 72 46 50 68 28 46Z" className={s.ring} />
      <HQ x={50} y={46} />
      <HQ x={50} y={24} />
      <HQ x={72} y={46} />
      <HQ x={28} y={46} />
      <HQ x={50} y={68} />
    </>
  ),
  search: (
    <>
      <circle cx={50} cy={44} r={12} className={s.ring} />
      <circle cx={50} cy={44} r={26} className={s.ring} />
      <path d="M50 44 72 22" className={s.flag} />
      <HQ x={66} y={52} />
      <HQ x={34} y={30} />
      <HQ x={42} y={62} />
    </>
  ),
}

const Drawing = ({ plan }: { plan: Plan }) => (
  <svg viewBox="0 0 100 80" preserveAspectRatio="xMidYMid meet" aria-hidden>
    {drawings[plan]}
  </svg>
)
