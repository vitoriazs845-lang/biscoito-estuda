import type { Bloco } from '../types'

/**
 * Poucas cores, com função: cada TIPO de atividade tem um tom; disciplinas não ganham cores próprias
 * (o nome aparece em texto). Coral só para atraso. Ver PLANO.md, seção 4.
 */
export const COR_TIPO: Record<Bloco['tipo'], { ponto: string; rotulo: string }> = {
  estudo: { ponto: '#9A8CC8', rotulo: 'Conteúdo novo' },
  revisao: { ponto: '#8195AB', rotulo: 'Revisão' },
  questoes: { ponto: '#8EAA8A', rotulo: 'Questões' },
  redacao: { ponto: '#D9B66F', rotulo: 'Redação' },
  simulado: { ponto: '#66589A', rotulo: 'Simulado' },
  'revisao-geral': { ponto: '#8195AB', rotulo: 'Revisão geral' },
}

export const COR = {
  lavanda: '#9A8CC8',
  lavandaEscura: '#66589A',
  ardosia: '#8195AB',
  salvia: '#8EAA8A',
  salviaEscura: '#56744F',
  mel: '#D9B66F',
  alerta: '#C4664F',
  linha: '#ECE8E3',
  trilho: '#EFEBF8',
}
