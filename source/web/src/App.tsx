import { useEffect, useRef, useState } from 'react'
import { Outlet, useLocation } from 'react-router'
import type { ClockState } from './combat/Clock'
import { encounterReducer, type Dispatch, type Encounter } from './combat/model'
import { loadSession, saveSession } from './sessionStorage'

export type SessionContext = {
  state: Encounter
  dispatch: Dispatch
  clock: ClockState
  setClock: (next: ClockState) => void
  canUndo: boolean
  undo: () => void
}

export default function App() {
  const [session, setSession] = useState(loadSession)
  const current = useRef(session)
  const [previous, setPrevious] = useState<typeof session | null>(null)
  const [saveFailed, setSaveFailed] = useState(false)
  function apply(next: typeof session) {
    current.current = next
    setSession(next)
    setSaveFailed(!saveSession(next))
  }
  function update(next: typeof session) {
    if (JSON.stringify(next) === JSON.stringify(current.current)) return
    setPrevious(current.current)
    apply(next)
  }
  function undo() {
    if (!previous) return
    apply(previous)
    setPrevious(null)
  }
  const dispatch: Dispatch = action => update({
    encounter: encounterReducer(current.current.encounter, action),
    clock: action.type === 'newCombat' ? { elapsed: 0, start: null } : current.current.clock,
  })
  const setClock = (clock: ClockState) => update({ ...current.current, clock })
  const { pathname } = useLocation()
  const main = useRef<HTMLElement>(null)
  const previousPath = useRef(pathname)
  useEffect(() => {
    if (previousPath.current === pathname) return
    previousPath.current = pathname
    main.current?.focus()
  }, [pathname])
  return <main ref={main} tabIndex={-1}>
    {saveFailed && <p role="alert">Não foi possível salvar neste navegador. Ao fechar a página, as últimas alterações poderão ser perdidas.</p>}
    <Outlet context={{ state: session.encounter, dispatch, clock: session.clock, setClock, canUndo: previous !== null, undo } satisfies SessionContext} />
  </main>
}
