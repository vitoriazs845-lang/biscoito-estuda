/**
 * Cálculos da trilha de aprendizagem (funções puras, testadas em trilha.test.ts).
 */
import { AREAS, ETAPAS, POSICAO, topicosDaEtapa, type Area, type Etapa } from '../data/trilha'
import type { ProgressoTopico, RegistroQuestoes } from '../types'

export type Progresso = Map<string, Pick<ProgressoTopico, 'estudadoEm' | 'revisoes'> & Partial<ProgressoTopico>>
export type EstadoEtapa = 'concluida' | 'atual' | 'iniciada' | 'futura' | 'fora-do-edital'

export interface ResumoEtapa {
  previstos: number
  concluidos: number
  pendentes: number
  /** % de acerto nas questões registradas para os tópicos da etapa (null se não houver) */
  acerto: number | null
  questoes: number
  revisoes: number
}

export type AcertoTopico = Map<string, { f: number; a: number }>

export function acertoPorTopico(registros: RegistroQuestoes[]): AcertoTopico {
  const m: AcertoTopico = new Map()
  for (const r of registros) {
    const s = m.get(r.topicoId) ?? { f: 0, a: 0 }
    s.f += r.feitas
    s.a += r.acertos
    m.set(r.topicoId, s)
  }
  return m
}

export function resumoEtapa(etapa: Etapa, progresso: Progresso, acerto: AcertoTopico = new Map()): ResumoEtapa {
  const ids = topicosDaEtapa(etapa)
  const concluidos = ids.filter((id) => progresso.get(id)?.estudadoEm).length
  let f = 0
  let a = 0
  let revisoes = 0
  for (const id of ids) {
    const q = acerto.get(id)
    if (q) {
      f += q.f
      a += q.a
    }
    const p = progresso.get(id)
    revisoes += (p?.revisoes.length ?? 0) + (p?.revisoesExtras?.length ?? 0)
  }
  return { previstos: ids.length, concluidos, pendentes: ids.length - concluidos, acerto: f ? (a / f) * 100 : null, questoes: f, revisoes }
}

/** A etapa atual é a primeira (na ordem da trilha) que ainda tem tópicos pendentes. */
export function etapaAtual(area: Area, progresso: Progresso): Etapa | undefined {
  return area.etapas.find((e) => topicosDaEtapa(e).some((id) => !progresso.get(id)?.estudadoEm))
}

export function estadoEtapa(area: Area, etapa: Etapa, progresso: Progresso): EstadoEtapa {
  const ids = topicosDaEtapa(etapa)
  if (!ids.length) return 'fora-do-edital'
  const feitos = ids.filter((id) => progresso.get(id)?.estudadoEm).length
  if (feitos === ids.length) return 'concluida'
  if (etapaAtual(area, progresso)?.id === etapa.id) return 'atual'
  return feitos > 0 ? 'iniciada' : 'futura'
}

/** Próximo tópico não estudado na sequência da área. */
export function proximoTopico(area: Area, progresso: Progresso): string | undefined {
  for (const e of area.etapas) for (const id of topicosDaEtapa(e)) if (!progresso.get(id)?.estudadoEm) return id
  return undefined
}

/**
 * Pré-requisitos ainda incompletos de um tópico (orientação, nunca bloqueio).
 * Considera as etapas pré-requisito diretas e, dentro da própria etapa, os tópicos anteriores.
 */
export function prerequisitosPendentes(topicoId: string, progresso: Progresso): { etapa: Etapa; pendentes: number }[] {
  const pos = POSICAO.get(topicoId)
  if (!pos) return []
  const out: { etapa: Etapa; pendentes: number }[] = []
  for (const pid of pos.etapa.prerequisitos) {
    const e = ETAPAS.get(pid)?.etapa
    if (!e) continue
    const pendentes = topicosDaEtapa(e).filter((id) => !progresso.get(id)?.estudadoEm).length
    if (pendentes > 0) out.push({ etapa: e, pendentes })
  }
  return out
}

/** Tópicos do edital que contam para o progresso (todas as áreas da trilha). */
export const TODOS_TOPICOS = AREAS.flatMap((a) => a.etapas.flatMap(topicosDaEtapa))
