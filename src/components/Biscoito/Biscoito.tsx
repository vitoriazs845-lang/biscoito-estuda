/**
 * Biscoito — mascote ORIGINAL do app (filhote de beagle creme, orelhas caramelo,
 * coleira menta com plaquinha de coração, mochilinha menta).
 * Estilo: traço delineado e uniforme (contorno 2.6, detalhes internos 1.4), kawaii.
 * Não usar Snoopy nem elementos dos Peanuts (ver PLANO.md, seção 3).
 */
export type Humor = 'feliz' | 'estudando' | 'dormindo' | 'comemorando' | 'preocupado' | 'orgulhoso'

const TINTA = '#3A4A5C'
const CREME = '#FFF4E3'
const CREME_CLARO = '#FFFBF4'
const CARAMELO = '#E3AA6E'
const CARAMELO_INTERNO = '#F0C796'
const MANCHA = '#F4D2A8'
const MENTA = '#A8E6CF'
const MENTA_ESCURA = '#7FD4B2'
const CEU = '#A9D6F5'
const MANTEIGA = '#FFF1B8'
const BOCHECHA = '#F9C5D1'
const RISCO_BOCHECHA = '#EC9BB0'
const FOCINHO = '#6B4A3A'

const C = 2.6 // contorno
const D = 1.4 // detalhes

/** orelha esquerda; a direita é espelhada */
const ORELHA = 'M37 33 C25 31 16 43 16 59 C16 73 22 82 29 80 C36 78 39 66 39 52 C39 43 39 36 37 33Z'
const ORELHA_INTERNA = 'M33 40 C25 41 21 51 21 61 C21 70 25 75 28.5 73.5 C32.5 71.5 34 63 34 54 C34 48 34 43 33 40Z'
const CABECA = 'M60 25 C83 25 96 40 96 57 C96 75 80 86 60 86 C40 86 24 75 24 57 C24 40 37 25 60 25Z'
const CORPO = 'M37 104 C35 91 45 83 60 83 C75 83 85 91 83 104 C82.5 112 74 116.5 60 116.5 C46 116.5 37.5 112 37 104Z'

function Pata({ x, y, rx = 8, ry = 5 }: { x: number; y: number; rx?: number; ry?: number }) {
  return (
    <g>
      <ellipse cx={x} cy={y} rx={rx} ry={ry} fill={CREME} stroke={TINTA} strokeWidth={C} />
      <path d={`M${x - 2.6} ${y - ry + 1.8} v3 M${x + 2.6} ${y - ry + 1.8} v3`} stroke={TINTA} strokeWidth={D} />
    </g>
  )
}

export function Biscoito({ humor = 'feliz', tamanho = 96, className = '' }: { humor?: Humor; tamanho?: number; className?: string }) {
  const olhosFelizes = humor === 'comemorando' || humor === 'orgulhoso'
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
      fill="none"
    >
      {/* rabinho com pontinha branca */}
      <g className="biscoito-rabo">
        <path d="M82 104 C93 104 101 97 102 88" stroke={TINTA} strokeWidth={C + 3.4} />
        <path d="M82 104 C93 104 101 97 102 88" stroke={CARAMELO} strokeWidth={3.4} />
        <ellipse cx="102.2" cy="85" rx="3.6" ry="4.4" fill={CREME_CLARO} stroke={TINTA} strokeWidth={C} transform="rotate(8 102.2 85)" />
      </g>

      {/* mochila */}
      <rect x="75" y="85" width="21" height="23" rx="6.5" fill={MENTA} stroke={TINTA} strokeWidth={C} />
      <path d="M75.5 93.5 C80 96 91 96 95.5 93.5" stroke={TINTA} strokeWidth={D} />
      <rect x="80.5" y="99" width="10" height="5.5" rx="2.2" fill={MENTA_ESCURA} stroke={TINTA} strokeWidth={D} />

      {/* corpo + barriguinha */}
      <path d={CORPO} fill={CREME} stroke={TINTA} strokeWidth={C} />
      <ellipse cx="60" cy="104" rx="12.5" ry="8.5" fill={CREME_CLARO} />

      {/* coleira com plaquinha de coração */}
      <path d="M43.5 87.5 C52 93 68 93 76.5 87.5" stroke={TINTA} strokeWidth={7.6} />
      <path d="M43.5 87.5 C52 93 68 93 76.5 87.5" stroke={MENTA} strokeWidth={4.4} />
      <path
        d="M60 99.2 C56.2 96.6 55 94.4 56.2 92.9 C57.3 91.6 59.1 92 60 93.4 C60.9 92 62.7 91.6 63.8 92.9 C65 94.4 63.8 96.6 60 99.2Z"
        fill={MANTEIGA}
        stroke={TINTA}
        strokeWidth={D + 0.2}
      />
      {humor === 'orgulhoso' && (
        <path
          d="M47 93.5 l1.6 3.3 3.6 .5 -2.6 2.5 .6 3.6 -3.2 -1.7 -3.2 1.7 .6 -3.6 -2.6 -2.5 3.6 -.5z"
          fill={MANTEIGA}
          stroke={TINTA}
          strokeWidth={D}
        />
      )}

      {/* patinhas */}
      <Pata x={49} y={113.5} />
      <Pata x={71} y={113.5} />

      {humor === 'estudando' && (
        <g>
          <path d="M40 99 C47 97 55 98 60 101 C65 98 73 97 80 99 V112 C73 110 65 111 60 114 C55 111 47 110 40 112Z" fill={CEU} stroke={TINTA} strokeWidth={C} />
          <path d="M60 101 V114" stroke={TINTA} strokeWidth={D} />
          <path d="M45 102.5 C49 101.8 52 102 55 103.2 M45 106.5 C49 105.8 52 106 55 107.2 M65 103.2 C68 102 71 101.8 75 102.5" stroke={TINTA} strokeWidth={D - 0.3} opacity="0.55" />
        </g>
      )}

      {/* cabeça */}
      <path d={CABECA} fill={CREME} stroke={TINTA} strokeWidth={C} />
      <path d="M70 38 C77.5 37 82.5 43 82 50.5 C81.5 57 75 60 69.5 57.5 C64 55 63 47 65.5 42.5 C66.8 40 68.2 38.4 70 38Z" fill={MANCHA} />
      {/* topetinho */}
      <path d="M55 26.5 C56 22.5 60 21 63 23.5 C61 23.4 59.6 24.6 59.6 26" stroke={TINTA} strokeWidth={D + 0.4} fill={CREME} />

      {/* orelhas com parte interna */}
      {[false, true].map((espelho) => (
        <g key={String(espelho)} transform={espelho ? 'matrix(-1 0 0 1 120 0)' : undefined}>
          <path d={ORELHA} fill={CARAMELO} stroke={TINTA} strokeWidth={C} />
          <path d={ORELHA_INTERNA} fill={CARAMELO_INTERNO} />
        </g>
      ))}

      {/* bochechas com risquinhos */}
      {[40.5, 79.5].map((x) => (
        <g key={x}>
          <ellipse cx={x} cy="68.5" rx="6" ry="3.6" fill={BOCHECHA} />
          <path d={`M${x - 3.6} 69.6 l1.6 -2.4 M${x - 0.8} 69.6 l1.6 -2.4 M${x + 2} 69.6 l1.6 -2.4`} stroke={RISCO_BOCHECHA} strokeWidth={1.1} />
        </g>
      ))}

      {/* olhos */}
      {humor === 'dormindo' ? (
        <g stroke={TINTA} strokeWidth={C}>
          <path d="M43 58.5 C45 61.5 51 61.5 53 58.5" />
          <path d="M67 58.5 C69 61.5 75 61.5 77 58.5" />
        </g>
      ) : olhosFelizes ? (
        <g stroke={TINTA} strokeWidth={C}>
          <path d="M43 60.5 C45 55.5 51 55.5 53 60.5" />
          <path d="M67 60.5 C69 55.5 75 55.5 77 60.5" />
        </g>
      ) : (
        <g>
          {[48, 72].map((x) => (
            <g key={x}>
              <ellipse cx={x} cy="58" rx="5" ry="6" fill={TINTA} />
              <circle cx={x + 1.8} cy="55.4" r="2" fill="#fff" />
              <circle cx={x - 1.6} cy="60.6" r="1" fill="#fff" />
            </g>
          ))}
        </g>
      )}
      {humor === 'estudando' && (
        <g stroke={TINTA} strokeWidth={D + 0.2}>
          <circle cx="48" cy="58" r="9" fill="#ffffff" fillOpacity="0.25" />
          <circle cx="72" cy="58" r="9" fill="#ffffff" fillOpacity="0.25" />
          <path d="M57 57 C59 55.6 61 55.6 63 57" />
        </g>
      )}
      {humor === 'preocupado' && (
        <g stroke={TINTA} strokeWidth={D + 0.4}>
          <path d="M42.5 47.5 C45.5 45 49 44 52 44.5" />
          <path d="M77.5 47.5 C74.5 45 71 44 68 44.5" />
        </g>
      )}

      {/* focinho e boquinha */}
      <path d="M55.2 65 C57.5 63.2 62.5 63.2 64.8 65 C65.2 67.6 62.8 69.8 60 70 C57.2 69.8 54.8 67.6 55.2 65Z" fill={FOCINHO} stroke={TINTA} strokeWidth={D} />
      <ellipse cx="58.3" cy="65.2" rx="1.6" ry="0.9" fill="#fff" opacity="0.75" />
      {humor === 'comemorando' ? (
        <g>
          <path d="M60 70 V71.5" stroke={TINTA} strokeWidth={D + 0.2} />
          <path d="M53.5 72 C55 79.5 65 79.5 66.5 72 C62.5 73.2 57.5 73.2 53.5 72Z" fill="#F4A6B0" stroke={TINTA} strokeWidth={D + 0.6} />
          <path d="M57 76.6 C58.6 75.2 61.4 75.2 63 76.6" stroke="#E07B93" strokeWidth={D} />
        </g>
      ) : humor === 'preocupado' ? (
        <path d="M60 70 V72 M55.5 76 C57.5 73.8 62.5 73.8 64.5 76" stroke={TINTA} strokeWidth={D + 0.6} />
      ) : humor === 'dormindo' ? (
        <path d="M60 70 V72 M57.5 73.8 C59 75 61 75 62.5 73.8" stroke={TINTA} strokeWidth={D + 0.6} />
      ) : (
        <path d="M60 70 V72.2 M54.5 72.6 C55.8 75.6 59 75.6 60 72.2 C61 75.6 64.2 75.6 65.5 72.6" stroke={TINTA} strokeWidth={D + 0.6} />
      )}

      {humor === 'comemorando' && (
        <g>
          <Pata x={13} y={33} rx={6.5} ry={5.5} />
          <Pata x={107} y={33} rx={6.5} ry={5.5} />
          <g className="biscoito-confete" strokeWidth={D} stroke={TINTA}>
            <circle cx="22" cy="14" r="3" fill={MENTA} />
            <rect x="99" y="13" width="6" height="6" rx="1.6" fill={CEU} transform="rotate(20 102 16)" />
            <path d="M92 18 l1.2 2.6 2.8 .4 -2 1.9 .5 2.8 -2.5 -1.3 -2.5 1.3 .5 -2.8 -2 -1.9 2.8 -.4z" fill={MANTEIGA} />
            <rect x="26" y="9" width="5" height="5" rx="1.4" fill="#DCD3F7" transform="rotate(-15 28.5 11.5)" />
            <circle cx="84" cy="10" r="2.4" fill="#FFD3C4" />
          </g>
        </g>
      )}
      {humor === 'dormindo' && (
        <g className="biscoito-zz" stroke={TINTA} strokeWidth={D + 0.4}>
          <path d="M91 19 h7 l-7 8 h7" />
          <path d="M101 9 h5 l-5 5.6 h5" />
        </g>
      )}
    </svg>
  )
}
