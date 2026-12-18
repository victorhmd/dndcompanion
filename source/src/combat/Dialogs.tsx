import { useLayoutEffect, useRef, useState, type FormEvent, type PointerEvent } from 'react'
import type { Dispatch, Participant } from './model'
import type { AddMode } from './Roster'
import { IconButton } from './IconButton'

export function ConfirmDialog({ title, message, confirmLabel, confirm, dismiss }: {
  title: string; message: string; confirmLabel: string; confirm: () => void; dismiss: () => void
}) {
  const ref = useRef<HTMLDialogElement>(null)
  useLayoutEffect(() => {
    const dialog = ref.current!
    dialog.showModal()
    return () => dialog.close()
  }, [])
  return <dialog ref={ref} className="combat-dialog combat-dialog--confirm" aria-labelledby="confirm-title" aria-describedby="confirm-message"
    onCancel={event => { event.preventDefault(); dismiss() }}>
    <div className="combat-confirm">
      <h2 id="confirm-title">{title}</h2>
      <p id="confirm-message">{message}</p>
      <div className="combat-dialog-actions">
        <button type="button" className="combat-button confirm-button" autoFocus onClick={dismiss}>Cancelar</button>
        <button type="button" className="combat-button confirm-button confirm-button--solid" onClick={confirm}>{confirmLabel}</button>
      </div>
    </div>
  </dialog>
}

export function Dialog({ mode, current, destinations, dispatch, dismiss }: {
  mode: AddMode | 'delay'; current?: Participant; destinations: Participant[]; dispatch: Dispatch; dismiss: () => void
}) {
  const ref = useRef<HTMLDialogElement>(null)
  const [position, setPosition] = useState(0)
  const [dragging, setDragging] = useState(false)
  const [dragPosition, setDragPosition] = useState<number | null>(null)
  const dragPositionRef = useRef<number | null>(null)
  useLayoutEffect(() => {
    const dialog = ref.current!
    dialog.showModal()
    return () => dialog.close()
  }, [])
  const delay = mode === 'delay'
  const title = { delay: 'Adiar turno', sheet: 'Adicionar jogador', players: 'Adicionar personagem', npcs: 'Adicionar NPC' }[mode]
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = event.currentTarget
    const data = new FormData(form)
    if (delay) {
      if (!position || !destinations[position - 1]) return
      dispatch({ type: 'delay', after: destinations[position - 1].id })
    } else {
      const name = String(data.get('name')).trim()
      if (!name) {
        const input = form.elements.namedItem('name') as HTMLInputElement
        input.setCustomValidity('Informe o nome do participante.')
        input.reportValidity()
        return
      }
      dispatch({ type: 'add', participant: {
        name, group: mode === 'npcs' ? 'npcs' : 'players',
        initiative: mode === 'sheet' ? 1 : Number(data.get('initiative')),
        hp: data.get('hp') ? Number(data.get('hp')) : null,
        ca: data.get('ca') ? Number(data.get('ca')) : null,
      } })
    }
    dismiss()
  }
  function movePointer(event: PointerEvent<HTMLButtonElement>) {
    if (!event.currentTarget.hasPointerCapture(event.pointerId)) return
    const target = document.elementFromPoint(event.clientX, event.clientY)?.closest<HTMLElement>('[data-delay-index]')
    if (target) {
      const index = Number(target.dataset.delayIndex)
      const rect = target.getBoundingClientRect()
      const next = index + Number(event.clientY >= rect.top + rect.height / 2)
      dragPositionRef.current = next
      setDragPosition(next)
    }
  }
  const currentRow = <li className={'delay-current' + (dragging ? ' delay-current--dragging' : '')} key="current">
    <button type="button" className="delay-handle" aria-label={`Arrastar ${current?.name ?? 'turno atual'}`} autoFocus
      onPointerDown={event => { dragPositionRef.current = null; event.currentTarget.setPointerCapture(event.pointerId); setDragging(true) }}
      onPointerMove={movePointer}
      onPointerUp={event => { if (dragPositionRef.current !== null) setPosition(dragPositionRef.current); event.currentTarget.releasePointerCapture(event.pointerId); setDragging(false); setDragPosition(null) }}
      onPointerCancel={() => { setDragging(false); setDragPosition(null) }}
      onLostPointerCapture={() => { setDragging(false); setDragPosition(null) }}>⠿</button>
    <span><strong>{current?.name}</strong><small>Turno atual</small></span>
    <div className="delay-move">
      <button type="button" className="combat-button" aria-label="Mover turno para cima" disabled={position === 0} onClick={() => setPosition(position - 1)}>↑</button>
      <button type="button" className="combat-button" aria-label="Mover turno para baixo" disabled={position === destinations.length} onClick={() => setPosition(position + 1)}>↓</button>
    </div>
  </li>
  return <dialog ref={ref} className="combat-dialog" aria-labelledby="dialog-title"
    onCancel={event => { event.preventDefault(); dismiss() }}>
    <form onSubmit={submit}><h2 id="dialog-title">{title}</h2>
      {delay ? <>
        <p className="combat-note">Arraste o turno atual para a posição desejada ou use as setas.</p>
        <ol className="delay-list" aria-label="Nova ordem dos próximos turnos">
          {[
            ...destinations.slice(0, position).map((person, index) => <li key={person.id} data-delay-index={index} className={dragPosition === index || dragPosition === index + 1 ? 'delay-target' : ''}>{person.name}</li>),
            currentRow,
            ...destinations.slice(position).map((person, index) => <li key={person.id} data-delay-index={index + position} className={dragPosition === index + position || dragPosition === index + position + 1 ? 'delay-target' : ''}>{person.name}</li>),
          ]}
        </ol>
        <p className="combat-note" aria-live="polite">{position ? `Agir depois de ${destinations[position - 1].name}` : 'Escolha uma posição após outro participante.'}</p>
      </> : <>
        <label><span>Nome<span className="combat-required-mark" aria-hidden="true" /></span>
          <input name="name" className="combat-field" required autoFocus onChange={e => e.currentTarget.setCustomValidity('')} />
        </label>
        <div className="combat-stat-fields">
          {mode !== 'sheet' && <label><span>Iniciativa<span className="combat-required-mark" aria-hidden="true" /></span>
            <input name="initiative" className="combat-field" type="number" step="any" required /></label>}
          <label>HP<input name="hp" className="combat-field" type="number" /></label>
          <label>CA<input name="ca" className="combat-field" type="number" /></label>
        </div>
      </>}
      <div className="combat-dialog-actions">
        <button type="button" className="combat-button" onClick={dismiss}>Cancelar</button>
        {delay ? <button className="combat-button combat-button--primary" disabled={!position}>Confirmar</button>
          : <IconButton type="submit" icon="add" label={title} className="combat-button combat-button--primary" />}
      </div>
    </form>
  </dialog>
}
