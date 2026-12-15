import { useEffect, useMemo, useState } from 'react'
import { Plus, Trash2 } from 'lucide-react'
import { registrarQuestoes } from '../db/acoes'
import { db } from '../db/db'
import { hojeISO } from '../lib/datas'
import { DISCIPLINAS, TOPICOS, disciplinasEstudo } from '../lib/edital'
import { useQuestoes } from '../lib/useDados'
import { useUI } from '../store/ui'
import { Barra } from './Trilha'
import { replanejar } from '../db/acoes'
import { temDificuldade } from '../lib/revisoes'

const META = 70

export function Questoes() {
  const registros = useQuestoes()
  const { topicoSelecionado, dizer } = useUI()
  const discs = disciplinasEstudo()
  const [disc, setDisc] = useState(discs[0].id)
  const [topico, setTopico] = useState(discs[0].topicos[0].id)
  const [feitas, setFeitas] = useState('')
  const [acertos, setAcertos] = useState('')
  const [fonte, setFonte] = useState('')
  const [data, setData] = useState(hojeISO())
  const [erro, setErro] = useState('')

  useEffect(() => {
    if (topicoSelecionado && TOPICOS.has(topicoSelecionado)) {
      setDisc(TOPICOS.get(topicoSelecionado)!.disciplina.id)
      setTopico(topicoSelecionado)
    }
  }, [topicoSelecionado])

  const salvar = async (e: React.FormEvent) => {
    e.preventDefault()
    const f = Number(feitas)
    const a = Number(acertos)
    if (!f || f < 1 || a < 0 || a > f) {
      setErro('Confira os números: os acertos precisam estar entre 0 e o total de questões feitas.')
      return
    }
    setErro('')
    await registrarQuestoes({ data, topicoId: topico, disciplinaId: disc, feitas: f, acertos: a, fonte: fonte || undefined })
    setFeitas('')
    setAcertos('')
    // acerto baixo: o agendador encaixa uma revisão extra do tópico
    const todos = await db.questoes.where('topicoId').equals(topico).toArray()
    const q = todos.reduce((s, r) => ({ f: s.f + r.feitas, a: s.a + r.acertos }), { f: 0, a: 0 })
    const p = await db.progresso.get(topico)
    if (p?.estudadoEm && temDificuldade(p, q)) {
      await replanejar()
      useUI.setState({ fala: `Esse tópico está com ${Math.round((q.a / q.f) * 100)}% de acerto. Já encaixei uma revisão extra no seu planejamento 🐾`, humor: 'feliz' })
    } else dizer(a / f >= META / 100 ? 'blocoFeito' : 'abrir', a / f >= META / 100 ? 'comemorando' : 'feliz')
  }

  const porDisc = useMemo(() => {
    const m = new Map<string, { f: number; a: number }>()
    for (const r of registros) {
      const s = m.get(r.disciplinaId) ?? { f: 0, a: 0 }
      s.f += r.feitas
      s.a += r.acertos
      m.set(r.disciplinaId, s)
    }
    return m
  }, [registros])

  const fracos = useMemo(() => {
    const m = new Map<string, { f: number; a: number }>()
    for (const r of registros) {
      const s = m.get(r.topicoId) ?? { f: 0, a: 0 }
      s.f += r.feitas
      s.a += r.acertos
      m.set(r.topicoId, s)
    }
    return [...m.entries()].filter(([, s]) => s.f >= 3 && (s.a / s.f) * 100 < META).sort((a, b) => a[1].a / a[1].f - b[1].a / b[1].f)
  }, [registros])

  const totF = registros.reduce((s, r) => s + r.feitas, 0)
  const totA = registros.reduce((s, r) => s + r.acertos, 0)
  const topicosDisc = DISCIPLINAS.get(disc)?.topicos ?? []

  return (
    <section className="flex flex-col gap-8">
      <header>
        <h1 className="text-3xl text-tinta">Questões</h1>
        <p className="text-sm text-cinza mt-1">Registre o que resolveu. Tópicos abaixo de 70% de acerto ganham revisão extra no planejamento.</p>
      </header>
      <div className="grid gap-5 lg:grid-cols-[380px_1fr]">
      <form onSubmit={salvar} className="cartao p-5 flex flex-col gap-3 h-fit">
        <h2 className="text-lg">Registrar questões</h2>
        <label className="flex flex-col gap-1 text-sm">Disciplina
          <select className="campo" value={disc} onChange={(e) => { setDisc(e.target.value); setTopico(DISCIPLINAS.get(e.target.value)!.topicos[0].id) }}>
            {discs.map((d) => <option key={d.id} value={d.id}>{d.nome}</option>)}
          </select>
        </label>
        <label className="flex flex-col gap-1 text-sm">Tópico
          <select className="campo" value={topico} onChange={(e) => setTopico(e.target.value)}>
            {topicosDisc.map((t) => <option key={t.id} value={t.id}>{t.titulo}</option>)}
          </select>
        </label>
        <div className="grid grid-cols-2 gap-2">
          <label className="flex flex-col gap-1 text-sm">Feitas
            <input className="campo" type="number" min={1} inputMode="numeric" value={feitas} onChange={(e) => setFeitas(e.target.value)} required />
          </label>
          <label className="flex flex-col gap-1 text-sm">Acertos
            <input className="campo" type="number" min={0} inputMode="numeric" value={acertos} onChange={(e) => setAcertos(e.target.value)} required />
          </label>
        </div>
        <div className="grid grid-cols-2 gap-2">
          <label className="flex flex-col gap-1 text-sm">Fonte
            <input className="campo" placeholder="ex.: FCC 2023" value={fonte} onChange={(e) => setFonte(e.target.value)} />
          </label>
          <label className="flex flex-col gap-1 text-sm">Data
            <input className="campo" type="date" value={data} onChange={(e) => setData(e.target.value)} />
          </label>
        </div>
        {erro && <p className="text-sm bg-alerta-50 rounded-xl px-3 py-2">{erro}</p>}
        <button className="botao botao-primario"><Plus size={18} /> Salvar</button>
      </form>

      <div className="flex flex-col gap-4">
        <div className="cartao p-5">
          <div className="flex justify-between items-end mb-3 flex-wrap gap-2">
            <h3 className="text-base font-semibold">Acerto por disciplina</h3>
            <span className="text-sm text-cinza">
              {totF} questões · <b className="text-tinta">{totF ? Math.round((totA / totF) * 100) : 0}%</b> de acerto · meta {META}%
            </span>
          </div>
          {porDisc.size === 0 && <p className="text-sm text-cinza">Ainda não há registros. Bora resolver umas questões da FCC? ✏️</p>}
          <ul className="flex flex-col gap-2">
            {discs.filter((d) => porDisc.has(d.id)).map((d) => {
              const s = porDisc.get(d.id)!
              const pct = (s.a / s.f) * 100
              return (
                <li key={d.id}>
                  <div className="flex justify-between text-sm">
                    <span>{d.nome}</span>
                    <span className={pct < META ? 'font-bold text-alerta' : 'font-bold text-salvia-700'}>{Math.round(pct)}% <span className="text-cinza font-normal">({s.a}/{s.f})</span></span>
                  </div>
                  <Barra valor={pct / 100} cor={pct < META ? '#C4664F' : '#8EAA8A'} />
                </li>
              )
            })}
          </ul>
        </div>

        {fracos.length > 0 && (
          <div className="cartao p-5 bg-areia">
            <h3 className="text-base font-semibold">Tópicos com revisão extra</h3>
            <p className="text-sm text-cinza mb-2">Tópicos com menos de {META}% de acerto (mínimo de 3 questões):</p>
            <ul className="text-sm flex flex-col gap-1">
              {fracos.slice(0, 10).map(([id, s]) => (
                <li key={id} className="flex justify-between gap-2">
                  <span>{TOPICOS.get(id)?.topico.titulo} <span className="text-cinza">· {TOPICOS.get(id)?.disciplina.nome}</span></span>
                  <b>{Math.round((s.a / s.f) * 100)}%</b>
                </li>
              ))}
            </ul>
          </div>
        )}

        <div className="cartao p-5">
          <h3 className="text-base font-semibold mb-2">Últimos registros</h3>
          <ul className="divide-y divide-linha text-sm">
            {registros.slice(0, 30).map((r) => (
              <li key={r.id} className="flex items-center gap-2 py-2">
                <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ background: '#CFC6E8' }} />
                <span className="flex-1 min-w-0 truncate">{TOPICOS.get(r.topicoId)?.topico.titulo}</span>
                <span className="text-cinza shrink-0">{r.data.split('-').reverse().slice(0, 2).join('/')}</span>
                <b className="shrink-0">{r.acertos}/{r.feitas}</b>
                <button className="p-2 rounded-full hover:bg-alerta-50" aria-label="Apagar registro" onClick={() => db.questoes.delete(r.id)}>
                  <Trash2 size={16} />
                </button>
              </li>
            ))}
            {!registros.length && <li className="py-2 text-cinza">Nada por aqui ainda.</li>}
          </ul>
        </div>
      </div>
    </div>
    </section>
  )
}
