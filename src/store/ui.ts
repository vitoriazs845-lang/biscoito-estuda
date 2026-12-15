import { create } from 'zustand'
import frases from '../data/frases.json'
import type { Humor } from '../components/Biscoito/Biscoito'

export type Tipofala = keyof typeof frases
export type Pagina = 'calendario' | 'edital' | 'pomodoro' | 'questoes' | 'redacao' | 'desempenho' | 'config'

const sortear = (l: string[]) => l[Math.floor(Math.random() * l.length)]

interface Estado {
  pagina: Pagina
  irPara: (p: Pagina, extra?: { topicoId?: string; blocoId?: string }) => void
  topicoSelecionado?: string
  blocoPomodoro?: string
  humor: Humor
  fala: string
  dizer: (tipo: Tipofala, humor?: Humor, vars?: Record<string, string | number>) => void
  aviso?: string
  mostrarAviso: (msg?: string) => void
}

const paginaInicial = (): Pagina => {
  const h = location.hash.replace('#/', '') as Pagina
  return ['calendario', 'edital', 'pomodoro', 'questoes', 'redacao', 'desempenho', 'config'].includes(h) ? h : 'calendario'
}

export const useUI = create<Estado>((set) => ({
  pagina: paginaInicial(),
  irPara: (pagina, extra) => {
    location.hash = `/${pagina}`
    set({ pagina, topicoSelecionado: extra?.topicoId, blocoPomodoro: extra?.blocoId })
  },
  humor: 'feliz',
  fala: sortear(frases.abrir),
  dizer: (tipo, humor = 'feliz', vars = {}) => {
    let f = sortear(frases[tipo])
    for (const [k, v] of Object.entries(vars)) f = f.replaceAll(`{${k}}`, String(v))
    set({ fala: f, humor })
  },
  mostrarAviso: (aviso) => set({ aviso }),
}))

window.addEventListener('hashchange', () => useUI.setState({ pagina: paginaInicial() }))
