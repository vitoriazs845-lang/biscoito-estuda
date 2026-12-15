import { useMemo, useState } from 'react'
import { ChevronDown, Search, Star } from 'lucide-react'
import { definirDominio, marcarTopico } from '../db/acoes'
import { corDisciplina } from '../lib/cores'
import { edital, pontosPorDisciplina } from '../lib/edital'
import { useProgresso, useQuestoes } from '../lib/useDados'
import type { Disciplina, ProgressoTopico } from '../types'

type Filtro = 'todos' | 'nao' | 'estudados' | 'fracos'
const FILTROS: { id: Filtro; rotulo: string }[] = [
  { id: 'todos', rotulo: 'Todos' },
  { id: 'nao', rotulo: 'Não estudados' },
  { id: 'estudados', rotulo: 'Estudados' },
  { id: 'fracos', rotulo: 'Domínio baixo' },
]
const GRUPOS = [
  { id: 'especificos', titulo: 'Conhecimentos Específicos: Biologia', info: '30 questões · peso 2 · 60 pontos' },
  { id: 'gerais', titulo: 'Conhecimentos Gerais', info: '20 questões · peso 1 · 20 pontos' },
  { id: 'discursiva', titulo: 'Redação (discursiva)', info: 'eliminatória · nota mínima 6,0 · 20 a 30 linhas' },
] as const

export function Edital() {
  const progresso = useProgresso()
  const questoes = useQuestoes()
  const [filtro, setFiltro] = useState<Filtro>('todos')
  const [busca, setBusca] = useState('')
  const pontos = pontosPorDisciplina()

  const acerto = useMemo(() => {
    const m = new Map<string, { f: number; a: number }>()
    for (const q of questoes) {
      const s = m.get(q.topicoId) ?? { f: 0, a: 0 }
      s.f += q.feitas
      s.a += q.acertos
      m.set(q.topicoId, s)
    }
    return m
  }, [questoes])

  const estudaveis = edital.disciplinas.filter((d) => d.grupo !== 'discursiva')
  const total = estudaveis.reduce((s, d) => s + d.topicos.length, 0)
  const feitos = estudaveis.reduce((s, d) => s + d.topicos.filter((t) => progresso.get(t.id)?.estudadoEm).length, 0)

  const passa = (p?: ProgressoTopico) =>
    filtro === 'todos' ||
    (filtro === 'nao' && !p?.estudadoEm) ||
    (filtro === 'estudados' && !!p?.estudadoEm) ||
    (filtro === 'fracos' && !!p?.estudadoEm && p.dominio <= 1)

  return (
    <section className="flex flex-col gap-4">
      <div className="cartao p-4 flex flex-col gap-3">
        <div className="flex items-end justify-between gap-3 flex-wrap">
          <div>
            <h2 className="text-xl">Checklist do edital</h2>
            <p className="text-sm text-tinta-suave">{feitos} de {total} tópicos estudados</p>
          </div>
          <span className="titulo text-3xl text-menta-700">{Math.round((feitos / total) * 100)}%</span>
        </div>
        <Barra valor={feitos / total} cor="#6FCFA8" />
        <div className="flex flex-wrap gap-2 items-center">
          <label className="relative flex-1 min-w-[180px]">
            <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-tinta-suave" />
            <input className="campo !pl-9" placeholder="Buscar tópico…" value={busca} onChange={(e) => setBusca(e.target.value)} />
          </label>
          <div className="flex flex-wrap gap-1">
            {FILTROS.map((f) => (
              <button
                key={f.id}
                onClick={() => setFiltro(f.id)}
                aria-pressed={filtro === f.id}
                className={`px-3 min-h-[36px] rounded-full text-sm font-bold border-2 ${filtro === f.id ? 'bg-ceu-300 border-ceu-300' : 'bg-white border-borda text-tinta-suave'}`}
              >
                {f.rotulo}
              </button>
            ))}
          </div>
        </div>
        <p className="text-xs text-tinta-suave">
          Fonte: {edital.fonte} Divisão de Gerais por matéria (8/4/4/4) é estimada.
        </p>
      </div>

      {GRUPOS.map((g) => (
        <div key={g.id} className="flex flex-col gap-2">
          <div className="flex items-baseline justify-between px-1 flex-wrap gap-1">
            <h3 className="text-lg">{g.titulo}</h3>
            <span className="text-xs text-tinta-suave">{g.info}</span>
          </div>
          {edital.disciplinas
            .filter((d) => d.grupo === g.id)
            .map((d) => (
              <CartaoDisciplina
                key={d.id}
                d={d}
                pontos={pontos.get(d.id)}
                progresso={progresso}
                acerto={acerto}
                passa={passa}
                busca={busca.trim().toLowerCase()}
              />
            ))}
        </div>
      ))}
    </section>
  )
}

function CartaoDisciplina({
  d, pontos, progresso, acerto, passa, busca,
}: {
  d: Disciplina
  pontos?: number
  progresso: Map<string, ProgressoTopico>
  acerto: Map<string, { f: number; a: number }>
  passa: (p?: ProgressoTopico) => boolean
  busca: string
}) {
  const [aberto, setAberto] = useState(false)
  const redacao = d.grupo === 'discursiva'
  const feitos = d.topicos.filter((t) => progresso.get(t.id)?.estudadoEm).length
  const visiveis = d.topicos.filter((t) => passa(progresso.get(t.id)) && (!busca || t.titulo.toLowerCase().includes(busca)))
  const expandido = aberto || (busca.length > 1 && visiveis.length > 0)
  if (busca && !visiveis.length) return null
  const cor = corDisciplina(d.id === 'redacao' ? undefined : d.id)

  return (
    <div className="cartao overflow-hidden">
      <button onClick={() => setAberto(!aberto)} className="w-full flex items-center gap-3 p-3 sm:p-4 text-left" aria-expanded={expandido}>
        <span className="w-3 self-stretch rounded-full" style={{ background: redacao ? '#CFE6F8' : cor }} />
        <div className="flex-1 min-w-0">
          <div className="flex justify-between gap-2">
            <span className="font-bold">{d.nome}</span>
            {!redacao && <span className="text-sm text-tinta-suave shrink-0">{feitos}/{d.topicos.length}</span>}
          </div>
          {!redacao && <Barra valor={feitos / d.topicos.length} cor={cor} />}
          {d.questoesEstimadas && <span className="text-[11px] text-tinta-suave">~{d.questoes} questões (estimado)</span>}
          {!d.questoesEstimadas && pontos !== undefined && !redacao && <span className="text-[11px] text-tinta-suave">≈ {pontos.toFixed(1).replace('.', ',')} pontos</span>}
          {redacao && <span className="text-[11px] text-tinta-suave">Critérios de correção: use como checklist na aba Redação</span>}
        </div>
        <ChevronDown size={20} className={`transition-transform ${expandido ? 'rotate-180' : ''}`} />
      </button>
      {expandido && (
        <ul className="border-t-2 border-borda divide-y divide-borda">
          {visiveis.map((t) => {
            const p = progresso.get(t.id)
            const q = acerto.get(t.id)
            const pct = q && q.f ? Math.round((q.a / q.f) * 100) : undefined
            return (
              <li key={t.id} className="flex items-center gap-3 px-3 sm:px-4 py-2 min-h-[48px]">
                {redacao ? (
                  <span aria-hidden>✍️</span>
                ) : (
                  <input
                    type="checkbox"
                    className="w-5 h-5 accent-[#6FCFA8] shrink-0"
                    checked={!!p?.estudadoEm}
                    onChange={(e) => marcarTopico(t.id, e.target.checked)}
                    aria-label={`Estudado: ${t.titulo}`}
                  />
                )}
                <span className={`flex-1 text-sm ${p?.estudadoEm ? 'text-tinta-suave' : ''}`}>{t.titulo}</span>
                {pct !== undefined && (
                  <span className={`text-xs font-bold px-2 py-0.5 rounded-full ${pct < 70 ? 'bg-pessego' : 'bg-menta-100'}`} title="% de acerto nas questões">
                    {pct}%
                  </span>
                )}
                {p?.revisoes.length ? <span className="text-xs text-tinta-suave" title="Revisões feitas">🔁{p.revisoes.length}</span> : null}
                {!redacao && <Estrelas valor={p?.dominio ?? 0} onChange={(v) => definirDominio(t.id, v)} />}
              </li>
            )
          })}
          {!visiveis.length && <li className="px-4 py-3 text-sm text-tinta-suave">Nenhum tópico neste filtro 🐾</li>}
        </ul>
      )}
    </div>
  )
}

function Estrelas({ valor, onChange }: { valor: number; onChange: (v: 0 | 1 | 2 | 3) => void }) {
  return (
    <span className="flex shrink-0" role="group" aria-label="Domínio do tópico">
      {[1, 2, 3].map((n) => (
        <button
          key={n}
          onClick={() => onChange((valor === n ? n - 1 : n) as 0 | 1 | 2 | 3)}
          className="p-1"
          aria-label={`Domínio ${n} de 3`}
          aria-pressed={valor >= n}
        >
          <Star size={18} className={valor >= n ? 'text-[#E8CF6A]' : 'text-borda'} fill={valor >= n ? '#FFF1B8' : 'none'} strokeWidth={2.2} />
        </button>
      ))}
    </span>
  )
}

export function Barra({ valor, cor }: { valor: number; cor: string }) {
  return (
    <div className="h-2.5 rounded-full bg-ceu-100 overflow-hidden mt-1" role="progressbar" aria-valuenow={Math.round(valor * 100)} aria-valuemin={0} aria-valuemax={100}>
      <div className="h-full rounded-full transition-all" style={{ width: `${Math.min(100, valor * 100)}%`, background: cor }} />
    </div>
  )
}
