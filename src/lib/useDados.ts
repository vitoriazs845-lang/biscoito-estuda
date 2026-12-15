import { useLiveQuery } from 'dexie-react-hooks'
import { db } from '../db/db'
import { configPadrao } from './configPadrao'
import { diaSemana, hojeISO, somaDias } from './datas'
import { inicioSemana } from './desempenho'
import type { Bloco, Config } from '../types'

export const useConfig = (): Config => {
  const salvo = useLiveQuery(() => db.config.get('main'), [])
  return { ...configPadrao(hojeISO()), ...salvo }
}
export const useBlocos = () => useLiveQuery(() => db.blocos.toArray(), []) ?? []
export const useProgresso = () => {
  const lista = useLiveQuery(() => db.progresso.toArray(), []) ?? []
  return new Map(lista.map((p) => [p.topicoId, p]))
}
export const useQuestoes = () => useLiveQuery(() => db.questoes.orderBy('data').reverse().toArray(), []) ?? []
export const useRedacoes = () => useLiveQuery(() => db.redacoes.orderBy('data').reverse().toArray(), []) ?? []
export const usePomodoros = () => useLiveQuery(() => db.pomodoros.toArray(), []) ?? []

/** Dias seguidos (até hoje, ou até ontem se hoje ainda não teve bloco feito) com ao menos 1 bloco concluído. */
export function sequenciaDias(blocos: Bloco[], hoje = hojeISO()): number {
  const dias = new Set(blocos.filter((b) => b.status === 'feito').map((b) => b.data))
  let d = dias.has(hoje) ? hoje : somaDias(hoje, -1)
  let n = 0
  while (dias.has(d)) {
    n++
    d = somaDias(d, -1)
  }
  return n
}

export const atrasados = (blocos: Bloco[], hoje = hojeISO()) => blocos.filter((b) => b.status === 'pendente' && b.data < hoje)

/** Semana de segunda a domingo: minutos concluídos e meta da rotina (dias até a prova). */
export function semanaAtual(blocos: Bloco[], config: Config, hoje = hojeISO()) {
  const ini = inicioSemana(hoje)
  const fim = somaDias(ini, 6)
  const feito = blocos.filter((b) => b.status === 'feito' && b.data >= ini && b.data <= fim).reduce((s, b) => s + b.duracaoMin, 0)
  let meta = 0
  for (let i = 0; i < 7; i++) {
    const d = somaDias(ini, i)
    if (d < config.dataProva) meta += config.minutosPorDia[diaSemana(d)] ?? 0
  }
  return { inicio: ini, fim, feito, meta }
}

/** Atividades que passaram da data sem serem feitas nos últimos 7 dias (foram reprogramadas). */
export const reprogramadosRecentes = (blocos: Bloco[], hoje = hojeISO()) =>
  blocos.filter((b) => b.reprogramado && b.data >= somaDias(hoje, -7)).length
