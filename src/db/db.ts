import Dexie, { type Table } from 'dexie'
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
  }
}

export const db = new BiscoitoDB()
