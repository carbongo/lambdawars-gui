import { useState } from 'react'
import { cx } from '../../../lib/cx'
import { categories } from '../../play/categories'
import { Cards } from '../cards/Cards'
import type { Picture } from '../cards/pictures'
import { open } from '../open'
import { Swap } from '../Swap'
import { Tabs } from '../Tabs'
import s from './Play.module.css'

const order = categories.map(c => c.id)
const tabs = categories.map(c => ({
  id: c.id,
  label: (
    <>
      <c.icon size={28} aria-hidden /> {c.label}
    </>
  ),
}))

export function Play({ picture }: { picture?: Picture }) {
  const [id, setId] = useState(order[0])
  return (
    <>
      <Tabs tabs={tabs} value={id} onChange={setId} className={s.tabs} />
      <Swap id={id} order={order} className={s.stage}>
        {shown => (picture ? <Cards modes={categories.find(c => c.id === shown)!.modes} picture={picture} /> : <Modes id={shown} />)}
      </Swap>
    </>
  )
}

function Modes({ id }: { id: string }) {
  const { modes } = categories.find(c => c.id === id)!
  return (
    <div className={cx(s.grid, modes.length < 4 && s.few)}>
      {modes.map(m => (
        <button key={m.id} type="button" className={s.card} onClick={open('looks/3')}>
          <span className={s.shot}>
            <img src={m.image} alt="" />
          </span>
          <span className={s.text}>
            <b>{m.title}</b>
            <small>{m.eyebrow}</small>
            <span className={s.summary}>{m.summary}</span>
          </span>
        </button>
      ))}
    </div>
  )
}
