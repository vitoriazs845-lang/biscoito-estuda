import { useEffect, useMemo, useState } from 'react'
import { Check, ChevronDown, CircleAlert, Search, Star } from 'lucide-react'
import { AREAS, ETAPAS, SEQUENCIA, topicosDaEtapa, type Area, type Etapa } from '../data/trilha'
import { definirDominio, marcarTopico, replanejar } from '../db/acoes'
import { edital, TOPICOS } from '../lib/edital'
import { temDificuldade } from '../lib/revisoes'
import { acertoPorTopico, estadoEtapa, etapaAtual, prerequisitosPendentes, resumoEtapa, type AcertoTopico, type EstadoEtapa } from '../lib/trilha'
import { useProgresso, useQuestoes } from '../lib/useDados'
import { useUI } from '../store/ui'
import type { ProgressoTopico } from '../types'

type Filtro = 'todos' | 'nao' | 'estudados' | 'fracos'
const FILTROS: { id: Filtro; rotulo: string }[] = [
  { id: 'todos', rotulo: 'Todos' },
  { id: 'nao', rotulo: 'Pendentes' },
  { id: 'estudados', rotulo: 'Concluídos' },
  { id: 'fracos', rotulo: 'Com dificuldade' },
]
const ESTADO: Record<EstadoEtapa, string> = {
  concluida: 'Concluída',
  atual: 'Você está aqui',
  iniciada: 'Iniciada',
  futura: 'A seguir',
  'fora-do-edital': 'Sem tópicos no edital',
}
const pct = (v: number | null) => (v === null ? '—' : `${Math.round(v)}%`)

export function Trilha() {
  const progresso = useProgresso()
  const questoes = useQuestoes()
  const { topicoSelecionado } = useUI()
  const acerto = useMemo(() => acertoPorTopico(questoes), [questoes])
  const [areaId, setAreaId] = useState(() => localStorage.getItem('trilha-area') ?? 'biologia')
  const [filtro, setFiltro] = useState<Filtro>('todos')
  const [busca, setBusca] = useState('')
  const area = AREAS.find((a) => a.id === areaId) ?? AREAS[0]
  const atual = etapaAtual(area, progresso)
  const [abertas, setAbertas] = useState<Set<string>>(new Set())

  useEffect(() => {
    localStorage.setItem('trilha-area', area.id)
    setAbertas(new Set(atual ? [atual.id] : []))
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [area.id])

  // atalho vindo de outra página: abre a etapa do tópico
  useEffect(() => {
    if (!topicoSelecionado) return
    const e = [...ETAPAS.values()].find((x) => topicosDaEtapa(x.etapa).includes(topicoSelecionado))
    if (e) {
      setAreaId(e.area.id)
      setAbertas(new Set([e.etapa.id]))
    }
  }, [topicoSelecionado])

  const seq = SEQUENCIA.get(area.id)!
  const feitos = seq.filter((id) => progresso.get(id)?.estudadoEm).length
  const comecou = area.etapas.find((e) => topicosDaEtapa(e).length)
  const idxAtual = atual ? area.etapas.indexOf(atual) : -1
  const seguinte = area.etapas.slice(idxAtual + 1).find((e) => topicosDaEtapa(e).length)
  const termo = busca.trim().toLowerCase()

  const passa = (id: string) => {
    const p = progresso.get(id)
    const okFiltro =
      filtro === 'todos' ||
      (filtro === 'nao' && !p?.estudadoEm) ||
      (filtro === 'estudados' && !!p?.estudadoEm) ||
      (filtro === 'fracos' && (temDificuldade(p, acerto.get(id)) || (!!p?.estudadoEm && p.dominio <= 1)))
    return okFiltro && (!termo || (TOPICOS.get(id)?.topico.titulo.toLowerCase().includes(termo) ?? false))
  }

  const alternar = (id: string) => {
    const n = new Set(abertas)
    if (n.has(id)) n.delete(id)
    else n.add(id)
    setAbertas(n)
  }

  return (
    <section className="flex flex-col gap-8">
      <header>
        <h1 className="text-3xl text-tinta">Minha trilha de aprendizagem</h1>
        <p className="text-sm text-cinza mt-1 max-w-2xl">
          A sequência recomendada de cada matéria, do básico ao avançado. O cronograma segue esta ordem; os pré-requisitos orientam, mas nada fica bloqueado.
        </p>
      </header>

      {/* áreas */}
      <div role="tablist" aria-label="Áreas do conhecimento" className="flex gap-1 overflow-x-auto sem-barra -mx-1 px-1 border-b border-linha">
        {AREAS.map((a) => {
          const s = SEQUENCIA.get(a.id)!
          const f = s.filter((id) => progresso.get(id)?.estudadoEm).length
          const ativo = a.id === area.id
          return (
            <button
              key={a.id}
              role="tab"
              aria-selected={ativo}
              onClick={() => setAreaId(a.id)}
              className={`shrink-0 px-3 pb-2.5 pt-1 text-sm border-b-2 -mb-px transition-colors ${ativo ? 'border-lavanda-700 text-tinta font-bold' : 'border-transparent text-cinza hover:text-tinta'}`}
            >
              {a.id === 'matematica' ? 'Matemática e RL' : a.id === 'maranhao' ? 'Maranhão' : a.id === 'informatica' ? 'Informática' : a.id === 'portugues' ? 'Português' : a.nome}
              <span className="ml-1.5 text-xs font-normal text-cinza tabular-nums">{Math.round((f / s.length) * 100)}%</span>
            </button>
          )
        })}
      </div>

      {/* onde estou */}
      <div className="grid sm:grid-cols-3 gap-4 text-sm">
        <div>
          <p className="rotulo">De onde comecei</p>
          <p className="mt-1 text-tinta">{comecou ? `${comecou.numero}. ${comecou.titulo}` : '—'}</p>
        </div>
        <div>
          <p className="rotulo !text-lavanda-700">Onde estou</p>
          <p className="mt-1 text-tinta font-semibold">{atual ? `${atual.numero}. ${atual.titulo}` : 'Trilha concluída 🎉'}</p>
          {atual && <p className="text-xs text-cinza">{resumoEtapa(atual, progresso).concluidos} de {topicosDaEtapa(atual).length} tópicos</p>}
        </div>
        <div>
          <p className="rotulo">O que vem em seguida</p>
          <p className="mt-1 text-tinta">{seguinte ? `${seguinte.numero}. ${seguinte.titulo}` : atual ? 'Última etapa' : '—'}</p>
        </div>
      </div>

      <LinhaTrilha area={area} progresso={progresso} onEscolher={(id) => {
        setAbertas(new Set([id]))
        document.getElementById(`etapa-${id}`)?.scrollIntoView({ behavior: 'smooth', block: 'start' })
      }} />

      <p className="text-sm text-cinza -mt-4">
        {feitos} de {seq.length} tópicos do edital concluídos em {area.nome}.
      </p>

      {/* busca e filtros */}
      <div className="flex flex-wrap gap-2 items-center">
        <label className="relative flex-1 min-w-[200px]">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-cinza" />
          <input className="campo !pl-9" placeholder="Buscar tópico nesta área…" value={busca} onChange={(e) => setBusca(e.target.value)} aria-label="Buscar tópico" />
        </label>
        <div className="flex flex-wrap gap-1" role="group" aria-label="Filtro">
          {FILTROS.map((f) => (
            <button
              key={f.id}
              onClick={() => setFiltro(f.id)}
              aria-pressed={filtro === f.id}
              className={`px-3 min-h-[34px] rounded-full text-xs font-bold border transition-colors ${filtro === f.id ? 'bg-lavanda-100 border-lavanda-200 text-lavanda-700' : 'border-linha text-cinza hover:text-tinta'}`}
            >
              {f.rotulo}
            </button>
          ))}
        </div>
      </div>

      {/* etapas */}
      <ol className="flex flex-col border-t border-linha">
        {area.etapas.map((e) => {
          const ids = topicosDaEtapa(e)
          const visiveis = ids.filter(passa)
          const filtrando = filtro !== 'todos' || termo.length > 1
          if (filtrando && !visiveis.length && ids.length) return null
          if (filtrando && !ids.length) return null
          return (
            <CartaoEtapa
              key={e.id}
              area={area}
              etapa={e}
              progresso={progresso}
              acerto={acerto}
              aberta={abertas.has(e.id) || (termo.length > 1 && visiveis.length > 0)}
              onAlternar={() => alternar(e.id)}
              passa={passa}
            />
          )
        })}
      </ol>

      <p className="text-xs text-cinza">
        Fonte: {edital.fonte} A ordem das etapas é uma sequência didática; nenhum tópico do edital foi removido ou alterado. Itens marcados como
        "não consta no edital" são apenas base recomendada e não entram no cronograma. Os critérios da redação estão na aba Redação.
      </p>
    </section>
  )
}

function LinhaTrilha({ area, progresso, onEscolher }: { area: Area; progresso: Map<string, ProgressoTopico>; onEscolher: (id: string) => void }) {
  return (
    <ol className="flex overflow-x-auto sem-barra -mx-1 px-1 pb-1" aria-label="Linha da trilha">
      {area.etapas.map((e, i) => {
        const est = estadoEtapa(area, e, progresso)
        return (
          <li key={e.id} className="flex items-start shrink-0">
            <button onClick={() => onEscolher(e.id)} className="flex flex-col items-center gap-1.5 w-[76px] group" aria-label={`Etapa ${e.numero}: ${e.titulo} (${ESTADO[est]})`}>
              <span
                className={`w-8 h-8 rounded-full grid place-items-center text-xs font-bold border transition-colors ${
                  est === 'concluida'
                    ? 'bg-salvia-500 border-salvia-500 text-white'
                    : est === 'atual'
                      ? 'bg-lavanda-100 border-lavanda-700 text-lavanda-700 ring-4 ring-lavanda-50'
                      : est === 'iniciada'
                        ? 'bg-lavanda-50 border-lavanda-300 text-lavanda-700'
                        : est === 'fora-do-edital'
                          ? 'border-dashed border-cinza-claro text-cinza-claro'
                          : 'bg-white border-linha text-cinza group-hover:border-lavanda-300'
                }`}
              >
                {est === 'concluida' ? <Check size={14} strokeWidth={3} /> : e.numero}
              </span>
              <span className={`text-[11px] leading-tight text-center ${est === 'atual' ? 'text-lavanda-700 font-bold' : 'text-cinza'}`}>{e.curto}</span>
            </button>
            {i < area.etapas.length - 1 && <span className={`mt-4 h-px w-3 sm:w-4 shrink-0 ${est === 'concluida' ? 'bg-salvia-300' : 'bg-linha'}`} aria-hidden />}
          </li>
        )
      })}
    </ol>
  )
}

function CartaoEtapa({
  area, etapa, progresso, acerto, aberta, onAlternar, passa,
}: {
  area: Area
  etapa: Etapa
  progresso: Map<string, ProgressoTopico>
  acerto: AcertoTopico
  aberta: boolean
  onAlternar: () => void
  passa: (id: string) => boolean
}) {
  const { dizer } = useUI()
  const est = estadoEtapa(area, etapa, progresso)
  const r = resumoEtapa(etapa, progresso, acerto)
  const preReq = etapa.prerequisitos.map((p) => ETAPAS.get(p)!.etapa)

  const marcar = async (id: string, v: boolean) => {
    const pendentesAntes = v ? prerequisitosPendentes(id, progresso) : []
    const efeito = await marcarTopico(id, v)
    // o tópico sai (ou volta) da fila do cronograma
    await replanejar()
    if (efeito.etapas.length) dizer('etapaConcluida', 'orgulhoso', { etapa: efeito.etapas[0] })
    else if (pendentesAntes.length) dizer('foraDeOrdem', 'feliz', { etapa: pendentesAntes[0].etapa.titulo })
    else if (v) dizer('blocoFeito', 'comemorando')
  }

  return (
    <li id={`etapa-${etapa.id}`} className="border-b border-linha scroll-mt-6">
      <button onClick={onAlternar} aria-expanded={aberta} className="w-full flex items-start gap-3 sm:gap-4 py-4 text-left">
        <span
          className={`mt-0.5 w-7 h-7 shrink-0 rounded-full grid place-items-center text-xs font-bold border ${
            est === 'concluida' ? 'bg-salvia-500 border-salvia-500 text-white' : est === 'atual' ? 'border-lavanda-700 text-lavanda-700 bg-lavanda-100' : est === 'fora-do-edital' ? 'border-dashed border-cinza-claro text-cinza-claro' : 'border-linha text-cinza'
          }`}
        >
          {est === 'concluida' ? <Check size={13} strokeWidth={3} /> : etapa.numero}
        </span>
        <span className="flex-1 min-w-0">
          <span className="flex flex-wrap items-baseline gap-x-2">
            <span className="titulo text-lg text-tinta">{etapa.titulo}</span>
            <span className={`text-xs ${est === 'atual' ? 'text-lavanda-700 font-bold' : 'text-cinza'}`}>{ESTADO[est]}</span>
          </span>
          {r.previstos > 0 ? (
            <span className="mt-1 flex flex-wrap gap-x-4 gap-y-0.5 text-xs text-cinza">
              <span>Previstos <b className="text-tinta font-semibold">{r.previstos}</b></span>
              <span>Concluídos <b className="text-tinta font-semibold">{r.concluidos}</b></span>
              <span>Pendentes <b className="text-tinta font-semibold">{r.pendentes}</b></span>
              <span>Desempenho <b className={`font-semibold ${r.acerto !== null && r.acerto < 70 ? 'text-alerta' : 'text-tinta'}`}>{pct(r.acerto)}</b>{r.questoes ? ` (${r.questoes} q.)` : ''}</span>
              <span>Revisões <b className="text-tinta font-semibold">{r.revisoes}</b></span>
            </span>
          ) : (
            <span className="mt-1 block text-xs text-cinza">{etapa.nota}</span>
          )}
          {r.previstos > 0 && (
            <span className="block h-1 rounded-full bg-lavanda-100 mt-2 overflow-hidden max-w-md">
              <span className="block h-full rounded-full bg-salvia-500" style={{ width: `${(r.concluidos / r.previstos) * 100}%` }} />
            </span>
          )}
        </span>
        <ChevronDown size={18} className={`mt-1 shrink-0 text-cinza transition-transform ${aberta ? 'rotate-180' : ''}`} />
      </button>

      {aberta && (
        <div className="pb-5 pl-10 sm:pl-11 flex flex-col gap-4">
          {preReq.length > 0 && (
            <p className="text-xs text-cinza">
              Depende de:{' '}
              {preReq.map((p, i) => {
                const pend = topicosDaEtapa(p).filter((id) => !progresso.get(id)?.estudadoEm).length
                return (
                  <span key={p.id}>
                    {i > 0 && ', '}
                    <span className={pend ? 'text-tinta' : 'text-salvia-700'}>{p.titulo}</span>
                    {pend ? <span className="text-mel"> (faltam {pend})</span> : ' ✓'}
                  </span>
                )
              })}
            </p>
          )}
          {etapa.assuntos.map((a) => {
            const ids = a.topicos.filter(passa)
            if (!ids.length) return null
            return (
              <div key={a.titulo}>
                <p className="text-sm font-bold text-tinta">{a.titulo}</p>
                <ul className="mt-1 divide-y divide-linha">
                  {ids.map((id) => (
                    <LinhaTopico key={id} id={id} p={progresso.get(id)} q={acerto.get(id)} onMarcar={(v) => marcar(id, v)} />
                  ))}
                </ul>
              </div>
            )
          })}
          {!!etapa.complementares?.length && (
            <div>
              <p className="text-xs text-cinza">
                <span className="font-bold">Base recomendada</span> · não consta no edital, não entra no cronograma
              </p>
              <ul className="mt-1 flex flex-wrap gap-1.5">
                {etapa.complementares.map((c) => (
                  <li key={c} className="text-xs text-cinza border border-dashed border-linha rounded-full px-2.5 py-0.5">{c}</li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}
    </li>
  )
}

function LinhaTopico({ id, p, q, onMarcar }: { id: string; p?: ProgressoTopico; q?: { f: number; a: number }; onMarcar: (v: boolean) => void }) {
  const t = TOPICOS.get(id)!.topico
  const acerto = q && q.f ? Math.round((q.a / q.f) * 100) : undefined
  const revs = (p?.revisoes.length ?? 0) + (p?.revisoesExtras?.length ?? 0)
  return (
    <li className="flex items-center gap-3 py-2 min-h-[44px]">
      <input type="checkbox" className="check shrink-0" checked={!!p?.estudadoEm} onChange={(e) => onMarcar(e.target.checked)} aria-label={`Concluído: ${t.titulo}`} />
      <span className={`flex-1 text-sm ${p?.estudadoEm ? 'text-cinza' : 'text-tinta'}`}>
        {t.titulo}
        {p?.dificuldade && <CircleAlert size={13} className="inline ml-1.5 -mt-0.5 text-mel" aria-label="com dificuldade" />}
      </span>
      {acerto !== undefined && (
        <span className={`text-xs tabular-nums ${acerto < 70 ? 'text-alerta' : 'text-salvia-700'}`} title={`${q!.a} de ${q!.f} questões`}>{acerto}%</span>
      )}
      {revs > 0 && <span className="text-xs text-ardosia-700" title="Revisões feitas">{revs} rev.</span>}
      <Estrelas valor={p?.dominio ?? 0} onChange={(v) => definirDominio(id, v)} />
    </li>
  )
}

function Estrelas({ valor, onChange }: { valor: number; onChange: (v: 0 | 1 | 2 | 3) => void }) {
  return (
    <span className="flex shrink-0" role="group" aria-label="Nível de domínio">
      {[1, 2, 3].map((n) => (
        <button key={n} onClick={() => onChange((valor === n ? n - 1 : n) as 0 | 1 | 2 | 3)} className="p-0.5" aria-label={`Domínio ${n} de 3`} aria-pressed={valor >= n}>
          <Star size={15} className={valor >= n ? 'text-mel' : 'text-linha'} fill={valor >= n ? '#E9D3A1' : 'none'} strokeWidth={1.8} />
        </button>
      ))}
    </span>
  )
}

export function Barra({ valor, cor = '#8EAA8A' }: { valor: number; cor?: string }) {
  return (
    <div className="h-1 rounded-full bg-lavanda-100 overflow-hidden mt-1" role="progressbar" aria-valuenow={Math.round(valor * 100)} aria-valuemin={0} aria-valuemax={100}>
      <div className="h-full rounded-full" style={{ width: `${Math.min(100, valor * 100)}%`, background: cor }} />
    </div>
  )
}
