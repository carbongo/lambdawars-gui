import { useState } from 'react'
import { saves, when, type Save } from '../../../data/saves'
import { Act } from '../controls'
import { Head } from '../Head'
import { visit } from '../open'
import { SaveList } from '../SaveList'
import p from '../panes.module.css'
import s from './Saves.module.css'

const load = (x: Save) => visit(`loading/${x.start}`)

export function Saves() {
  const [picked, setPicked] = useState(saves[0])
  return (
    <>
      <Head title="Saved games" parent="play" />
      <section className={p.main}>
        <SaveList saves={saves} picked={picked.id} onPick={setPicked} onOpen={load} />
      </section>
      <aside className={p.side}>
        <img src={picked.image} alt="" className={s.picture} />
        <div className={p.about}>
          <h2>{picked.title}</h2>
          <p>{picked.detail}</p>
          <p>
            <b>{when(picked.date)}</b>
            {picked.quick && ' · Quick save'}
          </p>
        </div>
        <div className={p.foot}>
          <Act label="Load game" note="Pick up right where you left off" onClick={() => load(picked)} />
        </div>
      </aside>
    </>
  )
}
