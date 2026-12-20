/**
 * Agendador do Biscoito Estuda (versão 2: trilha pedagógica) — ver PLANO.md, seção 7.2.
 *
 * Função pura: recebe edital, configuração, progresso, questões e os blocos que devem ser mantidos
 * (concluídos, pulados ou editados à mão) e devolve os novos blocos do cronograma.
 *
 * Princípios:
 * 1. Cada área (Biologia, Português, Matemática, Maranhão, Informática) é UMA fila em ordem de trilha
 *    (src/data/trilha.ts). O conteúdo novo sai sempre do começo da fila: nada é sorteado, e quando a
 *    área volta no dia seguinte ela continua de onde parou.
 * 2. Tempo de cada área proporcional aos pontos na prova × fração ainda pendente.
 * 3. Ordem do dia: revisões devidas (até 35% do dia, sem tomar o lugar do conteúdo novo) →
 *    Biologia (sequência) → uma área de Gerais por dia (rodízio ponderado) → redação.
 * 4. Revisões espaçadas de 24 h, 7 e 30 dias após concluir o tópico; revisão extra para tópicos com
 *    dificuldade (marcados pela usuária ou com acerto < 70%).
 * 5. Dia de consolidação semanal: revisões, questões e revisão dos tópicos da semana, sem conteúdo novo.
 * 6. Reta final: simulados a cada 3 dias e revisões gerais focadas nos tópicos mais fracos.
 */
import { AREAS, POSICAO, SEQUENCIA, type Area } from '../data/trilha'
import type { Bloco, Config, Edital, ProgressoTopico, RegistroQuestoes, TipoBloco } from '../types'
import { diasEntre, diaSemana, diffDias, paraHora, paraMin, somaDias } from './datas'
import { pontosPorDisciplina } from './edital'
import { planoRevisoes, temDificuldade } from './revisoes'

export const FRACAO_ESTUDO = 0.55
export const FRACAO_QUESTOES = 0.2
export const MIN_BLOCO = 25
export const MENOR_BLOCO = 15
export const DURACAO_REDACAO = 60
export const MIN_UTIL_BIO = 45
const MAX_REVISAO_DIA = 0.35
const MAX_REVISAO_CONSOLIDACAO = 0.6
/** folga para arredondamentos e encaixe de blocos nos dias */
const FATOR_FOLGA = 0.92
const DIAS_REDACAO_DUPLA = 60
const INTERVALO_EXTRA = 7

const r5 = (n: number) => Math.max(5, Math.round(n / 5) * 5)

export interface EntradaAgendador {
  edital: Edital
  config: Config
  hoje: string
  progresso: Map<string, ProgressoTopico>
  /** blocos que permanecem como estão a partir de hoje (feitos, pulados ou editados manualmente) */
  blocosFixos: Bloco[]
  /** todos os blocos já concluídos (qualquer data), para continuar tópicos divididos em partes */
  historico?: Bloco[]
  questoes?: RegistroQuestoes[]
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
  areaId: string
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
  vence: string
  min: number
  /** 1, 7 ou 30; 0 = extra */
  dias: number
}

interface NovoBloco {
  tipo: TipoBloco
  disciplinaId?: string
  topicoIds: string[]
  min: number
  parte?: number
  partes?: number
  titulo?: string
  revisaoDias?: number[]
  consolidacao?: boolean
  areaId?: string
}

const disciplinaDe = (topicoId?: string) => (topicoId ? topicoId.replace(/-\d+$/, '') : undefined)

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
  const diaConsolidacao = config.diaConsolidacao ?? 0
  const ehConsolidacao = (d: string) => diaConsolidacao >= 0 && diaSemana(d) === diaConsolidacao

  // ---- desempenho por tópico ----
  const acerto = new Map<string, { f: number; a: number }>()
  for (const q of ent.questoes ?? []) {
    const s = acerto.get(q.topicoId) ?? { f: 0, a: 0 }
    s.f += q.feitas
    s.a += q.acertos
    acerto.set(q.topicoId, s)
  }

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
  const livreDia = (d: string) => (cap.get(d) ?? 0) - (redacoes.has(d) ? DURACAO_REDACAO : 0)
  const capacidadeEstudo = diasEstudo.reduce((s, d) => s + livreDia(d), 0)
  // o conteúdo novo só ocupa os dias que não são de consolidação
  const capacidadeConteudo = diasEstudo.filter((d) => !ehConsolidacao(d)).reduce((s, d) => s + livreDia(d), 0)

  // ---- tópicos pendentes por área, na ordem da trilha ----
  const jaAgendados = new Set(
    blocosFixos
      .filter((b) => b.tipo === 'estudo' && b.status === 'pendente' && (!b.partes || b.parte === b.partes))
      .flatMap((b) => b.topicoIds),
  )
  const pontosDisc = pontosPorDisciplina(edital)
  const pontosArea = new Map<string, number>()
  for (const a of AREAS) {
    let pts = 0
    for (const id of SEQUENCIA.get(a.id)!) pts += (pontosDisc.get(disciplinaDe(id)!) ?? 0) / contar(edital, disciplinaDe(id)!)
    pontosArea.set(a.id, pts)
  }
  const pendentes = new Map(AREAS.map((a) => [a.id, SEQUENCIA.get(a.id)!.filter((id) => !progresso.get(id)?.estudadoEm && !jaAgendados.has(id))]))
  const nPendentes = [...pendentes.values()].reduce((s, l) => s + l.length, 0)
  const pesoPend = (a: Area) => (pontosArea.get(a.id) ?? 0) * (pendentes.get(a.id)!.length / SEQUENCIA.get(a.id)!.length)
  const somaPeso = AREAS.reduce((s, a) => s + pesoPend(a), 0)
  const somaPontos = [...pontosArea.values()].reduce((a, b) => a + b, 0)

  // ---- revisões de tópicos já estudados (espaçadas e extras) ----
  const filaRevisoes: RevisaoPendente[] = []
  const tempoPorTopico: Record<string, number> = {}
  const extraPendenteFixo = new Set(
    blocosFixos.filter((b) => b.tipo === 'revisao' && b.status === 'pendente').flatMap((b) => b.topicoIds.filter((_, i) => b.revisaoDias?.[i] === 0)),
  )
  for (const a of AREAS) {
    const tCheio = (capacidadeConteudo * (pontosArea.get(a.id) ?? 0)) / somaPontos / SEQUENCIA.get(a.id)!.length
    for (const id of SEQUENCIA.get(a.id)!) {
      const p = progresso.get(id)
      if (!p?.estudadoEm) continue
      planoRevisoes(tCheio).forEach((rev, i) => {
        if (i < p.revisoes.length) return
        const vence = somaDias(p.estudadoEm!, rev.offset)
        if (vence >= prova) return
        filaRevisoes.push({ topicoId: id, vence: vence < inicio ? inicio : vence, min: rev.min, dias: rev.offset })
      })
      // revisão extra para tópicos com dificuldade (uma por semana enquanto a dificuldade continuar)
      if (temDificuldade(p, acerto.get(id)) && !extraPendenteFixo.has(id)) {
        const ultima = [...(p.revisoesExtras ?? [])].sort().at(-1)
        if (!ultima || diffDias(inicio, ultima) >= INTERVALO_EXTRA) {
          const base = somaDias(ultima ?? p.estudadoEm, ultima ? INTERVALO_EXTRA : 2)
          const vence = base < inicio ? inicio : base
          if (vence < prova) filaRevisoes.push({ topicoId: id, vence, min: Math.max(10, r5(tCheio * 0.15)), dias: 0 })
        }
      }
    }
  }
  const minRevisoesJaEstudados = filaRevisoes.reduce((s, r) => s + r.min, 0)
  const capPendentes = Math.max(0, capacidadeConteudo * FATOR_FOLGA - minRevisoesJaEstudados)

  const orcamento = new Map<string, number>() // minutos totais por tópico pendente, por área
  for (const a of AREAS) {
    const n = pendentes.get(a.id)!.length
    if (!n || !somaPeso) continue
    const t = (capPendentes * pesoPend(a)) / somaPeso / n
    orcamento.set(a.id, t)
    tempoPorTopico[a.id] = Math.round(t)
  }

  const tBio = orcamento.get('biologia')
  if (tBio !== undefined && tBio < MIN_UTIL_BIO) {
    avisos.push(
      `O tempo por tópico de Biologia ficou em ~${Math.round(tBio)} min, abaixo do mínimo útil de ${MIN_UTIL_BIO} min. Que tal aumentar o tempo diário?`,
    )
  }

  // ---- minutos de estudo já feitos em tópicos divididos em partes ----
  const feitoParcial = new Map<string, { min: number; partes: number }>()
  for (const b of ent.historico ?? []) {
    if (b.tipo !== 'estudo' || b.status !== 'feito' || b.topicoIds.length !== 1 || !b.partes) continue
    const s = feitoParcial.get(b.topicoIds[0]) ?? { min: 0, partes: 0 }
    s.min += b.duracaoMin
    s.partes += 1
    feitoParcial.set(b.topicoIds[0], s)
  }

  // ---- unidades sequenciais de cada área ----
  const unidades = new Map<string, Unidade[]>()
  const revisoesPorTopico = new Map<string, { offset: number; min: number }[]>()
  for (const a of AREAS) {
    const lista: Unidade[] = []
    const t = orcamento.get(a.id) ?? 0
    const pend = new Set(pendentes.get(a.id))
    for (const etapa of a.etapas) {
      let pequenos: string[] = []
      let minPequenos = 0
      let accQ = 0
      let topicosQ: string[] = []
      const fecharPequenos = () => {
        if (!pequenos.length) return
        lista.push({ areaId: a.id, tipo: 'estudo', topicoIds: pequenos, min: Math.max(MENOR_BLOCO, r5(minPequenos)), conclui: true })
        pequenos = []
        minPequenos = 0
      }
      const fecharQuestoes = (minimo: number) => {
        if (accQ < minimo || !topicosQ.length) return
        fecharPequenos()
        lista.push({ areaId: a.id, tipo: 'questoes', topicoIds: topicosQ, min: Math.max(MENOR_BLOCO, r5(Math.min(accQ, config.blocoMaxMin))), conclui: false })
        accQ = 0
        topicosQ = []
      }
      for (const assunto of etapa.assuntos) {
        for (const id of assunto.topicos) {
          if (!pend.has(id)) continue
          revisoesPorTopico.set(id, planoRevisoes(t))
          accQ += t * FRACAO_QUESTOES
          topicosQ.push(id)
          const parcial = feitoParcial.get(id)
          const estudo = Math.max(parcial ? MENOR_BLOCO : 0, t * FRACAO_ESTUDO - (parcial?.min ?? 0))
          if (estudo < MIN_BLOCO && !parcial) {
            pequenos.push(id)
            minPequenos += estudo
            if (minPequenos >= MIN_BLOCO) fecharPequenos()
          } else {
            fecharPequenos()
            const n = Math.ceil(estudo / config.blocoMaxMin)
            const porParte = Math.max(MENOR_BLOCO, r5(estudo / n))
            const feitas = parcial?.partes ?? 0
            const total = feitas + n
            for (let p = 1; p <= n; p++) {
              lista.push({
                areaId: a.id, tipo: 'estudo', topicoIds: [id], min: porParte,
                parte: total > 1 ? feitas + p : undefined, partes: total > 1 ? total : undefined, conclui: p === n,
              })
            }
          }
        }
        fecharQuestoes(MIN_BLOCO)
      }
      fecharPequenos()
      fecharQuestoes(MENOR_BLOCO * 0.6)
    }
    unidades.set(a.id, lista)
  }

  // ---- preenchimento dia a dia ----
  const gerais = AREAS.filter((a) => a.grupo === 'gerais')
  const servidoGerais = new Map(gerais.map((a) => [a.id, 0]))
  const somaPesoGerais = gerais.reduce((s, a) => s + pesoPend(a), 0)
  const fracGerais = somaPeso ? somaPesoGerais / somaPeso : 0
  const porDia = new Map<string, NovoBloco[]>()
  const add = (d: string, b: NovoBloco) => {
    if (!porDia.has(d)) porDia.set(d, [])
    porDia.get(d)!.push(b)
  }

  const revisoesDoDia = (dia: string, limite: number) => {
    filaRevisoes.sort((a, b) => (a.vence < b.vence ? -1 : a.vence > b.vence ? 1 : a.dias - b.dias))
    const escolhidas: RevisaoPendente[] = []
    // custo estimado: cada área vira blocos de no mínimo 10 min
    const custo = (x: number) => (x <= 0 ? 0 : Math.max(10, r5(x)))
    const porArea = new Map<string, number>()
    let usado = 0
    for (let i = 0; i < filaRevisoes.length; ) {
      const r = filaRevisoes[i]
      const aid = POSICAO.get(r.topicoId)?.area.id ?? ''
      const antes = porArea.get(aid) ?? 0
      const delta = custo(antes + r.min) - custo(antes)
      if (r.vence > dia || usado + delta > limite) {
        i++
        continue
      }
      escolhidas.push(r)
      porArea.set(aid, antes + r.min)
      usado += delta
      filaRevisoes.splice(i, 1)
    }
    // agrupa por área, na ordem da trilha
    let usadoBlocos = 0
    for (const a of AREAS) {
      const daArea = escolhidas.filter((r) => POSICAO.get(r.topicoId)?.area.id === a.id).sort((x, y) => POSICAO.get(x.topicoId)!.indice - POSICAO.get(y.topicoId)!.indice)
      let grupo: RevisaoPendente[] = []
      let minGrupo = 0
      const fechar = () => {
        if (!grupo.length) return
        const min = Math.max(10, r5(minGrupo))
        add(dia, { tipo: 'revisao', areaId: a.id, disciplinaId: disciplinaDe(grupo[0].topicoId), topicoIds: grupo.map((g) => g.topicoId), revisaoDias: grupo.map((g) => g.dias), min })
        usadoBlocos += min
        grupo = []
        minGrupo = 0
      }
      for (const r of daArea) {
        grupo.push(r)
        minGrupo += r.min
        if (minGrupo >= config.blocoMaxMin) fechar()
      }
      fechar()
    }
    return usadoBlocos
  }

  const agendarRevisoes = (dia: string, u: Unidade) => {
    if (!u.conclui) return
    for (const tid of u.topicoIds) {
      for (const rev of revisoesPorTopico.get(tid) ?? []) {
        const vence = somaDias(dia, rev.offset)
        if (vence < prova) filaRevisoes.push({ topicoId: tid, vence, min: rev.min, dias: rev.offset })
      }
    }
  }

  const redacaoBloco = (): NovoBloco => ({ tipo: 'redacao', disciplinaId: 'redacao', topicoIds: [], min: DURACAO_REDACAO, titulo: 'Redação: treino dissertativo-argumentativo' })
  let daSemana: string[] = [] // tópicos concluídos desde a última consolidação

  for (const dia of diasEstudo) {
    let resta = cap.get(dia) ?? 0
    if (resta <= 0) continue

    // --- dia de consolidação: revisões + questões e revisão da semana, sem conteúdo novo ---
    if (ehConsolidacao(dia) && daSemana.length) {
      resta -= revisoesDoDia(dia, Math.floor(resta * MAX_REVISAO_CONSOLIDACAO))
      if (redacoes.has(dia)) {
        add(dia, redacaoBloco())
        resta -= DURACAO_REDACAO
      }
      const bio = daSemana.filter((id) => POSICAO.get(id)?.area.id === 'biologia')
      const ger = daSemana.filter((id) => POSICAO.get(id)?.area.id !== 'biologia')
      if (bio.length && resta >= MIN_BLOCO) {
        const min = Math.min(config.blocoMaxMin, r5(resta * 0.45))
        add(dia, { tipo: 'questoes', areaId: 'biologia', disciplinaId: disciplinaDe(bio[0]), topicoIds: bio, min, consolidacao: true, titulo: 'Questões da semana: Biologia' })
        resta -= min
      }
      if (ger.length && resta >= MIN_BLOCO) {
        const min = Math.min(40, r5(resta * 0.4))
        add(dia, { tipo: 'questoes', areaId: POSICAO.get(ger[0])!.area.id, disciplinaId: disciplinaDe(ger[0]), topicoIds: ger, min, consolidacao: true, titulo: 'Questões da semana: Conhecimentos Gerais' })
        resta -= min
      }
      if (resta >= MENOR_BLOCO) {
        add(dia, { tipo: 'revisao-geral', topicoIds: daSemana, min: Math.min(60, r5(resta)), consolidacao: true, titulo: 'Revisão da semana: resumos e mapas mentais' })
      }
      daSemana = []
      continue
    }

    resta -= revisoesDoDia(dia, Math.floor(resta * MAX_REVISAO_DIA))
    const temRedacao = redacoes.has(dia)
    if (temRedacao) resta -= DURACAO_REDACAO

    // área de Gerais do dia: a mais "atrasada" em relação ao seu peso
    const geraisComUnidades = gerais.filter((a) => unidades.get(a.id)!.length)
    geraisComUnidades.sort((x, y) => servidoGerais.get(x.id)! / (pesoPend(x) || 1e-9) - servidoGerais.get(y.id)! / (pesoPend(y) || 1e-9))
    const bioFila = unidades.get('biologia')!
    const alvoGerais = bioFila.length ? Math.round(resta * fracGerais) : resta

    const blocosBio: NovoBloco[] = []
    const blocosGer: NovoBloco[] = []
    const tirar = (a: Area, destino: NovoBloco[]) => {
      const u = unidades.get(a.id)!.shift()!
      destino.push({ tipo: u.tipo, areaId: a.id, disciplinaId: disciplinaDe(u.topicoIds[0]), topicoIds: u.topicoIds, min: u.min, parte: u.parte, partes: u.partes })
      resta -= u.min
      agendarRevisoes(dia, u)
      if (u.conclui) daSemana.push(...u.topicoIds)
      return u.min
    }
    // 1) Gerais até o alvo do dia (uma área; outra só se a primeira acabar)
    let usadoGerais = 0
    for (const a of geraisComUnidades) {
      while (
        unidades.get(a.id)!.length &&
        unidades.get(a.id)![0].min <= resta &&
        (usadoGerais === 0 || usadoGerais + unidades.get(a.id)![0].min <= alvoGerais + 10)
      ) {
        const m = tirar(a, blocosGer)
        usadoGerais += m
        servidoGerais.set(a.id, servidoGerais.get(a.id)! + m)
      }
      if (usadoGerais > 0) break
    }
    // 2) Biologia continua a sequência
    const bio = AREAS[0]
    while (bioFila.length && bioFila[0].min <= resta) tirar(bio, blocosBio)
    // 3) sobra: completa com a próxima unidade de Gerais que couber
    for (const a of geraisComUnidades) {
      while (resta >= MENOR_BLOCO && unidades.get(a.id)!.length && unidades.get(a.id)![0].min <= resta) {
        const m = tirar(a, blocosGer)
        servidoGerais.set(a.id, servidoGerais.get(a.id)! + m)
      }
    }
    for (const b of [...blocosBio, ...blocosGer]) add(dia, b)
    if (temRedacao) add(dia, redacaoBloco())
  }

  // ---- reta final: revisões, simulados e revisão geral dos pontos fracos ----
  const fraqueza = (id: string) => {
    const p = progresso.get(id)
    const q = acerto.get(id)
    let s = q && q.f ? 1 - q.a / q.f : 0.3
    if (temDificuldade(p, q)) s += 0.5
    if ((p?.dominio ?? 0) <= 1) s += 0.2
    else if (p?.dominio === 2) s += 0.1
    s -= 0.05 * (p?.revisoes.length ?? 0)
    return s
  }
  const ordenarFracos = (ids: string[]) => [...ids].sort((x, y) => fraqueza(y) - fraqueza(x) || POSICAO.get(x)!.indice - POSICAO.get(y)!.indice)
  const fracosBio = ordenarFracos(SEQUENCIA.get('biologia')!)
  const fracosGer = ordenarFracos(gerais.flatMap((a) => SEQUENCIA.get(a.id)!))
  let iBio = 0
  let iGer = 0
  const proximos = (lista: string[], n: number, i: number) => Array.from({ length: Math.min(n, lista.length) }, (_, k) => lista[(i + k) % lista.length])

  diasFinal.forEach((dia, i) => {
    let resta = cap.get(dia) ?? 0
    if (resta <= 0) return
    if (i % 3 === 0) {
      add(dia, { tipo: 'simulado', topicoIds: [], min: resta, titulo: 'Simulado completo FCC: 50 questões + redação' })
      return
    }
    resta -= revisoesDoDia(dia, Math.floor(resta * 0.5))
    if (redacoes.has(dia) && resta >= DURACAO_REDACAO) {
      add(dia, redacaoBloco())
      resta -= DURACAO_REDACAO
    }
    if (resta >= MENOR_BLOCO) {
      const bio = r5(resta * 0.75)
      add(dia, { tipo: 'revisao-geral', areaId: 'biologia', topicoIds: proximos(fracosBio, 6, iBio), min: bio, titulo: 'Revisão geral: Biologia (pontos fracos)' })
      iBio += 6
      if (resta - bio >= MENOR_BLOCO) {
        add(dia, { tipo: 'revisao-geral', topicoIds: proximos(fracosGer, 4, iGer), min: r5(resta - bio), titulo: 'Revisão geral: Conhecimentos Gerais (pontos fracos)' })
        iGer += 4
      }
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
    // janelas da rotina (redes, sem tela, almoço) valem como horário ocupado em todos os dias
    const janelas = (config.janelas ?? []).map((j) => [paraMin(j.inicio), paraMin(j.fim)] as const)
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
        for (const [ini, fim] of janelas) {
          if (cursor < fim && cursor + nb.min > ini) {
            cursor = fim
            mexeu = true
          }
        }
      }
      const b: Bloco = {
        id: novoId(),
        data: dia,
        hora: paraHora(cursor),
        ordem: ordem++,
        tipo: nb.tipo,
        disciplinaId: nb.disciplinaId,
        topicoIds: nb.topicoIds,
        duracaoMin: nb.min,
        status: 'pendente',
        editadoManual: false,
      }
      if (nb.parte) Object.assign(b, { parte: nb.parte, partes: nb.partes })
      if (nb.titulo) b.titulo = nb.titulo
      if (nb.revisaoDias) b.revisaoDias = nb.revisaoDias
      if (nb.consolidacao) b.consolidacao = true
      blocos.push(b)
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

function contar(edital: Edital, disciplinaId: string) {
  return edital.disciplinas.find((d) => d.id === disciplinaId)?.topicos.length || 1
}
