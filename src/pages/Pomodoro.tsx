import { useEffect } from 'react'
import { Pause, Play, RotateCcw, SkipForward, Check } from 'lucide-react'
import { Biscoito } from '../components/Biscoito/Biscoito'
import { definirStatus } from '../db/acoes'
import { tituloBloco } from '../lib/blocos'
import { hojeISO, iso, somaDias } from '../lib/datas'
import { useBlocos, useConfig, usePomodoros } from '../lib/useDados'
import { usePomodoro } from '../store/pomodoro'
import { useUI } from '../store/ui'

const NOME_FASE = { foco: 'Foco', pausa: 'Pausa', pausaLonga: 'Pausa longa' }

export function Pomodoro() {
  const config = useConfig()
  const blocos = useBlocos()
  const sessoes = usePomodoros()
  const p = usePomodoro()
  const { blocoPomodoro, dizer } = useUI()

  useEffect(() => {
    p.configurar(config.pomodoro)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [config.pomodoro.foco, config.pomodoro.pausa, config.pomodoro.pausaLonga, config.pomodoro.ciclosAteLonga])

  useEffect(() => {
    if (blocoPomodoro) usePomodoro.setState({ blocoId: blocoPomodoro })
  }, [blocoPomodoro])

  const bloco = blocos.find((b) => b.id === p.blocoId)
  const hoje = hojeISO()
  const proximos = blocos.filter((b) => b.data === hoje && b.status === 'pendente').sort((a, b) => a.hora.localeCompare(b.hora))

  const total = (p.fase === 'foco' ? p.duracoes.foco : p.fase === 'pausa' ? p.duracoes.pausa : p.duracoes.pausaLonga) * 60
  const frac = 1 - p.restanteSeg / total
  const mm = String(Math.floor(p.restanteSeg / 60)).padStart(2, '0')
  const ss = String(p.restanteSeg % 60).padStart(2, '0')

  useEffect(() => {
    document.title = p.rodando ? `${mm}:${ss} · ${NOME_FASE[p.fase]}` : 'Biscoito Estuda'
  }, [mm, ss, p.rodando, p.fase])

  const minDia = (d: string) => sessoes.filter((s) => iso(new Date(s.inicio)) === d).reduce((a, s) => a + s.minutos, 0)
  const semana = Array.from({ length: 7 }, (_, i) => somaDias(hoje, i - 6))
  const minSemana = semana.reduce((a, d) => a + minDia(d), 0)
  const totalH = sessoes.reduce((a, s) => a + s.minutos, 0) / 60
  const max = Math.max(60, ...semana.map(minDia))

  const R = 110
  const C = 2 * Math.PI * R
  const corFase = p.fase === 'foco' ? '#6BB3E6' : '#6FCFA8'

  return (
    <section className="grid gap-4 md:grid-cols-[1fr_320px]">
      <div className="cartao p-6 flex flex-col items-center gap-4">
        <span className={`px-4 py-1 rounded-full text-sm font-bold ${p.fase === 'foco' ? 'bg-ceu-100 text-ceu-700' : 'bg-menta-100 text-menta-700'}`}>
          {NOME_FASE[p.fase]} · ciclo {p.ciclos + (p.fase === 'foco' ? 1 : 0)}
        </span>
        <div className="relative w-[260px] h-[260px]">
          <svg viewBox="0 0 260 260" className="absolute inset-0" aria-hidden>
            <circle cx="130" cy="130" r={R} fill="none" stroke="#E3F2FB" strokeWidth="16" />
            {frac > 0.002 && <circle
              cx="130" cy="130" r={R} fill="none" stroke={corFase} strokeWidth="16" strokeLinecap="round"
              strokeDasharray={`${frac * C} ${C}`} transform="rotate(-90 130 130)" style={{ transition: 'stroke-dasharray 0.5s' }}
            />}
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <Biscoito humor={p.fase === 'foco' ? (p.rodando ? 'estudando' : 'feliz') : 'dormindo'} tamanho={110} />
            <span className="titulo text-5xl tabular-nums" role="timer" aria-live="off">{mm}:{ss}</span>
          </div>
        </div>
        <div className="flex gap-2 flex-wrap justify-center">
          {p.rodando ? (
            <button className="botao botao-primario min-w-[130px]" onClick={p.pausar}><Pause size={18} /> Pausar</button>
          ) : (
            <button className="botao botao-primario min-w-[130px]" onClick={() => p.iniciar()}><Play size={18} /> {p.restanteSeg < total ? 'Continuar' : 'Começar'}</button>
          )}
          <button className="botao botao-suave" onClick={p.pular}><SkipForward size={18} /> Pular</button>
          <button className="botao botao-suave" onClick={p.reiniciar}><RotateCcw size={18} /> Zerar</button>
        </div>

        <div className="w-full max-w-md">
          {bloco ? (
            <div className="bg-fundo rounded-2xl p-3 flex items-center gap-3">
              <div className="flex-1 min-w-0">
                <p className="text-xs text-tinta-suave">Estudando agora</p>
                <p className="font-bold truncate">{tituloBloco(bloco)}</p>
              </div>
              {bloco.status !== 'feito' && (
                <button
                  className="botao botao-menta"
                  onClick={async () => {
                    await definirStatus(bloco, 'feito')
                    dizer('blocoFeito', 'comemorando')
                    usePomodoro.setState({ blocoId: undefined })
                  }}
                >
                  <Check size={18} /> Concluir
                </button>
              )}
            </div>
          ) : (
            proximos.length > 0 && (
              <label className="flex flex-col gap-1 text-sm">
                <span className="text-tinta-suave">Vincular a um bloco de hoje (opcional)</span>
                <select className="campo" value="" onChange={(e) => usePomodoro.setState({ blocoId: e.target.value || undefined })}>
                  <option value="">Escolha um bloco…</option>
                  {proximos.map((b) => (
                    <option key={b.id} value={b.id}>{b.hora} · {tituloBloco(b)}</option>
                  ))}
                </select>
              </label>
            )
          )}
        </div>
        <p className="text-xs text-tinta-suave text-center">
          {p.duracoes.foco} min de foco · {p.duracoes.pausa} min de pausa · pausa longa de {p.duracoes.pausaLonga} min a cada {p.duracoes.ciclosAteLonga} ciclos. O timer continua se você trocar de aba no app.
        </p>
      </div>

      <aside className="cartao p-4 flex flex-col gap-4">
        <h3 className="text-lg">Suas horas</h3>
        <div className="grid grid-cols-3 gap-2 text-center">
          <Num v={`${minDia(hoje)}m`} r="hoje" />
          <Num v={`${(minSemana / 60).toFixed(1).replace('.', ',')}h`} r="7 dias" />
          <Num v={`${totalH.toFixed(1).replace('.', ',')}h`} r="total" />
        </div>
        <div className="flex items-end gap-2 h-32" aria-label="Minutos de foco nos últimos 7 dias">
          {semana.map((d) => {
            const m = minDia(d)
            return (
              <div key={d} className="flex-1 flex flex-col items-center gap-1 h-full justify-end">
                <span className="text-[10px] text-tinta-suave">{m || ''}</span>
                <div className="w-full rounded-t-lg bg-menta-300" style={{ height: `${(m / max) * 100}%`, minHeight: m ? 4 : 2, opacity: m ? 1 : 0.3 }} />
                <span className="text-[10px] text-tinta-suave">{['D', 'S', 'T', 'Q', 'Q', 'S', 'S'][new Date(d + 'T12:00').getDay()]}</span>
              </div>
            )
          })}
        </div>
      </aside>
    </section>
  )
}

const Num = ({ v, r }: { v: string; r: string }) => (
  <div className="bg-ceu-100 rounded-2xl py-2">
    <div className="titulo text-xl text-ceu-700">{v}</div>
    <div className="text-[11px] text-tinta-suave">{r}</div>
  </div>
)
