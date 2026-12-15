import { useEffect, useRef } from 'react'
import { Flame } from 'lucide-react'
import { Biscoito } from './Biscoito/Biscoito'
import { useUI } from '../store/ui'
import { diffDias, hojeISO } from '../lib/datas'
import { atrasados, sequenciaDias, useBlocos, useConfig } from '../lib/useDados'

export function Cabecalho() {
  const config = useConfig()
  const blocos = useBlocos()
  const { humor, fala, dizer } = useUI()
  const hoje = hojeISO()
  const faltam = diffDias(config.dataProva, hoje)
  const seq = sequenciaDias(blocos, hoje)
  const saudou = useRef(false)

  // falas automáticas ao abrir o app (uma vez, quando os dados chegam)
  useEffect(() => {
    if (saudou.current || blocos.length === 0) return
    saudou.current = true
    if (faltam === 1) dizer('vesperaProva', 'comemorando')
    else if (atrasados(blocos, hoje).length > 0) dizer('atraso', 'preocupado')
    else if ([3, 7, 14, 30, 60, 100].includes(seq)) dizer('sequencia', 'orgulhoso', { n: seq })
    else if (faltam > 0 && faltam <= 14) dizer('retaFinal', 'feliz', { n: faltam })
    else if (Math.random() < 0.35) dizer('curiosidades', 'feliz')
  }, [blocos, faltam, hoje, seq, dizer])

  return (
    <header className="flex items-center gap-3 px-4 pt-4 pb-2 max-w-6xl mx-auto w-full">
      <button
        onClick={() => dizer(Math.random() < 0.5 ? 'curiosidades' : 'abrir', 'feliz')}
        className="shrink-0 rounded-full bg-menta-100 border-2 border-menta-300 p-1"
        aria-label="Falar com o Biscoito"
        title="Clique em mim!"
      >
        <Biscoito humor={humor} tamanho={72} key={humor + fala} />
      </button>
      <div className="relative flex-1 min-w-0">
        <div className="cartao px-4 py-2 text-sm sm:text-base leading-snug" aria-live="polite">
          {fala}
        </div>
        <span className="absolute -left-2 top-5 w-3 h-3 rotate-45 bg-white border-l-2 border-b-2 border-borda" aria-hidden />
      </div>
      <div className="hidden sm:flex flex-col items-end gap-1 shrink-0">
        <div className="titulo text-lg text-ceu-700">
          {faltam > 0 ? (
            <>Faltam <b className="text-2xl">{faltam}</b> dias 🐶</>
          ) : faltam === 0 ? (
            'É hoje! Boa prova 💙'
          ) : (
            'Prova realizada 🎓'
          )}
        </div>
        <div className="text-sm text-tinta-suave flex items-center gap-1">
          <Flame size={16} className="text-pessego" fill="#FFD3C4" /> {seq} dia{seq === 1 ? '' : 's'} seguido{seq === 1 ? '' : 's'}
        </div>
      </div>
    </header>
  )
}

export function ContagemMobile() {
  const config = useConfig()
  const blocos = useBlocos()
  const faltam = diffDias(config.dataProva, hojeISO())
  const seq = sequenciaDias(blocos)
  return (
    <div className="sm:hidden flex justify-between px-4 pb-2 text-sm">
      <span className="titulo text-ceu-700">{faltam > 0 ? `Faltam ${faltam} dias para a prova` : faltam === 0 ? 'É hoje!' : 'Prova realizada'}</span>
      <span className="text-tinta-suave">🔥 {seq}</span>
    </div>
  )
}
