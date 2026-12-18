import { useState, type ReactNode } from 'react'
import { Link, Navigate, useLocation, useOutletContext } from 'react-router'
import type { SessionContext } from './App'
import { Clock } from './combat/Clock'
import { IconButton } from './combat/IconButton'
import { Combat } from './combat/Combat'
import { ConfirmDialog, Dialog } from './combat/Dialogs'
import { Roster, type AddMode } from './combat/Roster'

const menu = [
  { id: 'ficha', label: 'Jogadores', tile: 'sheet', icon: 'sheet' },
  { id: 'combate', label: 'Combate', tile: 'combat', icon: 'swords' },
  { id: 'biblioteca-de-orion', label: 'Biblioteca de Órion', tile: 'library', icon: 'books' },
  { id: 'configuracao', label: 'Configuração', tile: 'settings', icon: 'gear' },
]

export function Home() {
  const { hash } = useLocation()
  if (hash) {
    // Os favoritos do protótipo usavam fragmentos como /#ficha.
    let id = hash.slice(1)
    try { id = decodeURIComponent(id) } catch { /* Fragmento inválido cai na rota 404. */ }
    if (id === 'caldeirao-da-tasha') id = 'biblioteca-de-orion'
    const known = menu.some(item => item.id === id) || id === 'erro'
    return <Navigate replace to={id === 'inicio' ? '/' : known ? '/' + id : '/pagina-nao-encontrada'} />
  }
  return <nav className="menu" aria-label="Menu principal">
    {menu.map(item => <Link key={item.id} className={'tile tile--' + item.tile} to={'/' + item.id}>
      <span className="icon" aria-hidden="true"><span className={'symbol symbol--' + item.icon} /></span>
      {item.label}
    </Link>)}
  </nav>
}

function Back() {
  return <Link className="back" to="/" aria-label="Voltar ao início"><span className="symbol symbol--back" aria-hidden="true" /></Link>
}

function Header({ title, children }: { title: string; children?: ReactNode }) {
  return <header className="combat-header"><Back /><h1>{title}</h1>{children}</header>
}

export function PlayersPage() {
  const { state, dispatch } = useOutletContext<SessionContext>()
  const [adding, setAdding] = useState(false)
  return <div className="page page--management page--players">
    <Header title="Jogadores" />
    <div className="combat-panel"><Roster mode="sheet" participants={state.participants} dispatch={dispatch} onAdd={() => setAdding(true)} /></div>
    {adding && <Dialog mode="sheet" destinations={[]} dispatch={dispatch} dismiss={() => setAdding(false)} />}
  </div>
}

export function CombatPage() {
  const { state, dispatch, clock, setClock, undo, canUndo } = useOutletContext<SessionContext>()
  const [modal, setModal] = useState<AddMode | 'delay' | 'newCombat' | null>(null)
  const byId = new Map(state.participants.map(person => [person.id, person]))
  const ordered = state.order.map(id => byId.get(id)!)
  return <div className="page page--management page--combat">
    <Header title="Gerenciamento de Combate">
      <IconButton icon="clear" label="Limpar tela e começar novo combate" onClick={() => setModal('newCombat')} />
    </Header>
    <IconButton icon="undo" label="Desfazer última ação" className="combat-button combat-undo" disabled={!canUndo} onClick={undo} />
    <Combat state={state} ordered={ordered} dispatch={dispatch} open={setModal} clock={<Clock state={clock} onChange={setClock} />} />
    {modal === 'newCombat' ? <ConfirmDialog title="Começar novo combate?"
      message="Os NPCs serão removidos e o cronômetro será zerado. Os jogadores serão mantidos."
      confirmLabel="Começar novo combate" dismiss={() => setModal(null)}
      confirm={() => { dispatch({ type: 'newCombat' }); setModal(null) }} />
      : modal && <Dialog mode={modal} current={ordered[state.turn]} destinations={ordered.slice(state.turn + 1)} dispatch={dispatch} dismiss={() => setModal(null)} />}
  </div>
}

export function MaintenancePage() {
  return <div className="page page--construction">
    <span className="icon construction-emblem" aria-hidden="true"><span className="symbol symbol--warning" /></span>
    <h1>Em manutenção</h1>
    <p className="construction-message"><strong>Cuidado! Engenhoca instável!</strong><br />
      Estamos estabilizando nossas últimas criações, por favor volte mais tarde.<br />Atenciosamente, G.A.C</p>
    <p className="accident-counter"><strong className="accident-count">[N]</strong> Dias sem acidentes</p>
    <Back />
  </div>
}

export function FeedbackPage({ error = false }: { error?: boolean }) {
  return <div className={'page page--feedback' + (error ? ' page--error' : '')}>
    <span className={'symbol symbol--' + (error ? 'ancient-eye' : 'portal')} aria-hidden="true" />
    <h1>{error ? 'Erro' : 'Página não encontrada'}</h1>
    <p className="feedback-message">{error
      ? 'Essa não! Parece que sua ação despertou um mal antigo. Informe imediatamente um dos nossos Magos Carmesins!'
      : 'Parece que você entrou em um portal instável e veio parar no grande vazio. Recomendo voltar antes que seja esquecido!'}</p>
    <Back />
  </div>
}
