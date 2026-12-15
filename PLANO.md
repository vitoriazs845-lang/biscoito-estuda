# 🐶 Plano de Implementação — "Biscoito Estuda" (Roteiro de Estudos SEDUC-MA)

> Documento vivo. Guarda as decisões do projeto para que sessões futuras façam manutenção ou melhorias sem precisar perguntar tudo de novo.
> **Atualize a seção "Registro de decisões" sempre que algo mudar.**

Criado em: 15/12/2026

---

## 1. Objetivo

Web app pessoal, instalável no celular e no PC, que monta e acompanha um **cronograma de estudos em formato de calendário** para o concurso de **Professor(a) de Biologia — SEDUC-MA**. Visual **pastel e fofo**, guiado por um **mascote original**.

## 2. Contexto do concurso (o que se sabe em 15/12/2026)

| Item | Informação | Status |
|---|---|---|
| Concurso | Concurso Público Unificado do Maranhão 2026 (Edital nº 01/2026, SEAD-MA) | confirmado por várias fontes |
| Banca | **FCC** (Fundação Carlos Chagas) | confirmado |
| Cargo | Professor — Biologia (SEDUC) | — |
| Vagas Biologia | 167 no total (linha da tabela do edital: 13 / 117 / 17 / 33 / 167) | confirmar a divisão por modalidade |
| Requisito | Licenciatura plena em Biologia ou em Ciências Naturais | confirmar |
| Inscrições | 14/12/2026 a 29/01/2027 | confirmar |
| **Data da prova** | **04/04/2027** | confirmar; é a data-alvo padrão do app |
| Situação | Um portal (Estratégia) noticiou que o edital estava **suspenso** | ⚠️ verificar no DOE-MA ou no site da FCC |

### Estrutura da prova (conteúdo colado pela usuária em 15/12/2026)
| Parte | Detalhes | No app |
|---|---|---|
| **Objetiva (total)** | **50 questões** de 5 alternativas, **nota mínima 6,0** (média ponderada de 0 a 10); 80 pontos ao todo | — |
| **Conhecimentos Específicos — Biologia** | **30 questões, peso 2 = 60 pontos (75% da objetiva)** | 7 disciplinas, 102 tópicos |
| **Conhecimentos Gerais** | **20 questões, peso 1 = 20 pontos (25%)**: Português, Matemática e Raciocínio Lógico, Geografia e História do Maranhão, Informática. Divisão por matéria **estimada** em **8/4/4/4** (escolha da usuária; não consta nas fontes) | 4 disciplinas, 153 tópicos |
| **Discursiva — Redação** | **Eliminatória, nota mínima 6,0**; dissertativo-argumentativa, 20 a 30 linhas | 9 critérios e treino semanal |

- O conteúdo está em **`src/data/edital.json`** (gerado do texto colado), separado do código. São 264 tópicos ao todo.
- **Origem:** a decomposição didática da *Ibet P Concursos* sobre o **Anexo V** do edital. Os subtópicos desmembram os itens oficiais para facilitar o estudo, então a contagem do app (102 + 153) é maior que a da fonte (48 + 72 itens oficiais).
- **Não há bloco de Conhecimentos Pedagógicos:** para Professor, a objetiva é apenas Gerais + Específicos (segundo as fontes consultadas em 15/12/2026).
- ⚠️ **Pendência:** conferir no edital oficial a divisão real das 20 questões de Gerais. Quando confirmar, basta trocar `questoes` de cada disciplina no `edital.json` e remover `questoesEstimadas`.

Fontes consultadas: Focus Concursos, Gran Cursos, Estratégia Concursos, O Imparcial, Carreiras Educação e o PDF do edital de abertura da SEAD-MA (dhg1h5j42swfq.cloudfront.net/.../seadm226_edital_de_abertura_1_17_11_26_publicado.pdf).

## 3. Decisões tomadas com a usuária (8 perguntas)

| # | Pergunta | Decisão |
|---|---|---|
| 1 | Cargo/área | **Professora de Biologia** (SEDUC-MA) |
| 2 | Como montar o cronograma | **Baseado no edital da FCC**: os tópicos do edital alimentam a geração automática; cada dia pode ser editado depois |
| 3 | Visualização principal | **Mês**, com abas para **Semana** e **Dia** |
| 4 | Paleta | **Azul e menta** (pastel, calmo) |
| 5 | Recursos da v1 | **Revisões espaçadas**, **Checklist do edital**, **Timer Pomodoro**, **Registro de questões** (todos) |
| 6 | Mascote | **Interativo**: reage ao progresso, comemora metas, dá frases de incentivo |
| 7 | Plataforma e dados | **PWA** (celular e PC), **dados locais** no navegador e **exportar/importar backup** em JSON |
| 8 | Rotina | **3–4 h por dia, todos os dias** (padrão de 3,5 h; ajustável por dia da semana) |

### Sobre o mascote (importante)
O pedido citou o Snoopy como referência de estilo. **O Snoopy é um personagem protegido por direitos autorais (Peanuts), então não pode ser usado**, nem uma cópia disfarçada dele. O app usa um **mascote original**:

- **Nome:** Biscoito 🍪
- **Visual:** filhote de beagle arredondado e "chibi", pelagem creme com **orelhas caramelo** (com parte interna mais clara), mancha caramelo acima do olho direito, topetinho, **coleira menta com plaquinha de coração**, barriguinha clara, patinhas com dedinhos e uma **mochilinha menta**.
- **Traço (pedido da usuária: "delineadinho e bonitinho"):** contorno uniforme na cor da tinta `#3A4A5C`, **2,6** nas formas e **1,4** nos detalhes internos; pontas e junções arredondadas. Olhos com dois brilhos, bochechas rosadas com 3 risquinhos e boquinha em "w". Qualquer desenho novo do app deve seguir esse mesmo traço.
- **Evitar:** orelhas pretas, corpo branco liso com casinha vermelha, amigo passarinho amarelo, ou qualquer elemento que lembre os Peanuts.
- **Formato:** SVG inline (um componente React com variações de expressão), sem imagens externas.

## 4. Identidade visual

### Paleta "Azul e Menta"
| Token | Hex | Uso |
|---|---|---|
| `--bg` | `#F4FAFB` | fundo geral |
| `--surface` | `#FFFFFF` | cards |
| `--sky-100` | `#E3F2FB` | fundos de destaque |
| `--sky-300` | `#A9D6F5` | primária suave, dia selecionado |
| `--sky-500` | `#6BB3E6` | botões primários |
| `--mint-100` | `#E2F7EF` | sucesso suave |
| `--mint-300` | `#A8E6CF` | secundária, concluído |
| `--mint-500` | `#6FCFA8` | progresso |
| `--butter` | `#FFF1B8` | destaque de revisão |
| `--peach` | `#FFD3C4` | atrasado ou alerta (gentil, nunca vermelho forte) |
| `--lilac` | `#DCD3F7` | simulados |
| `--ink` | `#3A4A5C` | texto principal (contraste AA sobre fundo claro) |
| `--ink-soft` | `#6B7C8F` | texto secundário |

**Cores por disciplina:** as 7 disciplinas de Biologia usam `mint` (cada uma com uma variação de tom do menta: 100/300/500 e intermediários); Português e Redação usam `sky`; Matemática e Raciocínio Lógico usa `lilac`; Maranhão usa `butter`; Informática usa `peach`. Os simulados usam `lilac` com um ícone próprio.

### Estilo
- Cantos bem arredondados (`16–24px`), sombras suaves e difusas, bordas finas de 2px em tons pastel.
- Fontes: **Nunito** (corpo) e **Fredoka** (títulos e números), ambas via `@fontsource`, empacotadas offline.
- Ícones: Lucide (traço arredondado).
- Microanimações leves (o Biscoito pula, confete pastel ao concluir o dia), respeitando `prefers-reduced-motion`.
- Mobile-first, com alvos de toque de 44px ou mais.

## 5. Stack técnica

| Camada | Escolha | Motivo |
|---|---|---|
| Build | **Vite 8** + **React 19** + **TypeScript** | rápido, simples de manter |
| Estilo | **Tailwind CSS v4** (plugin `@tailwindcss/vite`). Os tokens ficam no bloco `@theme` de `src/styles/theme.css`; **não existe `tailwind.config`** | consistência da paleta |
| Calendário | **FullCalendar 6.1.x** (`@fullcalendar/react` **fixado na v6**: a v7 tem outra API e embute os plugins). Plugins `daygrid`, `timegrid`, `interaction`, todos MIT | vistas Mês, Semana e Dia mais arrastar e soltar; tema sobrescrito via CSS |
| Estado | **Zustand** (estado de tela e Pomodoro) + `useLiveQuery` do **dexie-react-hooks** (dados) | leve; a tela atualiza sozinha quando o banco muda |
| Navegação | hash simples (`#/calendario`, `#/edital`…) em `store/ui.ts`, sem react-router | menos dependências |
| Ícones | **lucide-react**; fontes Nunito e Fredoka via `@fontsource` (offline) | — |
| Persistência | **Dexie** (IndexedDB) | dados locais robustos, offline |
| PWA | **vite-plugin-pwa** | instalação no celular, funcionamento offline |
| Datas | **date-fns** com locale `pt-BR` | — |
| Testes | **Vitest** (lógica do agendador e das revisões) | o algoritmo é o coração do app |
| Deploy | build estático (GitHub Pages, Netlify ou Vercel) | sem backend |

## 6. Modelo de dados

```ts
// src/data/edital.json → fonte do conteúdo programático
type Edital = {
  versao: string; fonte: string;
  dataProva: string;         // "2027-04-04"
  objetiva: { questoes: 50; alternativas: 5; notaMinima: 6; escala: string; pontosTotais: 80 };
  grupos: {
    especificos: { nome: string; questoes: 30; peso: 2; pontos: 60 };
    gerais: { nome: string; questoes: 20; peso: 1; pontos: 20; observacao: string };
    discursiva: { nome: string; eliminatoria: true; notaMinima: 6; linhas: [20, 30]; tipo: string };
  };
  disciplinas: Disciplina[];
};
type Disciplina = {
  id: string;                // ex.: "bio-genetica", "portugues", "redacao"
  nome: string;
  grupo: "especificos" | "gerais" | "discursiva";
  cor: "mint" | "sky" | "lilac" | "butter" | "peach"; // token da paleta
  questoes?: number; peso?: number;  // Gerais: 8/4/4/4 (estimado); Biologia: herda 30 × 2 do grupo,
                                     // repartido entre as 7 disciplinas pelo nº de tópicos
  questoesEstimadas?: boolean;       // true enquanto a divisão oficial não for confirmada
  topicos: Topico[];
};
type Topico = { id: string; titulo: string; estimativaMin?: number }; // id: "bio-genetica-05"

// IndexedDB (Dexie)
type Config = {
  dataProva: string; inicio: string;
  minutosPorDia: Record<0|1|2|3|4|5|6, number>; // padrão: 210 todos os dias
  blocoMin: number;          // padrão: 50 (2 pomodoros de 25)
  pomodoro: { foco: 25; pausa: 5; pausaLonga: 15 };
  diasSimuladoFinal: number; // padrão: 14
};
type Bloco = {               // um evento no calendário
  id: string; data: string; ordem: number;
  tipo: "estudo" | "revisao" | "simulado" | "questoes" | "redacao";
  topicoId?: string; topicoIds?: string[]; // topicoIds: revisões agrupadas
  disciplinaId?: string;
  duracaoMin: number;
  status: "pendente" | "feito" | "pulado";
  editadoManual: boolean;    // a regeneração não sobrescreve blocos editados
};
type ProgressoTopico = { topicoId: string; estudadoEm?: string; revisoes: string[]; dominio: 0|1|2|3 };
type RegistroQuestoes = { id: string; data: string; topicoId: string; feitas: number; acertos: number; fonte?: string };
type SessaoPomodoro = { id: string; inicio: string; minutos: number; blocoId?: string };
```

## 7. Funcionalidades (v1)

### 7.1 Calendário (tela principal)
- Vista **Mês** por padrão, com abas **Semana** e **Dia**.
- No Mês, cada dia mostra bolinhas coloridas por disciplina e um anel de progresso do dia.
- Na Semana e no Dia, blocos com horário, que podem ser **arrastados** para outro dia (isso marca `editadoManual`).
- Um toque no bloco abre detalhes: tópico, marcar como feito, iniciar Pomodoro, registrar questões.
- Contagem regressiva fixa no topo: "Faltam **X dias** para a prova 🐶".

### 7.2 Geração automática do cronograma
Entrada: edital, `Config` e progresso. Saída: lista de `Bloco`.
1. **Capacidade:** de `inicio` até `dataProva − diasSimuladoFinal`, somar os minutos de cada dia e dividir em blocos de `blocoMin`.
2. **Orçamento por pontos:** depois de reservar o tempo da Redação, o restante é dividido entre as disciplinas **na proporção dos pontos** (`questoes × peso`):

   | Disciplina | Pontos | % do tempo | Tópicos | Tempo total por tópico* |
   |---|---|---|---|---|
   | Biologia (7 disciplinas) | 60 | 75% | 102 | ~140 min |
   | Português | 8 | 10% | 32 | ~60 min |
   | Matemática e RL | 4 | 5% | 30 | ~32 min |
   | Informática | 4 | 5% | 38 | ~25 min |
   | Maranhão | 4 | 5% | 53 | ~18 min |

   \* O tempo total inclui estudo, revisões e questões, e foi calculado com ~19.200 min disponíveis.
3. **Divisão do tempo de um tópico:** ~55% para o estudo inicial, ~25% para as revisões e ~20% para questões. Exemplos: um tópico de Biologia ≈ 75 min de estudo + 3 revisões de ~12 min + questões; um de Maranhão ≈ 10 min de estudo + 2 revisões curtas, e o app junta vários tópicos pequenos num mesmo bloco de 25–50 min. `estimativaMin` sobrescreve a duração de um tópico específico.
   Quando a divisão oficial de Gerais for confirmada, basta trocar `questoes` no JSON e o orçamento se recalcula sozinho.
4. **Distribuição:** intercalar disciplinas (nunca 2 blocos seguidos da mesma); cada dia tem pelo menos 1 bloco de Biologia e 1 de Gerais. Dentro de cada disciplina, seguir a ordem do edital (ex.: os conceitos de genética antes de Mendel).
5. **Revisões espaçadas agrupadas:** ao concluir um tópico, agendar revisões em **D+1, D+7 e D+30** (tópicos com orçamento menor que 30 min recebem só D+7 e D+30), de ~10 min cada, **agrupadas em blocos de 25–50 min** do tipo `revisao` (vários tópicos por bloco). As revisões têm prioridade sobre conteúdo novo.
6. **Redação (eliminatória, mínimo 6,0):** **1 redação por semana** (bloco de 60 min, tipo `redacao`, sky), com um checklist dos 9 critérios do edital para autoavaliação. A partir de 2 meses antes da prova, passa a **2 por semana**.
7. **Reta final:** os últimos 14 dias ficam para revisão geral e **simulados** (blocos `simulado`, em lilás).

**Conta de capacidade (base: 15/12/2026 a 21/03/2027, 210 min/dia):** cerca de 96 dias, ou ~20.160 min disponíveis.
- Redações: ~16 × 60 ≈ 960 min.
- O restante (~19.200 min) é dividido pela tabela do item 2. Na prática, um dia de 210 min fica com **~150 min de Biologia, ~20 de Português, ~30 das outras matérias de Gerais** (alternando entre elas) e, em 1 dia por semana, a redação.
- Como o orçamento se ajusta ao tempo disponível, sempre "cabe". Se ela começar mais tarde ou estudar menos, o tempo por tópico diminui e o app avisa quando ficar abaixo do mínimo útil (Biologia < 45 min por tópico).
8. **Replanejar:** um botão "Reorganizar a partir de hoje" redistribui o que está pendente ou atrasado, sem tocar nos blocos `editadoManual` ou já concluídos.
9. Se a carga não couber, o app avisa com gentileza ("Biscoito acha que está apertado: aumentar o tempo diário ou priorizar?").

### 7.3 Checklist do edital
- Árvore Disciplina → Tópicos com checkbox, nível de domínio (0 a 3 estrelinhas) e barra de progresso por disciplina e geral.
- Filtros: não estudados, para revisar, domínio baixo.
- O checklist mostra os 3 grupos (Específicos, Gerais, Redação) com o peso de cada um.

### 7.3b Redação
- Lista de redações feitas (data, tema, nº de linhas, nota da autoavaliação por critério, nota do corretor se houver).
- Alerta gentil se a média ficar abaixo de 6,0, que é a nota eliminatória.

### 7.4 Timer Pomodoro
- Ciclos de 25/5, com pausa longa de 15 a cada 4 ciclos (configurável).
- O Biscoito "estuda" junto (animação) e dorme na pausa.
- Ao terminar, oferece marcar o bloco como feito; as horas vão para as estatísticas.
- Notificação e som suave (opcionais; Notification API do PWA).

### 7.5 Registro de questões
- Formulário rápido: tópico, feitas, acertos, fonte (ex.: "FCC 2023").
- % de acerto por disciplina e por tópico; tópicos abaixo de 70% ganham uma revisão extra sugerida.

### 7.6 Mascote interativo (Biscoito)
Componente `<Biscoito humor="..." />` com os estados: `feliz`, `estudando`, `dormindo` (pausa), `comemorando` (dia completo ou meta), `preocupado` (atrasos, sempre gentil), `orgulhoso` (sequência de dias).
- Balão de fala com frases rotativas em `src/data/frases.json` (incentivo, curiosidades de Biologia, lembretes de revisão).
- Gatilhos: abrir o app, concluir um bloco, concluir o dia, sequência de 3/7/30 dias, faltar 30/7/1 dia(s) para a prova.

### 7.6b Desempenho (aba "Desempenho"; "Gráficos" no menu do celular)
- **Resumo:** horas estudadas no total, tópicos estudados (x/255), % de acerto geral, média das redações e dias seguidos.
- **4 gráficos** em SVG puro (`components/Grafico.tsx`), no mesmo traço delineado do Biscoito: barras e marcadores com contorno na cor da tinta, grade clarinha, **uma série por gráfico** e a referência sempre **tracejada e cinza** (nunca uma segunda cor):
  1. **Horas por semana** (barras céu): blocos concluídos, com a meta da rotina tracejada sobre cada barra.
  2. **Tópicos estudados** (linha céu-500): total acumulado, comparado à linha do plano. Na semana atual, o plano conta só até ontem.
  3. **Acerto nas questões** (linha menta-500): % por semana, com a meta de 70%. Semanas sem questões ficam vazias.
  4. **Notas das redações** (linha lilás): nota do corretor (ou a sua), com o mínimo de 6,0.
- Cada gráfico tem uma frase de resumo, uma dica ao passar o mouse ou tocar (também pelo teclado), um "Ver dados em tabela" e um estado vazio com o Biscoito.
- Cálculos em `lib/desempenho.ts` (funções puras, testadas em `desempenho.test.ts`). As semanas começam na segunda-feira.

### 7.7 Dados e backup
- Tudo fica no IndexedDB, nada sai do aparelho.
- Configurações → **Exportar backup** (`.json`) e **Importar backup** (para levar do PC ao celular).
- Lembrete semanal para exportar um backup.

## 8. Estrutura de pastas

```
estudos-seduc-ma/
├─ PLANO.md                ← este arquivo
├─ index.html
├─ README.md               (como rodar e publicar)
├─ .github/workflows/deploy.yml (testes + build + GitHub Pages a cada push na main)
├─ vite.config.ts          (React, Tailwind, PWA; base './')
├─ public/icons/           (biscoito.svg + PNGs 192/512/maskable do PWA)
└─ src/
   ├─ main.tsx / App.tsx   (layout, avisos, lembrete de backup, troca de página)
   ├─ types.ts             (Edital, Bloco, Config, Progresso…)
   ├─ data/edital.json     ← conteúdo programático (editar aqui)
   ├─ data/frases.json     ← falas do mascote
   ├─ db/db.ts             (Dexie: schema e versões)
   ├─ db/acoes.ts          (inicializar, replanejar, concluir bloco, mover, backup…)
   ├─ store/ui.ts          (página atual por hash, fala/humor do Biscoito, avisos)
   ├─ store/pomodoro.ts    (timer global: continua ao trocar de aba)
   ├─ lib/agendador.ts     ← algoritmo da seção 7.2 (+ agendador.test.ts)
   ├─ lib/revisoes.ts      ← D+1 / D+7 / D+30
   ├─ lib/edital.ts        (leitura do JSON, pontos por disciplina)
   ├─ lib/configPadrao.ts  (3,5 h/dia, 08:00, redação no sábado, reta final 14 dias)
   ├─ lib/cores.ts         (cor de cada disciplina/tipo de bloco)
   ├─ lib/useDados.ts      (hooks do banco, sequência de dias, atrasados)
   ├─ lib/desempenho.ts    (dados dos gráficos; + desempenho.test.ts)
   ├─ components/Grafico.tsx (gráfico SVG de barras/linha no estilo delineado)
   ├─ components/Biscoito/Biscoito.tsx (SVG com 6 humores)
   ├─ components/Cabecalho.tsx, Navegacao.tsx, Calendario/ModalBloco.tsx
   ├─ pages/               (Calendario, Edital, Pomodoro, Questoes, Redacao, Desempenho, Ajustes)
   └─ styles/theme.css     (tokens @theme, componentes .cartao/.botao/.campo, overrides do FullCalendar)
```

## 9. Etapas de implementação (status em 15/12/2026: v1 construída)

1. ✅ **Setup:** Vite, React, TS, Tailwind v4, tokens, fontes, PWA (manifest, service worker, ícones).
2. ✅ **Dados:** `edital.json`, schema Dexie, stores.
3. ✅ **Agendador:** `agendador.ts` e `revisoes.ts`, com 8 testes no Vitest (`npm test`).
4. ✅ **Calendário:** vistas Mês/Semana/Dia, arrastar e soltar, detalhes do bloco, anel de progresso por dia, aviso de atrasados com "Reorganizar". No celular, o Mês mostra bolinhas coloridas e um toque no dia abre a vista Dia.
5. ✅ **Checklist do edital:** busca, filtros, estrelas de domínio, % de acerto e nº de revisões por tópico.
6. ✅ **Pomodoro:** timer global, vínculo com um bloco, horas de hoje/7 dias/total, notificação e som.
7. ✅ **Registro de questões:** % por disciplina, sugestão de revisão extra abaixo de 70%.
8. ✅ **Redação:** registro com os 9 critérios, média e alerta abaixo de 6,0.
9. ✅ **Biscoito:** SVG original, 6 humores, falas e gatilhos.
10. ✅ **Ajustes:** rotina por dia da semana, data da prova, Pomodoro, exportar/importar backup, apagar dados.
11. ✅ **Deploy:** GitHub Pages em https://vitoriazs845-lang.github.io/biscoito-estuda/, publicado pelo GitHub Actions a cada push na `main` (repositório `vitoriazs845-lang/biscoito-estuda`). **Não** publicar como artefato do Claude: a moldura dele bloqueia service worker e downloads, e o IndexedDB pode falhar.
13. ✅ **v1.1:** aba Desempenho com 4 gráficos e o Biscoito redesenhado com traço delineado.
12. ⏳ **Edital:** conferir no edital oficial a divisão das 20 questões de Gerais.

### Detalhes de implementação do agendador (complementam a seção 7.2)
- **Folga de 8%** (`FATOR_FOLGA = 0.92`): o orçamento usa 92% da capacidade para absorver arredondamentos e o encaixe dos blocos nos dias. Sem isso, ~4 tópicos sobravam.
- **Partes:** tópicos com estudo maior que `blocoMaxMin` (50) são divididos em partes (ex.: "(1/2)", "(2/2)"). O tópico só conta como estudado ao concluir a última parte.
- **Tópicos pequenos** (estudo < 25 min) da mesma disciplina são agrupados num bloco só.
- **Questões:** os ~20% do orçamento de cada tópico se acumulam por disciplina e viram um bloco `questoes` (25–50 min) quando passam de 25 min.
- **Fila justa ponderada:** a cada encaixe, escolhe a disciplina com menor (minutos já servidos ÷ peso), sem repetir a anterior. Se sobra ≤ 35% do dia e ainda não houve Gerais, força um bloco de Gerais. As 7 disciplinas de Biologia são intercaladas (estudo intercalado), cada uma seguindo a ordem do edital.
- **Revisões** ocupam no máximo 40% do dia (50% na reta final); o excedente passa para o dia seguinte.
- **Reta final:** a cada 3 dias, um dia inteiro de simulado. Nos outros, revisões vencidas, a redação (se for o dia) e "Revisão geral" (75% Biologia / 25% Gerais).
- **Reorganizar** (`replanejar()` em `db/acoes.ts`) mantém os blocos feitos e pulados, e os editados à mão de hoje em diante. Apaga os pendentes (inclusive atrasados) e gera de novo, com orçamento recalculado sobre o que falta. Revisões de tópicos já estudados são recalculadas a partir de `estudadoEm` e de quantas já foram feitas.
- **Horários:** os blocos começam em `horaInicio`, com `pausaEntreBlocosMin` entre eles, e pulam os horários ocupados por blocos fixos.

## 10. Fora do escopo da v1 (ideias futuras)
- Sincronização na nuvem e login (ex.: Supabase).
- Flashcards por tópico.
- Banco de questões integrado.
- Tema escuro pastel.
- Lembretes push agendados.

## 11. Guia rápido para futuras sessões
- **Mudar questões/pesos:** campos `questoes` e `peso` de cada disciplina em `edital.json`; o orçamento de tempo (7.2, item 2) é recalculado a partir deles.
- **Mudar o conteúdo do edital:** editar só `src/data/edital.json`; o agendador lê dele. Mantenha os `id` dos tópicos já existentes, porque o progresso salvo aponta para eles. Ao adicionar um tópico, use um id novo (ex.: `bio-genetica-20`) em vez de renumerar.
- **Repositório oficial:** `vitoriazs845-lang/biscoito-estuda`. A pasta `estudos-seduc-ma` da primeira sessão é uma cópia antiga; trabalhe no repositório.
- **Publicar:** basta fazer push na `main`. O workflow roda os testes, gera o build e publica no Pages em ~2 min.
- **Rodar:** `npm install`, depois `npm run dev` (desenvolvimento), `npm test` (agendador) e `npm run build` (gera `dist/`).
- **Mudar cores:** bloco `@theme` em `src/styles/theme.css` (classes `bg-ceu-100`, `text-menta-700` etc.) e `src/lib/cores.ts` (cores das disciplinas no calendário).
- **Dependências:** mantenha `@fullcalendar/react` na v6 junto com `@fullcalendar/core` 6.x.
- **Mudar a lógica do cronograma:** `src/lib/agendador.ts`; rodar `npm test` antes de publicar.
- **Novas falas do mascote:** `src/data/frases.json`.
- **Mudou o schema do banco?** Criar uma nova versão no Dexie com migração; nunca apagar os dados da usuária.
- Mascote: manter o Biscoito original; **não usar o Snoopy** nem elementos dos Peanuts.

## 12. Registro de decisões
| Data | Decisão | Motivo |
|---|---|---|
| 15/12/2026 | Plano inicial com as 8 decisões da seção 3 | alinhamento com a usuária |
| 15/12/2026 | Mascote original "Biscoito" no lugar do Snoopy | direitos autorais |
| 15/12/2026 | Conteúdo do edital separado do código, em JSON | facilita atualizar o edital sem mexer na lógica |
| 15/12/2026 | Data-alvo padrão 04/04/2027 | data da prova divulgada; confirmar |
| 15/12/2026 | `edital.json` gerado do conteúdo colado (Ibet P Concursos, Anexo V): 102 tópicos de Biologia, 153 de Gerais, 9 de Redação | a usuária colou o conteúdo |
| 15/12/2026 | Biologia 50 min por tópico, Gerais 25 min, revisões de ~10 min agrupadas | a carga precisava caber em ~96 dias × 3,5 h |
| 15/12/2026 | Redação semanal (2 por semana nos 2 meses finais) | a redação é eliminatória, mínimo 6,0 |
| 15/12/2026 | Objetiva: 50 questões; Gerais 20 × peso 1; Específicos 30 × peso 2; nota mínima 6,0; sem bloco de Pedagógicos | fontes de imprensa e cursinhos sobre o edital |
| 15/12/2026 | Divisão estimada de Gerais em 8/4/4/4 (Português maior) | escolha da usuária; a FCC costuma pesar mais Português |
| 15/12/2026 | Tempo **proporcional aos pontos**, no lugar do tempo fixo por tópico (substitui a regra 50/25 min) | a regra fixa dava ~43% do tempo a Gerais, que vale só 25% da nota |
| 15/12/2026 | v1 construída. Tailwind v4 (tokens em `@theme`), navegação por hash, FullCalendar fixado na v6 | menos dependências; API estável |
| 15/12/2026 | Folga de 8% no orçamento do agendador | 4 tópicos sobravam sem ela |
| 15/12/2026 | Mês no celular com bolinhas coloridas; toque no dia abre a vista Dia | títulos ficavam ilegíveis em telas estreitas |
| 15/12/2026 | App não publicado como artefato do Claude | a moldura bloqueia service worker e downloads, e o IndexedDB pode falhar |
| 15/12/2026 | Publicado no GitHub Pages via Actions | escolha da usuária |
| 15/12/2026 | Biscoito redesenhado com traço delineado (2,6 / 1,4), coleira com coração, risquinhos nas bochechas; ícones regerados | pedido da usuária: "desenho todo delineadinho e bonitinho" |
| 15/12/2026 | Aba Desempenho com 4 gráficos SVG próprios (sem biblioteca), uma série por gráfico e referência tracejada cinza | evolução semanal pedida pela usuária; mesmo traço do mascote |
| 15/12/2026 | Menu do celular com rótulos curtos (Agenda, Timer, Gráficos) | 7 abas precisam caber em 390 px |
| — | **Pendente:** confirmar no edital oficial a divisão das 20 questões de Gerais | não consta nas fontes |
