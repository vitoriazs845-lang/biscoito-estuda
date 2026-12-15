import { db } from './db'
import { gerarCronograma } from '../lib/agendador'
import { configPadrao } from '../lib/configPadrao'
import { hojeISO, paraHora, paraMin } from '../lib/datas'
import { POSICAO, topicosDaEtapa } from '../data/trilha'
import { edital } from '../lib/edital'
import type { Bloco, Config, ProgressoTopico, Redacao, RegistroQuestoes, StatusBloco } from '../types'

export const VERSAO_AGENDADOR = 2

export async function obterConfig(): Promise<Config> {
  const salvo = await db.config.get('main')
  return { ...configPadrao(hojeISO()), versaoAgendador: undefined, ...salvo }
}

export type ResultadoInicio = { tipo: 'novo' | 'migrado' | 'reorganizado' | 'nada'; reprogramados: number; avisos: string[] }

/**
 * Ao abrir o app:
 * - primeiro acesso: cria a configuração padrão e gera o cronograma;
 * - cronograma de versão antiga: replaneja uma vez com a trilha pedagógica (mantém o que foi feito);
 * - atividades de dias anteriores não concluídas: reprograma a partir de hoje, sem embaralhar a sequência.
 */
let inicioEmAndamento: Promise<ResultadoInicio> | null = null
export function inicializar(): Promise<ResultadoInicio> {
  // evita rodar duas vezes ao mesmo tempo (React StrictMode chama efeitos duas vezes)
  inicioEmAndamento ??= iniciar().finally(() => (inicioEmAndamento = null))
  return inicioEmAndamento
}

async function iniciar(): Promise<ResultadoInicio> {
  const salvo = await db.config.get('main')
  if (!salvo) {
    await db.config.put(configPadrao(hojeISO()))
    const r = await replanejar()
    return { tipo: 'novo', ...r }
  }
  if ((salvo.versaoAgendador ?? 1) < VERSAO_AGENDADOR) {
    const r = await replanejar()
    return { tipo: 'migrado', ...r }
  }
  const hoje = hojeISO()
  const atrasado = await db.blocos.where('data').below(hoje).and((b) => b.status === 'pendente').count()
  if (atrasado > 0) {
    const r = await replanejar()
    return { tipo: 'reorganizado', ...r }
  }
  return { tipo: 'nada', reprogramados: 0, avisos: [] }
}

/**
 * Reorganiza a partir de hoje:
 * - atividades de dias anteriores que ficaram pendentes vão para o histórico como "não realizadas"
 *   (status pulado + reprogramado) e o conteúdo volta para a fila, na mesma posição da trilha;
 * - mantém blocos concluídos, pulados e editados à mão;
 * - apaga os pendentes futuros e gera de novo com o que falta.
 */
export async function replanejar(): Promise<{ reprogramados: number; avisos: string[] }> {
  const config = await obterConfig()
  const hoje = hojeISO()
  const todos = await db.blocos.toArray()
  const atrasados = todos.filter((b) => b.status === 'pendente' && b.data < hoje)
  const fixos = todos.filter((b) => b.data >= hoje && (b.status !== 'pendente' || b.editadoManual))
  const apagar = todos.filter((b) => b.data >= hoje && b.status === 'pendente' && !b.editadoManual).map((b) => b.id)
  const progresso = new Map((await db.progresso.toArray()).map((p) => [p.topicoId, p]))
  const r = gerarCronograma({
    edital,
    config,
    hoje,
    progresso,
    blocosFixos: fixos,
    historico: todos.filter((b) => b.status === 'feito'),
    questoes: await db.questoes.toArray(),
  })
  await db.transaction('rw', db.blocos, db.config, async () => {
    for (const b of atrasados) await db.blocos.update(b.id, { status: 'pulado', reprogramado: true })
    await db.blocos.bulkDelete(apagar)
    await db.blocos.bulkAdd(r.blocos)
    await db.config.put({ ...config, versaoAgendador: VERSAO_AGENDADOR })
  })
  return { reprogramados: atrasados.length, avisos: r.avisos }
}

export async function salvarConfig(c: Config) {
  await db.config.put(c)
}

async function progressoDe(topicoId: string): Promise<ProgressoTopico> {
  return (await db.progresso.get(topicoId)) ?? { topicoId, revisoes: [], dominio: 0 }
}

/** Etapas da trilha que ficaram completas com estes tópicos. */
async function etapasConcluidas(topicoIds: string[]): Promise<string[]> {
  const etapas = new Set(topicoIds.map((id) => POSICAO.get(id)?.etapa).filter((e) => e !== undefined))
  const out: string[] = []
  for (const e of etapas) {
    const ids = topicosDaEtapa(e)
    const ps = await db.progresso.bulkGet(ids)
    if (ps.every((p) => p?.estudadoEm)) out.push(e.titulo)
  }
  return out
}

export interface EfeitoStatus {
  /** etapas da trilha concluídas com esta ação */
  etapas: string[]
}

/** Muda o status de um bloco e atualiza o progresso dos tópicos. */
export async function definirStatus(bloco: Bloco, status: StatusBloco): Promise<EfeitoStatus> {
  const hoje = hojeISO()
  const quando = bloco.data <= hoje ? bloco.data : hoje
  const concluiEstudo = bloco.tipo === 'estudo' && (!bloco.partes || bloco.parte === bloco.partes)
  await db.transaction('rw', db.blocos, db.progresso, async () => {
    await db.blocos.update(bloco.id, { status })
    for (const [i, tid] of bloco.topicoIds.entries()) {
      const p = await progressoDe(tid)
      if (concluiEstudo) {
        if (status === 'feito' && !p.estudadoEm) p.estudadoEm = quando
        if (status !== 'feito' && bloco.status === 'feito') p.estudadoEm = undefined
        if (status === 'feito' && p.dominio === 0) p.dominio = 1
      }
      if (bloco.tipo === 'revisao') {
        const extra = bloco.revisaoDias?.[i] === 0
        const lista = extra ? [...(p.revisoesExtras ?? [])] : [...p.revisoes]
        if (status === 'feito' && bloco.status !== 'feito') lista.push(quando)
        if (status !== 'feito' && bloco.status === 'feito') lista.pop()
        if (extra) p.revisoesExtras = lista
        else p.revisoes = lista
      }
      await db.progresso.put(p)
    }
  })
  return { etapas: concluiEstudo && status === 'feito' ? await etapasConcluidas(bloco.topicoIds) : [] }
}

/** Remarca um bloco para outra data (fica fixo: "Reorganizar" não mexe nele). */
export async function moverBloco(id: string, data: string, hora?: string) {
  const b = await db.blocos.get(id)
  if (!b) return
  const ultimo = (await db.blocos.where('data').equals(data).toArray()).filter((x) => x.id !== id)
  const config = await obterConfig()
  const fim = ultimo.reduce((m, x) => Math.max(m, paraMin(x.hora) + x.duracaoMin + config.pausaEntreBlocosMin), paraMin(config.horaInicio))
  await db.blocos.update(id, { data, hora: hora ?? paraHora(fim), ordem: ultimo.length, editadoManual: true })
}

export async function marcarDificuldade(topicoId: string, dificuldade: boolean) {
  const p = await progressoDe(topicoId)
  await db.progresso.put({ ...p, dificuldade })
}

export async function marcarTopico(topicoId: string, estudado: boolean): Promise<EfeitoStatus> {
  const p = await progressoDe(topicoId)
  p.estudadoEm = estudado ? (p.estudadoEm ?? hojeISO()) : undefined
  if (estudado && p.dominio === 0) p.dominio = 1
  await db.progresso.put(p)
  return { etapas: estudado ? await etapasConcluidas([topicoId]) : [] }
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
  const dados: Record<string, unknown> = { app: 'biscoito-estuda', versao: 2, exportadoEm: new Date().toISOString() }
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
  // backups antigos: completa a configuração e migra o cronograma, se preciso
  return inicializar()
}

export async function apagarTudo() {
  await db.delete()
  location.reload()
}
