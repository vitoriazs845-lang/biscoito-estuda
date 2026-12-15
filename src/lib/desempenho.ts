/**
 * Cálculos da aba Desempenho (funções puras, testadas em desempenho.test.ts).
 * Semanas começam na segunda-feira.
 */
import { format, parseISO, startOfWeek } from 'date-fns'
import type { Bloco, Config, ProgressoTopico, Redacao, RegistroQuestoes } from '../types'
import { diaSemana, iso, somaDias } from './datas'

export const inicioSemana = (data: string) => iso(startOfWeek(parseISO(data), { weekStartsOn: 1 }))
export const rotuloData = (data: string) => format(parseISO(data), 'dd/MM')

/** Semanas (segunda-feira) do início dos estudos até a semana de `hoje`. */
export function semanas(config: Config, hoje: string): string[] {
  const out: string[] = []
  const fim = inicioSemana(hoje < config.dataProva ? hoje : config.dataProva)
  for (let s = inicioSemana(config.inicio); s <= fim; s = somaDias(s, 7)) out.push(s)
  return out
}

export interface PontoSemana {
  semana: string
  rotulo: string
  valor: number | null
  meta?: number
  detalhe?: string
}

/** Horas concluídas (blocos marcados como feitos) por semana, com a meta da rotina. */
export function horasPorSemana(blocos: Bloco[], config: Config, hoje: string): PontoSemana[] {
  const feito = new Map<string, number>()
  for (const b of blocos) if (b.status === 'feito') feito.set(inicioSemana(b.data), (feito.get(inicioSemana(b.data)) ?? 0) + b.duracaoMin)
  return semanas(config, hoje).map((s) => {
    let meta = 0
    for (let i = 0; i < 7; i++) {
      const d = somaDias(s, i)
      if (d >= config.inicio && d < config.dataProva) meta += config.minutosPorDia[diaSemana(d)] ?? 0
    }
    const min = feito.get(s) ?? 0
    return { semana: s, rotulo: rotuloData(s), valor: min / 60, meta: meta / 60 }
  })
}

/** % de acerto nas questões registradas em cada semana (null quando não houve questões). */
export function acertoPorSemana(registros: RegistroQuestoes[], config: Config, hoje: string): PontoSemana[] {
  const m = new Map<string, { f: number; a: number }>()
  for (const r of registros) {
    const s = inicioSemana(r.data)
    const v = m.get(s) ?? { f: 0, a: 0 }
    v.f += r.feitas
    v.a += r.acertos
    m.set(s, v)
  }
  return semanas(config, hoje).map((s) => {
    const v = m.get(s)
    return {
      semana: s,
      rotulo: rotuloData(s),
      valor: v && v.f ? (v.a / v.f) * 100 : null,
      detalhe: v ? `${v.a} de ${v.f} questões` : 'sem questões',
    }
  })
}

/**
 * Tópicos estudados acumulados ao fim de cada semana, comparados ao plano
 * (o dia em que o cronograma atual conclui cada tópico). Na semana atual, o plano
 * conta só até ontem — o que está marcado para hoje ainda não é atraso.
 */
export function coberturaPorSemana(
  progresso: Map<string, ProgressoTopico>,
  blocos: Bloco[],
  config: Config,
  hoje: string,
): PontoSemana[] {
  const estudados = [...progresso.values()].map((p) => p.estudadoEm).filter((d): d is string => !!d)
  const planoPorTopico = new Map<string, string>()
  for (const b of blocos) {
    if (b.tipo !== 'estudo' || (b.partes && b.parte !== b.partes)) continue
    for (const t of b.topicoIds) {
      const atual = planoPorTopico.get(t)
      if (!atual || b.data < atual) planoPorTopico.set(t, b.data)
    }
  }
  // tópicos já estudados contam no plano na data em que foram estudados
  for (const p of progresso.values()) if (p.estudadoEm) planoPorTopico.set(p.topicoId, p.estudadoEm)
  const plano = [...planoPorTopico.values()]
  return semanas(config, hoje).map((s) => {
    const fim = somaDias(s, 6)
    const ontem = somaDias(hoje, -1)
    const fimPlano = fim < ontem ? fim : ontem
    return {
      semana: s,
      rotulo: rotuloData(s),
      valor: estudados.filter((d) => d <= fim).length,
      meta: plano.filter((d) => d <= fimPlano).length,
    }
  })
}

export interface PontoRedacao {
  id: string
  data: string
  rotulo: string
  nota: number
  tema: string
}

export function notasRedacao(redacoes: Redacao[]): PontoRedacao[] {
  return redacoes
    .filter((r) => (r.notaCorretor ?? r.nota) !== undefined)
    .sort((a, b) => (a.data < b.data ? -1 : a.data > b.data ? 1 : 0))
    .map((r) => ({ id: r.id, data: r.data, rotulo: rotuloData(r.data), nota: (r.notaCorretor ?? r.nota)!, tema: r.tema }))
}
