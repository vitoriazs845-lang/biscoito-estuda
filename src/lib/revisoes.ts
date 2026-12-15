/**
 * Revisões espaçadas — ver PLANO.md, seção 7.2, item 5.
 * Tópicos com orçamento de 30 min ou mais: D+1, D+7 e D+30.
 * Tópicos menores: só D+7 e D+30.
 */
export const OFFSETS_COMPLETO = [1, 7, 30]
export const OFFSETS_CURTO = [7, 30]

const FRACAO_REVISAO = 0.25

export function planoRevisoes(orcamentoTopicoMin: number): { offset: number; min: number }[] {
  const offsets = orcamentoTopicoMin >= 30 ? OFFSETS_COMPLETO : OFFSETS_CURTO
  const total = orcamentoTopicoMin * FRACAO_REVISAO
  const cada = Math.max(3, Math.round(total / offsets.length))
  return offsets.map((offset) => ({ offset, min: cada }))
}
