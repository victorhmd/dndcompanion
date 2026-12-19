import { useEffect, useRef, useState } from 'react'
import { formatTime } from './model'
import { IconButton } from './IconButton'

export type ClockState = { elapsed: number; start: number | null }
const duration = 60_000

export function Clock({ state: { elapsed, start }, onChange }: {
  state: ClockState; onChange: (next: ClockState) => void
}) {
  const [now, setNow] = useState(Date.now)
  const panel = useRef<HTMLElement>(null)
  const [floating, setFloating] = useState(false)
  const startButton = useRef<HTMLButtonElement>(null)
  const pauseButton = useRef<HTMLButtonElement>(null)
  const spent = elapsed + (start === null ? 0 : Math.max(0, now - start))
  const remaining = Math.max(0, duration - spent)
  const running = start !== null && remaining > 0
  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => setFloating(!entry.isIntersecting))
    if (panel.current) observer.observe(panel.current)
    return () => observer.disconnect()
  }, [])
  useEffect(() => {
    if (!running) return
    const timer = window.setInterval(() => setNow(Date.now()), 200)
    return () => window.clearInterval(timer)
  }, [running])
  return <section ref={panel} className="combat-panel" aria-labelledby="clock-title">
    <h2 id="clock-title">Cronômetro do turno</h2><p className="combat-clock-note">Contagem regressiva de 1 minuto</p>
    <div className="combat-clock-slot">
    <div className={'combat-clock-row' + (floating ? ' is-floating' : '')}><span className="combat-clock" role="timer" aria-label="Tempo restante">{formatTime(Math.ceil(remaining / 1000))}</span>
      <div className="combat-secondary-controls combat-clock-controls" role="group" aria-label="Controles do cronômetro">
        <IconButton ref={startButton} icon="play" label="Iniciar cronômetro" disabled={running} onClick={() => {
          const timestamp = Date.now()
          onChange({ elapsed: remaining === 0 ? 0 : elapsed, start: timestamp })
          setNow(timestamp)
          requestAnimationFrame(() => pauseButton.current?.focus())
        }} />
        <IconButton ref={pauseButton} icon="pause" label="Pausar cronômetro" disabled={!running} onClick={() => {
          if (start === null) return
          onChange({ elapsed: Math.min(duration, elapsed + Math.max(0, Date.now() - start)), start: null })
          requestAnimationFrame(() => startButton.current?.focus())
        }} />
        <IconButton icon="reset" label="Restaurar 1 minuto" disabled={running || spent === 0} onClick={() => {
          onChange({ elapsed: 0, start: null })
          startButton.current?.focus()
        }} />
      </div>
    </div>
    </div>
  </section>
}
