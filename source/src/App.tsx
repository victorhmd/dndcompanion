import { SkillTestCard } from './components/SkillTestCard'
import './components/SkillTestCard.css'

function App() {
  return (
    <main className="app-shell">
      <header className="app-header">
        <p className="eyebrow">D&amp;D Companion</p>
        <h1>Teste de componente React</h1>
        <p>
          Um componente pequeno para validar estado local, acessibilidade e
          comportamento responsivo.
        </p>
      </header>

      <SkillTestCard />
    </main>
  )
}

export default App
