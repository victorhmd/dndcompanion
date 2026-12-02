import { useLayoutEffect, useRef, type FormEvent } from 'react'
import type { Dispatch, Participant } from './model'
import type { AddMode } from './Roster'
import { IconButton } from './IconButton'

export function Dialog({ mode, destinations, dispatch, dismiss }: {
  mode: AddMode | 'delay'; destinations: Participant[]; dispatch: Dispatch; dismiss: () => void
}) {
  const ref = useRef<HTMLDialogElement>(null)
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
      dispatch({ type: 'delay', after: Number(data.get('destination')) })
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
  return <dialog ref={ref} className="combat-dialog" aria-labelledby="dialog-title"
    onCancel={event => { event.preventDefault(); dismiss() }}>
    <form onSubmit={submit}><h2 id="dialog-title">{title}</h2>
      {delay ? <label><span>Agir depois de<span className="combat-required-mark" aria-hidden="true" /></span>
        <select name="destination" className="combat-field" required autoFocus>
          {destinations.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
        </select></label> : <>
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
        {delay ? <button className="combat-button combat-button--primary">Confirmar</button>
          : <IconButton type="submit" icon="add" label={title} className="combat-button combat-button--primary" />}
      </div>
    </form>
  </dialog>
}
