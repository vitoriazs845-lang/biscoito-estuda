import { db } from './db'
import { gerarCronograma } from '../lib/agendador'
import { configPadrao } from '../lib/configPadrao'
import { hojeISO } from '../lib/datas'
import { edital } from '../lib/edital'
import type { Bloco, Config, ProgressoTopico, Redacao, RegistroQuestoes, StatusBloco } from '../types'

export async function obterConfig(): Promise<Config> {
  return (await db.config.get('main')) ?? configPadrao(hojeISO())
}

/** Primeiro acesso: cria a configuração padrão e gera o cronograma. */
export async function inicializar(): Promise<boolean> {
  if (await db.config.get('main')) return false
  await db.config.put(configPadrao(hojeISO()))
  await replanejar()
  return true
}

/**
 * Reorganiza a partir de hoje: mantém blocos concluídos, pulados e editados à mão;
 * apaga os pendentes (inclusive atrasados) e gera de novo com o que falta.
 */
export async function replanejar(): Promise<string[]> {
  const config = await obterConfig()
  const hoje = hojeISO()
  const todos = await db.blocos.toArray()
  const fixos = todos.filter((b) => b.status !== 'pendente' || (b.editadoManual && b.data >= hoje))
  const apagar = todos.filter((b) => !fixos.includes(b)).map((b) => b.id)
  const progresso = new Map((await db.progresso.toArray()).map((p) => [p.topicoId, p]))
  const r = gerarCronograma({
    edital,
    config,
    hoje,
    progresso,
    blocosFixos: fixos.filter((b) => b.data >= hoje),
  })
  await db.transaction('rw', db.blocos, async () => {
    await db.blocos.bulkDelete(apagar)
    await db.blocos.bulkAdd(r.blocos)
  })
  return r.avisos
}

export async function salvarConfig(c: Config) {
  await db.config.put(c)
}

async function progressoDe(topicoId: string): Promise<ProgressoTopico> {
  return (await db.progresso.get(topicoId)) ?? { topicoId, revisoes: [], dominio: 0 }
}

/** Muda o status de um bloco e atualiza o progresso dos tópicos. */
export async function definirStatus(bloco: Bloco, status: StatusBloco) {
  const hoje = hojeISO()
  const quando = bloco.data <= hoje ? bloco.data : hoje
  await db.transaction('rw', db.blocos, db.progresso, async () => {
    await db.blocos.update(bloco.id, { status })
    const concluiEstudo = bloco.tipo === 'estudo' && (!bloco.partes || bloco.parte === bloco.partes)
    for (const tid of bloco.topicoIds) {
      const p = await progressoDe(tid)
      if (concluiEstudo) {
        if (status === 'feito' && !p.estudadoEm) p.estudadoEm = quando
        if (status !== 'feito' && bloco.status === 'feito') p.estudadoEm = undefined
        if (status === 'feito' && p.dominio === 0) p.dominio = 1
      }
      if (bloco.tipo === 'revisao') {
        if (status === 'feito' && bloco.status !== 'feito') p.revisoes = [...p.revisoes, quando]
        if (status !== 'feito' && bloco.status === 'feito') p.revisoes = p.revisoes.slice(0, -1)
      }
      await db.progresso.put(p)
    }
  })
}

export async function moverBloco(id: string, data: string, hora: string) {
  await db.blocos.update(id, { data, hora, editadoManual: true })
}

export async function marcarTopico(topicoId: string, estudado: boolean) {
  const p = await progressoDe(topicoId)
  p.estudadoEm = estudado ? (p.estudadoEm ?? hojeISO()) : undefined
  if (estudado && p.dominio === 0) p.dominio = 1
  await db.progresso.put(p)
}

export async function definirDominio(topicoId: string, dominio: 0 | 1 | 2 | 3) {
  const p = await progressoDe(topicoId)
  await db.progresso.put({ ...p, dominio })
}

export async function registrarQuestoes(r: Omit<RegistroQuestoes, 'id'>) {
  await db.questoes.add({ ...r, id: crypto.randomUUID() })
}

export async function salvarRedacao(r: Omit<Redacao, 'id'> & { id?: string }) {
  await db.redacoes.put({ ...r, id: r.id ?? crypto.randomUUID() })
}

export async function registrarPomodoro(minutos: number, blocoId?: string) {
  await db.pomodoros.add({ id: crypto.randomUUID(), inicio: new Date().toISOString(), minutos, blocoId })
}

// ---------- backup ----------
const TABELAS = ['config', 'blocos', 'progresso', 'questoes', 'redacoes', 'pomodoros'] as const

export async function exportarBackup(): Promise<Blob> {
  const dados: Record<string, unknown> = { app: 'biscoito-estuda', versao: 1, exportadoEm: new Date().toISOString() }
  for (const t of TABELAS) dados[t] = await db.table(t).toArray()
  const c = await obterConfig()
  await db.config.put({ ...c, ultimoBackup: hojeISO() })
  return new Blob([JSON.stringify(dados, null, 2)], { type: 'application/json' })
}

export async function importarBackup(texto: string) {
  const dados = JSON.parse(texto)
  if (dados?.app !== 'biscoito-estuda') throw new Error('Este arquivo não parece ser um backup do Biscoito Estuda.')
  await db.transaction('rw', TABELAS.map((t) => db.table(t)), async () => {
    for (const t of TABELAS) {
      await db.table(t).clear()
      if (Array.isArray(dados[t])) await db.table(t).bulkAdd(dados[t])
    }
  })
}

export async function apagarTudo() {
  await db.delete()
  location.reload()
}
