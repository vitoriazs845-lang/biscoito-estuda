import { addDays, differenceInCalendarDays, format, parseISO } from 'date-fns'

export const iso = (d: Date) => format(d, 'yyyy-MM-dd')
export const hojeISO = () => iso(new Date())
export const somaDias = (data: string, n: number) => iso(addDays(parseISO(data), n))
export const diaSemana = (data: string) => parseISO(data).getDay()
export const diffDias = (a: string, b: string) => differenceInCalendarDays(parseISO(a), parseISO(b))

export function diasEntre(inicio: string, fimExclusivo: string): string[] {
  const out: string[] = []
  for (let d = inicio; d < fimExclusivo; d = somaDias(d, 1)) out.push(d)
  return out
}

export const paraMin = (hora: string) => {
  const [h, m] = hora.split(':').map(Number)
  return h * 60 + m
}
export const paraHora = (min: number) => {
  const m = Math.max(0, Math.min(min, 23 * 60 + 59))
  return `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`
}

/** 90 → "1h30"; 45 → "45 min" */
export const duracao = (min: number) => {
  const h = Math.floor(min / 60)
  const m = Math.round(min % 60)
  return h ? `${h}h${m ? String(m).padStart(2, '0') : ''}` : `${m} min`
}
