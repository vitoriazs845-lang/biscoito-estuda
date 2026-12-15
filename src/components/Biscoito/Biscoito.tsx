/**
 * Biscoito — mascote ORIGINAL do app (filhote de beagle creme, orelhas caramelo,
 * mochilinha menta). Não usar Snoopy nem elementos dos Peanuts (ver PLANO.md, seção 3).
 */
export type Humor = 'feliz' | 'estudando' | 'dormindo' | 'comemorando' | 'preocupado' | 'orgulhoso'

const TINTA = '#3A4A5C'
const CREME = '#FFF4E3'
const CARAMELO = '#E0A96D'
const CARAMELO_CLARO = '#F2CB9B'
const MENTA = '#A8E6CF'
const CEU = '#A9D6F5'
const BOCHECHA = '#F8C3CF'

export function Biscoito({ humor = 'feliz', tamanho = 96, className = '' }: { humor?: Humor; tamanho?: number; className?: string }) {
  const olhosFechados = humor === 'dormindo' || humor === 'comemorando' || humor === 'orgulhoso'
  const patinhasCima = humor === 'comemorando'
  return (
    <svg
      viewBox="0 0 120 120"
      width={tamanho}
      height={tamanho}
      className={`biscoito biscoito-${humor} ${className}`}
      role="img"
      aria-label={`Biscoito, o mascote, ${humor}`}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {/* rabinho */}
      <g className="biscoito-rabo">
        <path d="M82 98 q16 -4 14 -20" fill="none" stroke={TINTA} strokeWidth="3" />
        <path d="M82 98 q16 -4 14 -20" fill="none" stroke={CARAMELO} strokeWidth="1.5" />
        <circle cx="96" cy="78" r="3.5" fill={CREME} stroke={TINTA} strokeWidth="2" />
      </g>
      {/* mochila */}
      <rect x="78" y="82" width="18" height="22" rx="6" fill={MENTA} stroke={TINTA} strokeWidth="2.5" />
      <path d="M81 90 h12" stroke={TINTA} strokeWidth="2" />
      {/* corpo */}
      <ellipse cx="60" cy="98" rx="25" ry="17" fill={CREME} stroke={TINTA} strokeWidth="3" />
      <path d="M48 86 q12 6 24 0" fill="none" stroke={MENTA} strokeWidth="4" />
      {humor === 'orgulhoso' && (
        <path d="M60 92 l3 6 6 1 -4.5 4 1 6 -5.5 -3 -5.5 3 1 -6 -4.5 -4 6 -1z" fill="#FFF1B8" stroke={TINTA} strokeWidth="1.8" />
      )}
      {/* patinhas */}
      {patinhasCima ? (
        <>
          <ellipse cx="24" cy="62" rx="7" ry="6" fill={CREME} stroke={TINTA} strokeWidth="2.5" />
          <ellipse cx="96" cy="62" rx="7" ry="6" fill={CREME} stroke={TINTA} strokeWidth="2.5" />
        </>
      ) : (
        <>
          <ellipse cx="48" cy="112" rx="8" ry="5" fill={CREME} stroke={TINTA} strokeWidth="2.5" />
          <ellipse cx="72" cy="112" rx="8" ry="5" fill={CREME} stroke={TINTA} strokeWidth="2.5" />
        </>
      )}
      {humor === 'estudando' && (
        <g>
          <path d="M42 96 l18 4 18 -4 v14 l-18 4 -18 -4z" fill={CEU} stroke={TINTA} strokeWidth="2.5" />
          <path d="M60 100 v14" stroke={TINTA} strokeWidth="2" />
        </g>
      )}
      {/* cabeça */}
      <ellipse cx="60" cy="56" rx="34" ry="30" fill={CREME} stroke={TINTA} strokeWidth="3" />
      <ellipse cx="75" cy="48" rx="10" ry="9" fill={CARAMELO_CLARO} />
      {/* orelhas */}
      <ellipse cx="27" cy="60" rx="10" ry="21" fill={CARAMELO} stroke={TINTA} strokeWidth="3" transform="rotate(14 27 60)" />
      <ellipse cx="93" cy="60" rx="10" ry="21" fill={CARAMELO} stroke={TINTA} strokeWidth="3" transform="rotate(-14 93 60)" />
      {/* bochechas */}
      <ellipse cx="42" cy="68" rx="5.5" ry="3.5" fill={BOCHECHA} />
      <ellipse cx="78" cy="68" rx="5.5" ry="3.5" fill={BOCHECHA} />
      {/* olhos */}
      {olhosFechados ? (
        humor === 'dormindo' ? (
          <g fill="none" stroke={TINTA} strokeWidth="2.5">
            <path d="M44 57 q4 4 8 0" />
            <path d="M68 57 q4 4 8 0" />
          </g>
        ) : (
          <g fill="none" stroke={TINTA} strokeWidth="2.5">
            <path d="M44 59 q4 -6 8 0" />
            <path d="M68 59 q4 -6 8 0" />
          </g>
        )
      ) : (
        <g>
          <ellipse cx="48" cy="57" rx="4" ry="5" fill={TINTA} />
          <ellipse cx="72" cy="57" rx="4" ry="5" fill={TINTA} />
          <circle cx="49.5" cy="55" r="1.5" fill="#fff" />
          <circle cx="73.5" cy="55" r="1.5" fill="#fff" />
        </g>
      )}
      {humor === 'estudando' && (
        <g fill="none" stroke={TINTA} strokeWidth="1.8">
          <circle cx="48" cy="57" r="8" />
          <circle cx="72" cy="57" r="8" />
          <path d="M56 57 h8" />
        </g>
      )}
      {humor === 'preocupado' && (
        <g fill="none" stroke={TINTA} strokeWidth="2.2">
          <path d="M42 46 l9 -3" />
          <path d="M78 46 l-9 -3" />
        </g>
      )}
      {/* focinho e boca */}
      <ellipse cx="60" cy="66" rx="6" ry="4.2" fill="#6B4A3A" />
      <circle cx="58" cy="64.8" r="1.3" fill="#fff" opacity="0.7" />
      {humor === 'comemorando' ? (
        <path d="M53 72 q7 12 14 0 z" fill="#F4A6B0" stroke={TINTA} strokeWidth="2.2" />
      ) : humor === 'preocupado' ? (
        <path d="M55 76 q5 -4 10 0" fill="none" stroke={TINTA} strokeWidth="2.2" />
      ) : humor === 'dormindo' ? (
        <path d="M57 74 q3 2 6 0" fill="none" stroke={TINTA} strokeWidth="2.2" />
      ) : (
        <path d="M53 72 q3.5 4 7 0 q3.5 4 7 0" fill="none" stroke={TINTA} strokeWidth="2.2" />
      )}
      {humor === 'dormindo' && (
        <text x="92" y="26" fontSize="14" fontFamily="Fredoka, sans-serif" fill={TINTA} className="biscoito-zz">
          z<tspan fontSize="10" dy="-6">z</tspan>
        </text>
      )}
      {humor === 'comemorando' && (
        <g className="biscoito-confete">
          <circle cx="14" cy="22" r="3" fill={MENTA} />
          <rect x="100" y="16" width="6" height="6" rx="1.5" fill={CEU} transform="rotate(20 103 19)" />
          <circle cx="104" cy="40" r="2.5" fill="#FFF1B8" stroke={TINTA} strokeWidth="1" />
          <rect x="16" y="38" width="5" height="5" rx="1.5" fill="#DCD3F7" transform="rotate(-15 18 40)" />
          <circle cx="60" cy="10" r="2.5" fill="#FFD3C4" />
        </g>
      )}
    </svg>
  )
}
