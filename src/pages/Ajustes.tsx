import { useEffect, useRef, useState } from 'react'
import { Download, Upload, Save, Wand2, Trash2, Plus } from 'lucide-react'
import { apagarTudo, exportarBackup, importarBackup, replanejar, salvarConfig } from '../db/acoes'
import { useConfig } from '../lib/useDados'
import { useUI } from '../store/ui'
import { janelasPadrao } from '../lib/configPadrao'
import type { Config, JanelaDia, TipoJanela } from '../types'

const TIPOS_JANELA: Record<TipoJanela, string> = { redes: 'Redes sociais', 'sem-tela': 'Sem tela', refeicao: 'Refeição / descanso' }
const DIAS = ['Domingo', 'Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta', 'Sábado']

export function Ajustes() {
  const salvo = useConfig()
  const [c, setC] = useState<Config>(salvo)
  const [msg, setMsg] = useState('')
  const arquivo = useRef<HTMLInputElement>(null)
  const { mostrarAviso, dizer } = useUI()

  useEffect(() => setC(salvo), [salvo])

  const set = <K extends keyof Config>(k: K, v: Config[K]) => setC({ ...c, [k]: v })
  const salvar = async (reorganizar: boolean) => {
    await salvarConfig(c)
    if (reorganizar) {
      const r = await replanejar()
      mostrarAviso(r.avisos[0])
      setMsg('Configurações salvas e cronograma reorganizado a partir de hoje ✨')
    } else setMsg('Configurações salvas 💾')
    dizer('blocoFeito', 'feliz')
  }

  const baixar = async () => {
    const blob = await exportarBackup()
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `biscoito-estuda-backup-${new Date().toISOString().slice(0, 10)}.json`
    a.click()
    URL.revokeObjectURL(url)
    setMsg('Backup baixado! Guarde num lugar seguro (Drive, e-mail…) 💙')
  }

  const importar = async (f?: File) => {
    if (!f) return
    if (!confirm('Importar este backup vai SUBSTITUIR todos os dados deste aparelho. Continuar?')) return
    try {
      await importarBackup(await f.text())
      setMsg('Backup importado com sucesso 🐶')
    } catch (e) {
      setMsg((e as Error).message)
    }
  }

  const janelas = c.janelas ?? []
  const setJanela = (id: string, parte: Partial<JanelaDia>) => set('janelas', janelas.map((j) => (j.id === id ? { ...j, ...parte } : j)))
  const novaJanela = () => set('janelas', [...janelas, { id: crypto.randomUUID(), tipo: 'redes', rotulo: 'Nova janela', inicio: '18:00', fim: '18:15' }])

  const h = (min: number) => (min / 60).toString().replace('.', ',')

  return (
    <section className="flex flex-col gap-8">
      <header>
        <h1 className="text-3xl text-tinta">Ajustes</h1>
        <p className="text-sm text-cinza mt-1">Rotina de estudo, data da prova, backup dos dados.</p>
      </header>
      <div className="grid gap-5 lg:grid-cols-2">
      <div className="cartao p-5 flex flex-col gap-3">
        <h2 className="text-lg">Rotina e prova</h2>
        <div className="grid grid-cols-2 gap-2">
          <label className="flex flex-col gap-1 text-sm">Data da prova
            <input className="campo" type="date" value={c.dataProva} onChange={(e) => set('dataProva', e.target.value)} />
          </label>
          <label className="flex flex-col gap-1 text-sm">Começar em
            <input className="campo" type="date" value={c.inicio} onChange={(e) => set('inicio', e.target.value)} />
          </label>
          <label className="flex flex-col gap-1 text-sm">Horário de início
            <input className="campo" type="time" value={c.horaInicio} onChange={(e) => set('horaInicio', e.target.value)} />
          </label>
          <label className="flex flex-col gap-1 text-sm">Pausa entre blocos (min)
            <input className="campo" type="number" min={0} max={60} value={c.pausaEntreBlocosMin} onChange={(e) => set('pausaEntreBlocosMin', Number(e.target.value))} />
          </label>
          <label className="flex flex-col gap-1 text-sm">Dia da redação
            <select className="campo" value={c.diaRedacao} onChange={(e) => set('diaRedacao', Number(e.target.value))}>
              {DIAS.map((d, i) => <option key={d} value={i}>{d}</option>)}
            </select>
          </label>
          <label className="flex flex-col gap-1 text-sm">Dia de consolidação
            <select className="campo" value={c.diaConsolidacao} onChange={(e) => set('diaConsolidacao', Number(e.target.value))}>
              <option value={-1}>Nenhum</option>
              {DIAS.map((d, i) => <option key={d} value={i}>{d}</option>)}
            </select>
          </label>
          <label className="flex flex-col gap-1 text-sm">Dias de reta final
            <input className="campo" type="number" min={0} max={45} value={c.diasSimuladoFinal} onChange={(e) => set('diasSimuladoFinal', Number(e.target.value))} />
          </label>
        </div>
        <fieldset>
          <legend className="text-sm mb-1">Tempo de estudo por dia (horas)</legend>
          <div className="grid grid-cols-4 sm:grid-cols-7 gap-2">
            {DIAS.map((d, i) => (
              <label key={d} className="flex flex-col gap-1 text-xs text-center">
                {d.slice(0, 3)}
                <input
                  className="campo text-center !px-1"
                  type="number"
                  step="0.5"
                  min={0}
                  max={12}
                  value={String(c.minutosPorDia[i] / 60)}
                  onChange={(e) => {
                    const m = [...c.minutosPorDia]
                    m[i] = Math.round(Number(e.target.value) * 60) || 0
                    set('minutosPorDia', m)
                  }}
                />
              </label>
            ))}
          </div>
          <p className="text-xs text-cinza mt-1">Total: {h(c.minutosPorDia.reduce((a, b) => a + b, 0))} h por semana</p>
        </fieldset>
        <h3 className="text-base font-semibold mt-2">Pomodoro</h3>
        <div className="grid grid-cols-4 gap-2">
          {(
            [
              ['foco', 'Foco'],
              ['pausa', 'Pausa'],
              ['pausaLonga', 'P. longa'],
              ['ciclosAteLonga', 'Ciclos'],
            ] as const
          ).map(([k, r]) => (
            <label key={k} className="flex flex-col gap-1 text-xs">{r}
              <input className="campo !px-2" type="number" min={1} value={c.pomodoro[k]} onChange={(e) => set('pomodoro', { ...c.pomodoro, [k]: Number(e.target.value) || 1 })} />
            </label>
          ))}
        </div>
        <h3 className="text-base font-semibold mt-2">Rotina de telas e refeições</h3>
        <p className="text-xs text-cinza -mt-2">Faixas fixas de todos os dias. Aparecem no calendário e o cronograma não marca estudo nelas.</p>
        <ul className="flex flex-col gap-2">
          {janelas.map((j) => (
            <li key={j.id} className="flex flex-wrap items-center gap-2 pb-2 border-b border-linha last:border-0">
              <input className="campo !px-2 !w-auto flex-1 min-w-[200px]" aria-label="Nome da janela" value={j.rotulo} onChange={(e) => setJanela(j.id, { rotulo: e.target.value })} />
              <select className="campo !px-2 !w-[140px]" aria-label="Tipo" value={j.tipo} onChange={(e) => setJanela(j.id, { tipo: e.target.value as TipoJanela })}>
                {Object.entries(TIPOS_JANELA).map(([k, r]) => <option key={k} value={k}>{r}</option>)}
              </select>
              <input className="campo !px-2 !w-[132px]" type="time" aria-label="Início" value={j.inicio} onChange={(e) => setJanela(j.id, { inicio: e.target.value })} />
              <input className="campo !px-2 !w-[132px]" type="time" aria-label="Fim" value={j.fim} onChange={(e) => setJanela(j.id, { fim: e.target.value })} />
              <button className="p-2 rounded-full hover:bg-alerta-50 text-cinza" aria-label={`Remover ${j.rotulo}`} onClick={() => set('janelas', janelas.filter((x) => x.id !== j.id))}>
                <Trash2 size={16} />
              </button>
            </li>
          ))}
        </ul>
        <div className="flex flex-wrap gap-2">
          <button className="botao botao-suave" onClick={novaJanela}><Plus size={16} /> Adicionar janela</button>
          <button className="botao-texto" onClick={() => set('janelas', janelasPadrao())}>Restaurar padrão</button>
        </div>
        <div className="flex flex-wrap gap-2 pt-2">
          <button className="botao botao-primario" onClick={() => salvar(true)}><Wand2 size={18} /> Salvar e reorganizar</button>
          <button className="botao botao-suave" onClick={() => salvar(false)}><Save size={18} /> Só salvar</button>
        </div>
        <p className="text-xs text-cinza">No dia de consolidação não entra conteúdo novo: só revisões, questões e a revisão da semana. "Salvar e reorganizar" mantém o que você já concluiu e as atividades remarcadas à mão.</p>
      </div>

      <div className="flex flex-col gap-4">
        <div className="cartao p-5 flex flex-col gap-3">
          <h2 className="text-lg">Backup</h2>
          <p className="text-sm text-cinza">
            Seus dados ficam só neste aparelho. Exporte um backup toda semana e importe no celular ou no PC para continuar de onde parou.
          </p>
          <p className="text-sm">Último backup: <b>{salvo.ultimoBackup ? salvo.ultimoBackup.split('-').reverse().join('/') : 'nunca'}</b></p>
          <div className="flex flex-wrap gap-2">
            <button className="botao botao-salvia" onClick={baixar}><Download size={18} /> Exportar backup</button>
            <button className="botao botao-suave" onClick={() => arquivo.current?.click()}><Upload size={18} /> Importar backup</button>
            <input ref={arquivo} type="file" accept="application/json,.json" hidden onChange={(e) => importar(e.target.files?.[0])} />
          </div>
        </div>
        <div className="cartao p-5 flex flex-col gap-2">
          <h2 className="text-lg">Instalar no celular</h2>
          <p className="text-sm text-cinza">
            No Android (Chrome): menu ⋮ → "Instalar app". No iPhone (Safari): botão Compartilhar → "Adicionar à Tela de Início". Funciona offline 🐾
          </p>
        </div>
        <div className="cartao p-5 flex flex-col gap-2">
          <h2 className="text-lg">Zona de cuidado</h2>
          <button
            className="botao bg-alerta-50 hover:bg-alerta-50 w-fit"
            onClick={() => confirm('Apagar TODOS os dados (cronograma, progresso, questões e redações)? Exporte um backup antes!') && apagarTudo()}
          >
            <Trash2 size={18} /> Apagar todos os dados
          </button>
        </div>
        {msg && <p className="cartao p-3 text-sm bg-salvia-50" role="status">{msg}</p>}
      </div>
    </div>
    </section>
  )
}
