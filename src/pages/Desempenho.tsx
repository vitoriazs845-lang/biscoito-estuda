import { useMemo } from 'react'
import { Biscoito } from '../components/Biscoito/Biscoito'
import { Grafico } from '../components/Grafico'
import { hojeISO } from '../lib/datas'
import { acertoPorSemana, coberturaPorSemana, horasPorSemana, notasRedacao } from '../lib/desempenho'
import { disciplinasEstudo, edital } from '../lib/edital'
import { sequenciaDias, useBlocos, useConfig, useProgresso, useQuestoes, useRedacoes } from '../lib/useDados'

const num = (v: number, casas = 1) => v.toFixed(casas).replace('.', ',')
const META_ACERTO = 70
const NOTA_MIN = edital.grupos.discursiva.notaMinima

export function Desempenho() {
  const config = useConfig()
  const blocos = useBlocos()
  const progresso = useProgresso()
  const questoes = useQuestoes()
  const redacoes = useRedacoes()
  const hoje = hojeISO()

  const horas = useMemo(() => horasPorSemana(blocos, config, hoje), [blocos, config, hoje])
  const acerto = useMemo(() => acertoPorSemana(questoes, config, hoje), [questoes, config, hoje])
  const cobertura = useMemo(() => coberturaPorSemana(progresso, blocos, config, hoje), [progresso, blocos, config, hoje])
  const notas = useMemo(() => notasRedacao(redacoes), [redacoes])

  const totalTopicos = disciplinasEstudo().reduce((s, d) => s + d.topicos.length, 0)
  const estudados = [...progresso.values()].filter((p) => p.estudadoEm).length
  const horasTotal = blocos.filter((b) => b.status === 'feito').reduce((s, b) => s + b.duracaoMin, 0) / 60
  const totF = questoes.reduce((s, q) => s + q.feitas, 0)
  const totA = questoes.reduce((s, q) => s + q.acertos, 0)
  const mediaRed = notas.length ? notas.reduce((s, n) => s + n.nota, 0) / notas.length : null
  const seq = sequenciaDias(blocos, hoje)

  const semanaAtual = horas[horas.length - 1]
  const coberturaAtual = cobertura[cobertura.length - 1]
  const diffPlano = coberturaAtual ? coberturaAtual.valor! - (coberturaAtual.meta ?? 0) : 0
  const acertoRecente = [...acerto].reverse().find((a) => a.valor !== null)

  const tiles = [
    { v: `${num(horasTotal)} h`, r: 'estudadas no total' },
    { v: `${estudados}/${totalTopicos}`, r: 'tópicos do edital' },
    { v: totF ? `${Math.round((totA / totF) * 100)}%` : '—', r: `de acerto (${totF} questões)` },
    { v: mediaRed === null ? '—' : num(mediaRed), r: 'média nas redações' },
    { v: String(seq), r: seq === 1 ? 'dia seguido' : 'dias seguidos' },
  ]

  return (
    <section className="flex flex-col gap-8">
      <header>
        <h1 className="text-3xl text-tinta">Desempenho</h1>
        <p className="text-sm text-cinza mt-1">Sua evolução semana a semana: horas, cobertura do edital, questões e redações.</p>
      </header>
      <ul className="grid grid-cols-2 sm:grid-cols-5 gap-y-4 border-y border-linha py-4">
        {tiles.map((t, i) => (
          <li key={t.r} className={`px-3 sm:px-4 border-linha ${i % 2 === 1 ? 'border-l' : ''} sm:border-l sm:first:border-l-0 ${i === tiles.length - 1 ? 'col-span-2 sm:col-span-1 border-l-0' : ''}`}>
            <div className="titulo text-2xl text-tinta tabular-nums leading-tight">{t.v}</div>
            <div className="text-xs text-cinza">{t.r}</div>
          </li>
        ))}
      </ul>

      <div className="grid gap-5 lg:grid-cols-2">
        <Cartao
          titulo="Horas estudadas por semana"
          resumo={semanaAtual ? `Esta semana: ${num(semanaAtual.valor ?? 0)} h de ${num(semanaAtual.meta ?? 0)} h planejadas.` : ''}
          vazio={horasTotal === 0 ? 'Conclua seus primeiros blocos no calendário para ver as horas aqui.' : undefined}
        >
          <Grafico
            tipo="barras"
            pontos={horas.map((p) => ({ rotulo: p.rotulo, valor: p.valor, ref: p.meta }))}
            cor="#CFC6E8"
            formatar={(v) => `${num(v, v % 1 ? 1 : 0)} h`}
            nomeSerie="Horas feitas"
            nomeRef="meta da rotina"
            descricao="Barras com as horas de blocos concluídos em cada semana, com a meta da rotina tracejada sobre cada barra."
          />
        </Cartao>

        <Cartao
          titulo="Tópicos do edital estudados"
          vazio={estudados === 0 ? 'Assim que você concluir os primeiros tópicos, a linha do seu progresso aparece aqui, ao lado do plano.' : undefined}
          resumo={
            coberturaAtual
              ? diffPlano >= 0
                ? `Você está em dia com o plano${diffPlano > 0 ? ` (${diffPlano} tópico${diffPlano > 1 ? 's' : ''} à frente)` : ''} 💚`
                : `${-diffPlano} tópico${diffPlano < -1 ? 's' : ''} atrás do plano. Um "Reorganizar" resolve!`
              : ''
          }
        >
          <Grafico
            tipo="linha"
            pontos={cobertura.map((p) => ({ rotulo: p.rotulo, valor: p.valor, ref: p.meta }))}
            cor="#66589A"
            formatar={(v) => String(Math.round(v))}
            nomeSerie="Estudados"
            nomeRef="plano"
            descricao="Linha com o total acumulado de tópicos estudados ao fim de cada semana, comparada à linha tracejada do plano."
          />
        </Cartao>

        <Cartao
          titulo="Acerto nas questões"
          resumo={acertoRecente ? `Última semana com questões: ${Math.round(acertoRecente.valor!)}% (meta ${META_ACERTO}%).` : ''}
          vazio={totF === 0 ? 'Registre questões na aba Questões para acompanhar seu % de acerto.' : undefined}
        >
          <Grafico
            tipo="linha"
            pontos={acerto.map((p) => ({ rotulo: p.rotulo, valor: p.valor, dica: p.detalhe }))}
            cor="#8EAA8A"
            formatar={(v) => `${Math.round(v)}%`}
            nomeSerie="Acerto"
            refConstante={{ valor: META_ACERTO, rotulo: `meta ${META_ACERTO}%` }}
            yMax={100}
            descricao="Linha com o percentual de acerto nas questões de cada semana, com a meta de 70% tracejada."
          />
        </Cartao>

        <Cartao
          titulo="Notas das redações"
          resumo={
            mediaRed === null
              ? ''
              : mediaRed >= NOTA_MIN
                ? `Média ${num(mediaRed)}: acima do mínimo de ${num(NOTA_MIN)} 💙`
                : `Média ${num(mediaRed)}: abaixo do mínimo eliminatório de ${num(NOTA_MIN)}. Bora caprichar!`
          }
          vazio={notas.length === 0 ? 'Registre suas redações (com nota) na aba Redação para ver a evolução.' : undefined}
        >
          <Grafico
            tipo="linha"
            pontos={notas.map((n) => ({ rotulo: n.rotulo, valor: n.nota, dica: n.tema }))}
            cor="#8195AB"
            formatar={(v) => num(v)}
            nomeSerie="Nota"
            refConstante={{ valor: NOTA_MIN, rotulo: `mínimo ${num(NOTA_MIN)}` }}
            yMax={10}
            descricao="Linha com a nota de cada redação, em ordem de data, com a nota mínima de 6,0 tracejada."
          />
        </Cartao>
      </div>
    </section>
  )
}

function Cartao({ titulo, resumo, vazio, children }: { titulo: string; resumo: string; vazio?: string; children: React.ReactNode }) {
  return (
    <div className="cartao p-5 flex flex-col gap-2 min-w-0">
      <h3 className="text-lg leading-tight">{titulo}</h3>
      {vazio ? (
        <div className="flex items-center gap-3 py-6">
          <Biscoito humor="feliz" tamanho={72} className="shrink-0" />
          <p className="text-sm text-cinza">{vazio}</p>
        </div>
      ) : (
        <>
          {resumo && <p className="text-sm text-cinza">{resumo}</p>}
          {children}
        </>
      )}
    </div>
  )
}
