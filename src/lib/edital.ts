import dados from '../data/edital.json'
import type { Disciplina, Edital, Topico } from '../types'

export const edital = dados as unknown as Edital

export const disciplinasEstudo = (e: Edital = edital) => e.disciplinas.filter((d) => d.grupo !== 'discursiva')

/** Pontos de cada disciplina na objetiva (questões × peso).
 *  As disciplinas de Biologia dividem os pontos do grupo pelo nº de tópicos. */
export function pontosPorDisciplina(e: Edital = edital): Map<string, number> {
  const m = new Map<string, number>()
  const bio = e.disciplinas.filter((d) => d.grupo === 'especificos')
  const totalBio = bio.reduce((s, d) => s + d.topicos.length, 0)
  for (const d of bio) {
    const pts = d.questoes && d.peso ? d.questoes * d.peso : (e.grupos.especificos.pontos * d.topicos.length) / totalBio
    m.set(d.id, pts)
  }
  const gerais = e.disciplinas.filter((d) => d.grupo === 'gerais')
  for (const d of gerais) {
    const pts = d.questoes ? d.questoes * (d.peso ?? e.grupos.gerais.peso) : e.grupos.gerais.pontos / gerais.length
    m.set(d.id, pts)
  }
  return m
}

export const mapaTopicos = (e: Edital = edital) => {
  const m = new Map<string, { topico: Topico; disciplina: Disciplina }>()
  for (const d of e.disciplinas) for (const t of d.topicos) m.set(t.id, { topico: t, disciplina: d })
  return m
}

export const mapaDisciplinas = (e: Edital = edital) => new Map(e.disciplinas.map((d) => [d.id, d]))

export const TOPICOS = mapaTopicos()
export const DISCIPLINAS = mapaDisciplinas()
