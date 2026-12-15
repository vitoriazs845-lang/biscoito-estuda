import { Biscoito } from './Biscoito/Biscoito'
import { Contagem } from './Navegacao'
import { useUI } from '../store/ui'

/**
 * Espaço fixo do Biscoito no topo de todas as páginas: mascote + balão de fala.
 * As falas mudam conforme o momento (abertura, conclusões, revisões, metas, pendências).
 */
export function Mascote() {
  const { humor, fala, dizer } = useUI()
  return (
    <div className="flex items-center gap-3">
      <button
        onClick={() => dizer(Math.random() < 0.5 ? 'curiosidades' : 'abrir', 'feliz')}
        className="shrink-0 rounded-full bg-lavanda-50 border border-lavanda-200 hover:border-lavanda-300 transition-colors"
        aria-label="Falar com o Biscoito"
        title="Clique em mim!"
      >
        <Biscoito humor={humor} tamanho={56} key={humor + fala} />
      </button>
      <p
        key={fala}
        className="fala-entra relative flex-1 min-w-0 sm:flex-none sm:max-w-xl bg-superficie border border-linha rounded-2xl px-3.5 py-2 text-[13px] sm:text-sm leading-snug text-tinta shadow-sutil"
        aria-live="polite"
      >
        {fala}
      </p>
      <div className="lg:hidden ml-auto shrink-0 self-start pt-1">
        <Contagem compacta />
      </div>
    </div>
  )
}
