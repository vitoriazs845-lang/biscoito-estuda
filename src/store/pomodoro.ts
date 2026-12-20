import { create } from 'zustand'
import { registrarPomodoro } from '../db/acoes'
import { POMODORO_PADRAO } from '../lib/configPadrao'
import { useUI } from './ui'

export type Fase = 'foco' | 'pausa' | 'pausaLonga'

interface Duracoes { foco: number; pausa: number; pausaLonga: number; ciclosAteLonga: number }

interface EstadoPomodoro {
  fase: Fase
  rodando: boolean
  fimEm?: number
  restanteSeg: number
  ciclos: number
  blocoId?: string
  duracoes: Duracoes
  configurar: (d: Duracoes) => void
  iniciar: (blocoId?: string) => void
  pausar: () => void
  reiniciar: () => void
  pular: () => void
}

let timer: ReturnType<typeof setInterval> | undefined

function bip() {
  try {
    const ctx = new AudioContext()
    ;[660, 880].forEach((f, i) => {
      const o = ctx.createOscillator()
      const g = ctx.createGain()
      o.frequency.value = f
      o.type = 'sine'
      g.gain.setValueAtTime(0.0001, ctx.currentTime + i * 0.25)
      g.gain.exponentialRampToValueAtTime(0.2, ctx.currentTime + i * 0.25 + 0.02)
      g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + i * 0.25 + 0.22)
      o.connect(g).connect(ctx.destination)
      o.start(ctx.currentTime + i * 0.25)
      o.stop(ctx.currentTime + i * 0.25 + 0.25)
    })
  } catch {
    /* sem áudio */
  }
}

function notificar(msg: string) {
  if ('Notification' in window && Notification.permission === 'granted') new Notification('Biscoito Estuda', { body: msg, icon: '/icons/icon-192.png' })
}

const segundos = (f: Fase, d: Duracoes) => (f === 'foco' ? d.foco : f === 'pausa' ? d.pausa : d.pausaLonga) * 60

export const usePomodoro = create<EstadoPomodoro>((set, get) => {
  const tick = () => {
    const { fimEm } = get()
    if (!fimEm) return
    const restante = Math.max(0, Math.round((fimEm - Date.now()) / 1000))
    set({ restanteSeg: restante })
    if (restante === 0) terminarFase()
  }

  const terminarFase = (registrar = true) => {
    clearInterval(timer)
    const { fase, ciclos, duracoes, blocoId } = get()
    if (registrar) bip()
    if (fase === 'foco') {
      if (registrar) registrarPomodoro(duracoes.foco, blocoId)
      const novosCiclos = ciclos + 1
      const proxima: Fase = novosCiclos % duracoes.ciclosAteLonga === 0 ? 'pausaLonga' : 'pausa'
      useUI.getState().dizer(Math.random() < 0.7 ? 'sessaoConcluida' : 'pausa', 'dormindo')
      notificar('Pausa! Estica as patinhas 🐾')
      set({ ciclos: novosCiclos, fase: proxima, restanteSeg: segundos(proxima, duracoes) })
      comecar()
    } else {
      useUI.getState().dizer('foco', 'estudando')
      notificar('Pausa acabou! Bora pro próximo foco 📚')
      set({ fase: 'foco', rodando: false, fimEm: undefined, restanteSeg: segundos('foco', duracoes) })
    }
  }

  const comecar = () => {
    clearInterval(timer)
    set({ rodando: true, fimEm: Date.now() + get().restanteSeg * 1000 })
    timer = setInterval(tick, 500)
  }

  return {
    fase: 'foco',
    rodando: false,
    restanteSeg: POMODORO_PADRAO.foco * 60,
    ciclos: 0,
    duracoes: { ...POMODORO_PADRAO },
    configurar: (duracoes) => {
      const s = get()
      set({ duracoes, restanteSeg: s.rodando ? s.restanteSeg : segundos(s.fase, duracoes) })
    },
    iniciar: (blocoId) => {
      if (blocoId !== undefined) set({ blocoId })
      if ('Notification' in window && Notification.permission === 'default') Notification.requestPermission()
      if (get().fase === 'foco') useUI.getState().dizer('foco', 'estudando')
      comecar()
    },
    pausar: () => {
      clearInterval(timer)
      set({ rodando: false, fimEm: undefined })
    },
    reiniciar: () => {
      clearInterval(timer)
      set({ rodando: false, fimEm: undefined, fase: 'foco', restanteSeg: segundos('foco', get().duracoes) })
    },
    pular: () => {
      set({ restanteSeg: 0, fimEm: Date.now() })
      terminarFase(false)
    },
  }
})
