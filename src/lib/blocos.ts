import { DISCIPLINAS, TOPICOS } from './edital'
import type { Bloco } from '../types'

export function tituloBloco(b: Bloco): string {
  if (b.titulo) return b.titulo
  const disc = b.disciplinaId ? DISCIPLINAS.get(b.disciplinaId)?.nome : undefined
  if (b.tipo === 'revisao') return `Revisão: ${b.topicoIds.length} tópico${b.topicoIds.length > 1 ? 's' : ''}`
  if (b.tipo === 'questoes') return `Questões: ${disc ?? ''}`
  const primeiro = TOPICOS.get(b.topicoIds[0])?.topico.titulo ?? disc ?? 'Estudo'
  const extra = b.topicoIds.length > 1 ? ` +${b.topicoIds.length - 1}` : ''
  const parte = b.partes ? ` (${b.parte}/${b.partes})` : ''
  return `${primeiro}${extra}${parte}`
}

export const nomeDisciplina = (id?: string) => (id ? DISCIPLINAS.get(id)?.nome ?? '' : '')
