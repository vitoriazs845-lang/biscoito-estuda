import { useEffect } from 'react'
import { X } from 'lucide-react'
import { BarraInferior, BarraLateral } from './components/Navegacao'
import { Mascote } from './components/Mascote'
import { inicializar, type ResultadoInicio } from './db/acoes'
import { db } from './db/db'
import { diaSemana, diffDias, hojeISO } from './lib/datas'
import { reprogramadosRecentes, sequenciaDias, useConfig } from './lib/useDados'
import { useUI } from './store/ui'
import { Inicio } from './pages/Inicio'
import { Calendario } from './pages/Calendario'
import { Trilha } from './pages/Trilha'
import { Pomodoro } from './pages/Pomodoro'
import { Questoes } from './pages/Questoes'
import { Redacao } from './pages/Redacao'
import { Ajustes } from './pages/Ajustes'
import { Desempenho } from './pages/Desempenho'

const PAGINAS = {
  inicio: Inicio,
  calendario: Calendario,
  trilha: Trilha,
  pomodoro: Pomodoro,
  questoes: Questoes,
  redacao: Redacao,
  desempenho: Desempenho,
  config: Ajustes,
}

/** Primeira fala ao abrir o app, conforme o momento. */
async function saudar(r: ResultadoInicio) {
  const { dizer } = useUI.getState()
  const falar = (fala: string, humor: 'feliz' | 'orgulhoso' | 'comemorando') => useUI.setState({ fala, humor })
  if (r.tipo === 'novo') return falar('Oi! Eu sou o Biscoito 🐶 Montei seu planejamento como uma trilha: do básico ao avançado, até o dia da prova. Bora começar?', 'comemorando')
  if (r.tipo === 'migrado')
    return falar('Novidade! Reorganizei seu planejamento como uma trilha de aprendizagem: cada matéria agora segue uma sequência, do básico ao avançado. Tudo o que você já fez continua aqui 🐾', 'orgulhoso')
  if (r.avisos[0]) useUI.getState().mostrarAviso(r.avisos[0])
  const blocos = await db.blocos.toArray()
  const config = await db.config.get('main')
  const hoje = hojeISO()
  if (reprogramadosRecentes(blocos, hoje) >= 3) return dizer('pendentes', 'preocupado')
  if (r.tipo === 'reorganizado') return dizer('reorganizei', 'feliz', { n: r.reprogramados })
  const faltam = config ? diffDias(config.dataProva, hoje) : 99
  const seq = sequenciaDias(blocos, hoje)
  const deHoje = blocos.filter((b) => b.data === hoje)
  if (faltam === 1) return dizer('vesperaProva', 'comemorando')
  if ([3, 7, 14, 30, 60, 100].includes(seq)) return dizer('sequencia', 'orgulhoso', { n: seq })
  if (faltam > 0 && faltam <= 14) return dizer('retaFinal', 'feliz', { n: faltam })
  if (config && diaSemana(hoje) === config.diaConsolidacao && deHoje.some((b) => b.consolidacao)) return dizer('consolidacao', 'estudando')
  if (deHoje.some((b) => b.tipo === 'revisao' && b.status === 'pendente') && Math.random() < 0.5) return dizer('revisao', 'estudando')
  if (Math.random() < 0.3) return dizer('curiosidades', 'feliz')
}

export default function App() {
  const { pagina, aviso, mostrarAviso, irPara } = useUI()
  const config = useConfig()
  const Pagina = PAGINAS[pagina]

  useEffect(() => {
    inicializar().then(saudar)
  }, [])

  const hoje = hojeISO()
  const lembrarBackup =
    diffDias(hoje, config.inicio) >= 7 && (!config.ultimoBackup || diffDias(hoje, config.ultimoBackup) >= 7) && pagina !== 'config'

  return (
    <div className="min-h-dvh">
      <BarraLateral />
      <div className="lg:pl-60">
        <div className="max-w-5xl mx-auto w-full px-4 sm:px-6 lg:px-10 pt-4 lg:pt-7 pb-28 lg:pb-12 flex flex-col gap-6">
          <Mascote />
          {aviso && (
            <div className="flex gap-3 items-start border border-mel/50 bg-areia rounded-xl px-4 py-3" role="status">
              <p className="flex-1 text-sm">{aviso}</p>
              <button onClick={() => mostrarAviso(undefined)} aria-label="Fechar aviso" className="p-1 text-cinza"><X size={16} /></button>
            </div>
          )}
          {lembrarBackup && (
            <div className="flex gap-3 items-center flex-wrap border border-linha rounded-xl px-4 py-2.5 text-sm">
              <p className="flex-1 text-cinza">Já faz uma semana sem backup dos seus dados.</p>
              <button className="botao-texto" onClick={() => irPara('config')}>Fazer backup</button>
            </div>
          )}
          <main>
            <Pagina />
          </main>
        </div>
      </div>
      <BarraInferior />
    </div>
  )
}
