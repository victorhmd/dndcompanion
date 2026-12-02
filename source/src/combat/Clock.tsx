import { useEffect, useRef, useState } from 'react'
import { formatTime } from './model'

export function Clock() {
  const [elapsed, setElapsed] = useState(0)
  const [start, setStart] = useState<number | null>(null)
  const [now, setNow] = useState(0)
  const startButton = useRef<HTMLButtonElement>(null)
  const pauseButton = useRef<HTMLButtonElement>(null)
  const running = start !== null
  useEffect(() => {
    if (!running) return
    pauseButton.current?.focus()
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
          setStart(timestamp)
          setNow(timestamp)
        }}>Iniciar</button>
        <button ref={pauseButton} className="combat-button" disabled={!running} onClick={() => {
          if (start === null) return
          setElapsed(elapsed + performance.now() - start)
          setStart(null)
          requestAnimationFrame(() => startButton.current?.focus())
        }}>Pausar</button>
        <button className="combat-button" disabled={running || !elapsed} onClick={() => {
          setElapsed(0)
          startButton.current?.focus()
        }}>Zerar</button>
      </div>
    </div>
  </section>
}
