import { POSICAO } from '../data/trilha'
import { COR_TIPO } from './cores'
import { DISCIPLINAS, TOPICOS } from './edital'
import { rotuloRevisao } from './revisoes'
import type { Bloco } from '../types'

export interface Descricao {
  /** área / disciplina (ex.: Biologia) */
  disciplina: string
  /** etapa da trilha (ex.: Etapa 2 · Bioquímica celular) */
  etapa?: string
  /** assunto específico */
  assunto: string
  /** subtópicos do edital */
  subtopicos: { titulo: string; nota?: string }[]
  tipo: string
  parte?: string
}

const unicos = <T,>(l: T[]) => [...new Set(l)]

/** Disciplina, etapa, assunto e subtópicos de uma atividade, a partir da trilha. */
export function descreverBloco(b: Bloco): Descricao {
  const pos = b.topicoIds.map((id) => POSICAO.get(id)).filter((p) => p !== undefined)
  const areas = unicos(pos.map((p) => p.area.nome))
  const etapas = unicos(pos.map((p) => `Etapa ${p.etapa.numero} · ${p.etapa.titulo}`))
  const assuntos = unicos(pos.map((p) => p.assunto.titulo))
  const subtopicos = b.topicoIds.map((id, i) => ({
    titulo: TOPICOS.get(id)?.topico.titulo ?? id,
    nota: b.tipo === 'revisao' ? rotuloRevisao(b.revisaoDias?.[i] ?? 1) : undefined,
  }))
  let tipo = COR_TIPO[b.tipo].rotulo
  if (b.tipo === 'revisao' && b.revisaoDias?.length) {
    const r = unicos(b.revisaoDias.map(rotuloRevisao))
    tipo = r.length === 1 ? (r[0] === 'revisão extra' ? 'Revisão extra' : `Revisão de ${r[0]}`) : 'Revisão'
  }
  const base = {
    disciplina: b.tipo === 'redacao' ? 'Redação' : b.tipo === 'simulado' ? 'Simulado' : areas.length === 1 ? areas[0] : areas.length ? 'Várias disciplinas' : '',
    etapa: etapas.length === 1 && !b.consolidacao ? etapas[0] : undefined,
    subtopicos,
    tipo,
    parte: b.partes ? `parte ${b.parte} de ${b.partes}` : undefined,
  }
  if (b.titulo) return { ...base, assunto: b.titulo }
  return { ...base, assunto: assuntos.length > 2 ? `${assuntos.slice(0, 2).join(' · ')} e mais ${assuntos.length - 2}` : assuntos.join(' · ') || 'Estudo' }
}

/** Título curto de uma linha (Pomodoro, listas compactas). */
export function tituloBloco(b: Bloco): string {
  const d = descreverBloco(b)
  if (b.titulo) return b.titulo
  const sub = d.subtopicos[0]?.titulo
  const extra = d.subtopicos.length > 1 ? ` +${d.subtopicos.length - 1}` : ''
  return `${b.tipo === 'revisao' ? 'Revisão: ' : b.tipo === 'questoes' ? 'Questões: ' : ''}${sub ?? d.assunto}${extra}${b.partes ? ` (${b.parte}/${b.partes})` : ''}`
}

export const nomeDisciplina = (id?: string) => (id ? DISCIPLINAS.get(id)?.nome ?? '' : '')
