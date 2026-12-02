import { useEffect, useReducer, useRef, useState } from 'react'
import { Outlet, useLocation } from 'react-router'
import type { ClockState } from './combat/Clock'
import { encounterReducer, initialEncounter, type Dispatch, type Encounter } from './combat/model'

export type SessionContext = {
  state: Encounter
  dispatch: Dispatch
  clock: ClockState
  setClock: (next: ClockState) => void
}

export default function App() {
  const [state, dispatch] = useReducer(encounterReducer, initialEncounter)
  const [clock, setClock] = useState<ClockState>({ elapsed: 0, start: null })
  const { pathname } = useLocation()
  const main = useRef<HTMLElement>(null)
  const previousPath = useRef(pathname)
  useEffect(() => {
    if (previousPath.current === pathname) return
    previousPath.current = pathname
    main.current?.focus()
  }, [pathname])
  return <main ref={main} tabIndex={-1}>
    <Outlet context={{ state, dispatch, clock, setClock } satisfies SessionContext} />
  </main>
}
