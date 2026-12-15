import type { Config } from '../types'
import { edital } from './edital'

export function configPadrao(hoje: string): Config {
  return {
    id: 'main',
    dataProva: edital.dataProva,
    inicio: hoje,
    minutosPorDia: [210, 210, 210, 210, 210, 210, 210],
    horaInicio: '08:00',
    pausaEntreBlocosMin: 10,
    blocoMaxMin: 50,
    diasSimuladoFinal: 14,
    diaRedacao: 6,
    diaConsolidacao: 0,
    versaoAgendador: 2,
    pomodoro: { foco: 25, pausa: 5, pausaLonga: 15, ciclosAteLonga: 4 },
  }
}
