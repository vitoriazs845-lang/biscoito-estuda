import { describe, expect, it } from 'vitest'
import { AREAS, ETAPAS, POSICAO, SEQUENCIA, topicosDaEtapa } from '../data/trilha'
import { disciplinasEstudo } from './edital'
import { estadoEtapa, etapaAtual, prerequisitosPendentes, proximoTopico, resumoEtapa, type Progresso } from './trilha'

describe('trilha de aprendizagem', () => {
  const doEdital = disciplinasEstudo().flatMap((d) => d.topicos.map((t) => t.id))

  it('contém todos os tópicos do edital, exatamente uma vez', () => {
    const naTrilha = AREAS.flatMap((a) => a.etapas.flatMap(topicosDaEtapa))
    expect(new Set(naTrilha).size).toBe(naTrilha.length)
    expect([...naTrilha].sort()).toEqual([...doEdital].sort())
    expect(POSICAO.size).toBe(doEdital.length)
  })

  it('Biologia tem as 12 etapas da sequência didática e os 102 tópicos específicos', () => {
    const bio = AREAS.find((a) => a.id === 'biologia')!
    expect(bio.etapas.map((e) => e.numero)).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12])
    expect(SEQUENCIA.get('biologia')!.length).toBe(102)
  })

  it('pré-requisitos existem, são da mesma área e vêm antes na sequência', () => {
    for (const a of AREAS) {
      a.etapas.forEach((e, i) => {
        for (const p of e.prerequisitos) {
          const alvo = ETAPAS.get(p)
          expect(alvo, `${e.id} → ${p}`).toBeDefined()
          expect(alvo!.area.id).toBe(a.id)
          expect(a.etapas.findIndex((x) => x.id === p)).toBeLessThan(i)
        }
      })
    }
  })

  it('respeita as dependências pedagógicas pedidas', () => {
    const idx = (id: string) => SEQUENCIA.get('biologia')!.indexOf(id)
    // genética molecular depois de ácidos nucleicos, núcleo e gametogênese (meiose)
    for (const base of ['bio-citologia-07', 'bio-citologia-11', 'bio-reproducao-05']) expect(idx(base)).toBeLessThan(idx('bio-genetica-02'))
    // evolução depois de genética
    expect(idx('bio-genetica-15')).toBeLessThan(idx('bio-evolucao-05'))
    // ecologia depois de classificação dos seres vivos
    expect(idx('bio-evolucao-12')).toBeLessThan(idx('bio-ecologia-01'))
    // enzimas depois de proteínas
    expect(idx('bio-citologia-04')).toBeLessThan(idx('bio-citologia-06'))
  })

  it('calcula etapa atual, próximo tópico, estado e resumo', () => {
    const bio = AREAS.find((a) => a.id === 'biologia')!
    const p: Progresso = new Map([
      ['bio-evolucao-07', { topicoId: 'bio-evolucao-07', estudadoEm: '2026-12-10', revisoes: ['2026-12-11'], dominio: 2 }],
      ['bio-citologia-01', { topicoId: 'bio-citologia-01', estudadoEm: '2026-12-12', revisoes: [], dominio: 1 }],
    ])
    expect(etapaAtual(bio, p)?.id).toBe('bio-2')
    expect(proximoTopico(bio, p)).toBe('bio-citologia-02')
    expect(estadoEtapa(bio, bio.etapas[0], p)).toBe('concluida')
    expect(estadoEtapa(bio, bio.etapas[1], p)).toBe('atual')
    expect(estadoEtapa(bio, bio.etapas[8], p)).toBe('fora-do-edital')
    const r = resumoEtapa(bio.etapas[1], p, new Map([['bio-citologia-01', { f: 10, a: 7 }]]))
    expect(r).toMatchObject({ previstos: 7, concluidos: 1, pendentes: 6, acerto: 70, revisoes: 0 })
    expect(prerequisitosPendentes('bio-genetica-05', p).map((x) => x.etapa.id)).toEqual(['bio-2', 'bio-3', 'bio-5'])
    expect(prerequisitosPendentes('bio-citologia-02', p)).toEqual([])
  })
})
