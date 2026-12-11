import { Bot, Check, Crown, Eye, Plus, UserMinus, UserPlus, X } from 'lucide-react'
import { useState, type CSSProperties } from 'react'
import { Button } from '../../components/ui/Button'
import { Dialog } from '../../components/ui/Dialog'
import { Avatar } from '../../components/ui/Avatar'
import { FactionEmblem } from '../../components/ui/FactionEmblem'
import { Picker, PickerOption } from '../../components/ui/Picker'
import { colourHex, colours, difficulties, factions, type ColourId } from '../../data/game'
import { me } from '../../data/lobbies'
import { cx } from '../../lib/cx'
import { occupants, type Action, type Lobby, type Occupant, type Slot } from './model'
import styles from './SlotList.module.css'

type SlotListProps = {
  lobby: Lobby
  dispatch: (a: Action) => void
  hovered: string | null
  onHover: (slot: string | null) => void
}

const teamLabel = (lobby: Lobby, team: number) => (team ? `Team ${team}` : lobby.mode === 'overrun' ? 'Players' : 'Free for all')

export function SlotList({ lobby, dispatch, hovered, onHover }: SlotListProps) {
  const teams = [...new Set(lobby.slots.map(s => s.team))]
  const isHost = lobby.host === me.id

  return (
    <div className={styles.list}>
      {teams.map(team => {
        const slots = lobby.slots.filter(s => s.team === team)
        return (
          <section key={team} className={styles.team}>
            <header className={styles.teamHead}>
              <span>{teamLabel(lobby, team)}</span>
              <span className={styles.count}>
                {slots.filter(s => s.occupant).length}/{slots.length}
              </span>
            </header>
            {slots.map(slot => (
              <SlotRow
                key={slot.id}
                lobby={lobby}
                slot={slot}
                isHost={isHost}
                dispatch={dispatch}
                active={hovered === slot.id}
                onHover={onHover}
              />
            ))}
          </section>
        )
      })}

      {lobby.watching.length > 0 && (
        <section className={styles.team}>
          <header className={styles.teamHead}>
            <span>
              <Eye size={16} aria-hidden /> Watching
            </span>
            <span className={styles.count}>{lobby.watching.length}</span>
          </header>
          <div className={styles.watching}>
            {lobby.watching.map(w => (
              <span key={w.id} className={styles.watcher}>
                <Avatar name={w.name} src={w.avatar} size={26} />
                {w.name}
              </span>
            ))}
          </div>
        </section>
      )}
    </div>
  )
}

type RowProps = {
  lobby: Lobby
  slot: Slot
  isHost: boolean
  dispatch: (a: Action) => void
  active: boolean
  onHover: (slot: string | null) => void
}

function SlotRow({ lobby, slot, isHost, dispatch, active, onHover }: RowProps) {
  const o = slot.occupant
  const mine = o?.id === me.id
  const [removing, setRemoving] = useState(false)
  const editable = !!o && (isHost && !!o.ai ? true : mine && !o.ready)
  const update = (patch: Partial<Occupant>) => dispatch({ type: 'update', slot: slot.id, patch })
  const taken = new Set(occupants(lobby).map(x => x.colour))
  const seated = occupants(lobby).some(x => x.id === me.id)
  const hover = { onPointerEnter: () => onHover(slot.id), onPointerLeave: () => onHover(null) }

  if (!o)
    return (
      <div className={cx(styles.row, styles.open, active && styles.active)} {...hover}>
        <span className={styles.emptyAvatar}>
          <Plus size={18} aria-hidden />
        </span>
        <span className={styles.openLabel}>Open</span>
        <div className={styles.openActions}>
          <button type="button" className={styles.chip} onClick={() => dispatch({ type: 'take', slot: slot.id, me: { ...me, faction: 'rebels', colour: 'orange', ready: false } })}>
            <UserPlus size={16} aria-hidden /> {seated ? 'Move here' : 'Sit here'}
          </button>
          {isHost && (
            <button type="button" className={styles.chip} onClick={() => dispatch({ type: 'addAi', slot: slot.id })}>
              <Bot size={16} aria-hidden /> Add AI
            </button>
          )}
        </div>
      </div>
    )

  return (
    <div
      className={cx(styles.row, mine && styles.mine, active && styles.active)}
      style={{ '--colour': colourHex(o.colour) } as CSSProperties}
      {...hover}
    >
      <Picker
        label="Colour"
        disabled={!editable}
        className={styles.swatchTrigger}
        trigger={<span className={styles.swatch} />}
      >
        {close => (
          <div className={styles.swatchGrid}>
            {colours.map(c => (
              <button
                key={c.id}
                type="button"
                title={c.name}
                className={cx(styles.swatchOption, c.id === o.colour && styles.swatchCurrent)}
                style={{ backgroundColor: c.hex }}
                disabled={taken.has(c.id) && c.id !== o.colour}
                onClick={() => (update({ colour: c.id as ColourId }), close())}
              />
            ))}
          </div>
        )}
      </Picker>

      {o.ai ? (
        <span className={styles.aiAvatar}>
          <Bot size={20} aria-hidden />
        </span>
      ) : (
        <Avatar name={o.name} src={o.avatar} size={38} />
      )}

      <div className={styles.who}>
        {o.ai ? (
          <Picker label="AI difficulty" disabled={!editable} className={styles.nameTrigger} trigger={<span className={styles.name}>AI · {difficulties.find(d => d.id === o.ai)!.name}</span>}>
            {close =>
              difficulties.map(d => (
                <PickerOption key={d.id} selected={d.id === o.ai} onClick={() => (update({ ai: d.id }), close())}>
                  {d.name}
                </PickerOption>
              ))
            }
          </Picker>
        ) : (
          <span className={styles.name}>
            {o.name}
            {lobby.host === o.id && <Crown className={styles.crown} size={16} aria-label="Host" />}
            {mine && <span className={styles.you}>You</span>}
          </span>
        )}
      </div>

      <Picker
        label="Faction"
        disabled={!editable}
        className={styles.factionTrigger}
        trigger={
          <>
            <FactionEmblem faction={o.faction} />
            <span className={styles.factionName}>{factions.find(f => f.id === o.faction)!.name}</span>
          </>
        }
      >
        {close =>
          factions.map(f => (
            <PickerOption key={f.id} selected={f.id === o.faction} onClick={() => (update({ faction: f.id }), close())}>
              <FactionEmblem faction={f.id} />
              {f.name}
            </PickerOption>
          ))
        }
      </Picker>

      {lobby.offline || o.ai ? (
        <span className={styles.readySpace} />
      ) : (
        <span className={cx(styles.ready, o.ready && styles.isReady)}>{o.ready ? <Check size={16} aria-label="Ready" /> : null}
          <span className={styles.readyText}>{o.ready ? 'Ready' : 'Not ready'}</span></span>
      )}

      {isHost && !mine && (
        <button
          type="button"
          className={styles.remove}
          title={o.ai ? 'Remove AI' : `Remove ${o.name}`}
          onClick={() => (o.ai ? dispatch({ type: 'remove', slot: slot.id }) : setRemoving(true))}
        >
          <X size={18} aria-hidden />
        </button>
      )}

      <Dialog
        open={removing}
        icon={UserMinus}
        tone="danger"
        title={`Remove ${o.name}?`}
        onClose={() => setRemoving(false)}
        actions={
          <>
            <Button variant="outline" label="Keep" onClick={() => setRemoving(false)} />
            <Button variant="cta" label="Remove" onClick={() => (setRemoving(false), dispatch({ type: 'remove', slot: slot.id }))} />
          </>
        }
      >
        {o.name} leaves this game and can’t join it again.
      </Dialog>
    </div>
  )
}
