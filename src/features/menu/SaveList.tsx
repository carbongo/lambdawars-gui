import { Plus } from 'lucide-react'
import { when, type Save } from '../../data/saves'
import { cx } from '../../lib/cx'
import { Scroll } from './kit'
import s from './SaveList.module.css'

type SaveListProps = { saves: Save[]; picked?: string; onPick: (save: Save) => void; onOpen?: (save: Save) => void; onNew?: () => void }

export function SaveList({ saves, picked, onPick, onOpen, onNew }: SaveListProps) {
  return (
    <Scroll>
      {onNew && (
        <button type="button" className={s.save} onClick={onNew}>
          <span className={s.new}>
            <Plus size={44} aria-hidden />
          </span>
          <span>
            <b>New save</b> <small>Keep this moment</small>
          </span>
        </button>
      )}
      {saves.map(x => (
        <button key={x.id} type="button" className={cx(s.save, x.id === picked && s.picked)} onClick={() => onPick(x)} onDoubleClick={() => onOpen?.(x)}>
          <img src={x.image} alt="" />
          <span>
            <b>{x.title}</b> <small>{x.detail}</small>
          </span>
          <em>
            {when(x.date)} {x.quick && <small>Quick save</small>}
          </em>
        </button>
      ))}
    </Scroll>
  )
}
