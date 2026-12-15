import { useEffect, useMemo, useRef, useState } from 'react'
import FullCalendar from '@fullcalendar/react'
import dayGridPlugin from '@fullcalendar/daygrid'
import timeGridPlugin from '@fullcalendar/timegrid'
import interactionPlugin from '@fullcalendar/interaction'
import ptBrLocale from '@fullcalendar/core/locales/pt-br'
import type { EventInput, EventContentArg, DayCellContentArg } from '@fullcalendar/core'
import { ChevronLeft, ChevronRight, Wand2 } from 'lucide-react'
import { format } from 'date-fns'
import { ModalBloco } from '../components/Calendario/ModalBloco'
import { moverBloco, replanejar } from '../db/acoes'
import { corBloco, ICONE_TIPO } from '../lib/cores'
import { tituloBloco } from '../lib/blocos'
import { hojeISO, paraHora, paraMin } from '../lib/datas'
import { atrasados, useBlocos, useConfig } from '../lib/useDados'
import { useUI } from '../store/ui'
import type { Bloco } from '../types'

type Vista = 'dayGridMonth' | 'timeGridWeek' | 'timeGridDay'
const VISTAS: { id: Vista; rotulo: string }[] = [
  { id: 'dayGridMonth', rotulo: 'Mês' },
  { id: 'timeGridWeek', rotulo: 'Semana' },
  { id: 'timeGridDay', rotulo: 'Dia' },
]

function useEstreito() {
  const q = '(max-width: 639px)'
  const [v, setV] = useState(() => matchMedia(q).matches)
  useEffect(() => {
    const m = matchMedia(q)
    const f = () => setV(m.matches)
    m.addEventListener('change', f)
    return () => m.removeEventListener('change', f)
  }, [])
  return v
}

export function Calendario() {
  const estreito = useEstreito()
  const blocos = useBlocos()
  const config = useConfig()
  const { dizer, mostrarAviso } = useUI()
  const cal = useRef<FullCalendar>(null)
  const [vista, setVista] = useState<Vista>(() => (localStorage.getItem('vista') as Vista) || 'dayGridMonth')
  const [titulo, setTitulo] = useState('')
  const [aberto, setAberto] = useState<Bloco | null>(null)
  const [ocupado, setOcupado] = useState(false)
  const hoje = hojeISO()
  const nAtrasados = atrasados(blocos, hoje).length

  const porDia = useMemo(() => {
    const m = new Map<string, { total: number; feito: number }>()
    for (const b of blocos) {
      const s = m.get(b.data) ?? { total: 0, feito: 0 }
      s.total += b.duracaoMin
      if (b.status !== 'pendente') s.feito += b.duracaoMin
      m.set(b.data, s)
    }
    return m
  }, [blocos])

  const eventos: EventInput[] = useMemo(() => {
    const ev: EventInput[] = blocos.map((b) => {
      const c = corBloco(b)
      return {
        id: b.id,
        title: tituloBloco(b),
        start: `${b.data}T${b.hora}`,
        end: `${b.data}T${paraHora(paraMin(b.hora) + b.duracaoMin)}`,
        backgroundColor: c.fundo,
        borderColor: c.borda,
        extendedProps: { bloco: b },
        classNames: [
          b.status === 'feito' ? 'evento-feito' : '',
          b.status === 'pulado' ? 'evento-pulado' : '',
          b.tipo === 'revisao' ? 'evento-revisao' : '',
          b.status === 'pendente' && b.data < hoje ? 'evento-atrasado' : '',
        ].filter(Boolean),
      }
    })
    ev.push({
      id: 'prova',
      title: '🎓 Prova SEDUC-MA',
      start: config.dataProva,
      allDay: true,
      backgroundColor: '#FFD3C4',
      borderColor: '#E9A58C',
      editable: false,
    })
    return ev
  }, [blocos, config.dataProva, hoje])

  const api = () => cal.current?.getApi()
  const trocarVista = (v: Vista, data?: Date) => {
    setVista(v)
    localStorage.setItem('vista', v)
    api()?.changeView(v, data)
  }

  const reorganizar = async () => {
    setOcupado(true)
    const avisos = await replanejar()
    setOcupado(false)
    mostrarAviso(avisos[0])
    dizer('blocoFeito', 'feliz')
  }

  const conteudo = (arg: EventContentArg) => {
    const b = arg.event.extendedProps.bloco as Bloco | undefined
    if (!b) return <span className="px-1 font-bold">{arg.event.title}</span>
    const mes = arg.view.type === 'dayGridMonth'
    if (mes && estreito) {
      const c = corBloco(b)
      return <span className="block w-2.5 h-2.5 rounded-full border" style={{ background: c.fundo, borderColor: c.borda }} title={arg.event.title} />
    }
    return (
      <div className={`flex gap-1 px-1 py-0.5 overflow-hidden ${mes ? 'items-center' : 'flex-col'}`} title={`${arg.event.title} · ${b.duracaoMin} min`}>
        <span className="evt-titulo truncate text-[11px] sm:text-xs font-semibold leading-tight">
          {ICONE_TIPO[b.tipo]} {arg.event.title}
        </span>
        {!mes && <span className="text-[10px] opacity-80">{b.hora} · {b.duracaoMin} min</span>}
      </div>
    )
  }

  const celula = (arg: DayCellContentArg) => {
    const d = format(arg.date, 'yyyy-MM-dd')
    const s = porDia.get(d)
    const pct = s && s.total ? s.feito / s.total : 0
    return (
      <div className="flex items-center gap-1">
        {s && arg.view.type === 'dayGridMonth' && (
          <svg width="14" height="14" viewBox="0 0 20 20" aria-label={`${Math.round(pct * 100)}% concluído`}>
            <circle cx="10" cy="10" r="8" fill="none" stroke="#E3F2FB" strokeWidth="4" />
            <circle
              cx="10" cy="10" r="8" fill="none" stroke="#6FCFA8" strokeWidth="4" strokeLinecap="round"
              strokeDasharray={`${pct * 50.3} 50.3`} transform="rotate(-90 10 10)"
            />
          </svg>
        )}
        <span>{arg.dayNumberText}</span>
      </div>
    )
  }

  return (
    <section className="flex flex-col gap-3">
      {nAtrasados > 0 && (
        <div className="cartao bg-pessego/40 border-pessego px-4 py-3 flex flex-wrap items-center gap-3">
          <p className="flex-1 text-sm">
            Tem <b>{nAtrasados}</b> bloquinho{nAtrasados > 1 ? 's' : ''} atrasado{nAtrasados > 1 ? 's' : ''}. Sem problema! Posso reorganizar tudo a partir de hoje.
          </p>
          <button className="botao botao-primario" onClick={reorganizar} disabled={ocupado}>
            <Wand2 size={18} /> Reorganizar
          </button>
        </div>
      )}

      <div className={`cartao p-3 sm:p-4 ${estreito ? 'cal-estreito' : ''}`}>
        <div className="flex flex-wrap items-center gap-2 mb-3">
          <div className="flex items-center gap-1">
            <button className="botao botao-suave !px-3" onClick={() => api()?.prev()} aria-label="Anterior">
              <ChevronLeft size={20} />
            </button>
            <button className="botao botao-suave" onClick={() => api()?.today()}>Hoje</button>
            <button className="botao botao-suave !px-3" onClick={() => api()?.next()} aria-label="Próximo">
              <ChevronRight size={20} />
            </button>
          </div>
          <h2 className="text-lg sm:text-xl flex-1 min-w-[140px]">{titulo.charAt(0).toUpperCase() + titulo.slice(1)}</h2>
          <div role="tablist" aria-label="Visualização" className="flex bg-ceu-100 rounded-full p-1">
            {VISTAS.map((v) => (
              <button
                key={v.id}
                role="tab"
                aria-selected={vista === v.id}
                onClick={() => trocarVista(v.id)}
                className={`px-3 sm:px-4 min-h-[36px] rounded-full text-sm font-bold ${vista === v.id ? 'bg-white text-ceu-700 shadow' : 'text-tinta-suave'}`}
              >
                {v.rotulo}
              </button>
            ))}
          </div>
          <button className="botao botao-menta" onClick={reorganizar} disabled={ocupado} title="Redistribui o que está pendente a partir de hoje">
            <Wand2 size={18} /> <span className="hidden md:inline">Reorganizar a partir de hoje</span>
          </button>
        </div>

        <FullCalendar
          ref={cal}
          plugins={[dayGridPlugin, timeGridPlugin, interactionPlugin]}
          initialView={vista}
          locale={ptBrLocale}
          headerToolbar={false}
          height="auto"
          events={eventos}
          eventContent={conteudo}
          dayCellContent={celula}
          dayMaxEvents={estreito ? false : 4}
          navLinks
          navLinkDayClick={(d) => trocarVista('timeGridDay', d)}
          dateClick={(a) => estreito && a.view.type === 'dayGridMonth' && trocarVista('timeGridDay', a.date)}
          moreLinkText={(n) => `+${n}`}
          editable
          eventDurationEditable={false}
          slotMinTime="06:00:00"
          slotMaxTime="23:30:00"
          scrollTime={config.horaInicio + ':00'}
          allDayText="dia"
          nowIndicator
          fixedWeekCount={false}
          datesSet={(a) => setTitulo(a.view.title)}
          eventClick={(a) => {
            const b = a.event.extendedProps.bloco as Bloco | undefined
            if (b) setAberto(b)
          }}
          eventDrop={async (a) => {
            const b = a.event.extendedProps.bloco as Bloco
            const ini = a.event.start!
            const hora = a.view.type === 'dayGridMonth' ? b.hora : format(ini, 'HH:mm')
            await moverBloco(b.id, format(ini, 'yyyy-MM-dd'), hora)
          }}
        />
        <p className="text-xs text-tinta-suave mt-3">
          {estreito ? 'Toque num dia para ver os blocos. ' : ''}Dica: arraste um bloco para outro dia (ou horário, na vista Semana/Dia). Blocos movidos ficam fixos 📌 quando você reorganiza.
        </p>
      </div>

      <Legenda />
      {aberto && <ModalBloco bloco={blocos.find((b) => b.id === aberto.id) ?? aberto} onFechar={() => setAberto(null)} />}
    </section>
  )
}

function Legenda() {
  const itens = [
    ['#A8E6CF', 'Biologia'],
    ['#A9D6F5', 'Português'],
    ['#DCD3F7', 'Matemática/RL'],
    ['#FFF1B8', 'Maranhão'],
    ['#FFD3C4', 'Informática'],
    ['#CFE6F8', 'Redação'],
    ['#FFF8DC', 'Revisão'],
    ['#C9BCF0', 'Simulado'],
  ]
  return (
    <ul className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-tinta-suave px-2" aria-label="Legenda de cores">
      {itens.map(([c, n]) => (
        <li key={n} className="flex items-center gap-1.5">
          <span className="w-3 h-3 rounded-full border border-tinta/20" style={{ background: c }} /> {n}
        </li>
      ))}
    </ul>
  )
}
