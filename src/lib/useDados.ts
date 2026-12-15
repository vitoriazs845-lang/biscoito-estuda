import { useLiveQuery } from 'dexie-react-hooks'
import { db } from '../db/db'
import { configPadrao } from './configPadrao'
import { hojeISO, somaDias } from './datas'
import type { Bloco } from '../types'

export const useConfig = () => useLiveQuery(() => db.config.get('main'), []) ?? configPadrao(hojeISO())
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
