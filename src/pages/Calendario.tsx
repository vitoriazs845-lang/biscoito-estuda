import { useMemo, useState } from 'react'
import { addMonths, endOfMonth, endOfWeek, format, isSameMonth, parseISO, startOfMonth, startOfWeek } from 'date-fns'
import { ptBR } from 'date-fns/locale'
import { ChevronLeft, ChevronRight, GraduationCap, Moon, RefreshCw, Smartphone, Utensils } from 'lucide-react'
import { Atividade } from '../components/Atividade'
import { Biscoito } from '../components/Biscoito/Biscoito'
import { replanejar } from '../db/acoes'
import { AREAS } from '../data/trilha'
import { diaSemana, diasEntre, duracao as horas, hojeISO, iso, somaDias } from '../lib/datas'
import { etapaAtual } from '../lib/trilha'
import { useBlocos, useConfig, useProgresso } from '../lib/useDados'
import { useUI } from '../store/ui'
import type { Bloco, JanelaDia, TipoJanela } from '../types'

const maiuscula = (s: string) => s.charAt(0).toUpperCase() + s.slice(1)

type EstadoDia = 'vazio' | 'pendente' | 'atrasado' | 'concluido' | 'nao-realizado'

function estadoDia(l: Bloco[] | undefined, dia: string, hoje: string): EstadoDia {
  if (!l?.length) return 'vazio'
  const pend = l.filter((b) => b.status === 'pendente')
  if (pend.length) return dia < hoje ? 'atrasado' : 'pendente'
  return l.some((b) => b.status === 'feito') ? 'concluido' : 'nao-realizado'
}

const ICONE_JANELA: Record<TipoJanela, typeof Moon> = { redes: Smartphone, 'sem-tela': Moon, refeicao: Utensils }
const COR_JANELA: Record<TipoJanela, string> = { redes: 'text-ardosia-700', 'sem-tela': 'text-lavanda-700', refeicao: 'text-salvia-700' }

/** Faixa da rotina diária (redes, sem tela, almoço) entre as atividades do dia. */
function Janela({ j }: { j: JanelaDia }) {
  const Icone = ICONE_JANELA[j.tipo]
  return (
    <li className="flex items-center gap-3 py-2.5 text-sm text-cinza" aria-label={`${j.rotulo}, das ${j.inicio} às ${j.fim}`}>
      <Icone size={16} className={COR_JANELA[j.tipo]} aria-hidden />
      <span className="tabular-nums w-[88px] shrink-0 text-xs">{j.inicio}–{j.fim}</span>
      <span className="flex-1">{j.rotulo}</span>
    </li>
  )
}

const PONTO: Record<EstadoDia, string> = {
  vazio: '',
  pendente: 'bg-lavanda-300',
  atrasado: 'bg-alerta',
  concluido: 'bg-salvia-500',
  'nao-realizado': 'border border-cinza-claro',
}

export function Calendario() {
  const blocos = useBlocos()
  const config = useConfig()
  const progresso = useProgresso()
  const { diaSelecionado, dizer, mostrarAviso } = useUI()
  const hoje = hojeISO()
  const [sel, setSel] = useState(diaSelecionado ?? hoje)
  const [mes, setMes] = useState(() => startOfMonth(parseISO(diaSelecionado ?? hoje)))
  const [ocupado, setOcupado] = useState(false)

  const porDia = useMemo(() => {
    const m = new Map<string, Bloco[]>()
    for (const b of blocos) {
      if (!m.has(b.data)) m.set(b.data, [])
      m.get(b.data)!.push(b)
    }
    for (const l of m.values()) l.sort((a, b) => a.hora.localeCompare(b.hora) || a.ordem - b.ordem)
    return m
  }, [blocos])

  const dias = diasEntre(iso(startOfWeek(startOfMonth(mes))), somaDias(iso(endOfWeek(endOfMonth(mes))), 1))
  const deHoje = (porDia.get(hoje) ?? []).filter((b) => !b.reprogramado)
  const minHoje = deHoje.reduce((s, b) => s + b.duracaoMin, 0)
  const feitosHoje = deHoje.filter((b) => b.status === 'feito').length
  const doDia = porDia.get(sel) ?? []
  const janelasDoDia = sel >= hoje ? (config.janelas ?? []) : []
  // atividades e janelas da rotina, em ordem de horário (nas empatadas, a janela vem primeiro)
  const linhaDoDia = [
    ...janelasDoDia.map((j) => ({ hora: j.inicio, ordem: 0, janela: j, bloco: undefined as Bloco | undefined })),
    ...doDia.map((b) => ({ hora: b.hora, ordem: 1, janela: undefined as JanelaDia | undefined, bloco: b })),
  ].sort((a, b) => a.hora.localeCompare(b.hora) || a.ordem - b.ordem)
  const minSel = doDia.filter((b) => !b.reprogramado).reduce((s, b) => s + b.duracaoMin, 0)
  const pendentesAtrasados = blocos.filter((b) => b.status === 'pendente' && b.data < hoje).length

  const bio = AREAS[0]
  const etapa = etapaAtual(bio, progresso)
  const inicioFinal = somaDias(config.dataProva, -config.diasSimuladoFinal)
  const orientacao =
    hoje >= config.dataProva
      ? 'A prova chegou. Confie no caminho que você fez.'
      : hoje >= inicioFinal
        ? 'Reta final: simulados e revisão dos pontos mais fracos.'
        : diaSemana(hoje) === config.diaConsolidacao && deHoje.some((b) => b.consolidacao)
          ? 'Hoje é dia de consolidação: revisões e questões da semana, sem conteúdo novo.'
          : etapa
            ? `Biologia segue na Etapa ${etapa.numero} · ${etapa.titulo}.`
            : ''

  const reorganizar = async () => {
    setOcupado(true)
    const r = await replanejar()
    setOcupado(false)
    mostrarAviso(r.avisos[0])
    if (r.reprogramados) dizer('reorganizei', 'feliz', { n: r.reprogramados })
    else useUI.setState({ fala: 'Pronto! Recalculei tudo a partir de hoje, mantendo a ordem da trilha 🐾', humor: 'feliz' })
  }

  const escolher = (d: string) => {
    setSel(d)
    useUI.setState({ diaSelecionado: d })
    if (!isSameMonth(parseISO(d), mes)) setMes(startOfMonth(parseISO(d)))
  }

  return (
    <section className="flex flex-col gap-8">
      {/* cabeçalho */}
      <header className="flex flex-col sm:flex-row sm:items-end gap-4 justify-between">
        <div>
          <h1 className="text-3xl text-tinta">Meu planejamento</h1>
          <p className="text-sm text-cinza mt-1">{maiuscula(format(parseISO(hoje), "EEEE, d 'de' MMMM 'de' yyyy", { locale: ptBR }))}</p>
          {orientacao && <p className="text-sm text-ardosia-700 mt-2">{orientacao}</p>}
        </div>
        <div className="flex items-center gap-1 self-start sm:self-auto">
          <button className="p-2 rounded-full hover:bg-lavanda-50 text-cinza" onClick={() => setMes(addMonths(mes, -1))} aria-label="Mês anterior">
            <ChevronLeft size={20} />
          </button>
          <span className="titulo text-lg min-w-[150px] text-center" aria-live="polite">{maiuscula(format(mes, 'MMMM yyyy', { locale: ptBR }))}</span>
          <button className="p-2 rounded-full hover:bg-lavanda-50 text-cinza" onClick={() => setMes(addMonths(mes, 1))} aria-label="Próximo mês">
            <ChevronRight size={20} />
          </button>
          {(!isSameMonth(mes, parseISO(hoje)) || sel !== hoje) && (
            <button className="botao-texto ml-1" onClick={() => escolher(hoje)}>Hoje</button>
          )}
        </div>
      </header>

      {/* resumo do dia */}
      <dl className="flex items-stretch divide-x divide-linha border-y border-linha py-3 text-sm" aria-label="Resumo de hoje">
        {[
          { v: String(deHoje.length), r: deHoje.length === 1 ? 'atividade hoje' : 'atividades hoje' },
          { v: String(feitosHoje), r: feitosHoje === 1 ? 'concluída' : 'concluídas' },
          { v: minHoje ? horas(minHoje) : '—', r: 'previstas' },
        ].map((x) => (
          <div key={x.r} className="flex-1 px-3 first:pl-0 flex flex-col sm:flex-row sm:items-baseline sm:gap-2">
            <dt className="sr-only">{x.r}</dt>
            <dd className="titulo text-xl text-tinta tabular-nums">{x.v}</dd>
            <span className="text-xs text-cinza">{x.r}</span>
          </div>
        ))}
      </dl>

      {pendentesAtrasados > 0 && (
        <div className="flex flex-wrap items-center gap-3 text-sm border border-alerta/30 bg-alerta-50 rounded-xl px-4 py-2.5">
          <p className="flex-1 text-tinta">
            {pendentesAtrasados} atividade{pendentesAtrasados > 1 ? 's' : ''} de dias anteriores {pendentesAtrasados > 1 ? 'ficaram' : 'ficou'} pendente{pendentesAtrasados > 1 ? 's' : ''}.
          </p>
          <button className="botao-texto !text-alerta" onClick={reorganizar} disabled={ocupado}>
            <RefreshCw size={15} /> Reprogramar sem perder a sequência
          </button>
        </div>
      )}

      {/* calendário mensal */}
      <div>
        <div className="grid grid-cols-7 text-center rotulo !tracking-wider pb-2" aria-hidden>
          {['dom', 'seg', 'ter', 'qua', 'qui', 'sex', 'sáb'].map((d) => <span key={d}>{d}</span>)}
        </div>
        <div className="grid grid-cols-7 gap-y-1" role="grid" aria-label="Calendário do mês">
          {dias.map((d) => {
            const lista = porDia.get(d)
            const est = estadoDia(lista, d, hoje)
            const fora = !isSameMonth(parseISO(d), mes)
            const ehHoje = d === hoje
            const ehSel = d === sel
            const prova = d === config.dataProva
            const n = lista?.filter((b) => !b.reprogramado).length ?? 0
            const feitos = lista?.filter((b) => b.status === 'feito').length ?? 0
            return (
              <button
                key={d}
                role="gridcell"
                aria-selected={ehSel}
                aria-label={`${format(parseISO(d), "d 'de' MMMM", { locale: ptBR })}${prova ? ', dia da prova' : ''}: ${n ? `${n} atividade${n > 1 ? 's' : ''}, ${feitos} concluída${feitos === 1 ? '' : 's'}${est === 'atrasado' ? ', com pendências' : ''}` : 'sem programação'}`}
                onClick={() => escolher(d)}
                className={`h-14 sm:h-16 flex flex-col items-center justify-center gap-1.5 rounded-xl border transition-colors ${
                  ehSel ? 'border-lavanda-300 bg-lavanda-50' : 'border-transparent hover:bg-lavanda-50/60'
                } ${fora ? 'opacity-35' : ''}`}
              >
                <span
                  className={`w-8 h-8 grid place-items-center rounded-full text-sm tabular-nums ${
                    ehHoje ? 'bg-lavanda-700 text-white font-bold' : est === 'vazio' && !prova ? 'text-cinza-claro' : 'text-tinta'
                  }`}
                >
                  {Number(d.slice(8))}
                </span>
                {prova ? (
                  <GraduationCap size={13} className="text-lavanda-700" aria-hidden />
                ) : (
                  <span className={`w-1.5 h-1.5 rounded-full ${PONTO[est]}`} aria-hidden />
                )}
              </button>
            )
          })}
        </div>
        <ul className="flex flex-wrap gap-x-5 gap-y-1 mt-4 text-xs text-cinza" aria-label="Legenda">
          <li className="flex items-center gap-1.5"><span className="w-1.5 h-1.5 rounded-full bg-lavanda-300" /> programado</li>
          <li className="flex items-center gap-1.5"><span className="w-1.5 h-1.5 rounded-full bg-salvia-500" /> concluído</li>
          <li className="flex items-center gap-1.5"><span className="w-1.5 h-1.5 rounded-full bg-alerta" /> pendente de dia anterior</li>
          <li className="flex items-center gap-1.5"><GraduationCap size={12} className="text-lavanda-700" /> prova</li>
        </ul>
      </div>

      {/* detalhamento do dia selecionado */}
      <div className="border-t border-linha pt-6">
        <div className="flex items-baseline justify-between gap-3 flex-wrap">
          <h2 className="text-xl">{sel === hoje ? `Hoje, ${format(parseISO(sel), "d 'de' MMMM", { locale: ptBR })}` : maiuscula(format(parseISO(sel), "EEEE, d 'de' MMMM", { locale: ptBR }))}</h2>
          {doDia.length > 0 && <span className="text-sm text-cinza">{doDia.filter((b) => !b.reprogramado).length} atividades · {horas(minSel)}</span>}
        </div>
        {doDia.some((b) => b.consolidacao) && <p className="text-sm text-ardosia-700 mt-1">Dia de consolidação: sem conteúdo novo. Revise e pratique o que estudou na semana.</p>}
        {doDia.length ? (
          <ul className="divide-y divide-linha mt-2">
            {linhaDoDia.map((x) => (x.bloco ? <Atividade key={x.bloco.id} bloco={x.bloco} /> : <Janela key={x.janela!.id} j={x.janela!} />))}
          </ul>
        ) : (
          <div className="flex items-center gap-3 py-6 text-sm text-cinza">
            <Biscoito humor={sel === config.dataProva ? 'comemorando' : 'dormindo'} tamanho={56} />
            {sel === config.dataProva ? 'Dia da prova! Documento, caneta preta e confiança 💜' : sel < hoje ? 'Nada registrado neste dia.' : 'Dia livre, sem programação.'}
          </div>
        )}
        {!doDia.length && janelasDoDia.length > 0 && (
          <ul className="divide-y divide-linha border-t border-linha">
            {janelasDoDia.map((j) => <Janela key={j.id} j={j} />)}
          </ul>
        )}
        <div className="mt-4 pt-4 border-t border-linha flex flex-wrap items-center gap-2 justify-between">
          <p className="text-xs text-cinza max-w-md">
            O cronograma segue a ordem da trilha. Se algo ficar para trás, ele é reprogramado automaticamente a partir de hoje, sem pular etapas.
          </p>
          <button className="botao-texto" onClick={reorganizar} disabled={ocupado}>
            <RefreshCw size={15} /> Reorganizar a partir de hoje
          </button>
        </div>
      </div>
    </section>
  )
}
