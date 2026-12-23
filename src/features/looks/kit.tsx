import { ChevronDown, Music, Power, VolumeX } from 'lucide-react'
import { use, useState, type ReactNode } from 'react'
import { face } from '../../components/ui/logoShapes'
import { Avatar } from '../../components/ui/Avatar'
import { player } from '../../data/mock'
import { cx } from '../../lib/cx'
import { settings, useSettings } from '../settings/store'
import { open } from './open'
import { Leave, Track } from './track'
import s from './kit.module.css'

export function Mark({ size }: { size: number }) {
  return (
    <svg width={size} height={size * 0.9} viewBox="20 0 670 600" role="img" aria-label="Lambda Wars">
      <path d={face} fill="currentColor" />
    </svg>
  )
}

export function Scene({ children }: { children: ReactNode }) {
  const [leaving, setLeaving] = useState(false)
  return (
    <Leave value={() => setLeaving(true)}>
      <div className={s.scene}>
        {children}
        {leaving && (
          <div className={s.veil} role="dialog" aria-label="Leave Lambda Wars?">
            <div className={s.ask}>
              <h2>Leave Lambda Wars?</h2>
              <button type="button" autoFocus onClick={() => setLeaving(false)}>
                Stay
              </button>
              <button type="button" className={s.go} onClick={() => setLeaving(false)}>
                Quit game
              </button>
            </div>
          </div>
        )}
      </div>
    </Leave>
  )
}

const tabs = [
  { label: 'Factions', to: 'factions' },
  { label: 'News', to: 'events' },
  { label: 'Workshop', to: 'workshop' },
  { label: 'Settings', to: 'settings' },
]

export function Nav() {
  return (
    <header className={s.nav}>
      <button type="button" aria-label="Home" className={s.home} onClick={open('looks/1')}>
        <Mark size={52} />
      </button>
      <button type="button" className={s.here} onClick={open('looks/2')}>
        Play
      </button>
      {tabs.map(t => (
        <button key={t.to} type="button" onClick={open(t.to)}>
          {t.label}
        </button>
      ))}
      <Corner />
    </header>
  )
}

export function Corner() {
  const track = use(Track)
  const leave = use(Leave)
  const musicon = useSettings().values.musicon !== false
  return (
    <div className={s.corner}>
      <button type="button" className={s.music} title={musicon ? 'Turn music off' : 'Turn music on'} onClick={() => settings.set({ musicon: !musicon })}>
        {musicon ? <Music size={26} aria-hidden /> : <VolumeX size={26} aria-hidden />} {musicon ? (track ?? 'Music') : 'Music off'}
      </button>
      <button type="button" onClick={open('profile')}>
        5 friends here <Avatar name={player.name} src={player.avatar} size={44} />
      </button>
      <button type="button" aria-label="Quit" title="Quit" onClick={leave}>
        <Power size={30} aria-hidden />
      </button>
    </div>
  )
}

export function Drop({ label, value, disabled, children }: { label: string; value: ReactNode; disabled?: boolean; children: ReactNode }) {
  const [shown, setShown] = useState(false)
  return (
    <div className={s.drop} onBlur={e => !e.currentTarget.contains(e.relatedTarget) && setShown(false)} onKeyDown={e => e.key === 'Escape' && setShown(false)}>
      <button type="button" aria-label={label} aria-expanded={shown} disabled={disabled} onClick={() => setShown(!shown)}>
        {value}
        {!disabled && <ChevronDown size={20} aria-hidden />}
      </button>
      {shown && (
        <div className={s.options} onClick={() => setShown(false)}>
          {children}
        </div>
      )}
    </div>
  )
}

export function Choice({ options, value, onChange }: { options: { id: string; label: string }[]; value: string; onChange: (id: string) => void }) {
  return (
    <div className={s.choice}>
      {options.map(o => (
        <button key={o.id} type="button" className={cx(o.id === value && s.chosen)} onClick={() => onChange(o.id)}>
          {o.label}
        </button>
      ))}
    </div>
  )
}
