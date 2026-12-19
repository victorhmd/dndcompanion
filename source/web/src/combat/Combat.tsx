import type { ReactNode } from 'react'
import { IconButton } from './IconButton'
import { useListLimit } from './useListLimit'
import { OrderRow, Roster, type AddMode } from './Roster'
import { formatTime, type Dispatch, type Encounter, type Participant } from './model'

export function Combat({ state, ordered, dispatch, open, clock }: {
  clock: ReactNode
  state: Encounter; ordered: Participant[]; dispatch: Dispatch; open: (mode: AddMode | 'delay') => void
}) {
  const { participants, turn, round } = state
  const orderList = useListLimit<HTMLOListElement>(6)
  const running = round > 0 && ordered.length > 0
  const current = running ? ordered[turn] : undefined
  const next = running ? ordered[(turn + 1) % ordered.length] : undefined
  const phase = running ? 'Em combate' : round ? 'Encerrado' : 'Preparação'
  return (
    <div className="combat-layout">
      <div className="combat-primary">
        <section className="combat-panel combat-status" aria-labelledby="combat-status-title">
          <div className="combat-panel-heading">
            <h2 id="combat-status-title">Estado do combate</h2>
            <span className="combat-phase" id="combat-phase">{phase}</span>
          </div>
          <div className="combat-metrics">
            <dl><dt>Rodada</dt><dd id="combat-round">{round || '—'}</dd></dl>
            <dl><dt>Tempo no jogo</dt><dd id="combat-game-time">{formatTime(Math.max(0, round - 1) * 6)}</dd></dl>
          </div>
          <div className="combat-turns" aria-live="polite" aria-atomic="true">
            <dl><dt>Turno atual</dt><dd id="combat-current">{current?.name ?? (round ? 'Combate encerrado' : 'Aguardando início')}</dd></dl>
            <dl><dt>Próximo turno</dt><dd id="combat-next">{next?.name ?? '—'}</dd></dl>
          </div>
        </section>

        <div className="combat-controls" role="group" aria-label="Controles de combate">
          {running ? <>
            <button className="combat-button combat-button--primary" id="combat-action" type="button" onClick={() => dispatch({ type: 'advance' })}>Avançar turno</button>
            <button className="combat-button" id="combat-delay" type="button" disabled={turn >= ordered.length - 1} onClick={() => open('delay')}>Adiar turno</button>
            <button className="combat-button combat-button--danger" id="combat-death" type="button" onClick={() => dispatch({ type: 'death' })}>Registrar morte</button>
            <div className="combat-secondary-controls combat-final-controls">
              <button className="combat-button" id="combat-restart" type="button" onClick={() => dispatch({ type: 'start' })}>Reiniciar</button>
              <button className="combat-button combat-button--danger" type="button" onClick={() => dispatch({ type: 'end' })}>Encerrar</button>
            </div>
          </> : <IconButton className="combat-button combat-button--primary" id="combat-action" icon={round ? 'reset' : 'play'}
            label={round ? 'Reiniciar combate' : 'Iniciar combate'} disabled={!participants.length} onClick={() => dispatch({ type: 'start' })} />}
        </div>

        <section className="combat-panel" aria-labelledby="combat-order-title">
          <div className="combat-panel-heading">
            <h2 id="combat-order-title">Ordem de iniciativa</h2>
            <button className="combat-button" id="combat-update" type="button" hidden={round > 0} disabled={!participants.length} onClick={() => dispatch({ type: 'sort' })}>Atualizar ordem</button>
          </div>
          <p className="combat-empty" id="combat-order-empty" hidden={!!ordered.length}>{round ? 'Nenhum participante na ordem ativa.' : 'Adicione participantes para montar a ordem de iniciativa.'}</p>
          <ol ref={orderList} className="combat-list combat-order" id="combat-order" role="list" hidden={!ordered.length}>
            {ordered.map((person, index) => <OrderRow key={person.id} person={person} dispatch={dispatch} index={index} active={running && index === turn} />)}
          </ol>
        </section>
      </div>

      <div className="combat-side">
        {clock}

        <section className="combat-panel combat-participants" aria-labelledby="combat-participants-title">
          <h2 id="combat-participants-title">Participantes</h2>
          <Roster mode="players" participants={participants} dispatch={dispatch} onAdd={open} />
          <Roster mode="npcs" participants={participants} dispatch={dispatch} onAdd={open} />
        </section>
      </div>
    </div>
  )
}
