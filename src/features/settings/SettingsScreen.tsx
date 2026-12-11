import { ChevronDown, RotateCcw, Undo2 } from 'lucide-react'
import { useState } from 'react'
import { KeyArt } from '../../components/layout/KeyArt'
import { Button } from '../../components/ui/Button'
import { Picker, PickerOption } from '../../components/ui/Picker'
import { Segmented } from '../../components/ui/Segmented'
import { Slider } from '../../components/ui/Slider'
import { toast } from '../../components/ui/toast'
import { Toggle } from '../../components/ui/Toggle'
import * as art from '../../data/art'
import { cx } from '../../lib/cx'
import { Brightness } from './Brightness'
import { KeysPanel } from './KeysPanel'
import { MicTest } from './MicTest'
import { defaults, qualityPresets, tabs, type Row, type TabId, type Value } from './options'
import { settings, useSettings } from './store'
import { defaultBinds } from './keys'
import styles from './SettingsScreen.module.css'

const matchesPreset = (values: Record<string, Value>) =>
  Object.entries(qualityPresets[values.quality as number] ?? {}).every(([k, v]) => values[k] === v)

export function SettingsScreen({ initialTab }: { initialTab?: string }) {
  const [tabId, setTabId] = useState<TabId>((tabs.find(t => t.id === initialTab)?.id ?? 'graphics') as TabId)
  const [more, setMore] = useState(false)
  const [opened] = useState(settings.get)
  const state = useSettings()
  const tab = tabs.find(t => t.id === tabId)!
  const changed = Object.keys(state.values).filter(k => state.values[k] !== opened.values[k]).length + (JSON.stringify(state.binds) !== JSON.stringify(opened.binds) ? 1 : 0)
  const tabDefaults = tab.id === 'keyboard' ? JSON.stringify(state.binds) !== JSON.stringify(defaultBinds) : tab.rows.some(r => r.id in defaults && state.values[r.id] !== defaults[r.id])

  const set = (row: Row, value: Value) => {
    if (row.id === 'quality') return settings.set({ quality: value, ...qualityPresets[value as number] })
    if (row.id === 'resolution') return settings.set({ resolution: value, aspect: shapeOf(String(value)) })
    settings.set({ [row.id]: value })
    if (row.restart) toast('Saved', { text: `${row.label} changes after you restart the game.` })
  }

  const resetTab = () => {
    if (tab.id === 'keyboard') return settings.replace({ ...state, binds: defaultBinds })
    settings.set(Object.fromEntries(tab.rows.filter(r => r.id in defaults).map(r => [r.id, defaults[r.id]])))
  }

  const simple = tab.rows.filter(r => !r.more)
  const extra = tab.rows.filter(r => r.more)

  return (
    <section className={styles.settings}>
      <KeyArt images={[art.combineInterior]} index={0} blurred />

      <nav className={styles.nav}>
        <h1 className={styles.heading}>Settings</h1>
        {tabs.map(({ id, label, icon: IconSvg, blurb }) => (
          <button
            key={id}
            type="button"
            className={cx(styles.tab, id === tabId && styles.current)}
            onClick={() => (setTabId(id), setMore(false))}
          >
            <IconSvg size={24} aria-hidden />
            <span>
              <b>{label}</b>
              <small>{blurb}</small>
            </span>
          </button>
        ))}
      </nav>

      <div className={styles.panel}>
        <div key={tabId} className={styles.content}>
          {tab.id === 'keyboard' ? (
            <KeysPanel />
          ) : (
            <>
              {simple.map(row => (
                <SettingRow key={row.id} row={row} values={state.values} onChange={set} />
              ))}
              {extra.length > 0 && (
                <>
                  <button type="button" className={cx(styles.more, more && styles.open)} onClick={e => (setMore(!more), !more && setTimeout(() => (e.target as Element).scrollIntoView({ behavior: 'smooth', block: 'start' }), 50))} aria-expanded={more}>
                    <span>{more ? 'Fewer options' : `${extra.length} more options`}</span>
                    <ChevronDown size={18} aria-hidden />
                  </button>
                  {more && (
                    <div className={styles.extra}>
                      {extra.map(row => (
                        <SettingRow key={row.id} row={row} values={state.values} onChange={set} />
                      ))}
                    </div>
                  )}
                </>
              )}
            </>
          )}
        </div>

        <footer className={styles.footer}>
          <span className={styles.saved}>{changed ? 'Changes are saved as you go' : 'Everything is saved as you go'}</span>
          <Button variant="quiet" icon={RotateCcw} label={`Reset ${tab.label.toLowerCase()}`} disabled={!tabDefaults} onClick={resetTab} />
          <Button variant="quiet" icon={Undo2} label="Undo my changes" disabled={!changed} onClick={() => settings.replace(opened)} />
        </footer>
      </div>
    </section>
  )
}

const shapes = [4 / 3, 16 / 9, 16 / 10, 21 / 9, 32 / 9]
const shapeOf = (resolution: string) => {
  const [w, h] = resolution.split(' × ').map(Number)
  return shapes.reduce((best, r, i) => (Math.abs(r - w / h) < Math.abs(shapes[best] - w / h) ? i : best), 0)
}

type RowProps = { row: Row; values: Record<string, Value>; onChange: (row: Row, value: Value) => void }

function SettingRow({ row, values, onChange }: RowProps) {
  const value = values[row.id]
  const disabled = row.requires ? !values[row.requires] : false
  const custom = row.id === 'quality' && !matchesPreset(values)

  return (
    <div className={cx(styles.row, row.kind === 'brightness' && styles.wide, disabled && styles.disabled)}>
      <div className={styles.label}>
        <b>
          {row.label}
          {custom && <span className={styles.chip}>Custom</span>}
          {row.restart && <span className={styles.chip}>After restart</span>}
        </b>
        {row.hint && <small>{row.hint}</small>}
        {row.tech && <code className={styles.tech}>{row.tech}</code>}
      </div>
      <div className={styles.control}>
        {row.kind === 'choice' && (
          <Segmented
            options={row.options.map(o => ({ id: String(o.value), label: o.label, disabled }))}
            value={custom ? '' : String(value)}
            onChange={id => onChange(row, row.options.find(o => String(o.value) === id)!.value)}
          />
        )}
        {row.kind === 'select' && (
          <Picker label={row.label} disabled={disabled} className={styles.select} trigger={<span>{row.options.find(o => o.value === value)?.label}</span>}>
            {close =>
              row.options.map(o => (
                <PickerOption key={String(o.value)} selected={o.value === value} onClick={() => (onChange(row, o.value), close())}>
                  {o.label}
                </PickerOption>
              ))
            }
          </Picker>
        )}
        {row.kind === 'toggle' && <Toggle label={row.label} value={Boolean(value)} disabled={disabled} onChange={v => onChange(row, v)} />}
        {row.kind === 'slider' && (
          <Slider label={row.label} value={value as number} min={row.min} max={row.max} step={row.step} format={row.format} disabled={disabled} onChange={v => onChange(row, v)} />
        )}
        {row.kind === 'action' && row.id === 'testmicrophone' && <MicTest disabled={disabled} />}
        {row.kind === 'action' && row.id === 'recommended' && (
          <Button
            variant="outline"
            small
            label={row.action}
            className={styles.action}
            onClick={() => (onChange({ ...row, id: 'quality' } as Row, 2), toast('Picked High', { text: 'Your computer runs the game well at High.' }))}
          />
        )}
        {row.kind === 'brightness' && <Brightness value={value as number} onChange={v => onChange(row, v)} />}
      </div>
    </div>
  )
}
