import { create } from 'zustand'
import frases from '../data/frases.json'
import type { Humor } from '../components/Biscoito/Biscoito'

export type Tipofala = keyof typeof frases
export type Pagina = 'inicio' | 'calendario' | 'trilha' | 'pomodoro' | 'questoes' | 'redacao' | 'desempenho' | 'config'

const PAGINAS: Pagina[] = ['inicio', 'calendario', 'trilha', 'pomodoro', 'questoes', 'redacao', 'desempenho', 'config']
/** endereços antigos continuam funcionando */
const ALIAS: Record<string, Pagina> = { edital: 'trilha', agenda: 'calendario', planejamento: 'calendario' }

/**
 * Sorteio sem repetição: guarda as últimas frases ditas (em localStorage, para valer entre visitas)
 * e evita repeti-las enquanto houver outras opções na categoria.
 */
const CHAVE_HIST = 'biscoito-falas-recentes'
function historico(): string[] {
  try {
    return JSON.parse(localStorage.getItem(CHAVE_HIST) ?? '[]')
  } catch {
    return []
  }
}
export function sortearFrase(lista: string[]): string {
  const recentes = historico()
  const novas = lista.filter((f) => !recentes.includes(f))
  const pool = novas.length ? novas : lista.filter((f) => f !== recentes.at(-1))
  const f = (pool.length ? pool : lista)[Math.floor(Math.random() * (pool.length || lista.length))]
  try {
    localStorage.setItem(CHAVE_HIST, JSON.stringify([...recentes.filter((x) => x !== f), f].slice(-12)))
  } catch {
    /* sem armazenamento */
  }
  return f
}

interface Estado {
  pagina: Pagina
  irPara: (p: Pagina, extra?: { topicoId?: string; blocoId?: string; data?: string }) => void
  topicoSelecionado?: string
  blocoPomodoro?: string
  /** dia aberto em "Meu planejamento" */
  diaSelecionado?: string
  humor: Humor
  fala: string
  dizer: (tipo: Tipofala, humor?: Humor, vars?: Record<string, string | number>) => void
  aviso?: string
  mostrarAviso: (msg?: string) => void
  menuAberto: boolean
  abrirMenu: (v: boolean) => void
}

const paginaDoHash = (): Pagina => {
  const h = location.hash.replace('#/', '')
  if (ALIAS[h]) return ALIAS[h]
  return PAGINAS.includes(h as Pagina) ? (h as Pagina) : 'inicio'
}

export const useUI = create<Estado>((set) => ({
  pagina: paginaDoHash(),
  irPara: (pagina, extra) => {
    location.hash = `/${pagina}`
    set({ pagina, topicoSelecionado: extra?.topicoId, blocoPomodoro: extra?.blocoId, menuAberto: false, ...(extra?.data ? { diaSelecionado: extra.data } : {}) })
    window.scrollTo({ top: 0 })
  },
  humor: 'feliz',
  fala: sortearFrase(frases.abrir),
  dizer: (tipo, humor = 'feliz', vars = {}) => {
    let f = sortearFrase(frases[tipo])
    for (const [k, v] of Object.entries(vars)) f = f.replaceAll(`{${k}}`, String(v))
    set({ fala: f, humor })
  },
  mostrarAviso: (aviso) => set({ aviso }),
  menuAberto: false,
  abrirMenu: (menuAberto) => set({ menuAberto }),
}))

window.addEventListener('hashchange', () => useUI.setState({ pagina: paginaDoHash(), menuAberto: false }))
