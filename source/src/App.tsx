import { useEffect, useReducer, useState } from 'react'
import { Combat } from './combat/Combat'
import { Dialog } from './combat/Dialogs'
import { Roster, type AddMode } from './combat/Roster'
import { encounterReducer, initialEncounter } from './combat/model'

const menu = [
  { id: 'ficha', label: 'Jogadores', tile: 'sheet', icon: 'sheet' },
  { id: 'combate', label: 'Combate', tile: 'combat', icon: 'swords' },
  { id: 'caldeirao-da-tasha', label: 'Caldeirão da Tasha', tile: 'tasha', icon: 'cauldron' },
  { id: 'configuracao', label: 'Configuração', tile: 'settings', icon: 'gear' },
]
const routes = new Set(['inicio', 'erro', ...menu.map(item => item.id)])
function readRoute() {
  try {
    const id = decodeURIComponent(window.location.hash.slice(1)) || 'inicio'
    if (routes.has(id)) return id
  } catch { /* Fragmento inválido segue para a página de rota desconhecida. */ }
  return 'pagina-nao-encontrada'
}

function Back() {
  return <a className="back" href="#inicio" aria-label="Voltar ao início"><span className="symbol symbol--back" aria-hidden="true" /></a>
}

function Header({ title }: { title: string }) {
  return <header className="combat-header"><Back /><h1>{title}</h1></header>
}

function App() {
  const [route, setRoute] = useState(readRoute)
  const [modal, setModal] = useState<AddMode | 'delay' | null>(null)
  const [state, dispatch] = useReducer(encounterReducer, initialEncounter)
  useEffect(() => {
    function navigate() {
      setModal(null)
      setRoute(readRoute())
    }
    window.addEventListener('hashchange', navigate)
    return () => window.removeEventListener('hashchange', navigate)
  }, [])
  useEffect(() => { document.getElementById(route)?.focus() }, [route])

  const byId = new Map(state.participants.map(person => [person.id, person]))
  const ordered = state.order.map(id => byId.get(id)!)
  const dialog = modal && <Dialog mode={modal} destinations={ordered.slice(state.turn + 1)} dispatch={dispatch} dismiss={() => setModal(null)} />
  const maintenance = route === 'configuracao' || route === 'caldeirao-da-tasha'
  const error = route === 'erro'
  return <main>
    {route === 'inicio' && <nav className="menu" id="inicio" aria-label="Menu principal" tabIndex={-1}>
      {menu.map(item => <a key={item.id} className={'tile tile--' + item.tile} href={'#' + item.id}>
        <span className="icon" aria-hidden="true"><span className={'symbol symbol--' + item.icon} /></span>
        {item.label}
      </a>)}
    </nav>}
    {route === 'ficha' && <section className="page page--management page--players is-active" id="ficha" aria-label="Jogadores" tabIndex={-1}>
      <Header title="Jogadores" />
      <div className="combat-panel"><Roster mode="sheet" participants={state.participants} dispatch={dispatch} onAdd={setModal} /></div>
      {dialog}
    </section>}
    <section hidden={route !== 'combate'} className={'page page--management page--combat' + (route === 'combate' ? ' is-active' : '')}
      id="combate" aria-label="Gerenciamento de Combate" tabIndex={-1}>
      <Header title="Gerenciamento de Combate" />
      <Combat state={state} ordered={ordered} dispatch={dispatch} open={setModal} />
      {route === 'combate' && dialog}
    </section>
    {maintenance && <section className="page page--construction is-active" id={route} tabIndex={-1} aria-labelledby="maintenance-title">
      <span className="icon construction-emblem" aria-hidden="true"><span className="symbol symbol--warning" /></span>
      <h1 id="maintenance-title">Em manutenção</h1>
      <p className="construction-message"><strong>Cuidado! Engenhoca instável!</strong><br />
        Estamos estabilizando nossas últimas criações, por favor volte mais tarde.<br />Atenciosamente, G.A.C</p>
      <p className="accident-counter"><strong className="accident-count">[N]</strong> Dias sem acidentes</p>
      <Back />
    </section>}
    {(error || route === 'pagina-nao-encontrada') && <section className={'page page--feedback is-active' + (error ? ' page--error' : '')}
      id={route} tabIndex={-1} aria-labelledby="feedback-title">
      <span className={'symbol symbol--' + (error ? 'ancient-eye' : 'portal')} aria-hidden="true" />
      <h1 id="feedback-title">{error ? 'Erro' : 'Página não encontrada'}</h1>
      <p className="feedback-message">{error
        ? 'Essa não! Parece que sua ação despertou um mal antigo. Informe imediatamente um dos nossos Magos Carmesins!'
        : 'Parece que você entrou em um portal instável e veio parar no grande vazio. Recomendo voltar antes que seja esquecido!'}</p>
      <Back />
    </section>}
  </main>
}

export default App
