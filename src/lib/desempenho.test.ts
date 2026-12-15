import { describe, expect, it } from 'vitest'
import { acertoPorSemana, coberturaPorSemana, horasPorSemana, inicioSemana, notasRedacao, semanas } from './desempenho'
import { configPadrao } from './configPadrao'
import type { Bloco, ProgressoTopico } from '../types'

const config = { ...configPadrao('2026-12-15'), dataProva: '2027-04-04' }
const bloco = (data: string, min: number, extra: Partial<Bloco> = {}): Bloco => ({
  id: data + min, data, hora: '08:00', ordem: 0, tipo: 'estudo', topicoIds: [], duracaoMin: min, status: 'feito', editadoManual: false, ...extra,
})

describe('desempenho', () => {
  it('semanas começam na segunda', () => {
    expect(inicioSemana('2026-12-15')).toBe('2026-12-14')
    expect(semanas(config, '2026-12-30')).toEqual(['2026-12-14', '2026-12-21', '2026-12-28'])
  })

  it('soma horas feitas por semana e calcula a meta só a partir do início', () => {
    const h = horasPorSemana([bloco('2026-12-15', 90), bloco('2026-12-20', 30), bloco('2026-12-22', 60, { status: 'pendente' })], config, '2026-12-23')
    expect(h[0].valor).toBe(2)
    expect(h[0].meta).toBeCloseTo((6 * 210) / 60) // ter→dom
    expect(h[1].valor).toBe(0)
    expect(h[1].meta).toBeCloseTo((7 * 210) / 60)
  })

  it('calcula % de acerto por semana e deixa vazio sem questões', () => {
    const a = acertoPorSemana(
      [
        { id: '1', data: '2026-12-15', topicoId: 't', disciplinaId: 'd', feitas: 10, acertos: 6 },
        { id: '2', data: '2026-12-16', topicoId: 't', disciplinaId: 'd', feitas: 10, acertos: 8 },
      ],
      config,
      '2026-12-23',
    )
    expect(a[0].valor).toBe(70)
    expect(a[1].valor).toBeNull()
  })

  it('acumula tópicos estudados e o plano', () => {
    const progresso = new Map<string, ProgressoTopico>([['a', { topicoId: 'a', estudadoEm: '2026-12-16', revisoes: [], dominio: 1 }]])
    const blocos = [
      bloco('2026-12-17', 35, { topicoIds: ['b'], parte: 1, partes: 2, status: 'pendente' }),
      bloco('2026-12-23', 35, { topicoIds: ['b'], parte: 2, partes: 2, status: 'pendente' }),
      bloco('2026-12-18', 30, { topicoIds: ['c', 'd'], status: 'pendente' }),
    ]
    const c = coberturaPorSemana(progresso, blocos, config, '2026-12-23')
    expect(c[0]).toMatchObject({ valor: 1, meta: 3 })
    expect(c[1]).toMatchObject({ valor: 1, meta: 3 }) // o bloco de hoje (23/12) ainda não conta
  })

  it('ordena notas de redação e prefere a do corretor', () => {
    const n = notasRedacao([
      { id: '2', data: '2026-12-20', tema: 'B', linhas: 25, criterios: [], nota: 7 },
      { id: '1', data: '2026-12-13', tema: 'A', linhas: 25, criterios: [], nota: 5, notaCorretor: 6.5 },
      { id: '3', data: '2026-12-21', tema: 'C', linhas: 25, criterios: [] },
    ])
    expect(n.map((x) => x.nota)).toEqual([6.5, 7])
  })
})
