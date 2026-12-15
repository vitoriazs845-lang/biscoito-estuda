import { useEffect, useRef } from 'react'
import { X, Timer, PencilLine, Check, SkipForward, RotateCcw } from 'lucide-react'
import { format, parseISO } from 'date-fns'
import { ptBR } from 'date-fns/locale'
import { definirStatus } from '../../db/acoes'
import { db } from '../../db/db'
import { corBloco, ICONE_TIPO } from '../../lib/cores'
import { nomeDisciplina, tituloBloco } from '../../lib/blocos'
import { TOPICOS } from '../../lib/edital'
import { hojeISO } from '../../lib/datas'
import { useUI } from '../../store/ui'
import type { Bloco, StatusBloco } from '../../types'

const NOME_TIPO: Record<Bloco['tipo'], string> = {
  estudo: 'Estudo',
  revisao: 'Revisão espaçada',
  questoes: 'Bloco de questões',
  redacao: 'Redação',
  simulado: 'Simulado',
  'revisao-geral': 'Revisão geral',
}

export function ModalBloco({ bloco, onFechar }: { bloco: Bloco; onFechar: () => void }) {
  const { irPara, dizer } = useUI()
  const ref = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    ref.current?.showModal()
  }, [])
  const cor = corBloco(bloco)

  const mudar = async (status: StatusBloco) => {
    await definirStatus(bloco, status)
    if (status === 'feito') {
      const doDia = await db.blocos.where('data').equals(bloco.data).toArray()
      const tudo = doDia.every((b) => b.status !== 'pendente')
      if (tudo && bloco.data === hojeISO()) dizer('diaCompleto', 'comemorando')
      else dizer('blocoFeito', 'comemorando')
    }
    onFechar()
  }

  return (
    <dialog
      ref={ref}
      onClose={onFechar}
      onClick={(e) => e.target === ref.current && onFechar()}
      className="cartao m-auto w-[min(92vw,460px)] p-0 text-tinta backdrop:bg-tinta/30 backdrop:backdrop-blur-[2px]"
      aria-labelledby="titulo-bloco"
    >
      <div className="p-5 flex flex-col gap-3">
        <div className="flex items-start gap-3">
          <span className="text-2xl rounded-2xl w-12 h-12 grid place-items-center border-2 shrink-0" style={{ background: cor.fundo, borderColor: cor.borda }}>
            {ICONE_TIPO[bloco.tipo]}
          </span>
          <div className="flex-1 min-w-0">
            <p className="text-xs font-bold uppercase tracking-wide text-tinta-suave">
              {NOME_TIPO[bloco.tipo]}
              {bloco.disciplinaId && bloco.disciplinaId !== 'redacao' ? ` · ${nomeDisciplina(bloco.disciplinaId)}` : ''}
            </p>
            <h2 id="titulo-bloco" className="text-lg leading-tight">{tituloBloco(bloco)}</h2>
            <p className="text-sm text-tinta-suave first-letter:uppercase">
              {format(parseISO(bloco.data), "EEEE, d 'de' MMMM", { locale: ptBR })} · {bloco.hora} · {bloco.duracaoMin} min
            </p>
          </div>
          <button onClick={onFechar} className="p-2 rounded-full hover:bg-ceu-100" aria-label="Fechar">
            <X size={20} />
          </button>
        </div>

        {bloco.topicoIds.length > 0 && (
          <ul className="flex flex-col gap-1 max-h-48 overflow-auto bg-fundo rounded-2xl p-3 text-sm">
            {bloco.topicoIds.map((id) => {
              const t = TOPICOS.get(id)
              return (
                <li key={id} className="flex gap-2">
                  <span aria-hidden>•</span>
                  <span>
                    {t?.topico.titulo}
                    {bloco.tipo === 'revisao' && <span className="text-tinta-suave"> ({t?.disciplina.nome})</span>}
                  </span>
                </li>
              )
            })}
          </ul>
        )}
        {bloco.tipo === 'revisao' && <p className="text-sm text-tinta-suave">Releia seus resumos, refaça 2 ou 3 questões de cada tópico e anote o que ainda está nebuloso.</p>}
        {bloco.tipo === 'redacao' && <p className="text-sm text-tinta-suave">Texto dissertativo-argumentativo de 20 a 30 linhas. Depois, registre sua autoavaliação na aba Redação.</p>}
        {bloco.tipo === 'simulado' && <p className="text-sm text-tinta-suave">Prova completa no tempo real: 50 questões + redação. Depois, registre os acertos na aba Questões.</p>}

        <div className="flex flex-wrap gap-2 pt-1">
          {bloco.status !== 'feito' ? (
            <button className="botao botao-menta" onClick={() => mudar('feito')}>
              <Check size={18} /> Concluído
            </button>
          ) : (
            <button className="botao botao-suave" onClick={() => mudar('pendente')}>
              <RotateCcw size={18} /> Desfazer
            </button>
          )}
          {bloco.status === 'pendente' && (
            <button className="botao botao-suave" onClick={() => mudar('pulado')}>
              <SkipForward size={18} /> Pular
            </button>
          )}
          {bloco.status === 'pulado' && (
            <button className="botao botao-suave" onClick={() => mudar('pendente')}>
              <RotateCcw size={18} /> Voltar para pendente
            </button>
          )}
          <button className="botao botao-primario" onClick={() => irPara('pomodoro', { blocoId: bloco.id })}>
            <Timer size={18} /> Pomodoro
          </button>
          {bloco.tipo === 'redacao' ? (
            <button className="botao botao-suave" onClick={() => irPara('redacao')}>
              <PencilLine size={18} /> Registrar redação
            </button>
          ) : (
            bloco.topicoIds.length > 0 && (
              <button className="botao botao-suave" onClick={() => irPara('questoes', { topicoId: bloco.topicoIds[0] })}>
                <PencilLine size={18} /> Registrar questões
              </button>
            )
          )}
        </div>
        {bloco.editadoManual && <p className="text-xs text-tinta-suave">📌 Bloco movido à mão: "Reorganizar" não mexe nele.</p>}
      </div>
    </dialog>
  )
}
