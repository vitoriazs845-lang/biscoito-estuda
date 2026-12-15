import { DISCIPLINAS, edital } from './edital'
import type { Bloco, CorToken } from '../types'

const BASE: Record<CorToken, string> = {
  mint: '#A8E6CF',
  sky: '#A9D6F5',
  lilac: '#DCD3F7',
  butter: '#FFF1B8',
  peach: '#FFD3C4',
}
/** variações de menta para as 7 disciplinas de Biologia */
const MENTAS = ['#A8E6CF', '#BDEFD9', '#8FDDC0', '#C8F2E0', '#9FE3CB', '#B3EAD3', '#86D7B8']
const bioIds = edital.disciplinas.filter((d) => d.grupo === 'especificos').map((d) => d.id)

export function corDisciplina(id?: string): string {
  if (!id) return '#E3F2FB'
  const i = bioIds.indexOf(id)
  if (i >= 0) return MENTAS[i % MENTAS.length]
  const d = DISCIPLINAS.get(id)
  return d ? BASE[d.cor] : '#E3F2FB'
}

export function corBloco(b: Bloco): { fundo: string; borda: string } {
  switch (b.tipo) {
    case 'revisao':
      return { fundo: '#FFF8DC', borda: '#E8CF6A' }
    case 'simulado':
      return { fundo: '#C9BCF0', borda: '#9C89DB' }
    case 'revisao-geral':
      return { fundo: '#E3F2FB', borda: '#6BB3E6' }
    case 'redacao':
      return { fundo: '#CFE6F8', borda: '#6BB3E6' }
    default: {
      const c = corDisciplina(b.disciplinaId)
      return { fundo: c, borda: escurecer(c) }
    }
  }
}

function escurecer(hex: string, f = 0.78) {
  const n = parseInt(hex.slice(1), 16)
  const r = Math.round(((n >> 16) & 255) * f)
  const g = Math.round(((n >> 8) & 255) * f)
  const b = Math.round((n & 255) * f)
  return `rgb(${r} ${g} ${b})`
}

export const ICONE_TIPO: Record<Bloco['tipo'], string> = {
  estudo: '📖',
  revisao: '🔁',
  questoes: '✏️',
  redacao: '📝',
  simulado: '⭐',
  'revisao-geral': '🌀',
}
