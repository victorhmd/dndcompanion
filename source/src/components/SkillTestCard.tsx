import { useState } from 'react'

type TurnStatus = 'waiting' | 'active' | 'finished'

const statusLabels: Record<TurnStatus, string> = {
  waiting: 'Aguardando início',
  active: 'Turno em andamento',
  finished: 'Turno encerrado',
}

const nextStatus: Record<TurnStatus, TurnStatus> = {
  waiting: 'active',
  active: 'finished',
  finished: 'waiting',
}

export function SkillTestCard() {
  const [status, setStatus] = useState<TurnStatus>('waiting')
  const [round, setRound] = useState(1)

  const handleAdvance = () => {
    setStatus((currentStatus) => nextStatus[currentStatus])
    setRound((currentRound) => currentRound + 1)
  }

  const handleReset = () => {
    setStatus('waiting')
    setRound(1)
  }

  return (
    <section className="skill-card" aria-labelledby="skill-card-title">
      <div className="skill-card__heading">
        <div>
          <p className="skill-card__kicker">Componente de teste</p>
          <h2 id="skill-card-title">Controle de turno</h2>
        </div>
        <span className={`status-badge status-badge--${status}`}>
          {statusLabels[status]}
        </span>
      </div>

      <dl className="skill-card__summary" aria-label="Resumo do turno">
        <div>
          <dt>Rodada</dt>
          <dd>{round}</dd>
        </div>
        <div>
          <dt>Próxima ação</dt>
          <dd>{status === 'finished' ? 'Reiniciar' : 'Avançar turno'}</dd>
        </div>
      </dl>

      <label className="skill-card__field" htmlFor="turn-status">
        Status do turno
        <select
          id="turn-status"
          value={status}
          onChange={(event) => setStatus(event.target.value as TurnStatus)}
        >
          {Object.entries(statusLabels).map(([value, label]) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </select>
      </label>

      <div className="skill-card__actions">
        <button type="button" onClick={handleAdvance}>
          Avançar turno
        </button>
        <button type="button" className="button-secondary" onClick={handleReset}>
          Reiniciar
        </button>
      </div>

      <p className="skill-card__feedback" role="status" aria-live="polite">
        {status === 'active'
          ? 'O jogador atual pode realizar uma ação.'
          : status === 'finished'
            ? 'A rodada terminou. Reinicie para testar novamente.'
            : 'Pronto para iniciar o turno.'}
      </p>
    </section>
  )
}
