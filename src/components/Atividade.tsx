import { useState } from 'react'
import { Check, ChevronDown, CalendarClock, PencilLine, RotateCcw, SkipForward, Timer, CircleAlert } from 'lucide-react'
import { definirStatus, marcarDificuldade, moverBloco, replanejar } from '../db/acoes'
import { descreverBloco } from '../lib/blocos'
import { COR_TIPO } from '../lib/cores'
import { hojeISO, somaDias } from '../lib/datas'
import { concluirBloco } from '../lib/reacoes'
import { useProgresso } from '../lib/useDados'
import { useUI } from '../store/ui'
import type { Bloco } from '../types'

const MAX_SUB = 4

/** Uma atividade do dia: disciplina, assunto, subtópicos, tempo, tipo e conclusão. */
export function Atividade({ bloco, compacta = false }: { bloco: Bloco; compacta?: boolean }) {
  const d = descreverBloco(bloco)
  const [aberta, setAberta] = useState(false)
  const [todas, setTodas] = useState(false)
  const progresso = useProgresso()
  const { irPara } = useUI()
  const hoje = hojeISO()
  const feito = bloco.status === 'feito'
  const atrasado = bloco.status === 'pendente' && bloco.data < hoje
  const comDificuldade = bloco.topicoIds.length > 0 && bloco.topicoIds.every((id) => progresso.get(id)?.dificuldade)
  const subs = todas ? d.subtopicos : d.subtopicos.slice(0, MAX_SUB)

  const alternar = async () => {
    if (feito) await definirStatus(bloco, 'pendente')
    else {
      await concluirBloco(bloco, 'feito')
      // atividade reprogramada que foi feita depois: tira a cópia futura do cronograma
      if (bloco.reprogramado) await replanejar()
    }
  }

  const status = feito
    ? 'Concluída'
    : bloco.reprogramado
      ? 'Não realizada · conteúdo reprogramado'
      : bloco.status === 'pulado'
        ? 'Pulada'
        : atrasado
          ? 'Atrasada'
          : null

  return (
    <li className={`py-4 flex gap-3 sm:gap-4 ${bloco.status === 'pulado' ? 'opacity-60' : ''}`}>
      <button
        role="checkbox"
        aria-checked={feito}
        aria-label={feito ? `Desmarcar: ${d.assunto}` : `Concluir: ${d.assunto}`}
        onClick={alternar}
        className={`mt-0.5 shrink-0 w-[22px] h-[22px] rounded-full grid place-items-center border transition-colors ${
          feito
            ? 'bg-salvia-500 border-salvia-500 text-white'
            : atrasado
              ? 'border-alerta hover:bg-alerta-50'
              : 'border-cinza-claro hover:border-salvia-500 hover:bg-salvia-50'
        }`}
      >
        {feito && <Check size={14} strokeWidth={3} />}
      </button>

      <div className="flex-1 min-w-0">
        <p className="flex flex-wrap items-baseline gap-x-1.5 text-xs">
          <span className="rotulo">{d.disciplina}</span>
          {d.etapa && <span className="text-cinza">· {d.etapa}</span>}
        </p>
        <p className={`mt-0.5 text-[15px] font-semibold leading-snug ${feito ? 'text-cinza line-through decoration-cinza-claro' : 'text-tinta'}`}>{d.assunto}</p>
        {subs.length > 0 && !compacta && (
          <ul className="mt-1 flex flex-col gap-0.5 text-sm text-cinza">
            {subs.map((s, i) => (
              <li key={i} className="leading-snug">
                {s.titulo}
                {s.nota && <span className="text-ardosia-500"> · {s.nota}</span>}
              </li>
            ))}
            {d.subtopicos.length > MAX_SUB && (
              <li>
                <button className="text-lavanda-700 text-xs font-bold" onClick={() => setTodas(!todas)}>
                  {todas ? 'mostrar menos' : `e mais ${d.subtopicos.length - MAX_SUB}`}
                </button>
              </li>
            )}
          </ul>
        )}
        {(d.parte || status || comDificuldade) && (
          <p className="mt-1 text-xs flex flex-wrap gap-x-2">
            {d.parte && <span className="text-cinza">{d.parte}</span>}
            {status && <span className={atrasado ? 'text-alerta font-bold' : 'text-cinza'}>{status}</span>}
            {comDificuldade && <span className="text-mel font-bold">com dificuldade</span>}
          </p>
        )}

        {!compacta && (
          <button onClick={() => setAberta(!aberta)} aria-expanded={aberta} className="mt-1.5 -ml-1 text-xs text-cinza hover:text-tinta inline-flex items-center gap-0.5 px-1 rounded">
            Opções <ChevronDown size={14} className={`transition-transform ${aberta ? 'rotate-180' : ''}`} />
          </button>
        )}
        {aberta && <Acoes bloco={bloco} comDificuldade={comDificuldade} irPara={irPara} />}
      </div>

      <div className="shrink-0 text-right flex flex-col items-end gap-1">
        <span className="text-sm text-tinta tabular-nums">{bloco.duracaoMin} min</span>
        <span className="text-xs text-cinza inline-flex items-center gap-1.5">
          <span className="w-1.5 h-1.5 rounded-full" style={{ background: COR_TIPO[bloco.tipo].ponto }} aria-hidden />
          {d.tipo}
        </span>
      </div>
    </li>
  )
}

function Acoes({ bloco, comDificuldade, irPara }: { bloco: Bloco; comDificuldade: boolean; irPara: ReturnType<typeof useUI.getState>['irPara'] }) {
  const hoje = hojeISO()
  const [data, setData] = useState(bloco.data < hoje ? hoje : somaDias(bloco.data, 1))
  const pendente = bloco.status === 'pendente'
  const temTopicos = bloco.topicoIds.length > 0 && bloco.tipo !== 'simulado'

  const dificuldade = async () => {
    for (const id of bloco.topicoIds) await marcarDificuldade(id, !comDificuldade)
    await replanejar()
    useUI.setState({
      fala: comDificuldade
        ? 'Que bom que ficou mais fácil! Tirei as revisões extras desse assunto 💜'
        : 'Anotado! Vou encaixar uma revisão extra desse assunto nos próximos dias. A gente chega lá 🐾',
      humor: comDificuldade ? 'orgulhoso' : 'feliz',
    })
  }

  return (
    <div className="mt-2 flex flex-col gap-3 rounded-xl bg-fundo border border-linha p-3">
      <div className="flex flex-wrap gap-1.5">
        {pendente && (
          <button className="botao botao-suave !min-h-[36px]" onClick={() => irPara('pomodoro', { blocoId: bloco.id })}>
            <Timer size={16} /> Estudar com foco
          </button>
        )}
        {bloco.tipo === 'redacao' ? (
          <button className="botao botao-suave !min-h-[36px]" onClick={() => irPara('redacao')}>
            <PencilLine size={16} /> Registrar redação
          </button>
        ) : (
          temTopicos && (
            <button className="botao botao-suave !min-h-[36px]" onClick={() => irPara('questoes', { topicoId: bloco.topicoIds[0] })}>
              <PencilLine size={16} /> Registrar questões
            </button>
          )
        )}
        {temTopicos && bloco.tipo !== 'redacao' && (
          <button className="botao botao-suave !min-h-[36px]" aria-pressed={comDificuldade} onClick={dificuldade}>
            <CircleAlert size={16} /> {comDificuldade ? 'Já superei a dificuldade' : 'Tive dificuldade'}
          </button>
        )}
        {pendente && (
          <button className="botao botao-suave !min-h-[36px]" onClick={() => definirStatus(bloco, 'pulado')}>
            <SkipForward size={16} /> Pular
          </button>
        )}
        {bloco.status === 'pulado' && !bloco.reprogramado && (
          <button className="botao botao-suave !min-h-[36px]" onClick={() => definirStatus(bloco, 'pendente')}>
            <RotateCcw size={16} /> Voltar para pendente
          </button>
        )}
      </div>
      {pendente && (
        <form
          className="flex flex-wrap items-end gap-2"
          onSubmit={async (e) => {
            e.preventDefault()
            await moverBloco(bloco.id, data)
            useUI.setState({ fala: 'Remarcado! Esse bloco fica fixo nessa data, mesmo quando eu reorganizar 📌', humor: 'feliz' })
          }}
        >
          <label className="flex flex-col gap-1 text-xs text-cinza">
            Remarcar para
            <input type="date" className="campo !min-h-[36px] !w-auto" value={data} min={hoje} onChange={(e) => setData(e.target.value)} required />
          </label>
          <button className="botao botao-suave !min-h-[36px]">
            <CalendarClock size={16} /> Remarcar
          </button>
        </form>
      )}
      {bloco.editadoManual && <p className="text-xs text-cinza">Remarcada à mão: a reorganização automática não mexe nela.</p>}
      {bloco.tipo === 'revisao' && <p className="text-xs text-cinza">Releia seus resumos, refaça 2 ou 3 questões de cada tópico e anote o que ainda está nebuloso.</p>}
      {bloco.tipo === 'redacao' && <p className="text-xs text-cinza">Texto dissertativo-argumentativo de 20 a 30 linhas. Depois, registre a autoavaliação na aba Redação.</p>}
      {bloco.tipo === 'simulado' && <p className="text-xs text-cinza">Prova completa no tempo real: 50 questões + redação. Depois, registre os acertos na aba Questões.</p>}
    </div>
  )
}
