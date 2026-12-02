import { useEffect, useRef, useState } from 'react'
import { formatTime } from './model'

export type ClockState = { elapsed: number; start: number | null }

export function Clock({ state: { elapsed, start }, onChange }: {
  state: ClockState; onChange: (next: ClockState) => void
}) {
  const [now, setNow] = useState(() => performance.now())
  const startButton = useRef<HTMLButtonElement>(null)
  const pauseButton = useRef<HTMLButtonElement>(null)
  const running = start !== null
  useEffect(() => {
    if (!running) return
    const timer = window.setInterval(() => setNow(performance.now()), 200)
    return () => window.clearInterval(timer)
  }, [running])
  const time = elapsed + (start === null ? 0 : now - start)
  return <section className="combat-panel" aria-labelledby="clock-title">
    <h2 id="clock-title">Cronômetro do turno</h2><p className="combat-clock-note">Tempo real</p>
    <div className="combat-clock-row"><span className="combat-clock">{formatTime(Math.floor(time / 1000))}</span>
      <div className="combat-secondary-controls combat-clock-controls" role="group" aria-label="Controles do cronômetro">
        <button ref={startButton} className="combat-button" disabled={running} onClick={() => {
          const timestamp = performance.now()
          onChange({ elapsed, start: timestamp })
          setNow(timestamp)
          requestAnimationFrame(() => pauseButton.current?.focus())
        }}>Iniciar</button>
        <button ref={pauseButton} className="combat-button" disabled={!running} onClick={() => {
          if (start === null) return
          onChange({ elapsed: elapsed + performance.now() - start, start: null })
          requestAnimationFrame(() => startButton.current?.focus())
        }}>Pausar</button>
        <button className="combat-button" disabled={running || !elapsed} onClick={() => {
          onChange({ elapsed: 0, start: null })
          startButton.current?.focus()
        }}>Zerar</button>
      </div>
    </div>
  </section>
}
