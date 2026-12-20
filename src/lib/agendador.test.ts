import { describe, expect, it } from 'vitest'
import { gerarCronograma } from './agendador'
import { configPadrao } from './configPadrao'
import { diaSemana, paraMin, somaDias } from './datas'
import { disciplinasEstudo, edital } from './edital'
import { AREAS, ETAPAS, POSICAO, topicosDaEtapa } from '../data/trilha'
import type { Bloco, ProgressoTopico, RegistroQuestoes } from '../types'

const HOJE = '2026-12-15'
const FIM_ESTUDO = '2027-03-21'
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
const ordenar = (l: Bloco[]) => [...l].sort((a, b) => (a.data === b.data ? a.ordem - b.ordem : a.data < b.data ? -1 : 1))
const area = (b: Bloco) => POSICAO.get(b.topicoIds[0])?.area.id

describe('gerarCronograma (trilha pedagógica)', () => {
  const { blocos, avisos, resumo } = gerarCronograma(base())
  const estudos = ordenar(blocos.filter((b) => b.tipo === 'estudo'))

  it('agenda todos os 255 tópicos antes da reta final, uma única vez, sem avisos', () => {
    const finais = estudos.filter((b) => !b.partes || b.parte === b.partes).flatMap((b) => b.topicoIds)
    expect(new Set(finais).size).toBe(totalTopicos)
    expect(finais.length).toBe(totalTopicos)
    expect(resumo.topicosNaoAlocados).toBe(0)
    expect(avisos).toEqual([])
    expect(estudos.every((b) => b.data < FIM_ESTUDO)).toBe(true)
  })

  it('segue a ordem da trilha dentro de cada área (nada aleatório)', () => {
    for (const a of AREAS) {
      const indices = estudos.filter((b) => area(b) === a.id).flatMap((b) => b.topicoIds.map((t) => POSICAO.get(t)!.indice))
      expect(indices.length).toBeGreaterThan(0)
      for (let i = 1; i < indices.length; i++) expect(indices[i], `${a.id} posição ${i}`).toBeGreaterThanOrEqual(indices[i - 1])
    }
  })

  it('começa Biologia pelos Fundamentos e Bioquímica', () => {
    const bio = [...new Set(estudos.filter((b) => area(b) === 'biologia').flatMap((b) => b.topicoIds))]
    expect(bio.slice(0, 4)).toEqual(['bio-evolucao-07', 'bio-citologia-01', 'bio-citologia-02', 'bio-citologia-03'])
  })

  it('só apresenta uma etapa depois de concluir as etapas pré-requisito', () => {
    const fim = new Map<string, string>()
    for (const b of estudos) if (!b.partes || b.parte === b.partes) for (const t of b.topicoIds) fim.set(t, b.data)
    const inicioEtapa = new Map<string, string>()
    for (const b of estudos) for (const t of b.topicoIds) {
      const e = POSICAO.get(t)!.etapa.id
      if (!inicioEtapa.has(e)) inicioEtapa.set(e, b.data)
    }
    for (const [eid, ini] of inicioEtapa) {
      for (const pre of ETAPAS.get(eid)!.etapa.prerequisitos) {
        for (const t of topicosDaEtapa(ETAPAS.get(pre)!.etapa)) expect(fim.get(t)! <= ini, `${t} antes de ${eid}`).toBe(true)
      }
    }
  })

  it('não passa da capacidade diária', () => {
    const porDia = new Map<string, number>()
    for (const b of blocos) porDia.set(b.data, (porDia.get(b.data) ?? 0) + b.duracaoMin)
    for (const [, min] of porDia) expect(min).toBeLessThanOrEqual(300)
  })

  it('dá ~75% do tempo de conteúdo à Biologia', () => {
    const conteudo = blocos.filter((b) => (b.tipo === 'estudo' || b.tipo === 'questoes') && !b.consolidacao)
    const total = conteudo.reduce((s, b) => s + b.duracaoMin, 0)
    const bio = conteudo.filter((b) => area(b) === 'biologia').reduce((s, b) => s + b.duracaoMin, 0)
    expect(bio / total).toBeGreaterThan(0.68)
    expect(bio / total).toBeLessThan(0.82)
  })

  it('organiza o dia: revisões → Biologia → uma área de Gerais → redação', () => {
    const porDia = new Map<string, Bloco[]>()
    for (const b of blocos.filter((x) => x.data < FIM_ESTUDO && !x.consolidacao)) {
      if (!porDia.has(b.data)) porDia.set(b.data, [])
      porDia.get(b.data)!.push(b)
    }
    const rank = (b: Bloco) => (b.tipo === 'revisao' ? 0 : b.tipo === 'redacao' ? 3 : area(b) === 'biologia' ? 1 : 2)
    let diasComUmaGerais = 0
    for (const [, l] of porDia) {
      l.sort((a, b) => a.ordem - b.ordem)
      for (let i = 1; i < l.length; i++) expect(rank(l[i])).toBeGreaterThanOrEqual(rank(l[i - 1]))
      const ger = new Set(l.filter((b) => rank(b) === 2).map(area))
      if (ger.size <= 1) diasComUmaGerais++
    }
    expect(diasComUmaGerais / porDia.size).toBeGreaterThan(0.85)
  })

  it('revisões de 24 h, 7 e 30 dias vêm depois do estudo, sem tomar o lugar do conteúdo novo', () => {
    const estudoEm = new Map<string, string>()
    for (const b of estudos) if (!b.partes || b.parte === b.partes) for (const t of b.topicoIds) estudoEm.set(t, b.data)
    const revisoes = blocos.filter((x) => x.tipo === 'revisao')
    expect(revisoes.length).toBeGreaterThan(50)
    for (const b of revisoes) {
      expect(b.revisaoDias?.length).toBe(b.topicoIds.length)
      b.topicoIds.forEach((t) => expect(b.data > estudoEm.get(t)!).toBe(true))
      expect(b.revisaoDias!.every((d) => [1, 7, 30].includes(d))).toBe(true)
    }
    const dias = new Set(revisoes.flatMap((b) => b.revisaoDias!))
    expect([...dias].sort((a, b) => a - b)).toEqual([1, 7, 30])
    // nos dias comuns, revisões ocupam no máximo ~35% do dia
    const porDia = new Map<string, number>()
    for (const b of revisoes.filter((x) => x.data < FIM_ESTUDO && diaSemana(x.data) !== 0)) porDia.set(b.data, (porDia.get(b.data) ?? 0) + b.duracaoMin)
    for (const [, m] of porDia) expect(m).toBeLessThanOrEqual(Math.ceil(300 * 0.35) + 5)
  })

  it('dia de consolidação (domingo): sem conteúdo novo, com questões e revisão da semana', () => {
    // com 5 h/dia o conteúdo acaba antes da reta final; depois disso não há "semana" para consolidar
    const ultimoEstudo = estudos.at(-1)!.data
    const domingos = [...new Set(blocos.filter((b) => b.data <= somaDias(ultimoEstudo, 7) && diaSemana(b.data) === 0).map((b) => b.data))]
    expect(domingos.length).toBeGreaterThanOrEqual(12)
    for (const d of domingos) {
      const l = blocos.filter((b) => b.data === d)
      expect(l.some((b) => b.tipo === 'estudo')).toBe(false)
      expect(l.some((b) => b.tipo === 'questoes' && b.consolidacao)).toBe(true)
      expect(l.some((b) => b.tipo === 'revisao-geral' && b.consolidacao && b.topicoIds.length > 0)).toBe(true)
    }
  })

  it('sem dia de consolidação, o domingo vira dia comum', () => {
    const r = gerarCronograma(base({ diaConsolidacao: -1 }))
    expect(r.blocos.some((b) => b.consolidacao)).toBe(false)
    expect(r.blocos.some((b) => b.tipo === 'estudo' && diaSemana(b.data) === 0)).toBe(true)
  })

  it('tem redação toda semana e simulados na reta final', () => {
    const red = blocos.filter((b) => b.tipo === 'redacao')
    expect(red.length).toBeGreaterThanOrEqual(15)
    expect(blocos.some((b) => b.tipo === 'simulado' && b.data >= FIM_ESTUDO)).toBe(true)
    expect(blocos.every((b) => b.data < '2027-04-04')).toBe(true)
  })

  it('avisa quando o tempo diário é pouco', () => {
    const r = gerarCronograma(base({ minutosPorDia: [60, 60, 60, 60, 60, 60, 60] }))
    expect(r.avisos.length).toBeGreaterThan(0)
  })

  it('respeita blocos fixos e tópicos já estudados, e continua de onde parou', () => {
    const fixo: Bloco = {
      id: 'fixo', data: '2026-12-16', hora: '08:00', ordem: 0, tipo: 'estudo', disciplinaId: 'portugues',
      topicoIds: ['portugues-05'], duracaoMin: 120, status: 'feito', editadoManual: true,
    }
    const progresso = new Map<string, ProgressoTopico>([
      ['portugues-05', { topicoId: 'portugues-05', estudadoEm: '2026-12-16', revisoes: [], dominio: 1 }],
      ['bio-evolucao-07', { topicoId: 'bio-evolucao-07', estudadoEm: '2026-12-14', revisoes: ['2026-12-15'], dominio: 2 }],
    ])
    const r = gerarCronograma({ ...base(), progresso, blocosFixos: [fixo] })
    const dia = r.blocos.filter((b) => b.data === '2026-12-16')
    expect(dia.reduce((s, b) => s + b.duracaoMin, 0)).toBeLessThanOrEqual(300 - 120)
    expect(dia.every((b) => b.hora >= '10:10')).toBe(true)
    expect(r.blocos.some((b) => b.tipo === 'estudo' && b.topicoIds.includes('portugues-05'))).toBe(false)
    expect(r.blocos.some((b) => b.tipo === 'revisao' && b.topicoIds.includes('portugues-05'))).toBe(true)
    // Biologia continua no próximo tópico da trilha
    const bio = ordenar(r.blocos.filter((b) => b.tipo === 'estudo' && area(b) === 'biologia'))
    expect(bio[0].topicoIds[0]).toBe('bio-citologia-01')
    // a revisão de 24 h já feita não é reagendada; a de 7 dias sim
    const revEvo = r.blocos.filter((b) => b.tipo === 'revisao' && b.topicoIds.includes('bio-evolucao-07'))
    expect(revEvo.flatMap((b) => b.revisaoDias!.filter((_, i) => b.topicoIds[i] === 'bio-evolucao-07'))).toEqual([7, 30])
  })

  it('não duplica tópico que já está num bloco movido à mão', () => {
    const fixo: Bloco = {
      id: 'manual', data: '2026-12-20', hora: '08:00', ordem: 0, tipo: 'estudo', disciplinaId: 'bio-citologia',
      topicoIds: ['bio-citologia-01'], duracaoMin: 50, status: 'pendente', editadoManual: true,
    }
    const r = gerarCronograma({ ...base(), blocosFixos: [fixo] })
    expect(r.blocos.some((b) => b.tipo === 'estudo' && b.topicoIds.includes('bio-citologia-01'))).toBe(false)
  })

  it('continua um tópico dividido em partes a partir da parte que falta', () => {
    const { blocos: b0 } = gerarCronograma(base())
    const p1 = ordenar(b0.filter((b) => b.tipo === 'estudo' && b.partes && b.parte === 1))[0]
    const historico = [{ ...p1, status: 'feito' as const }]
    const r = gerarCronograma({ ...base(), historico })
    const resto = r.blocos.filter((b) => b.tipo === 'estudo' && b.topicoIds[0] === p1.topicoIds[0])
    expect(resto.length).toBe(p1.partes! - 1)
    expect(resto.map((b) => b.parte)).toEqual(Array.from({ length: p1.partes! - 1 }, (_, i) => i + 2))
  })

  it('recomenda revisão extra para tópico com dificuldade ou acerto baixo', () => {
    const progresso = new Map<string, ProgressoTopico>([
      ['bio-citologia-01', { topicoId: 'bio-citologia-01', estudadoEm: '2026-12-10', revisoes: ['2026-12-11'], dominio: 1, dificuldade: true }],
      ['bio-citologia-02', { topicoId: 'bio-citologia-02', estudadoEm: '2026-12-10', revisoes: ['2026-12-11'], dominio: 2 }],
      ['bio-citologia-03', { topicoId: 'bio-citologia-03', estudadoEm: '2026-12-10', revisoes: ['2026-12-11'], dominio: 2 }],
    ])
    const questoes: RegistroQuestoes[] = [
      { id: 'q1', data: '2026-12-12', topicoId: 'bio-citologia-02', disciplinaId: 'bio-citologia', feitas: 10, acertos: 4 },
      { id: 'q2', data: '2026-12-12', topicoId: 'bio-citologia-03', disciplinaId: 'bio-citologia', feitas: 10, acertos: 9 },
    ]
    const r = gerarCronograma({ ...base(), progresso, questoes })
    const extras = r.blocos.filter((b) => b.tipo === 'revisao').flatMap((b) => b.topicoIds.filter((_, i) => b.revisaoDias![i] === 0))
    expect(extras).toContain('bio-citologia-01')
    expect(extras).toContain('bio-citologia-02')
    expect(extras).not.toContain('bio-citologia-03')
  })

  it('reta final foca nos tópicos mais fracos', () => {
    const progresso = new Map<string, ProgressoTopico>([
      ['bio-genetica-09', { topicoId: 'bio-genetica-09', estudadoEm: '2026-12-01', revisoes: [], dominio: 1, dificuldade: true }],
    ])
    const r = gerarCronograma({ ...base(), progresso })
    const primeiraGeral = ordenar(r.blocos.filter((b) => b.tipo === 'revisao-geral' && !b.consolidacao && b.titulo?.includes('Biologia')))[0]
    expect(primeiraGeral.topicoIds[0]).toBe('bio-genetica-09')
  })
})

describe('janelas da rotina (redes, sem tela, almoço)', () => {
  const { blocos } = gerarCronograma(base())
  const fim = (b: Bloco) => paraMin(b.hora) + b.duracaoMin

  it('começa a estudar às 9h, depois da primeira hora sem redes', () => {
    expect(blocos.every((b) => paraMin(b.hora) >= 9 * 60)).toBe(true)
  })

  it('nenhuma atividade invade as janelas fixas do dia', () => {
    for (const j of configPadrao(HOJE).janelas!) {
      const [ini, f] = [paraMin(j.inicio), paraMin(j.fim)]
      const invade = blocos.filter((b) => paraMin(b.hora) < f && fim(b) > ini)
      expect(invade, j.rotulo).toEqual([])
    }
  })

  it('pula o almoço: a primeira atividade da tarde começa às 14h', () => {
    const dia = blocos.filter((b) => b.data === '2026-12-16').sort((a, b) => a.hora.localeCompare(b.hora))
    expect(dia.some((b) => b.hora === '14:00')).toBe(true)
  })

  it('usa os padrões novos: 5 h por dia e Pomodoro 50/10', () => {
    const c = configPadrao(HOJE)
    expect(c.minutosPorDia).toEqual(Array(7).fill(300))
    expect(c.pomodoro.foco).toBe(50)
    expect(c.pomodoro.pausa).toBe(10)
  })
})
