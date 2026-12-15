/**
 * Revisões espaçadas — ver PLANO.md, seção 7.2.
 * Tópicos com orçamento de 30 min ou mais: 24 h (D+1), 7 dias e 30 dias.
 * Tópicos menores: só 7 e 30 dias.
 * Revisão extra (intervalo 0): recomendada quando há dificuldade no tópico.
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

export function rotuloRevisao(dias: number): string {
  if (dias === 0) return 'revisão extra'
  if (dias === 1) return '24 h'
  return `${dias} dias`
}

/** Tópico com dificuldade: marcado pela usuária ou com menos de 70% de acerto (mín. 3 questões). */
export const META_ACERTO = 70
export function temDificuldade(p: { dificuldade?: boolean } | undefined, q: { f: number; a: number } | undefined): boolean {
  if (p?.dificuldade) return true
  return !!q && q.f >= 3 && (q.a / q.f) * 100 < META_ACERTO
}
