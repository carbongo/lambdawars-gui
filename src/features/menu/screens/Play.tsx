import { useState } from 'react'
import { categories } from '../../play/categories'
import { Cards } from '../Cards'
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

export function Play() {
  const [id, setId] = useState(order[0])
  return (
    <>
      <Tabs tabs={tabs} value={id} onChange={setId} className={s.tabs} />
      <Swap id={id} rank={id => order.indexOf(id)} className={s.stage}>
        {shown => <Cards modes={categories.find(c => c.id === shown)!.modes} />}
      </Swap>
    </>
  )
}
