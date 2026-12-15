/**
 * Gráfico em SVG puro no estilo "delineado" do app: barras e marcadores com contorno
 * na cor da tinta, grade recessiva, referência (meta/plano) tracejada e neutra.
 * Uma série por gráfico; a referência é sempre cinza tracejada, nunca uma 2ª cor.
 */
import { useEffect, useId, useRef, useState } from 'react'

export interface PontoGrafico {
  rotulo: string
  valor: number | null
  /** referência deste ponto (ex.: meta da semana, plano) */
  ref?: number
  dica?: string
}

interface Props {
  tipo: 'barras' | 'linha'
  pontos: PontoGrafico[]
  cor: string
  formatar: (v: number) => string
  nomeSerie: string
  /** linha de referência constante (ex.: 70% ou nota 6,0) */
  refConstante?: { valor: number; rotulo: string }
  /** nome da referência por ponto (ex.: "meta", "plano") */
  nomeRef?: string
  yMax?: number
  altura?: number
  descricao: string
}

const TINTA = '#3A4A5C'
const SUAVE = '#5F7083'
const GRADE = '#E3EEF4'
const M = { topo: 14, dir: 44, base: 26, esq: 36 }

function niceMax(v: number) {
  if (v <= 0) return 1
  const p = 10 ** Math.floor(Math.log10(v))
  const n = v / p
  return (n <= 1 ? 1 : n <= 2 ? 2 : n <= 2.5 ? 2.5 : n <= 5 ? 5 : 10) * p
}

export function Grafico({ tipo, pontos, cor, formatar, nomeSerie, refConstante, nomeRef, yMax, altura = 210, descricao }: Props) {
  const caixa = useRef<HTMLDivElement>(null)
  const [larg, setLarg] = useState(600)
  const [ativo, setAtivo] = useState<number | null>(null)
  const id = useId()

  useEffect(() => {
    const el = caixa.current
    if (!el) return
    const ro = new ResizeObserver(([e]) => setLarg(Math.max(260, e.contentRect.width)))
    ro.observe(el)
    return () => ro.disconnect()
  }, [])

  const valores = pontos.flatMap((p) => [p.valor ?? 0, p.ref ?? 0])
  const max = yMax ?? niceMax(Math.max(...valores, refConstante?.valor ?? 0) * 1.1)
  const w = larg - M.esq - M.dir
  const h = altura - M.topo - M.base
  const n = pontos.length
  const passo = w / Math.max(1, n)
  const x = (i: number) => M.esq + passo * i + passo / 2
  const y = (v: number) => M.topo + h - (Math.min(v, max) / max) * h
  const divisoes = Number.isInteger(max / 4) || max % 5 !== 0 ? 4 : 5
  const ticks = Array.from({ length: divisoes + 1 }, (_, i) => (i / divisoes) * max)
  const cadaRotulo = Math.max(1, Math.ceil(n / Math.floor(w / 44)))
  const largBarra = Math.max(6, Math.min(34, passo * 0.56))

  const barra = (i: number, v: number) => {
    const bx = x(i) - largBarra / 2
    const topo = y(v)
    const base = y(0)
    const r = Math.min(4, (base - topo) / 2, largBarra / 2)
    if (base - topo < 0.5) return null
    return `M${bx} ${base} V${topo + r} Q${bx} ${topo} ${bx + r} ${topo} H${bx + largBarra - r} Q${bx + largBarra} ${topo} ${bx + largBarra} ${topo + r} V${base}`
  }

  // linha: segmentos só entre pontos com valor
  const caminhoLinha = () => {
    let d = ''
    let caneta = false
    pontos.forEach((p, i) => {
      if (p.valor === null) {
        caneta = false
        return
      }
      d += `${caneta ? 'L' : 'M'}${x(i)} ${y(p.valor)} `
      caneta = true
    })
    return d
  }
  const caminhoRef = () =>
    pontos.map((p, i) => (p.ref === undefined ? '' : `${i === 0 || pontos[i - 1].ref === undefined ? 'M' : 'L'}${x(i)} ${y(p.ref)}`)).join(' ')

  const ultimoComValor = [...pontos].map((p, i) => [p, i] as const).reverse().find(([p]) => p.valor !== null)
  const p = ativo !== null ? pontos[ativo] : null

  return (
    <figure className="m-0 flex flex-col gap-2">
      {nomeRef && (
        <div className="flex gap-4 text-xs text-tinta-suave" aria-hidden>
          <span className="flex items-center gap-1.5">
            {tipo === 'barras' ? (
              <span className="w-3 h-3 rounded-[3px] border-[1.5px]" style={{ background: cor, borderColor: TINTA }} />
            ) : (
              <span className="w-4 h-[3px] rounded" style={{ background: cor, outline: `1px solid ${TINTA}` }} />
            )}
            {nomeSerie}
          </span>
          <span className="flex items-center gap-1.5">
            <svg width="18" height="6"><path d="M1 3 H17" stroke={SUAVE} strokeWidth="2" strokeDasharray="4 3" strokeLinecap="round" /></svg>
            {nomeRef}
          </span>
        </div>
      )}
      <div ref={caixa} className="relative" onMouseLeave={() => setAtivo(null)}>
        <svg width={larg} height={altura} role="img" aria-labelledby={`${id}-d`} className="block overflow-visible">
          <title id={`${id}-d`}>{descricao}</title>
          {ticks.map((t) => (
            <g key={t}>
              <line x1={M.esq} x2={M.esq + w} y1={y(t)} y2={y(t)} stroke={t === 0 ? '#C9DCE6' : GRADE} strokeWidth={t === 0 ? 1.5 : 1} />
              <text x={M.esq - 6} y={y(t) + 4} textAnchor="end" fontSize="11" fill={SUAVE}>
                {formatar(t)}
              </text>
            </g>
          ))}
          {pontos.map((pt, i) =>
            i % cadaRotulo === 0 ? (
              <text key={i} x={x(i)} y={altura - 6} textAnchor="middle" fontSize="11" fill={SUAVE}>
                {pt.rotulo}
              </text>
            ) : null,
          )}
          {ativo !== null && <rect x={x(ativo) - passo / 2} y={M.topo} width={passo} height={h} fill="#E3F2FB" opacity="0.7" rx="6" />}

          {refConstante && (
            <g>
              <line x1={M.esq} x2={M.esq + w} y1={y(refConstante.valor)} y2={y(refConstante.valor)} stroke={SUAVE} strokeWidth="1.6" strokeDasharray="5 4" strokeLinecap="round" />
              <text x={M.esq + w + 4} y={y(refConstante.valor) + 4} fontSize="11" fill={SUAVE}>
                {refConstante.rotulo}
              </text>
            </g>
          )}

          {tipo === 'barras' ? (
            <g>
              {pontos.map((pt, i) => {
                const d = pt.valor ? barra(i, pt.valor) : null
                return d ? <path key={i} d={d} fill={cor} stroke={TINTA} strokeWidth="1.6" strokeLinejoin="round" /> : null
              })}
              {pontos.map((pt, i) =>
                pt.ref === undefined ? null : (
                  <line key={`r${i}`} x1={x(i) - largBarra / 2 - 3} x2={x(i) + largBarra / 2 + 3} y1={y(pt.ref)} y2={y(pt.ref)} stroke={SUAVE} strokeWidth="2" strokeDasharray="4 3" strokeLinecap="round" />
                ),
              )}
            </g>
          ) : (
            <g>
              {pontos.some((pt) => pt.ref !== undefined) && (
                <path d={caminhoRef()} fill="none" stroke={SUAVE} strokeWidth="2" strokeDasharray="5 4" strokeLinecap="round" strokeLinejoin="round" />
              )}
              <path d={caminhoLinha()} fill="none" stroke={TINTA} strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
              <path d={caminhoLinha()} fill="none" stroke={cor} strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
              {pontos.map((pt, i) =>
                pt.valor === null ? null : (
                  <circle key={i} cx={x(i)} cy={y(pt.valor)} r={ativo === i ? 6 : 4.5} fill={cor} stroke={TINTA} strokeWidth="1.6" />
                ),
              )}
              {ultimoComValor && (
                <text x={x(ultimoComValor[1]) + 9} y={y(ultimoComValor[0].valor!) - 8} fontSize="11" fontWeight="700" fill={TINTA}>
                  {formatar(ultimoComValor[0].valor!)}
                </text>
              )}
            </g>
          )}

          {pontos.map((pt, i) => (
            <rect
              key={`h${i}`}
              x={x(i) - passo / 2}
              y={M.topo}
              width={passo}
              height={h + M.base}
              fill="transparent"
              tabIndex={0}
              aria-label={`${pt.rotulo}: ${pt.valor === null ? 'sem dados' : formatar(pt.valor)}${pt.ref !== undefined && nomeRef ? `, ${nomeRef} ${formatar(pt.ref)}` : ''}`}
              onMouseEnter={() => setAtivo(i)}
              onFocus={() => setAtivo(i)}
              onBlur={() => setAtivo(null)}
              onClick={() => setAtivo(i)}
              style={{ outline: 'none' }}
            />
          ))}
        </svg>
        {p && ativo !== null && (
          <div
            className="absolute pointer-events-none cartao !rounded-xl px-3 py-2 text-xs whitespace-nowrap z-10"
            style={
              x(ativo) + passo / 2 + 170 < larg
                ? { left: x(ativo) + passo / 2 + 6, top: M.topo }
                : { left: x(ativo) - passo / 2 - 6, top: M.topo, transform: 'translateX(-100%)' }
            }
            role="status"
          >
            <div className="font-bold">{p.rotulo}</div>
            <div>
              {nomeSerie}: <b>{p.valor === null ? '—' : formatar(p.valor)}</b>
            </div>
            {p.ref !== undefined && nomeRef && (
              <div className="text-tinta-suave">
                {nomeRef}: {formatar(p.ref)}
              </div>
            )}
            {p.dica && <div className="text-tinta-suave">{p.dica}</div>}
          </div>
        )}
      </div>
      <details className="text-xs text-tinta-suave">
        <summary className="cursor-pointer w-fit">Ver dados em tabela</summary>
        <table className="mt-2 w-full max-w-md text-left">
          <thead>
            <tr>
              <th className="py-1 pr-3 font-bold">Período</th>
              <th className="py-1 pr-3 font-bold">{nomeSerie}</th>
              {nomeRef && <th className="py-1 font-bold">{nomeRef}</th>}
            </tr>
          </thead>
          <tbody>
            {pontos.map((pt, i) => (
              <tr key={i} className="border-t border-borda">
                <td className="py-1 pr-3">{pt.rotulo}</td>
                <td className="py-1 pr-3">{pt.valor === null ? '—' : formatar(pt.valor)}</td>
                {nomeRef && <td className="py-1">{pt.ref === undefined ? '—' : formatar(pt.ref)}</td>}
              </tr>
            ))}
          </tbody>
        </table>
      </details>
    </figure>
  )
}
