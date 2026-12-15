import { describe, expect, it } from 'vitest'
import { gerarCronograma } from './agendador'
import { configPadrao } from './configPadrao'
import { DISCIPLINAS, disciplinasEstudo, edital } from './edital'
import type { Bloco, ProgressoTopico } from '../types'

const HOJE = '2026-12-15'
let n = 0
const gerarId = () => `b${n++}`
const base = (over: Partial<ReturnType<typeof configPadrao>> = {}) => ({
  edital,
  config: { ...configPadrao(HOJE), ...over },
  hoje: HOJE,
  progresso: new Map<string, ProgressoTopico>(),
  blocosFixos: [] as Bloco[],
  gerarId,
})
const totalTopicos = disciplinasEstudo().reduce((s, d) => s + d.topicos.length, 0)

describe('gerarCronograma', () => {
  const { blocos, avisos, resumo } = gerarCronograma(base())

  it('agenda todos os 255 tópicos antes da reta final, sem avisos', () => {
    const estudados = new Set(blocos.filter((b) => b.tipo === 'estudo').flatMap((b) => b.topicoIds))
    expect(estudados.size).toBe(totalTopicos)
    expect(resumo.topicosNaoAlocados).toBe(0)
    expect(avisos).toEqual([])
    const fimEstudo = '2027-03-21'
    expect(blocos.filter((b) => b.tipo === 'estudo').every((b) => b.data < fimEstudo)).toBe(true)
  })

  it('não passa da capacidade diária', () => {
    const porDia = new Map<string, number>()
    for (const b of blocos) porDia.set(b.data, (porDia.get(b.data) ?? 0) + b.duracaoMin)
    for (const [, min] of porDia) expect(min).toBeLessThanOrEqual(210)
  })

  it('dá ~75% do tempo de estudo à Biologia', () => {
    const conteudo = blocos.filter((b) => b.tipo === 'estudo' || b.tipo === 'questoes')
    const total = conteudo.reduce((s, b) => s + b.duracaoMin, 0)
    const bio = conteudo.filter((b) => DISCIPLINAS.get(b.disciplinaId!)?.grupo === 'especificos').reduce((s, b) => s + b.duracaoMin, 0)
    expect(bio / total).toBeGreaterThan(0.68)
    expect(bio / total).toBeLessThan(0.82)
  })

  it('revisões vêm depois do estudo do tópico', () => {
    const estudoEm = new Map<string, string>()
    for (const b of blocos) if (b.tipo === 'estudo' && (!b.partes || b.parte === b.partes)) for (const t of b.topicoIds) estudoEm.set(t, b.data)
    for (const b of blocos.filter((x) => x.tipo === 'revisao')) for (const t of b.topicoIds) expect(b.data > estudoEm.get(t)!).toBe(true)
  })

  it('não coloca duas unidades seguidas da mesma disciplina no mesmo dia (quando há alternativa)', () => {
    const porDia = new Map<string, Bloco[]>()
    for (const b of blocos.filter((x) => x.tipo === 'estudo' || x.tipo === 'questoes')) {
      if (!porDia.has(b.data)) porDia.set(b.data, [])
      porDia.get(b.data)!.push(b)
    }
    let repetidos = 0
    let pares = 0
    for (const [, l] of porDia) {
      l.sort((a, b) => a.ordem - b.ordem)
      for (let i = 1; i < l.length; i++) {
        pares++
        if (l[i].disciplinaId === l[i - 1].disciplinaId) repetidos++
      }
    }
    expect(repetidos / pares).toBeLessThan(0.05)
  })

  it('tem redação toda semana e simulados na reta final', () => {
    const red = blocos.filter((b) => b.tipo === 'redacao')
    expect(red.length).toBeGreaterThanOrEqual(15)
    expect(blocos.some((b) => b.tipo === 'simulado' && b.data >= '2027-03-21')).toBe(true)
    expect(blocos.every((b) => b.data < '2027-04-04')).toBe(true)
  })

  it('avisa quando o tempo diário é pouco', () => {
    const r = gerarCronograma(base({ minutosPorDia: [60, 60, 60, 60, 60, 60, 60] }))
    expect(r.avisos.length).toBeGreaterThan(0)
  })

  it('respeita blocos fixos e tópicos já estudados', () => {
    const fixo: Bloco = {
      id: 'fixo', data: '2026-12-16', hora: '08:00', ordem: 0, tipo: 'estudo', disciplinaId: 'portugues',
      topicoIds: ['portugues-01'], duracaoMin: 120, status: 'feito', editadoManual: true,
    }
    const progresso = new Map<string, ProgressoTopico>([['portugues-01', { topicoId: 'portugues-01', estudadoEm: '2026-12-16', revisoes: [], dominio: 1 }]])
    const r = gerarCronograma({ ...base(), progresso, blocosFixos: [fixo] })
    const dia = r.blocos.filter((b) => b.data === '2026-12-16')
    expect(dia.reduce((s, b) => s + b.duracaoMin, 0)).toBeLessThanOrEqual(90)
    expect(dia.every((b) => b.hora >= '10:10')).toBe(true)
    expect(r.blocos.some((b) => b.tipo === 'estudo' && b.topicoIds.includes('portugues-01'))).toBe(false)
    expect(r.blocos.some((b) => b.tipo === 'revisao' && b.topicoIds.includes('portugues-01'))).toBe(true)
  })
})
