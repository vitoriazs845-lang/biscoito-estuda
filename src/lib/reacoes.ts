/**
 * Reações do Biscoito às ações de estudo (frases variadas de src/data/frases.json).
 */
import { db } from '../db/db'
import { definirStatus, obterConfig } from '../db/acoes'
import { useUI } from '../store/ui'
import { hojeISO } from './datas'
import { semanaAtual } from './useDados'
import type { Bloco, StatusBloco } from '../types'

const CHAVE_META = 'biscoito-meta-semanal'

/** Muda o status de um bloco e deixa o Biscoito reagir ao que aconteceu. */
export async function concluirBloco(bloco: Bloco, status: StatusBloco = 'feito') {
  const efeito = await definirStatus(bloco, status)
  if (status !== 'feito') return efeito
  const { dizer } = useUI.getState()
  if (efeito.etapas.length) {
    dizer('etapaConcluida', 'orgulhoso', { etapa: efeito.etapas[0] })
    return efeito
  }
  const blocos = await db.blocos.toArray()
  const config = await obterConfig()
  const sem = semanaAtual(blocos, config)
  if (sem.meta > 0 && sem.feito >= sem.meta && localStorage.getItem(CHAVE_META) !== sem.inicio) {
    localStorage.setItem(CHAVE_META, sem.inicio)
    dizer('metaSemanal', 'comemorando')
    return efeito
  }
  const hoje = hojeISO()
  const doDia = blocos.filter((b) => b.data === bloco.data)
  if (bloco.data === hoje && doDia.every((b) => b.status !== 'pendente')) dizer('diaCompleto', 'comemorando')
  else if (bloco.tipo === 'revisao' || bloco.tipo === 'revisao-geral') dizer('revisao', 'orgulhoso')
  else dizer('blocoFeito', 'comemorando')
  return efeito
}
