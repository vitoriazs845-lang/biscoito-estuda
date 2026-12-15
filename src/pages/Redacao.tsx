import { useState } from 'react'
import { Plus, Trash2 } from 'lucide-react'
import { salvarRedacao } from '../db/acoes'
import { db } from '../db/db'
import { hojeISO } from '../lib/datas'
import { DISCIPLINAS, edital } from '../lib/edital'
import { useRedacoes } from '../lib/useDados'
import { useUI } from '../store/ui'

const CRITERIOS = (DISCIPLINAS.get('redacao')?.topicos ?? []).map((t) => t.titulo)
const MINIMA = edital.grupos.discursiva.notaMinima

export function Redacao() {
  const redacoes = useRedacoes()
  const { dizer } = useUI()
  const [tema, setTema] = useState('')
  const [data, setData] = useState(hojeISO())
  const [linhas, setLinhas] = useState('')
  const [nota, setNota] = useState('')
  const [notaCorretor, setNotaCorretor] = useState('')
  const [obs, setObs] = useState('')
  const [criterios, setCriterios] = useState<boolean[]>(CRITERIOS.map(() => false))

  const salvar = async (e: React.FormEvent) => {
    e.preventDefault()
    await salvarRedacao({
      data,
      tema,
      linhas: Number(linhas) || 0,
      criterios,
      nota: nota ? Number(nota) : undefined,
      notaCorretor: notaCorretor ? Number(notaCorretor) : undefined,
      obs: obs || undefined,
    })
    setTema('')
    setLinhas('')
    setNota('')
    setNotaCorretor('')
    setObs('')
    setCriterios(CRITERIOS.map(() => false))
    dizer('blocoFeito', 'comemorando')
  }

  const notas = redacoes.map((r) => r.notaCorretor ?? r.nota).filter((n): n is number => n !== undefined)
  const media = notas.length ? notas.reduce((a, b) => a + b, 0) / notas.length : undefined
  const n = Number(linhas)
  const foraLinhas = linhas !== '' && (n < 20 || n > 30)

  return (
    <section className="flex flex-col gap-8">
      <header>
        <h1 className="text-3xl text-tinta">Redação</h1>
        <p className="text-sm text-cinza mt-1">Treino semanal da prova discursiva, com autoavaliação pelos critérios do edital.</p>
      </header>
      <div className="grid gap-5 lg:grid-cols-[420px_1fr]">
      <form onSubmit={salvar} className="cartao p-5 flex flex-col gap-3 h-fit">
        <h2 className="text-lg">Nova redação</h2>
        <p className="text-xs text-cinza">Dissertativo-argumentativa · 20 a 30 linhas · eliminatória (mínimo {MINIMA.toFixed(1).replace('.', ',')})</p>
        <label className="flex flex-col gap-1 text-sm">Tema
          <input className="campo" value={tema} onChange={(e) => setTema(e.target.value)} required placeholder="ex.: Evasão escolar no Maranhão" />
        </label>
        <div className="grid grid-cols-2 gap-2">
          <label className="flex flex-col gap-1 text-sm">Data
            <input className="campo" type="date" value={data} onChange={(e) => setData(e.target.value)} />
          </label>
          <label className="flex flex-col gap-1 text-sm">Linhas
            <input className="campo" type="number" inputMode="numeric" value={linhas} onChange={(e) => setLinhas(e.target.value)} />
          </label>
        </div>
        {foraLinhas && <p className="text-xs bg-alerta-50 rounded-xl px-3 py-2">Atenção: o edital pede de 20 a 30 linhas.</p>}
        <fieldset className="flex flex-col gap-1">
          <legend className="text-sm mb-1">Autoavaliação: o que você cumpriu?</legend>
          {CRITERIOS.map((c, i) => (
            <label key={c} className="flex items-center gap-2 text-sm min-h-[32px]">
              <input
                type="checkbox"
                className="w-5 h-5 accent-[#8EAA8A]"
                checked={criterios[i]}
                onChange={(e) => setCriterios(criterios.map((v, j) => (j === i ? e.target.checked : v)))}
              />
              {c}
            </label>
          ))}
        </fieldset>
        <div className="grid grid-cols-2 gap-2">
          <label className="flex flex-col gap-1 text-sm">Sua nota (0–10)
            <input className="campo" type="number" step="0.1" min={0} max={10} value={nota} onChange={(e) => setNota(e.target.value)} />
          </label>
          <label className="flex flex-col gap-1 text-sm">Nota do corretor
            <input className="campo" type="number" step="0.1" min={0} max={10} value={notaCorretor} onChange={(e) => setNotaCorretor(e.target.value)} />
          </label>
        </div>
        <label className="flex flex-col gap-1 text-sm">Observações
          <textarea className="campo min-h-[70px]" value={obs} onChange={(e) => setObs(e.target.value)} />
        </label>
        <button className="botao botao-primario"><Plus size={18} /> Salvar redação</button>
      </form>

      <div className="flex flex-col gap-4">
        <div className={`cartao p-4 ${media !== undefined && media < MINIMA ? 'bg-alerta-50' : ''}`}>
          <h3 className="text-base font-semibold">Sua média</h3>
          {media === undefined ? (
            <p className="text-sm text-cinza">Registre a primeira redação para ver sua média. O calendário reserva 1 por semana, e 2 nos últimos 2 meses.</p>
          ) : (
            <p className="text-sm">
              <span className="titulo text-4xl text-lavanda-700">{media.toFixed(1).replace('.', ',')}</span> em {notas.length} redaç{notas.length > 1 ? 'ões' : 'ão'}.{' '}
              {media < MINIMA ? `Está abaixo de ${MINIMA.toFixed(1).replace('.', ',')}, que é o mínimo eliminatório. Bora caprichar nos critérios que estão faltando! 💪` : 'Acima do mínimo! Continue assim 💙'}
            </p>
          )}
        </div>
        <div className="cartao p-5">
          <h3 className="text-base font-semibold mb-2">Histórico</h3>
          <ul className="divide-y divide-linha">
            {redacoes.map((r) => (
              <li key={r.id} className="py-2 flex gap-3 items-start">
                <div className="flex-1 min-w-0">
                  <p className="font-bold text-sm">{r.tema}</p>
                  <p className="text-xs text-cinza">
                    {r.data.split('-').reverse().join('/')} · {r.linhas || '?'} linhas · {r.criterios.filter(Boolean).length}/{CRITERIOS.length} critérios
                    {r.obs ? ` · ${r.obs}` : ''}
                  </p>
                </div>
                <span className="titulo text-lg">{(r.notaCorretor ?? r.nota)?.toFixed(1).replace('.', ',') ?? '—'}</span>
                <button className="p-2 rounded-full hover:bg-alerta-50" aria-label="Apagar redação" onClick={() => db.redacoes.delete(r.id)}>
                  <Trash2 size={16} />
                </button>
              </li>
            ))}
            {!redacoes.length && <li className="py-2 text-sm text-cinza">Nenhuma redação ainda ✍️</li>}
          </ul>
        </div>
      </div>
    </div>
    </section>
  )
}
