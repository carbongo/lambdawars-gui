import { ArrowLeft, ChevronDown, Mic, RotateCcw, Undo2 } from 'lucide-react'
import { useEffect, useState, type CSSProperties, type ReactNode } from 'react'
import mark from '../../../assets/mark.png'
import { toast } from '../../../components/ui/toast'
import { battleSquare } from '../../../data/art'
import { cx } from '../../../lib/cx'
import { defaultBinds } from '../../settings/keys'
import { defaults, matchesPreset, qualityPresets, settingsOf, shapeOf, tabs, type Row, type TabId, type Value } from '../../settings/options'
import { settings, useSettings } from '../../settings/store'
import { Plain, Slide, Switch } from '../controls'
import { Keys } from '../Keys'
import { Choice, Drop, Scroll } from '../kit'
import { modeUnit, scene } from '../pictures'
import { Swap } from '../Swap'
import { Tabs } from '../Tabs'
import { TeamColour, TeamPicture } from '../TeamColours'
import s from './Settings.module.css'

const order = tabs.map(t => t.id)
const labels = tabs.map(({ id, label, icon: Icon }) => ({ id, label: <><Icon size={28} aria-hidden /> {label}</> }))
const pictures: Partial<Record<TabId, string>> = { sound: 'sandbox', voice: 'join-friends', mouse: 'quick-join', gameplay: 'tutorial' }

export function Settings({ arg, onBack }: { arg: string; onBack?: () => void }) {
  const [id, setId] = useState<TabId>(tabs.find(t => t.id === arg)?.id ?? 'graphics')
  const [opened] = useState(settings.get)
  const state = useSettings()
  const sameKeys = (binds: typeof state.binds) => JSON.stringify(state.binds) === JSON.stringify(binds)
  const changed = !sameKeys(opened.binds) || Object.keys(state.values).some(k => state.values[k] !== opened.values[k])

  const reset = (tab: (typeof tabs)[number]) => {
    if (tab.id === 'keyboard') return settings.replace({ ...state, binds: defaultBinds })
    settings.set(Object.fromEntries(tab.rows.flatMap(settingsOf).map(id => [id, defaults[id]])))
  }

  return (
    <>
      {onBack && (
        <button type="button" className={s.back} aria-label="Back" onClick={onBack}>
          <ArrowLeft size={30} />
        </button>
      )}
      <Tabs tabs={labels} value={id} onChange={setId} className={cx(s.tabs, onBack && s.shifted)} />
      <Swap id={id} rank={x => order.indexOf(x)} className={s.stage}>
        {shown => {
          const tab = tabs.find(t => t.id === shown)!
          const standard = tab.id === 'keyboard' ? sameKeys(defaultBinds) : tab.rows.flatMap(settingsOf).every(id => state.values[id] === defaults[id])
          const buttons = (
            <>
              <Plain label={`Reset ${tab.label.toLowerCase()}`} icon={RotateCcw} disabled={standard} onClick={() => reset(tab)} />
              <Plain label="Undo my changes" icon={Undo2} disabled={!changed} onClick={() => settings.replace(opened)} />
            </>
          )
          return tab.id === 'keyboard' ? <Keys>{buttons}</Keys> : <Options tab={tab}>{buttons}</Options>
        }}
      </Swap>
    </>
  )
}

function change(row: Row, value: Value) {
  if (row.id === 'quality') return settings.set({ quality: value, ...qualityPresets[value as number] })
  if (row.id === 'resolution') return settings.set({ resolution: value, aspect: shapeOf(String(value)) })
  settings.set({ [row.id]: value })
  if (row.restart) toast('Saved', { text: `${row.label} changes after you restart the game.` })
}

function Options({ tab, children }: { tab: (typeof tabs)[number]; children: ReactNode }) {
  const [more, setMore] = useState(false)
  const [pointed, setPointed] = useState<Row>()
  const { values } = useSettings()
  const extra = tab.rows.filter(r => r.more)
  const rows = tab.rows.filter(r => !r.more || more)
  const picture = pictures[tab.id]

  return (
    <>
      <section className={s.rows}>
        <Scroll>
          {rows.map(row => (
            <div
              key={row.id}
              className={cx(s.row, row === pointed && s.pointed, row.requires && !values[row.requires] && s.off)}
              onPointerEnter={() => setPointed(row)}
              onFocus={() => setPointed(row)}
            >
              <span>
                {row.heading && <em>{row.heading}</em>}
                {row.label}
                {row.id === 'quality' && !matchesPreset(values) && <small>Your own mix</small>}
                {row.restart && <small>After a restart</small>}
              </span>
              <Control row={row} values={values} />
            </div>
          ))}
          {extra.length > 0 && (
            <button type="button" className={cx(s.more, more && s.open)} aria-expanded={more} onClick={() => setMore(!more)}>
              {more ? 'Fewer options' : `${extra.length} more options`} <ChevronDown size={26} aria-hidden />
            </button>
          )}
        </Scroll>
      </section>
      <aside className={s.side}>
        <div className={s.picture}>
          {pointed?.kind === 'team' ? (
            <TeamPicture values={values} />
          ) : picture ? (
            <>
              <img src={scene(picture)} alt="" />
              <img src={modeUnit(picture)} alt="" className={s.unit} />
            </>
          ) : (
            <img src={battleSquare} alt="" style={{ filter: `brightness(${1 + (2.2 - (values.gamma as number)) * 0.9})` }} />
          )}
        </div>
        <div className={s.about}>
          <h2>{pointed?.label ?? tab.label}</h2>
          <p>{pointed ? (pointed.hint ?? '') : tab.blurb}</p>
        </div>
        <p className={s.saved}>Everything is saved as you go.</p>
        <div className={s.buttons}>{children}</div>
      </aside>
    </>
  )
}

function Control({ row, values }: { row: Row; values: Record<string, Value> }) {
  const value = values[row.id]
  const disabled = !!row.requires && !values[row.requires]
  switch (row.kind) {
    case 'choice':
      return (
        <Choice
          options={row.options.map(o => ({ id: String(o.value), label: o.label }))}
          value={row.id === 'quality' && !matchesPreset(values) ? '' : String(value)}
          onChange={id => !disabled && change(row, row.options.find(o => String(o.value) === id)!.value)}
        />
      )
    case 'select':
      return (
        <Drop label={row.label} disabled={disabled} value={row.options.find(o => o.value === value)?.label}>
          {row.options.map(o => (
            <button key={String(o.value)} type="button" onClick={() => change(row, o.value)}>
              {o.label}
            </button>
          ))}
        </Drop>
      )
    case 'toggle':
      return <Switch bare label={row.label} on={!!value} disabled={disabled} onChange={v => change(row, v)} />
    case 'slider':
      return <Slide label={row.label} value={value as number} min={row.min} max={row.max} step={row.step} format={row.format} disabled={disabled} onChange={v => change(row, v)} />
    case 'team':
      return <TeamColour row={row} values={values} />
    case 'brightness':
      return <Brightness value={value as number} onChange={v => change(row, v)} />
    case 'action':
      return row.id === 'testmicrophone' ? <MicTest disabled={disabled} /> : <Recommend label={row.action} />
  }
}

function Recommend({ label }: { label: string }) {
  const choose = () => {
    settings.set({ quality: 2, ...qualityPresets[2] })
    toast('Picked High', { text: 'Your computer runs the game well at High.' })
  }
  return <Plain label={label} onClick={choose} />
}

const signs = [0.05, 0.1, 0.18]
const percent = (gamma: number) => Math.round((2.6 - gamma) * 100)

function Brightness({ value, onChange }: { value: number; onChange: (gamma: number) => void }) {
  const at = percent(value)
  return (
    <div className={s.brightness}>
      <div style={{ '--lift': 0.55 + at / 90 } as CSSProperties}>
        {signs.map(o => (
          <span key={o}>
            <img src={mark} alt="" style={{ opacity: o }} />
          </span>
        ))}
      </div>
      <p>Slide until the middle sign is just visible.</p>
      <Slide label="Brightness" value={at} min={0} max={100} step={10} format={v => `${v}%`} onChange={v => onChange(Number((2.6 - v / 100).toFixed(1)))} />
    </div>
  )
}

const BARS = 20

function MicTest({ disabled }: { disabled: boolean }) {
  const [on, setOn] = useState(false)
  const [level, setLevel] = useState(0)

  useEffect(() => {
    if (!on) return
    let t = 0
    const id = setInterval(() => setLevel(Math.sin(++t / 3) > -0.2 ? 0.35 + Math.random() * 0.6 : Math.random() * 0.12), 90)
    const stop = setTimeout(() => setOn(false), 8000)
    return () => (clearInterval(id), clearTimeout(stop))
  }, [on])

  return (
    <div className={s.mic}>
      <Plain label={on ? 'Stop' : 'Test'} icon={Mic} disabled={disabled} onClick={() => setOn(!on)} />
      <span aria-hidden>
        {Array.from({ length: BARS }, (_, i) => (
          <i key={i} data-lit={(on && i / BARS < level) || undefined} />
        ))}
      </span>
    </div>
  )
}
