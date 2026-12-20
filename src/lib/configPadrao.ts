import type { Config, JanelaDia } from '../types'
import { edital } from './edital'

/** Rotina de telas: 1ª hora sem redes, duas janelas curtas de redes e desligar as telas à noite. */
export const janelasPadrao = (): JanelaDia[] => [
  { id: 'manha-sem-redes', tipo: 'sem-tela', rotulo: 'Manhã sem redes', inicio: '08:00', fim: '09:00' },
  { id: 'almoco', tipo: 'refeicao', rotulo: 'Almoço e descanso', inicio: '12:00', fim: '14:00' },
  { id: 'redes-1', tipo: 'redes', rotulo: '1ª janela de redes (15 min)', inicio: '12:45', fim: '13:00' },
  { id: 'redes-2', tipo: 'redes', rotulo: '2ª janela de redes (15 min)', inicio: '20:30', fim: '20:45' },
  { id: 'telas-off', tipo: 'sem-tela', rotulo: 'Telas desligadas · celular fora do quarto', inicio: '22:30', fim: '23:30' },
]

export const MIN_POR_DIA_PADRAO = 300
export const POMODORO_PADRAO = { foco: 50, pausa: 10, pausaLonga: 20, ciclosAteLonga: 3 }

export function configPadrao(hoje: string): Config {
  return {
    id: 'main',
    dataProva: edital.dataProva,
    inicio: hoje,
    minutosPorDia: Array(7).fill(MIN_POR_DIA_PADRAO),
    horaInicio: '09:00',
    pausaEntreBlocosMin: 10,
    blocoMaxMin: 50,
    diasSimuladoFinal: 14,
    diaRedacao: 6,
    diaConsolidacao: 0,
    versaoAgendador: 3,
    pomodoro: { ...POMODORO_PADRAO },
    janelas: janelasPadrao(),
  }
}
