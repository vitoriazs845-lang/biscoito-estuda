import Dexie, { type Table } from 'dexie'
import { janelasPadrao, MIN_POR_DIA_PADRAO, POMODORO_PADRAO } from '../lib/configPadrao'
import type { Bloco, Config, ProgressoTopico, Redacao, RegistroQuestoes, SessaoPomodoro } from '../types'

/**
 * Banco local (IndexedDB). Ao mudar o schema, crie uma nova versão com migração
 * (this.version(2).stores(...).upgrade(...)) — nunca apague os dados da usuária.
 */
export class BiscoitoDB extends Dexie {
  config!: Table<Config, string>
  blocos!: Table<Bloco, string>
  progresso!: Table<ProgressoTopico, string>
  questoes!: Table<RegistroQuestoes, string>
  redacoes!: Table<Redacao, string>
  pomodoros!: Table<SessaoPomodoro, string>

  constructor() {
    super('biscoito-estuda')
    this.version(1).stores({
      config: 'id',
      blocos: 'id, data, status, tipo, disciplinaId',
      progresso: 'topicoId',
      questoes: 'id, data, topicoId, disciplinaId',
      redacoes: 'id, data',
      pomodoros: 'id, inicio',
    })
    // v2 (trilha pedagógica): só acrescenta campos novos à configuração; nenhum dado é apagado.
    // O replanejamento com o agendador novo acontece em acoes.ts (migrarSeNecessario).
    this.version(2)
      .stores({})
      .upgrade((tx) =>
        tx
          .table('config')
          .toCollection()
          .modify((c: Config) => {
            if (c.diaConsolidacao === undefined) c.diaConsolidacao = 0
          }),
      )
    // v3 (foco 50/10, 5 h por dia, janelas sem tela): só troca valores que ainda são os padrões antigos,
    // para não desfazer ajustes feitos à mão em Ajustes. Nenhum dado é apagado.
    this.version(3)
      .stores({})
      .upgrade((tx) =>
        tx
          .table('config')
          .toCollection()
          .modify((c: Config) => {
            if (c.minutosPorDia?.every((m) => m === 210)) c.minutosPorDia = Array(7).fill(MIN_POR_DIA_PADRAO)
            const p = c.pomodoro
            if (p && p.foco === 25 && p.pausa === 5 && p.pausaLonga === 15 && p.ciclosAteLonga === 4) c.pomodoro = { ...POMODORO_PADRAO }
            if (c.horaInicio === '08:00') c.horaInicio = '09:00'
            if (!c.janelas) c.janelas = janelasPadrao()
          }),
      )
  }
}

export const db = new BiscoitoDB()
