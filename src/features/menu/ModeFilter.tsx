import { modeById, modes, type ModeId } from '../../data/game'
import { Drop } from './kit'
import s from './ModeFilter.module.css'

export function ModeFilter({ value, onChange }: { value?: ModeId; onChange: (mode?: ModeId) => void }) {
  return (
    <div className={s.mode}>
      <Drop label="Mode" value={value ? modeById(value).name : 'All modes'}>
        <button type="button" onClick={() => onChange(undefined)}>
          All modes
        </button>
        {modes.map(m => (
          <button key={m.id} type="button" onClick={() => onChange(m.id)}>
            {m.name}
          </button>
        ))}
      </Drop>
    </div>
  )
}
