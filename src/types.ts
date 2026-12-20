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
  /** revisões: intervalo (em dias) de cada tópico, na mesma ordem de topicoIds
   *  (1 = 24 h, 7 = 7 dias, 30 = 30 dias; 0 = revisão extra por dificuldade, que não conta como espaçada) */
  revisaoDias?: number[]
  /** bloco do dia de consolidação semanal */
  consolidacao?: boolean
  /** bloco que passou da data sem ser feito e foi reprogramado (fica no histórico como pulado) */
  reprogramado?: boolean
}

export type TipoJanela = 'redes' | 'sem-tela' | 'refeicao'

/** Faixa fixa da rotina diária (todos os dias): o agendador não coloca estudo nela. */
export interface JanelaDia {
  id: string
  tipo: TipoJanela
  rotulo: string
  /** HH:mm */
  inicio: string
  fim: string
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
  /** dia da semana de consolidação (revisões + questões da semana, sem conteúdo novo); -1 = nenhum */
  diaConsolidacao: number
  /** versão do agendador que gerou o cronograma atual (2 = trilha pedagógica) */
  versaoAgendador?: number
  pomodoro: { foco: number; pausa: number; pausaLonga: number; ciclosAteLonga: number }
  /** rotina fixa do dia: janelas de redes sociais, horários sem tela e refeições */
  janelas?: JanelaDia[]
  ultimoBackup?: string
}

export interface ProgressoTopico {
  topicoId: string
  estudadoEm?: string
  revisoes: string[]
  dominio: 0 | 1 | 2 | 3
  /** marcado pela usuária: "tive dificuldade" → o agendador recomenda revisão extra */
  dificuldade?: boolean
  /** datas das revisões extras concluídas */
  revisoesExtras?: string[]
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
