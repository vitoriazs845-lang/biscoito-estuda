import { CalendarHeart, ListChecks, Timer, PencilLine, NotebookPen, Settings, ChartColumn } from 'lucide-react'
import { useUI, type Pagina } from '../store/ui'

const ITENS: { id: Pagina; rotulo: string; curto: string; Icone: typeof Timer }[] = [
  { id: 'calendario', rotulo: 'Calendário', curto: 'Agenda', Icone: CalendarHeart },
  { id: 'edital', rotulo: 'Edital', curto: 'Edital', Icone: ListChecks },
  { id: 'pomodoro', rotulo: 'Pomodoro', curto: 'Timer', Icone: Timer },
  { id: 'questoes', rotulo: 'Questões', curto: 'Questões', Icone: PencilLine },
  { id: 'redacao', rotulo: 'Redação', curto: 'Redação', Icone: NotebookPen },
  { id: 'desempenho', rotulo: 'Desempenho', curto: 'Gráficos', Icone: ChartColumn },
  { id: 'config', rotulo: 'Ajustes', curto: 'Ajustes', Icone: Settings },
]

export function Navegacao() {
  const { pagina, irPara } = useUI()
  return (
    <nav
      aria-label="Seções"
      className="fixed bottom-0 inset-x-0 z-20 bg-white/95 backdrop-blur border-t-2 border-borda sm:static sm:bg-transparent sm:border-0 sm:backdrop-blur-none"
    >
      <ul className="flex justify-around sm:justify-start sm:gap-2 max-w-6xl mx-auto sm:px-4 pb-[env(safe-area-inset-bottom)]">
        {ITENS.map(({ id, rotulo, curto, Icone }) => {
          const ativo = pagina === id
          return (
            <li key={id}>
              <button
                onClick={() => irPara(id)}
                aria-current={ativo ? 'page' : undefined}
                className={`flex flex-col sm:flex-row items-center gap-0.5 sm:gap-2 min-w-[48px] min-h-[52px] sm:min-h-[44px] px-1 sm:px-3 lg:px-4 rounded-2xl sm:rounded-full text-[11px] sm:text-sm font-bold transition-colors ${
                  ativo ? 'text-ceu-700 sm:bg-ceu-300/60' : 'text-tinta-suave hover:text-tinta sm:hover:bg-ceu-100'
                }`}
              >
                <Icone size={22} strokeWidth={2.2} className={ativo ? 'sm:text-ceu-700' : ''} />
                <span className="sm:hidden">{curto}</span>
                <span className="hidden sm:inline">{rotulo}</span>
              </button>
            </li>
          )
        })}
      </ul>
    </nav>
  )
}
