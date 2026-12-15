export type Grupo = 'especificos' | 'gerais' | 'discursiva'
export type CorToken = 'mint' | 'sky' | 'lilac' | 'butter' | 'peach'

export interface Topico {
  id: string
  titulo: string
  estimativaMin?: number
}

export interface Disciplina {
  id: string
  nome: string
  grupo: Grupo
  cor: CorToken
  questoes?: number
  peso?: number
  questoesEstimadas?: boolean
  topicos: Topico[]
}

export interface Edital {
  versao: string
  fonte: string
  dataProva: string
  objetiva: { questoes: number; alternativas: number; notaMinima: number; escala: string; pontosTotais: number }
  grupos: {
    especificos: { nome: string; questoes: number; peso: number; pontos: number }
    gerais: { nome: string; questoes: number; peso: number; pontos: number; observacao?: string }
    discursiva: { nome: string; eliminatoria: boolean; notaMinima: number; linhas: number[]; tipo: string }
  }
  disciplinas: Disciplina[]
}

export type TipoBloco = 'estudo' | 'revisao' | 'questoes' | 'redacao' | 'simulado' | 'revisao-geral'
export type StatusBloco = 'pendente' | 'feito' | 'pulado'

export interface Bloco {
  id: string
  data: string // yyyy-MM-dd
  hora: string // HH:mm
  ordem: number
  tipo: TipoBloco
  disciplinaId?: string
  topicoIds: string[]
  parte?: number
  partes?: number
  duracaoMin: number
  status: StatusBloco
  editadoManual: boolean
  titulo?: string
}

export interface Config {
  id: 'main'
  dataProva: string
  inicio: string
  /** minutos de estudo por dia da semana, índice 0 = domingo */
  minutosPorDia: number[]
  horaInicio: string
  pausaEntreBlocosMin: number
  blocoMaxMin: number
  diasSimuladoFinal: number
  /** dia da semana da redação semanal (0 = domingo) */
  diaRedacao: number
  pomodoro: { foco: number; pausa: number; pausaLonga: number; ciclosAteLonga: number }
  ultimoBackup?: string
}

export interface ProgressoTopico {
  topicoId: string
  estudadoEm?: string
  revisoes: string[]
  dominio: 0 | 1 | 2 | 3
}

export interface RegistroQuestoes {
  id: string
  data: string
  topicoId: string
  disciplinaId: string
  feitas: number
  acertos: number
  fonte?: string
}

export interface Redacao {
  id: string
  data: string
  tema: string
  linhas: number
  criterios: boolean[]
  nota?: number
  notaCorretor?: number
  obs?: string
}

export interface SessaoPomodoro {
  id: string
  inicio: string
  minutos: number
  blocoId?: string
}
