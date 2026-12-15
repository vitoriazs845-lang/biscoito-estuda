/**
 * Agendador do Biscoito Estuda — ver PLANO.md, seção 7.2.
 * Função pura: recebe edital, configuração, progresso e os blocos que devem ser mantidos
 * (concluídos, pulados ou editados à mão) e devolve os novos blocos do cronograma.
 */
import type { Bloco, Config, Edital, ProgressoTopico, TipoBloco } from '../types'
import { diasEntre, diaSemana, paraHora, paraMin, somaDias } from './datas'
import { disciplinasEstudo, pontosPorDisciplina } from './edital'
import { planoRevisoes } from './revisoes'

export const FRACAO_ESTUDO = 0.55
export const FRACAO_REVISAO = 0.25
export const MIN_BLOCO = 25
export const DURACAO_REDACAO = 60
export const MIN_UTIL_BIO = 45
const MAX_REVISAO_DIA = 0.4
/** folga para arredondamentos e encaixe de blocos nos dias */
const FATOR_FOLGA = 0.92
const DIAS_REDACAO_DUPLA = 60

const r5 = (n: number) => Math.max(5, Math.round(n / 5) * 5)

export interface EntradaAgendador {
  edital: Edital
  config: Config
  hoje: string
  progresso: Map<string, ProgressoTopico>
  /** blocos que permanecem como estão (feitos, pulados ou editados manualmente) */
  blocosFixos: Bloco[]
  gerarId?: () => string
}

export interface SaidaAgendador {
  blocos: Bloco[]
  avisos: string[]
  resumo: {
    diasEstudo: number
    capacidadeMin: number
    tempoPorTopico: Record<string, number>
    topicosPendentes: number
    topicosNaoAlocados: number
  }
}

interface Unidade {
  disciplinaId: string
  tipo: 'estudo' | 'questoes'
  topicoIds: string[]
  min: number
  parte?: number
  partes?: number
  /** última parte do estudo dos tópicos → agenda as revisões */
  conclui: boolean
}

interface RevisaoPendente {
  topicoId: string
  disciplinaId: string
  vence: string
  min: number
}

interface NovoBloco {
  tipo: TipoBloco
  disciplinaId?: string
  topicoIds: string[]
  min: number
  parte?: number
  partes?: number
  titulo?: string
}

export function gerarCronograma(ent: EntradaAgendador): SaidaAgendador {
  const { edital, config, hoje, progresso, blocosFixos } = ent
  const novoId = ent.gerarId ?? (() => crypto.randomUUID())
  const avisos: string[] = []

  const inicio = config.inicio > hoje ? config.inicio : hoje
  const prova = config.dataProva
  const inicioFinal = somaDias(prova, -config.diasSimuladoFinal)
  const diasEstudo = diasEntre(inicio, inicioFinal)
  const diasFinal = diasEntre(inicio > inicioFinal ? inicio : inicioFinal, prova)
  const todosDias = [...diasEstudo, ...diasFinal]

  // ---- capacidade por dia (descontando blocos mantidos) ----
  const usadoFixo = new Map<string, number>()
  for (const b of blocosFixos) usadoFixo.set(b.data, (usadoFixo.get(b.data) ?? 0) + b.duracaoMin)
  const cap = new Map<string, number>()
  for (const d of todosDias) cap.set(d, Math.max(0, (config.minutosPorDia[diaSemana(d)] ?? 0) - (usadoFixo.get(d) ?? 0)))

  // ---- redações reservadas ----
  const redacaoFixa = new Set(blocosFixos.filter((b) => b.tipo === 'redacao').map((b) => b.data))
  const diaRedacao = (d: string) => {
    const dow = diaSemana(d)
    const reta = somaDias(prova, -DIAS_REDACAO_DUPLA) <= d
    return dow === config.diaRedacao || (reta && dow === (config.diaRedacao + 3) % 7)
  }
  const redacoes = new Set(todosDias.filter((d) => diaRedacao(d) && !redacaoFixa.has(d) && (cap.get(d) ?? 0) >= DURACAO_REDACAO))
  const capacidadeEstudo = diasEstudo.reduce((s, d) => s + (cap.get(d) ?? 0) - (redacoes.has(d) ? DURACAO_REDACAO : 0), 0)

  // ---- tópicos pendentes e orçamento proporcional aos pontos ----
  const disciplinas = disciplinasEstudo(edital)
  const pontos = pontosPorDisciplina(edital)
  const pendentes = new Map(disciplinas.map((d) => [d.id, d.topicos.filter((t) => !progresso.get(t.id)?.estudadoEm)]))
  const nPendentes = [...pendentes.values()].reduce((s, l) => s + l.length, 0)

  // revisões de tópicos já estudados (consomem parte da capacidade)
  const filaRevisoes: RevisaoPendente[] = []
  const tempoPorTopico: Record<string, number> = {}

  // peso relativo: pontos × fração ainda pendente
  const pesoPend = (id: string) => {
    const d = disciplinas.find((x) => x.id === id)!
    return (pontos.get(id) ?? 0) * ((pendentes.get(id)?.length ?? 0) / d.topicos.length)
  }
  const somaPeso = disciplinas.reduce((s, d) => s + pesoPend(d.id), 0)

  // estimativa do orçamento de revisões de tópicos já estudados (usa o orçamento "cheio")
  const capTotalAprox = capacidadeEstudo
  const somaPontos = [...pontos.values()].reduce((a, b) => a + b, 0)
  for (const d of disciplinas) {
    const tCheio = (capTotalAprox * (pontos.get(d.id) ?? 0)) / somaPontos / d.topicos.length
    for (const t of d.topicos) {
      const p = progresso.get(t.id)
      if (!p?.estudadoEm) continue
      const plano = planoRevisoes(tCheio)
      plano.forEach((rev, i) => {
        if (i < p.revisoes.length) return
        const vence = somaDias(p.estudadoEm!, rev.offset)
        if (vence >= prova) return
        filaRevisoes.push({ topicoId: t.id, disciplinaId: d.id, vence: vence < inicio ? inicio : vence, min: rev.min })
      })
    }
  }
  const minRevisoesJaEstudados = filaRevisoes.reduce((s, r) => s + r.min, 0)
  const capPendentes = Math.max(0, capacidadeEstudo * FATOR_FOLGA - minRevisoesJaEstudados)

  const orcamento = new Map<string, number>() // minutos totais por tópico pendente
  for (const d of disciplinas) {
    const n = pendentes.get(d.id)!.length
    if (!n || !somaPeso) continue
    const t = (capPendentes * pesoPend(d.id)) / somaPeso / n
    orcamento.set(d.id, t)
    tempoPorTopico[d.id] = Math.round(t)
  }

  const minBio = Math.min(...disciplinas.filter((d) => d.grupo === 'especificos' && orcamento.has(d.id)).map((d) => orcamento.get(d.id)!))
  if (Number.isFinite(minBio) && minBio < MIN_UTIL_BIO) {
    avisos.push(
      `O tempo por tópico de Biologia ficou em ~${Math.round(minBio)} min, abaixo do mínimo útil de ${MIN_UTIL_BIO} min. Que tal aumentar o tempo diário?`,
    )
  }

  // ---- unidades de estudo por disciplina ----
  const unidades = new Map<string, Unidade[]>()
  const revisoesPorTopico = new Map<string, { offset: number; min: number }[]>()
  for (const d of disciplinas) {
    const lista: Unidade[] = []
    const t = orcamento.get(d.id) ?? 0
    let pequenos: string[] = []
    let minPequenos = 0
    let accQuestoes = 0
    let topicosQuestoes: string[] = []
    const fecharPequenos = () => {
      if (!pequenos.length) return
      lista.push({ disciplinaId: d.id, tipo: 'estudo', topicoIds: pequenos, min: r5(minPequenos), conclui: true })
      pequenos = []
      minPequenos = 0
    }
    const talvezQuestoes = () => {
      if (accQuestoes >= MIN_BLOCO) {
        lista.push({ disciplinaId: d.id, tipo: 'questoes', topicoIds: topicosQuestoes, min: r5(Math.min(accQuestoes, config.blocoMaxMin)), conclui: false })
        accQuestoes = 0
        topicosQuestoes = []
      }
    }
    for (const top of pendentes.get(d.id) ?? []) {
      const estudo = top.estimativaMin ?? r5(t * FRACAO_ESTUDO)
      revisoesPorTopico.set(top.id, planoRevisoes(t))
      accQuestoes += Math.max(0, t - estudo - t * FRACAO_REVISAO)
      topicosQuestoes.push(top.id)
      if (estudo < MIN_BLOCO) {
        pequenos.push(top.id)
        minPequenos += estudo
        if (minPequenos >= MIN_BLOCO) fecharPequenos()
      } else {
        fecharPequenos()
        const partes = Math.ceil(estudo / config.blocoMaxMin)
        const porParte = r5(estudo / partes)
        for (let p = 1; p <= partes; p++) {
          lista.push({ disciplinaId: d.id, tipo: 'estudo', topicoIds: [top.id], min: porParte, parte: partes > 1 ? p : undefined, partes: partes > 1 ? partes : undefined, conclui: p === partes })
        }
      }
      talvezQuestoes()
    }
    fecharPequenos()
    unidades.set(d.id, lista)
  }

  // ---- preenchimento dia a dia (fila justa ponderada) ----
  const servido = new Map(disciplinas.map((d) => [d.id, 0]))
  const share = (id: string) => pesoPend(id) / (somaPeso || 1)
  const porDia = new Map<string, NovoBloco[]>()
  const add = (d: string, b: NovoBloco) => {
    if (!porDia.has(d)) porDia.set(d, [])
    porDia.get(d)!.push(b)
  }

  const revisoesDoDia = (dia: string, limite: number) => {
    filaRevisoes.sort((a, b) => (a.vence < b.vence ? -1 : 1))
    let usado = 0
    let usadoBlocos = 0
    let grupo: RevisaoPendente[] = []
    let minGrupo = 0
    const fechar = () => {
      if (!grupo.length) return
      add(dia, { tipo: 'revisao', topicoIds: grupo.map((g) => g.topicoId), min: r5(minGrupo) })
      usadoBlocos += r5(minGrupo)
      grupo = []
      minGrupo = 0
    }
    for (let i = 0; i < filaRevisoes.length; ) {
      const r = filaRevisoes[i]
      if (r.vence > dia || usado + r.min > limite) {
        i++
        continue
      }
      grupo.push(r)
      minGrupo += r.min
      usado += r.min
      filaRevisoes.splice(i, 1)
      if (minGrupo >= config.blocoMaxMin) fechar()
    }
    fechar()
    return usadoBlocos
  }

  for (const dia of diasEstudo) {
    let resta = cap.get(dia) ?? 0
    if (resta <= 0) continue
    resta -= revisoesDoDia(dia, Math.floor(resta * MAX_REVISAO_DIA))
    if (redacoes.has(dia)) {
      add(dia, { tipo: 'redacao', disciplinaId: 'redacao', topicoIds: [], min: DURACAO_REDACAO, titulo: 'Redação: treino dissertativo-argumentativo' })
      resta -= DURACAO_REDACAO
    }
    let ultima: string | undefined
    let temGerais = false
    while (resta >= 15) {
      const candidatas = disciplinas.filter((d) => {
        const u = unidades.get(d.id)![0]
        return u && u.min <= resta
      })
      if (!candidatas.length) break
      let pool = candidatas.filter((d) => d.id !== ultima)
      if (!pool.length) pool = candidatas
      // garante ao menos 1 bloco de Gerais por dia quando sobra pouco espaço
      if (!temGerais && resta <= (cap.get(dia) ?? 0) * 0.35) {
        const g = pool.filter((d) => d.grupo === 'gerais')
        if (g.length) pool = g
      }
      pool.sort((a, b) => servido.get(a.id)! / (share(a.id) || 1e-9) - servido.get(b.id)! / (share(b.id) || 1e-9))
      const d = pool[0]
      const u = unidades.get(d.id)!.shift()!
      add(dia, { tipo: u.tipo, disciplinaId: d.id, topicoIds: u.topicoIds, min: u.min, parte: u.parte, partes: u.partes })
      servido.set(d.id, servido.get(d.id)! + u.min)
      resta -= u.min
      ultima = d.id
      if (d.grupo === 'gerais') temGerais = true
      if (u.conclui) {
        for (const tid of u.topicoIds) {
          for (const rev of revisoesPorTopico.get(tid) ?? []) {
            const vence = somaDias(dia, rev.offset)
            if (vence < prova) filaRevisoes.push({ topicoId: tid, disciplinaId: d.id, vence, min: rev.min })
          }
        }
      }
    }
  }

  // ---- reta final: revisões, simulados e revisão geral ----
  diasFinal.forEach((dia, i) => {
    let resta = cap.get(dia) ?? 0
    if (resta <= 0) return
    if (i % 3 === 0) {
      add(dia, { tipo: 'simulado', topicoIds: [], min: resta, titulo: 'Simulado completo FCC: 50 questões + redação' })
      return
    }
    resta -= revisoesDoDia(dia, Math.floor(resta * 0.5))
    if (redacoes.has(dia) && resta >= DURACAO_REDACAO) {
      add(dia, { tipo: 'redacao', disciplinaId: 'redacao', topicoIds: [], min: DURACAO_REDACAO, titulo: 'Redação: treino dissertativo-argumentativo' })
      resta -= DURACAO_REDACAO
    }
    if (resta >= 15) {
      const bio = r5(resta * 0.75)
      add(dia, { tipo: 'revisao-geral', topicoIds: [], min: bio, titulo: 'Revisão geral: Biologia (pontos fracos)' })
      if (resta - bio >= 15) add(dia, { tipo: 'revisao-geral', topicoIds: [], min: r5(resta - bio), titulo: 'Revisão geral: Conhecimentos Gerais' })
    }
  })

  // ---- avisos de sobra ----
  const sobra = [...unidades.values()].flat().filter((u) => u.tipo === 'estudo')
  const naoAlocados = new Set(sobra.flatMap((u) => u.topicoIds)).size
  if (naoAlocados > 0) {
    avisos.push(`${naoAlocados} tópico(s) não couberam antes da reta final. Biscoito acha que está apertado: aumentar o tempo diário ou priorizar?`)
  }

  // ---- horários ----
  const blocos: Bloco[] = []
  for (const [dia, lista] of porDia) {
    const fixosDia = blocosFixos
      .filter((b) => b.data === dia)
      .map((b) => [paraMin(b.hora), paraMin(b.hora) + b.duracaoMin] as const)
      .sort((a, b) => a[0] - b[0])
    let cursor = paraMin(config.horaInicio)
    let ordem = blocosFixos.filter((b) => b.data === dia).length
    for (const nb of lista) {
      let mexeu = true
      while (mexeu) {
        mexeu = false
        for (const [ini, fim] of fixosDia) {
          if (cursor < fim && cursor + nb.min > ini) {
            cursor = fim + config.pausaEntreBlocosMin
            mexeu = true
          }
        }
      }
      blocos.push({
        id: novoId(),
        data: dia,
        hora: paraHora(cursor),
        ordem: ordem++,
        tipo: nb.tipo,
        disciplinaId: nb.disciplinaId,
        topicoIds: nb.topicoIds,
        parte: nb.parte,
        partes: nb.partes,
        duracaoMin: nb.min,
        status: 'pendente',
        editadoManual: false,
        titulo: nb.titulo,
      })
      cursor += nb.min + config.pausaEntreBlocosMin
    }
  }

  return {
    blocos,
    avisos,
    resumo: {
      diasEstudo: diasEstudo.length,
      capacidadeMin: capacidadeEstudo,
      tempoPorTopico,
      topicosPendentes: nPendentes,
      topicosNaoAlocados: naoAlocados,
    },
  }
}
