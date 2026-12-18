import { useLayoutEffect, useRef, useState, type CSSProperties } from 'react'
import type { Dispatch, Group, Participant } from './model'
import { ConfirmDialog } from './Dialogs'
import { IconButton } from './IconButton'
import { useListLimit } from './useListLimit'

type EditProps = { person: Participant; dispatch: Dispatch }
export type AddMode = Group | 'sheet'

function valueStyle(value: string) {
  return { '--combat-value-length': Math.max(1, value.length) } as CSSProperties
}

function StatField({ person, dispatch, stat, icon = false }: EditProps & {
  stat: 'initiative' | 'hp' | 'ca'; icon?: boolean
}) {
  const label = stat === 'initiative' ? 'Iniciativa' : stat.toUpperCase()
  const [draft, setDraft] = useState<string | null>(null)
  const value = draft ?? String(person[stat] ?? '')
  const input = <input name={stat} type="number" step={stat === 'initiative' ? 'any' : 1}
    aria-label={label + ' de ' + person.name} required={stat === 'initiative'}
    placeholder={icon ? '—' : undefined} className={icon ? 'combat-stat-value combat-stat-input' : 'combat-field'}
    value={value} style={icon ? valueStyle(value) : undefined}
    onChange={event => {
      const field = event.currentTarget
      setDraft(field.value)
      if (!field.validity.valid) return
      dispatch({ type: 'edit', id: person.id, changes: { [stat]: field.value === '' ? null : field.valueAsNumber } })
    }}
    onBlur={() => setDraft(null)}
    onKeyDown={event => { if (event.key === 'Enter') event.currentTarget.blur() }}
  />
  return <label className={icon ? 'combat-order-stat combat-stat-editor player-card-stat' : undefined}>
    <span className={icon ? 'combat-order-label' : undefined}>{label}{stat === 'initiative' && <span className="combat-required-mark" aria-hidden="true" />}</span>
    {icon ? <span className={'combat-stat-icon combat-stat-icon--' + stat}>{input}</span> : input}
  </label>
}

function Kind({ person, labeled }: { person: Participant; labeled?: boolean }) {
  return <span className="combat-order-kind" data-kind={person.group} aria-hidden={!labeled}>
    <span className="combat-kind-icon" aria-hidden="true" />
    {labeled && <span className="combat-order-label">{person.group === 'players' ? 'PJ' : 'NPC'}</span>}
  </span>
}

export function OrderRow({ person, dispatch, index, active }: EditProps & { index: number; active: boolean }) {
  return <li aria-current={active ? 'step' : undefined}>
    <Kind person={person} labeled />
    <div className="combat-order-identity"><span className="combat-order-position">{index + 1}.</span>
      <div className="combat-order-name">{person.name}{active && <span className="combat-current-label">Turno atual</span>}</div>
    </div>
    <StatField person={person} dispatch={dispatch} stat="hp" icon />
    <StatField person={person} dispatch={dispatch} stat="ca" icon />
    <div className="combat-order-stat"><abbr className="combat-order-label" title="Iniciativa">Inic.</abbr>
      <span className="combat-stat-icon combat-stat-icon--initiative"><span className="combat-stat-value" style={valueStyle(String(person.initiative))} title={String(person.initiative)}>{person.initiative}</span></span>
    </div>
  </li>
}

function PlayerCard({ person, dispatch, remove }: EditProps & { remove: () => void }) {
  return <li className="player-card"><ul className="player-card-details" role="list">
    <li className="player-card-heading"><div className="player-card-identity">
      <Kind person={person} />
      <div className="combat-order-name">
        <input className="player-card-name" aria-label="Nome do jogador" title={person.name} defaultValue={person.name} required
          onBlur={event => {
            const field = event.currentTarget
            const name = field.value.trim() || person.name
            field.value = name
            dispatch({ type: 'edit', id: person.id, changes: { name } })
          }}
          onKeyDown={event => {
            if (event.nativeEvent.isComposing) return
            if (event.key === 'Escape') event.currentTarget.value = person.name
            if (event.key === 'Escape' || event.key === 'Enter') event.currentTarget.blur()
          }} />
        {person.dead && <small className="combat-note">Morto</small>}
      </div></div>
      <IconButton className="combat-button combat-button--danger player-card-remove" icon="remove" label={'Remover ' + person.name} onClick={remove} />
    </li>
    {(['hp', 'ca'] as const).map(stat => <li key={stat}><StatField person={person} dispatch={dispatch} stat={stat} icon /></li>)}
  </ul></li>
}

export function Roster({ mode, participants, dispatch, onAdd }: {
  mode: AddMode; participants: Participant[]; dispatch: Dispatch; onAdd: (mode: AddMode) => void
}) {
  const button = useRef<HTMLButtonElement>(null)
  const focusAdd = useRef(false)
  const [confirmClear, setConfirmClear] = useState(false)
  useLayoutEffect(() => {
    if (!confirmClear && focusAdd.current) {
      focusAdd.current = false
      button.current?.focus()
    }
  }, [confirmClear])
  const sheet = mode === 'sheet'
  const rosterList = useListLimit<HTMLUListElement>(3)
  const npc = mode === 'npcs'
  const title = npc ? 'Adicionar NPC' : sheet ? 'Adicionar jogador' : 'Adicionar personagem'
  const entries = participants.filter(p => p.group === (npc ? 'npcs' : 'players'))
  function remove(id: number) {
    dispatch({ type: 'remove', id })
    button.current?.focus()
  }
  return <section className="combat-group" aria-label={sheet ? 'Lista de jogadores' : npc ? 'NPCs' : 'PJs'}>
    <div className={sheet ? 'players-toolbar' : 'combat-panel-heading'}>
      {!sheet && <h3>{npc ? 'NPCs' : 'PJs'}</h3>}
      <div className="combat-secondary-controls">
        <IconButton ref={button} icon="add" label={title} onClick={() => onAdd(mode)} />
        {npc && <IconButton icon="clear" className="combat-button combat-button--danger"
          disabled={!entries.length} label="Limpar lista de NPCs" onClick={() => setConfirmClear(true)} />}
      </div>
    </div>
    {entries.length === 0 ? <p className="combat-empty">{npc ? 'Nenhum NPC cadastrado.' : 'Nenhum personagem cadastrado.'}</p> :
      <ul ref={sheet ? undefined : rosterList} className={'combat-list' + (sheet ? ' players-card-list' : '')} role="list">
        {entries.map(person => sheet
          ? <PlayerCard key={person.id} person={person} dispatch={dispatch} remove={() => remove(person.id)} />
          : <li key={person.id}><div>{person.name}{person.dead && <small className="combat-note">Morto</small>}</div>
            <IconButton icon="remove" className="combat-button combat-button--danger" label={'Remover ' + person.name} onClick={() => remove(person.id)} />
            <div className="combat-stat-fields">{(['initiative', 'hp', 'ca'] as const).map(stat =>
              <StatField key={stat} person={person} dispatch={dispatch} stat={stat} />)}</div>
          </li>)}
      </ul>}
    {confirmClear && <ConfirmDialog title="Limpar lista de NPCs?"
      message="Todos os NPCs serão removidos da lista e da ordem de iniciativa."
      confirmLabel="Remover NPCs" dismiss={() => setConfirmClear(false)}
      confirm={() => { focusAdd.current = true; dispatch({ type: 'clearNpcs' }); setConfirmClear(false) }} />}
  </section>
}
