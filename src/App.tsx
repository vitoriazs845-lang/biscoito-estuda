import { useEffect } from 'react'
import { X } from 'lucide-react'
import { Cabecalho, ContagemMobile } from './components/Cabecalho'
import { Navegacao } from './components/Navegacao'
import { inicializar } from './db/acoes'
import { diffDias, hojeISO } from './lib/datas'
import { useConfig } from './lib/useDados'
import { useUI } from './store/ui'
import { Calendario } from './pages/Calendario'
import { Edital } from './pages/Edital'
import { Pomodoro } from './pages/Pomodoro'
import { Questoes } from './pages/Questoes'
import { Redacao } from './pages/Redacao'
import { Ajustes } from './pages/Ajustes'
import { Desempenho } from './pages/Desempenho'

const PAGINAS = {
  calendario: Calendario,
  edital: Edital,
  pomodoro: Pomodoro,
  questoes: Questoes,
  redacao: Redacao,
  desempenho: Desempenho,
  config: Ajustes,
}

export default function App() {
  const { pagina, aviso, mostrarAviso, irPara } = useUI()
  const config = useConfig()
  const Pagina = PAGINAS[pagina]

  useEffect(() => {
    inicializar().then((novo) => {
      if (novo) useUI.setState({ fala: 'Oi! Eu sou o Biscoito 🐶 Já montei seu cronograma até a prova. Bora começar?', humor: 'comemorando' })
    })
  }, [])

  const hoje = hojeISO()
  const lembrarBackup =
    diffDias(hoje, config.inicio) >= 7 && (!config.ultimoBackup || diffDias(hoje, config.ultimoBackup) >= 7) && pagina !== 'config'

  return (
    <div className="min-h-dvh flex flex-col pb-20 sm:pb-6">
      <Cabecalho />
      <ContagemMobile />
      <Navegacao />
      <main className="max-w-6xl mx-auto w-full px-3 sm:px-4 pt-3 flex flex-col gap-3">
        {aviso && (
          <div className="cartao bg-manteiga/60 border-[#E8CF6A] px-4 py-3 flex gap-3 items-start" role="status">
            <p className="flex-1 text-sm">🐶 {aviso}</p>
            <button onClick={() => mostrarAviso(undefined)} aria-label="Fechar aviso" className="p-1"><X size={18} /></button>
          </div>
        )}
        {lembrarBackup && (
          <div className="cartao bg-ceu-100 px-4 py-3 flex gap-3 items-center flex-wrap">
            <p className="flex-1 text-sm">💾 Já faz uma semana sem backup. Que tal exportar agora?</p>
            <button className="botao botao-suave !bg-white" onClick={() => irPara('config')}>Ir para Ajustes</button>
          </div>
        )}
        <Pagina />
      </main>
    </div>
  )
}
