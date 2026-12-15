import { CalendarDays, ChartColumn, Ellipsis, Flame, Home, NotebookPen, PencilLine, Route, Settings, Timer, X } from 'lucide-react'
import { diffDias, hojeISO } from '../lib/datas'
import { sequenciaDias, useBlocos, useConfig } from '../lib/useDados'
import { useUI, type Pagina } from '../store/ui'

type Item = { id: Pagina; rotulo: string; curto: string; Icone: typeof Timer }

const PRINCIPAIS: Item[] = [
  { id: 'inicio', rotulo: 'Início', curto: 'Início', Icone: Home },
  { id: 'calendario', rotulo: 'Meu planejamento', curto: 'Agenda', Icone: CalendarDays },
  { id: 'trilha', rotulo: 'Minha trilha', curto: 'Trilha', Icone: Route },
  { id: 'pomodoro', rotulo: 'Foco (Pomodoro)', curto: 'Foco', Icone: Timer },
]
const SECUNDARIOS: Item[] = [
  { id: 'questoes', rotulo: 'Questões', curto: 'Questões', Icone: PencilLine },
  { id: 'redacao', rotulo: 'Redação', curto: 'Redação', Icone: NotebookPen },
  { id: 'desempenho', rotulo: 'Desempenho', curto: 'Desempenho', Icone: ChartColumn },
  { id: 'config', rotulo: 'Ajustes', curto: 'Ajustes', Icone: Settings },
]

/** Contagem regressiva e sequência de dias. */
export function Contagem({ compacta = false }: { compacta?: boolean }) {
  const config = useConfig()
  const blocos = useBlocos()
  const faltam = diffDias(config.dataProva, hojeISO())
  const seq = sequenciaDias(blocos)
  const texto = faltam > 1 ? `${faltam} dias para a prova` : faltam === 1 ? 'A prova é amanhã' : faltam === 0 ? 'Hoje é dia de prova' : 'Prova realizada'
  if (compacta) {
    return (
      <span className="text-xs text-cinza whitespace-nowrap">
        {faltam > 0 ? <><b className="text-tinta">{faltam}</b> dias</> : texto}
        {seq > 0 && <span className="ml-2 inline-flex items-center gap-0.5"><Flame size={12} className="text-mel" /> {seq}</span>}
      </span>
    )
  }
  return (
    <div className="flex flex-col gap-1 text-sm">
      <span className="text-cinza">{texto}</span>
      <span className="text-xs text-cinza flex items-center gap-1">
        <Flame size={13} className="text-mel" /> {seq} dia{seq === 1 ? '' : 's'} seguido{seq === 1 ? '' : 's'}
      </span>
    </div>
  )
}

export function BarraLateral() {
  const { pagina, irPara } = useUI()
  const item = ({ id, rotulo, Icone }: Item) => {
    const ativo = pagina === id
    return (
      <li key={id}>
        <button
          onClick={() => irPara(id)}
          aria-current={ativo ? 'page' : undefined}
          className={`w-full flex items-center gap-3 px-3 min-h-[40px] rounded-lg text-sm transition-colors ${
            ativo ? 'bg-lavanda-100 text-lavanda-700 font-bold' : 'text-cinza hover:text-tinta hover:bg-lavanda-50'
          }`}
        >
          <Icone size={18} strokeWidth={1.8} /> {rotulo}
        </button>
      </li>
    )
  }
  return (
    <aside className="hidden lg:flex fixed inset-y-0 left-0 w-60 flex-col gap-8 border-r border-linha bg-superficie px-4 py-6">
      <div className="px-3">
        <p className="titulo text-xl text-tinta">Biscoito Estuda</p>
        <p className="text-xs text-cinza">SEDUC-MA · Professora de Biologia</p>
      </div>
      <nav aria-label="Seções" className="flex flex-col gap-6">
        <ul className="flex flex-col gap-0.5">{PRINCIPAIS.map(item)}</ul>
        <div>
          <p className="rotulo px-3 mb-1">Acompanhamento</p>
          <ul className="flex flex-col gap-0.5">{SECUNDARIOS.map(item)}</ul>
        </div>
      </nav>
      <div className="mt-auto px-3 pt-4 border-t border-linha">
        <Contagem />
      </div>
    </aside>
  )
}

export function BarraInferior() {
  const { pagina, irPara, menuAberto, abrirMenu } = useUI()
  const emMais = SECUNDARIOS.some((i) => i.id === pagina)
  return (
    <>
      <nav aria-label="Seções" className="lg:hidden fixed bottom-0 inset-x-0 z-30 bg-superficie/95 backdrop-blur border-t border-linha pb-[env(safe-area-inset-bottom)]">
        <ul className="flex justify-around max-w-xl mx-auto">
          {PRINCIPAIS.map(({ id, curto, Icone }) => {
            const ativo = pagina === id
            return (
              <li key={id}>
                <button
                  onClick={() => irPara(id)}
                  aria-current={ativo ? 'page' : undefined}
                  className={`flex flex-col items-center justify-center gap-0.5 min-w-[60px] min-h-[54px] text-[11px] ${ativo ? 'text-lavanda-700 font-bold' : 'text-cinza'}`}
                >
                  <Icone size={21} strokeWidth={ativo ? 2.1 : 1.7} />
                  {curto}
                </button>
              </li>
            )
          })}
          <li>
            <button
              onClick={() => abrirMenu(!menuAberto)}
              aria-expanded={menuAberto}
              aria-haspopup="menu"
              className={`flex flex-col items-center justify-center gap-0.5 min-w-[60px] min-h-[54px] text-[11px] ${emMais || menuAberto ? 'text-lavanda-700 font-bold' : 'text-cinza'}`}
            >
              <Ellipsis size={21} strokeWidth={1.8} />
              Mais
            </button>
          </li>
        </ul>
      </nav>
      {menuAberto && (
        <div className="lg:hidden fixed inset-0 z-20 bg-tinta/20" onClick={() => abrirMenu(false)}>
          <div
            role="menu"
            className="absolute bottom-[calc(54px+env(safe-area-inset-bottom))] inset-x-0 bg-superficie rounded-t-2xl border-t border-linha p-4 pb-5"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between mb-2 px-1">
              <span className="rotulo">Acompanhamento</span>
              <button className="p-2 -m-2 text-cinza" onClick={() => abrirMenu(false)} aria-label="Fechar menu"><X size={18} /></button>
            </div>
            <ul className="grid grid-cols-2 gap-2">
              {SECUNDARIOS.map(({ id, rotulo, Icone }) => (
                <li key={id}>
                  <button
                    role="menuitem"
                    onClick={() => irPara(id)}
                    className={`w-full flex items-center gap-2 px-3 min-h-[48px] rounded-xl border text-sm ${pagina === id ? 'border-lavanda-300 bg-lavanda-50 text-lavanda-700 font-bold' : 'border-linha text-tinta'}`}
                  >
                    <Icone size={18} strokeWidth={1.8} /> {rotulo}
                  </button>
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}
    </>
  )
}
