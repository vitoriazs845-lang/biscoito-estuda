import { useMemo } from 'react'
import { format, parseISO } from 'date-fns'
import { ptBR } from 'date-fns/locale'
import { ArrowRight, Check, Timer } from 'lucide-react'
import { AREAS, POSICAO, SEQUENCIA } from '../data/trilha'
import { descreverBloco } from '../lib/blocos'
import { COR_TIPO } from '../lib/cores'
import { diffDias, duracao, hojeISO } from '../lib/datas'
import { TOPICOS } from '../lib/edital'
import { concluirBloco } from '../lib/reacoes'
import { rotuloRevisao, temDificuldade } from '../lib/revisoes'
import { acertoPorTopico, etapaAtual, proximoTopico, TODOS_TOPICOS } from '../lib/trilha'
import { semanaAtual, useBlocos, useConfig, useProgresso, useQuestoes } from '../lib/useDados'
import { useUI } from '../store/ui'
import type { Bloco } from '../types'

const maiuscula = (s: string) => s.charAt(0).toUpperCase() + s.slice(1)
const pct = (a: number, b: number) => (b ? Math.round((a / b) * 100) : 0)
const num = (v: number) => v.toFixed(1).replace('.', ',').replace(',0', '')

function quando(data: string, hoje: string) {
  const d = diffDias(data, hoje)
  if (d === 0) return 'hoje'
  if (d === 1) return 'amanhã'
  if (d < 0) return 'atrasada'
  return format(parseISO(data), "EEE, d/MM", { locale: ptBR })
}

export function Inicio() {
  const blocos = useBlocos()
  const config = useConfig()
  const progresso = useProgresso()
  const questoes = useQuestoes()
  const { irPara } = useUI()
  const hoje = hojeISO()

  const ordenados = useMemo(
    () => [...blocos].sort((a, b) => (a.data === b.data ? a.hora.localeCompare(b.hora) || a.ordem - b.ordem : a.data < b.data ? -1 : 1)),
    [blocos],
  )
  const proximo = ordenados.find((b) => b.status === 'pendente' && b.data >= hoje)
  const deHoje = ordenados.filter((b) => b.data === hoje && !b.reprogramado)
  const feitosHoje = deHoje.filter((b) => b.status === 'feito').length

  const estudados = TODOS_TOPICOS.filter((id) => progresso.get(id)?.estudadoEm).length
  const bioIds = SEQUENCIA.get('biologia')!
  const bioFeitos = bioIds.filter((id) => progresso.get(id)?.estudadoEm).length
  const horasTotal = blocos.filter((b) => b.status === 'feito').reduce((s, b) => s + b.duracaoMin, 0) / 60
  const sem = semanaAtual(blocos, config, hoje)
  const totF = questoes.reduce((s, q) => s + q.feitas, 0)
  const totA = questoes.reduce((s, q) => s + q.acertos, 0)
  const acerto = useMemo(() => acertoPorTopico(questoes), [questoes])

  const revisoes = ordenados
    .filter((b) => b.tipo === 'revisao' && b.status === 'pendente' && b.data >= hoje)
    .flatMap((b) => b.topicoIds.map((id, i) => ({ id, data: b.data, dias: b.revisaoDias?.[i] ?? 1, chave: `${b.id}-${id}` })))
    .slice(0, 6)

  const faltam = diffDias(config.dataProva, hoje)
  const hora = new Date().getHours()
  const saudacao = hora < 12 ? 'Bom dia' : hora < 18 ? 'Boa tarde' : 'Boa noite'

  const metricas = [
    { v: `${pct(estudados, TODOS_TOPICOS.length)}%`, r: 'do edital', d: `${estudados} de ${TODOS_TOPICOS.length} tópicos` },
    { v: `${pct(bioFeitos, bioIds.length)}%`, r: 'de Biologia', d: `${bioFeitos} de ${bioIds.length} tópicos` },
    { v: `${num(horasTotal)} h`, r: 'estudadas', d: 'blocos concluídos' },
    { v: `${num(sem.feito / 60)}/${num(sem.meta / 60)} h`, r: 'meta da semana', d: `${pct(sem.feito, sem.meta)}% cumprida`, barra: sem.meta ? sem.feito / sem.meta : 0 },
    { v: totF ? `${pct(totA, totF)}%` : '—', r: 'de acerto', d: `${totF} questões` },
  ]

  return (
    <section className="flex flex-col gap-10">
      <header>
        <h1 className="text-3xl text-tinta">{saudacao}!</h1>
        <p className="text-sm text-cinza mt-1">
          {maiuscula(format(parseISO(hoje), "EEEE, d 'de' MMMM", { locale: ptBR }))}
          {faltam > 0 && ` · faltam ${faltam} dias para a prova`}
        </p>
      </header>

      {/* próximo passo: o destaque da página */}
      <ProximoPasso bloco={proximo} hoje={hoje} feitosHoje={feitosHoje} totalHoje={deHoje.length} />

      {/* indicadores essenciais */}
      <dl className="grid grid-cols-2 sm:grid-cols-5 gap-y-5 border-y border-linha py-4">
        {metricas.map((m, i) => (
          <div key={m.r} className={`px-3 sm:px-4 ${i % 2 === 1 ? 'border-l' : ''} sm:border-l sm:first:border-l-0 border-linha ${i === 4 ? 'col-span-2 sm:col-span-1 border-l-0' : ''}`}>
            <dt className="text-xs text-cinza">{m.r}</dt>
            <dd className="titulo text-2xl text-tinta tabular-nums leading-tight mt-0.5">{m.v}</dd>
            {m.barra !== undefined && (
              <div className="h-1 rounded-full bg-lavanda-100 mt-1.5 overflow-hidden" role="progressbar" aria-label="Meta semanal" aria-valuenow={Math.round(m.barra * 100)} aria-valuemin={0} aria-valuemax={100}>
                <div className="h-full bg-salvia-500 rounded-full" style={{ width: `${Math.min(100, m.barra * 100)}%` }} />
              </div>
            )}
            <p className="text-[11px] text-cinza mt-1">{m.d}</p>
          </div>
        ))}
      </dl>

      <div className="grid gap-10 md:grid-cols-2">
        {/* trilha */}
        <div>
          <div className="flex items-baseline justify-between mb-3">
            <h2 className="text-xl">Próximo na trilha</h2>
            <button className="botao-texto" onClick={() => irPara('trilha')}>Ver trilha <ArrowRight size={14} /></button>
          </div>
          <ul className="divide-y divide-linha">
            {AREAS.map((a) => {
              const seq = SEQUENCIA.get(a.id)!
              const feitos = seq.filter((id) => progresso.get(id)?.estudadoEm).length
              const e = etapaAtual(a, progresso)
              const prox = proximoTopico(a, progresso)
              return (
                <li key={a.id} className="py-3">
                  <div className="flex items-baseline justify-between gap-2">
                    <span className="rotulo">{a.nome}</span>
                    <span className="text-xs text-cinza tabular-nums">{feitos}/{seq.length}</span>
                  </div>
                  {e && prox ? (
                    <>
                      <p className="text-sm text-tinta mt-1">
                        <span className="text-cinza">Etapa {e.numero} de {a.etapas.length} · {e.titulo} ·</span> {TOPICOS.get(prox)?.topico.titulo}
                      </p>
                    </>
                  ) : (
                    <p className="text-sm text-salvia-700 mt-1">Trilha concluída 🎉</p>
                  )}
                  <div className="h-1 rounded-full bg-lavanda-100 mt-2 overflow-hidden">
                    <div className="h-full bg-lavanda-500 rounded-full" style={{ width: `${(feitos / seq.length) * 100}%` }} />
                  </div>
                </li>
              )
            })}
          </ul>
        </div>

        <div className="flex flex-col gap-10">
          {/* revisões */}
          <div>
            <div className="flex items-baseline justify-between mb-3">
              <h2 className="text-xl">Próximas revisões</h2>
              <button className="botao-texto" onClick={() => irPara('calendario')}>Planejamento <ArrowRight size={14} /></button>
            </div>
            {revisoes.length ? (
              <ul className="divide-y divide-linha">
                {revisoes.map((r) => (
                  <li key={r.chave} className="py-2.5 flex items-baseline gap-3 text-sm">
                    <span className="w-20 shrink-0 text-cinza">{quando(r.data, hoje)}</span>
                    <span className="flex-1 min-w-0 text-tinta">
                      {TOPICOS.get(r.id)?.topico.titulo}
                      <span className="text-cinza"> · {POSICAO.get(r.id)?.area.nome}</span>
                    </span>
                    <span className="shrink-0 text-xs text-ardosia-700">{rotuloRevisao(r.dias)}</span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-sm text-cinza">As revisões aparecem aqui assim que você concluir os primeiros assuntos: 24 h, 7 dias e 30 dias depois.</p>
            )}
          </div>

          {/* questões */}
          <Questoes acerto={acerto} totF={totF} totA={totA} />
        </div>
      </div>
    </section>
  )
}

function ProximoPasso({ bloco, hoje, feitosHoje, totalHoje }: { bloco?: Bloco; hoje: string; feitosHoje: number; totalHoje: number }) {
  const { irPara } = useUI()
  if (!bloco) {
    return (
      <div className="rounded-2xl border border-lavanda-200 bg-lavanda-50 p-6">
        <p className="rotulo !text-lavanda-700">Próximo passo</p>
        <p className="titulo text-2xl mt-2">Nada pendente no planejamento.</p>
        <p className="text-sm text-cinza mt-1">Aproveite para revisar seus pontos fracos ou registrar questões.</p>
      </div>
    )
  }
  const d = descreverBloco(bloco)
  const todoHojeFeito = totalHoje > 0 && feitosHoje === totalHoje
  return (
    <div className="rounded-2xl border border-lavanda-200 bg-lavanda-50 p-5 sm:p-7">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <p className="rotulo !text-lavanda-700">Próximo passo · {quando(bloco.data, hoje)}{bloco.data === hoje ? ` às ${bloco.hora}` : ''}</p>
        {totalHoje > 0 && <p className="text-xs text-cinza">{todoHojeFeito ? 'Tudo de hoje concluído 💜' : `Hoje: ${feitosHoje} de ${totalHoje} concluídas`}</p>}
      </div>
      <p className="text-sm text-cinza mt-3">
        {d.disciplina}
        {d.etapa && ` · ${d.etapa}`}
      </p>
      <h2 className="text-2xl sm:text-[28px] leading-tight text-tinta mt-1">{d.assunto}</h2>
      {d.subtopicos.length > 0 && (
        <p className="text-sm text-tinta/80 mt-2">
          {d.subtopicos.slice(0, 4).map((s) => s.titulo + (s.nota ? ` (${s.nota})` : '')).join(' · ')}
          {d.subtopicos.length > 4 && ` e mais ${d.subtopicos.length - 4}`}
        </p>
      )}
      <p className="text-sm text-cinza mt-3 flex items-center gap-2">
        <span className="w-1.5 h-1.5 rounded-full" style={{ background: COR_TIPO[bloco.tipo].ponto }} />
        {d.tipo} · {duracao(bloco.duracaoMin)}
        {d.parte && ` · ${d.parte}`}
      </p>
      <div className="flex flex-wrap gap-2 mt-5">
        <button className="botao botao-primario" onClick={() => irPara('pomodoro', { blocoId: bloco.id })}>
          <Timer size={17} /> Começar com foco
        </button>
        <button className="botao botao-suave !bg-white" onClick={() => concluirBloco(bloco)}>
          <Check size={17} /> Marcar como concluída
        </button>
        <button className="botao-texto" onClick={() => irPara('calendario', { data: bloco.data })}>
          Ver o dia <ArrowRight size={14} />
        </button>
      </div>
    </div>
  )
}

function Questoes({ acerto, totF, totA }: { acerto: ReturnType<typeof acertoPorTopico>; totF: number; totA: number }) {
  const { irPara } = useUI()
  const progresso = useProgresso()
  const porArea = AREAS.map((a) => {
    let f = 0
    let ac = 0
    for (const id of SEQUENCIA.get(a.id)!) {
      const q = acerto.get(id)
      if (q) {
        f += q.f
        ac += q.a
      }
    }
    return { a, f, ac }
  }).filter((x) => x.f > 0)
  const fracos = [...acerto.keys()].filter((id) => temDificuldade(progresso.get(id), acerto.get(id))).length
  return (
    <div>
      <div className="flex items-baseline justify-between mb-3">
        <h2 className="text-xl">Desempenho nas questões</h2>
        <button className="botao-texto" onClick={() => irPara('questoes')}>Registrar <ArrowRight size={14} /></button>
      </div>
      {totF === 0 ? (
        <p className="text-sm text-cinza">Registre as questões que resolver para acompanhar seu acerto por disciplina. A meta é 70%.</p>
      ) : (
        <>
          <p className="text-sm text-cinza mb-2">
            {pct(totA, totF)}% de acerto em {totF} questões
            {fracos > 0 && <> · <span className="text-alerta">{fracos} tópico{fracos > 1 ? 's' : ''} abaixo de 70%</span> (com revisão extra)</>}
          </p>
          <ul className="flex flex-col gap-2">
            {porArea.map(({ a, f, ac }) => (
              <li key={a.id} className="text-sm">
                <div className="flex justify-between">
                  <span>{a.nome}</span>
                  <span className={`tabular-nums ${pct(ac, f) < 70 ? 'text-alerta' : 'text-salvia-700'}`}>{pct(ac, f)}%</span>
                </div>
                <div className="h-1 rounded-full bg-lavanda-100 mt-1 relative overflow-hidden">
                  <div className="h-full rounded-full bg-salvia-500" style={{ width: `${pct(ac, f)}%` }} />
                </div>
              </li>
            ))}
          </ul>
        </>
      )}
    </div>
  )
}

