/**
 * Trilha de aprendizagem — ver PLANO.md, seção 7.1.
 *
 * Organiza os tópicos OFICIAIS do edital (src/data/edital.json) numa sequência didática:
 *   Área do conhecimento → Etapa (unidade temática) → Assunto → Subassunto (tópico do edital)
 * com pré-requisitos entre etapas. O nível de domínio de cada subassunto vem do progresso.
 *
 * Regras:
 * - Todo tópico do edital aparece exatamente uma vez (ver trilha.test.ts). Nada é removido nem renomeado.
 * - "complementares" são conteúdos de base sugeridos pela sequência didática que NÃO constam no edital.
 *   Aparecem na trilha com esse aviso, não entram no cronograma nem no % do edital.
 * - A ordem das etapas e dos assuntos é a ordem em que o agendador apresenta o conteúdo novo.
 */
import type { Grupo } from '../types'

export interface Assunto {
  titulo: string
  /** ids de tópicos do edital (subassuntos), na ordem de estudo */
  topicos: string[]
}

export interface Etapa {
  id: string
  numero: number
  titulo: string
  /** rótulo curto para a linha da trilha */
  curto: string
  /** etapas que devem vir antes (orientação, não bloqueio) */
  prerequisitos: string[]
  assuntos: Assunto[]
  complementares?: string[]
  nota?: string
}

export interface Area {
  id: string
  nome: string
  grupo: Grupo
  etapas: Etapa[]
}

const t = (disc: string, ...nums: number[]) => nums.map((n) => `${disc}-${String(n).padStart(2, '0')}`)
const cito = (...n: number[]) => t('bio-citologia', ...n)
const evo = (...n: number[]) => t('bio-evolucao', ...n)
const rep = (...n: number[]) => t('bio-reproducao', ...n)
const gen = (...n: number[]) => t('bio-genetica', ...n)
const mic = (...n: number[]) => t('bio-microbiologia', ...n)
const ana = (...n: number[]) => t('bio-anatomia', ...n)
const eco = (...n: number[]) => t('bio-ecologia', ...n)

const BIOLOGIA: Area = {
  id: 'biologia',
  nome: 'Biologia',
  grupo: 'especificos',
  etapas: [
    {
      id: 'bio-1', numero: 1, titulo: 'Fundamentos da Biologia', curto: 'Fundamentos', prerequisitos: [],
      assuntos: [{ titulo: 'Origem da vida', topicos: evo(7) }],
      complementares: [
        'Características dos seres vivos', 'Organização biológica e níveis de organização da vida',
        'Método científico: hipóteses, teorias e experimentação', 'Noções de evolução química',
      ],
    },
    {
      id: 'bio-2', numero: 2, titulo: 'Bioquímica celular', curto: 'Bioquímica', prerequisitos: ['bio-1'],
      assuntos: [
        { titulo: 'Água e sais minerais', topicos: cito(1) },
        { titulo: 'Carboidratos e lipídios', topicos: cito(2, 3) },
        { titulo: 'Proteínas e enzimas', topicos: cito(4, 6) },
        { titulo: 'Vitaminas', topicos: cito(5) },
        { titulo: 'Ácidos nucleicos', topicos: cito(7) },
      ],
      complementares: ['Importância das moléculas orgânicas para a vida'],
    },
    {
      id: 'bio-3', numero: 3, titulo: 'Citologia', curto: 'Citologia', prerequisitos: ['bio-2'],
      assuntos: [
        { titulo: 'Membrana plasmática e transporte', topicos: cito(8, 14) },
        { titulo: 'Parede celular', topicos: cito(9) },
        { titulo: 'Citoplasma e organelas', topicos: cito(10, 12) },
        { titulo: 'Núcleo celular e material genético', topicos: cito(11) },
      ],
      complementares: ['Teoria celular', 'Células procariontes e eucariontes', 'Células animais e vegetais', 'Citoesqueleto'],
    },
    {
      id: 'bio-4', numero: 4, titulo: 'Metabolismo e fisiologia celular', curto: 'Metabolismo', prerequisitos: ['bio-3'],
      assuntos: [
        { titulo: 'Metabolismo energético', topicos: cito(16) },
        { titulo: 'Síntese e eliminação de substâncias', topicos: cito(13, 15) },
      ],
      complementares: ['ATP', 'Quimiossíntese'],
    },
    {
      id: 'bio-5', numero: 5, titulo: 'Divisão celular e reprodução', curto: 'Divisão celular', prerequisitos: ['bio-3'],
      assuntos: [
        { titulo: 'Reprodução sexuada e assexuada', topicos: rep(1, 2, 3) },
        { titulo: 'Gametas e gametogênese', topicos: rep(4, 5, 6, 7) },
      ],
      complementares: ['Ciclo celular', 'Mitose', 'Meiose', 'Fecundação'],
    },
    {
      id: 'bio-6', numero: 6, titulo: 'Genética', curto: 'Genética', prerequisitos: ['bio-2', 'bio-3', 'bio-5'],
      assuntos: [
        { titulo: 'Conceitos fundamentais e material genético', topicos: gen(1, 2, 3) },
        { titulo: 'Leis de Mendel', topicos: gen(4, 5, 7, 6, 8) },
        { titulo: 'Grupos sanguíneos', topicos: gen(9, 10) },
        { titulo: 'Herança e sexo', topicos: gen(11, 12) },
        { titulo: 'Mutações', topicos: gen(14, 15) },
        { titulo: 'Biotecnologia e engenharia genética', topicos: gen(13, 16, 17, 18, 19) },
      ],
      complementares: [
        'Heredogramas', 'Codominância e dominância incompleta', 'Interação gênica', 'Ligação gênica e crossing-over',
        'Replicação, transcrição e tradução', 'Regulação da expressão gênica',
      ],
    },
    {
      id: 'bio-7', numero: 7, titulo: 'Evolução', curto: 'Evolução', prerequisitos: ['bio-6'],
      assuntos: [
        { titulo: 'Teorias evolutivas', topicos: evo(1, 2, 3, 4, 5) },
        { titulo: 'Evidências e evolução humana', topicos: evo(6, 8) },
      ],
      complementares: ['Deriva genética e fluxo gênico', 'Especiação', 'Filogenia'],
    },
    {
      id: 'bio-8', numero: 8, titulo: 'Diversidade biológica e classificação', curto: 'Diversidade', prerequisitos: ['bio-7'],
      assuntos: [
        { titulo: 'Sistemática e nomenclatura', topicos: evo(9, 10, 11) },
        { titulo: 'Grandes grupos de organismos', topicos: evo(12) },
      ],
      complementares: [
        'Vírus', 'Bactérias e arqueias', 'Protozoários', 'Fungos', 'Algas', 'Briófitas e pteridófitas',
        'Gimnospermas e angiospermas', 'Zoologia dos invertebrados', 'Zoologia dos vertebrados',
      ],
    },
    {
      id: 'bio-9', numero: 9, titulo: 'Botânica', curto: 'Botânica', prerequisitos: ['bio-3', 'bio-4', 'bio-8'],
      assuntos: [],
      nota: 'O edital cadastrado não traz tópicos próprios de Botânica. Os itens abaixo são aprofundamento opcional e não entram no cronograma.',
      complementares: [
        'Histologia, morfologia e anatomia vegetal', 'Transporte de seiva e nutrição mineral', 'Hormônios vegetais e fotoperiodismo',
        'Reprodução e ciclos de vida das plantas', 'Fisiologia vegetal',
      ],
    },
    {
      id: 'bio-10', numero: 10, titulo: 'Zoologia e fisiologia animal', curto: 'Fisiologia', prerequisitos: ['bio-3', 'bio-5', 'bio-8'],
      assuntos: [
        { titulo: 'Anatomia e fisiologia comparada', topicos: ana(1, 2) },
        { titulo: 'Organização do corpo humano', topicos: ana(3) },
        { titulo: 'Digestão, respiração e circulação', topicos: ana(5, 6, 7) },
        { titulo: 'Excreção', topicos: ana(8) },
        { titulo: 'Coordenação nervosa e hormonal', topicos: ana(9, 10, 15) },
        { titulo: 'Locomoção', topicos: ana(13) },
        { titulo: 'Reprodução humana', topicos: ana(12, 4, 14) },
        { titulo: 'Embriologia e desenvolvimento embrionário', topicos: rep(8, 9, 10, 11, 12) },
      ],
      complementares: ['Tecidos animais'],
    },
    {
      id: 'bio-11', numero: 11, titulo: 'Ecologia', curto: 'Ecologia', prerequisitos: ['bio-1', 'bio-8'],
      assuntos: [
        { titulo: 'Conceitos e níveis de organização ecológica', topicos: eco(1, 2, 3) },
        { titulo: 'Cadeias, teias e fluxo de energia', topicos: eco(13, 14, 15) },
        { titulo: 'Ciclos biogeoquímicos', topicos: eco(4, 5, 6, 7, 8) },
        { titulo: 'Relações ecológicas e populações', topicos: eco(9, 10, 11, 18) },
        { titulo: 'Bioacumulação e biomagnificação', topicos: eco(16, 17) },
        { titulo: 'Biomas, biodiversidade e conservação', topicos: eco(12, 19, 20) },
        { titulo: 'Questões socioambientais', topicos: eco(21) },
      ],
      complementares: ['Sucessão ecológica', 'Mudanças climáticas'],
    },
    {
      id: 'bio-12', numero: 12, titulo: 'Biologia aplicada', curto: 'Aplicada', prerequisitos: ['bio-8', 'bio-10'],
      assuntos: [
        { titulo: 'Imunologia', topicos: ana(11) },
        { titulo: 'Doenças bacterianas e virais', topicos: mic(1, 2) },
        { titulo: 'Parasitoses e verminoses', topicos: mic(3, 5) },
        { titulo: 'Agentes, vetores e prevenção', topicos: mic(4, 6, 7) },
      ],
      complementares: ['Vacinas e soros', 'Bioética e biossegurança', 'Educação ambiental e sustentabilidade'],
    },
  ],
}

const pt = (...n: number[]) => t('portugues', ...n)
const PORTUGUES: Area = {
  id: 'portugues',
  nome: 'Língua Portuguesa',
  grupo: 'gerais',
  etapas: [
    {
      id: 'pt-1', numero: 1, titulo: 'Leitura e interpretação', curto: 'Leitura', prerequisitos: [],
      assuntos: [
        { titulo: 'Compreensão e gêneros textuais', topicos: pt(5, 6, 7) },
        { titulo: 'Sentido e discurso', topicos: pt(8, 9, 10, 11) },
        { titulo: 'Intertextualidade e figuras de linguagem', topicos: pt(12, 13) },
      ],
    },
    {
      id: 'pt-2', numero: 2, titulo: 'Ortografia e acentuação', curto: 'Ortografia', prerequisitos: [],
      assuntos: [{ titulo: 'Ortografia e acentuação', topicos: pt(2, 3) }],
    },
    {
      id: 'pt-3', numero: 3, titulo: 'Morfologia', curto: 'Morfologia', prerequisitos: ['pt-2'],
      assuntos: [
        { titulo: 'Formação e sentido das palavras', topicos: pt(15, 16) },
        { titulo: 'Pronomes e flexões', topicos: pt(18, 21, 22) },
        { titulo: 'Vozes verbais e correlação de tempos', topicos: pt(23, 24) },
      ],
    },
    {
      id: 'pt-4', numero: 4, titulo: 'Sintaxe', curto: 'Sintaxe', prerequisitos: ['pt-3'],
      assuntos: [
        { titulo: 'Morfossintaxe e período', topicos: pt(14, 27, 28, 29) },
        { titulo: 'Concordância', topicos: pt(19, 20) },
        { titulo: 'Regência e crase', topicos: pt(25, 26, 4) },
        { titulo: 'Pontuação', topicos: pt(17) },
      ],
    },
    {
      id: 'pt-5', numero: 5, titulo: 'Reescrita e correção', curto: 'Reescrita', prerequisitos: ['pt-4'],
      assuntos: [{ titulo: 'Correção e reescrita de frases', topicos: pt(30, 31, 32) }],
    },
    {
      id: 'pt-6', numero: 6, titulo: 'Redação oficial', curto: 'Red. oficial', prerequisitos: ['pt-4'],
      assuntos: [{ titulo: 'Redação oficial', topicos: pt(1) }],
    },
  ],
}

const mat = (...n: number[]) => t('matematica', ...n)
const MATEMATICA: Area = {
  id: 'matematica',
  nome: 'Matemática e Raciocínio Lógico',
  grupo: 'gerais',
  etapas: [
    {
      id: 'mat-1', numero: 1, titulo: 'Aritmética', curto: 'Aritmética', prerequisitos: [],
      assuntos: [
        { titulo: 'Conjuntos numéricos', topicos: mat(12, 13) },
        { titulo: 'Operações e expressões', topicos: mat(14, 15, 16) },
        { titulo: 'Múltiplos e divisores', topicos: mat(17) },
        { titulo: 'Frações', topicos: mat(19, 20) },
        { titulo: 'Problemas matemáticos', topicos: mat(18) },
      ],
    },
    {
      id: 'mat-2', numero: 2, titulo: 'Proporcionalidade', curto: 'Proporção', prerequisitos: ['mat-1'],
      assuntos: [
        { titulo: 'Razão, proporção e regra de três', topicos: mat(21, 22, 23) },
        { titulo: 'Porcentagem', topicos: mat(24, 25) },
      ],
    },
    {
      id: 'mat-3', numero: 3, titulo: 'Raciocínio lógico', curto: 'Lógica', prerequisitos: ['mat-1'],
      assuntos: [
        { titulo: 'Estruturas lógicas', topicos: mat(1, 2, 3, 11) },
        { titulo: 'Raciocínio verbal, matemático e sequencial', topicos: mat(4, 5, 6) },
        { titulo: 'Orientação e formação de conceitos', topicos: mat(7, 8, 9, 10) },
      ],
    },
    {
      id: 'mat-4', numero: 4, titulo: 'Estatística básica', curto: 'Estatística', prerequisitos: ['mat-2'],
      assuntos: [
        { titulo: 'Medidas de tendência central', topicos: mat(26, 27) },
        { titulo: 'Medidas de dispersão', topicos: mat(28, 29) },
        { titulo: 'Gráficos e tabelas', topicos: mat(30) },
      ],
    },
  ],
}

const ma = (...n: number[]) => t('maranhao', ...n)
const MARANHAO: Area = {
  id: 'maranhao',
  nome: 'Conhecimentos sobre o Maranhão',
  grupo: 'gerais',
  etapas: [
    {
      id: 'ma-1', numero: 1, titulo: 'Geografia física', curto: 'Geo. física', prerequisitos: [],
      assuntos: [
        { titulo: 'Localização e limites', topicos: ma(3) },
        { titulo: 'Relevo, clima e solos', topicos: ma(6, 7, 8) },
        { titulo: 'Vegetação e biomas', topicos: ma(9, 10) },
        { titulo: 'Hidrografia e litoral', topicos: ma(11, 12, 13, 14) },
        { titulo: 'Recursos naturais', topicos: ma(15) },
      ],
    },
    {
      id: 'ma-2', numero: 2, titulo: 'Geografia humana e econômica', curto: 'Geo. humana', prerequisitos: ['ma-1'],
      assuntos: [
        { titulo: 'Território e organização', topicos: ma(1, 2, 4, 5) },
        { titulo: 'População e urbanização', topicos: ma(16, 17, 18) },
        { titulo: 'Economia e infraestrutura', topicos: ma(19, 20, 21, 22, 23, 24) },
      ],
    },
    {
      id: 'ma-3', numero: 3, titulo: 'Sociedade e meio ambiente', curto: 'Sociedade', prerequisitos: ['ma-2'],
      assuntos: [
        { titulo: 'Questões ambientais e sustentabilidade', topicos: ma(25, 26, 27) },
        { titulo: 'Povos e comunidades tradicionais', topicos: ma(28, 29, 30) },
      ],
    },
    {
      id: 'ma-4', numero: 4, titulo: 'História do Maranhão', curto: 'História', prerequisitos: [],
      assuntos: [
        { titulo: 'Colonização', topicos: ma(31, 32, 33, 34, 35, 36, 37) },
        { titulo: 'Província e Império', topicos: ma(38, 39, 40) },
        { titulo: 'República e Maranhão contemporâneo', topicos: ma(41, 42, 43, 44, 45) },
      ],
    },
    {
      id: 'ma-5', numero: 5, titulo: 'Cultura e atualidades', curto: 'Cultura', prerequisitos: ['ma-4'],
      assuntos: [
        { titulo: 'Patrimônio e cultura popular', topicos: ma(46, 47, 48, 49, 50, 52) },
        { titulo: 'Literatura e personalidades', topicos: ma(51) },
        { titulo: 'Atualidades', topicos: ma(53) },
      ],
    },
  ],
}

const inf = (...n: number[]) => t('informatica', ...n)
const INFORMATICA: Area = {
  id: 'informatica',
  nome: 'Noções de Informática',
  grupo: 'gerais',
  etapas: [
    {
      id: 'inf-1', numero: 1, titulo: 'Fundamentos de computação', curto: 'Fundamentos', prerequisitos: [],
      assuntos: [
        { titulo: 'Hardware, software e dispositivos', topicos: inf(1, 2, 4, 5) },
        { titulo: 'Windows e gerenciamento de arquivos', topicos: inf(3, 6, 7) },
      ],
    },
    {
      id: 'inf-2', numero: 2, titulo: 'Aplicativos de escritório', curto: 'Escritório', prerequisitos: ['inf-1'],
      assuntos: [
        { titulo: 'Texto, planilha e apresentação', topicos: inf(8, 9, 10) },
        { titulo: 'Microsoft Office e Google Workspace', topicos: inf(11, 12) },
      ],
    },
    {
      id: 'inf-3', numero: 3, titulo: 'Internet e comunicação', curto: 'Internet', prerequisitos: ['inf-1'],
      assuntos: [
        { titulo: 'E-mail e reuniões on-line', topicos: inf(13, 14, 15, 16) },
        { titulo: 'Redes e navegação', topicos: inf(17, 18, 19, 20) },
        { titulo: 'Nuvem e compartilhamento', topicos: inf(21, 22) },
      ],
    },
    {
      id: 'inf-4', numero: 4, titulo: 'Segurança e LGPD', curto: 'Segurança', prerequisitos: ['inf-3'],
      assuntos: [
        { titulo: 'Ameaças digitais', topicos: inf(23, 24, 25) },
        { titulo: 'Proteção e backup', topicos: inf(26, 27, 28, 29) },
        { titulo: 'Proteção de dados e LGPD', topicos: inf(33, 34) },
      ],
    },
    {
      id: 'inf-5', numero: 5, titulo: 'IA e governo digital', curto: 'IA e gov.', prerequisitos: ['inf-3'],
      assuntos: [
        { titulo: 'Inteligência artificial generativa', topicos: inf(30, 31, 32) },
        { titulo: 'Governo digital e documentos eletrônicos', topicos: inf(35, 36, 37, 38) },
      ],
    },
  ],
}

export const AREAS: Area[] = [BIOLOGIA, PORTUGUES, MATEMATICA, MARANHAO, INFORMATICA]

export interface PosicaoTrilha {
  area: Area
  etapa: Etapa
  assunto: Assunto
  /** posição do tópico na sequência da área (0 = primeiro) */
  indice: number
}

/** onde cada tópico do edital está na trilha */
export const POSICAO = new Map<string, PosicaoTrilha>()
/** sequência completa de tópicos de cada área */
export const SEQUENCIA = new Map<string, string[]>()
export const ETAPAS = new Map<string, { area: Area; etapa: Etapa }>()

for (const area of AREAS) {
  const seq: string[] = []
  for (const etapa of area.etapas) {
    ETAPAS.set(etapa.id, { area, etapa })
    for (const assunto of etapa.assuntos) {
      for (const id of assunto.topicos) {
        POSICAO.set(id, { area, etapa, assunto, indice: seq.length })
        seq.push(id)
      }
    }
  }
  SEQUENCIA.set(area.id, seq)
}

export const topicosDaEtapa = (e: Etapa) => e.assuntos.flatMap((a) => a.topicos)
export const areaDoTopico = (topicoId: string) => POSICAO.get(topicoId)?.area
