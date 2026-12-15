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

### Paleta "Lavanda e Sálvia" (v2, desde a reestruturação de 15/12/2026)
Estética feminina, delicada, minimalista e sofisticada. **Poucas cores ao mesmo tempo; cor forte só com função** (atraso/alerta).
| Token (Tailwind) | Hex | Uso |
|---|---|---|
| `fundo` | `#FAF9F7` | fundo off-white |
| `superficie` | `#FFFFFF` | áreas destacadas |
| `lavanda-50/100/200/300/500/700` | `#F7F5FC` … `#66589A` | cor principal: navegação ativa, hoje, próximo passo, conteúdo novo |
| `ardosia-*` (azul acinzentado) | `#E6ECF2` … `#4F6378` | revisões, frases de orientação |
| `salvia-*` (verde-sálvia) | `#E5EEE3` … `#56744F` | concluído, questões, progresso |
| `areia` / `mel` | `#F6EFE2` / `#D9B66F` | avisos suaves, estrelas de domínio, redação |
| `alerta` / `alerta-50` | `#C4664F` / `#FBEFEB` | **só** pendências de dias anteriores e acerto < 70% |
| `tinta` | `#36323A` | texto principal |
| `cinza` / `cinza-claro` | `#857B72` / `#B5ADA5` | texto secundário (cinza quente) |
| `linha` | `#ECE8E3` | bordas finas de 1 px e divisórias |

**Cores por tipo de atividade, não por disciplina** (`lib/cores.ts`): conteúdo novo = lavanda, revisão = ardósia, questões = sálvia, redação = mel, simulado = lavanda escura. A disciplina aparece em texto (rótulo pequeno em caixa alta).

### Estilo
- Mais espaço em branco, menos cartões: seções separadas por linhas finas (`border-linha`) em vez de caixas; `.cartao` só onde há formulário ou gráfico.
- Bordas de 1 px, sombra quase imperceptível (`shadow-sutil`), cantos 10–16 px.
- Fontes: **Fraunces** (títulos, serifada suave) e **Nunito** (corpo), via `@fontsource`, offline. Rótulos pequenos em caixa alta com a classe `.rotulo`.
- Ícones Lucide pequenos (traço 1,7–1,8).
- Microanimações leves (Biscoito, balão de fala), respeitando `prefers-reduced-motion`.
- Responsivo: barra lateral no desktop (≥ 1024 px); no celular, barra inferior com Início, Agenda, Trilha, Foco e "Mais" (Questões, Redação, Desempenho, Ajustes). Alvos de toque ≥ 40 px.

## 5. Stack técnica

| Camada | Escolha | Motivo |
|---|---|---|
| Build | **Vite 8** + **React 19** + **TypeScript** | rápido, simples de manter |
| Estilo | **Tailwind CSS v4** (plugin `@tailwindcss/vite`). Os tokens ficam no bloco `@theme` de `src/styles/theme.css`; **não existe `tailwind.config`** | consistência da paleta |
| Calendário | **grade mensal própria** em React (`pages/Calendario.tsx`). O FullCalendar foi removido na v2 | o calendário precisava ser leve: só indicadores nos dias, lista do dia abaixo |
| Estado | **Zustand** (estado de tela e Pomodoro) + `useLiveQuery` do **dexie-react-hooks** (dados) | leve; a tela atualiza sozinha quando o banco muda |
| Navegação | hash simples (`#/inicio`, `#/calendario`, `#/trilha`…) em `store/ui.ts`, sem react-router. `#/edital` continua funcionando (abre a Trilha) | menos dependências |
| Ícones | **lucide-react**; fontes Nunito e Fraunces via `@fontsource` (offline) | — |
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

## 7. Funcionalidades (v2: trilha pedagógica)

### 7.0 Início (painel de acompanhamento)
Não repete o calendário. Mostra só o essencial:
- **Próximo passo** em destaque: a próxima atividade pendente (disciplina, etapa, assunto, subtópicos, tipo, tempo) com "Começar com foco", "Marcar como concluída" e "Ver o dia".
- Faixa de indicadores: % do edital, % de Biologia, horas acumuladas, **meta semanal** (minutos concluídos de seg a dom ÷ soma de `minutosPorDia`) e % de acerto.
- **Próximo na trilha** (etapa atual e próximo tópico de cada área), **Próximas revisões** (24 h / 7 dias / 30 dias / extra) e **Desempenho nas questões** por área.

### 7.1 Meu planejamento (calendário)
Hierarquia: cabeçalho (título "Meu planejamento", data, frase discreta de orientação, navegação entre meses) → resumo do dia (3 indicadores: atividades de hoje, concluídas, tempo previsto) → grade mensal → detalhamento do dia selecionado.
- Grade mensal tradicional, **sem textos dentro dos dias**: só um ponto pequeno. Lavanda = programado; sálvia = tudo concluído; coral = pendente de dia anterior; contorno cinza = não realizado; sem ponto = sem programação. Hoje em círculo lavanda escuro; dia da prova com capelo.
- Clique num dia → lista vertical das atividades: disciplina, etapa, **assunto**, **subtópicos**, tempo, **tipo** (Conteúdo novo, Revisão de 24 h/7 dias/30 dias/extra, Questões, Redação, Simulado, Revisão geral) e checkbox de conclusão.
- "Opções" de cada atividade: Estudar com foco (Pomodoro), Registrar questões/redação, **Tive dificuldade** (gera revisão extra), Pular/Voltar, **Remarcar** para outra data (fica fixa: `editadoManual`).
- Removidas na v2: vistas Semana/Dia e arrastar e soltar (substituídas pela lista do dia + Remarcar).

### 7.1b Minha trilha de aprendizagem (substitui o "Checklist do edital")
Hierarquia em `src/data/trilha.ts`: **Área → Etapa (unidade temática) → Assunto → Subassunto (tópico do edital)**, com **pré-requisitos** entre etapas e **nível de domínio** (0–3 estrelas) por tópico.
- Abas por área; "De onde comecei / Onde estou / O que vem em seguida"; linha de etapas (concluída ✓, atual, iniciada, futura, tracejada = sem tópicos no edital).
- Cada etapa: previstos, concluídos, pendentes, desempenho (% de acerto nas questões dos seus tópicos), revisões realizadas, "Depende de…" (com quantos faltam).
- Mantém busca, filtros (Todos, Pendentes, Concluídos, Com dificuldade), checkbox, estrelas, % de acerto e nº de revisões.
- Marcar um tópico fora de ordem é permitido; o Biscoito só avisa qual etapa vale revisar antes (`prerequisitosPendentes`). Marcar/desmarcar reorganiza o cronograma.
- **Base recomendada** (`complementares`): itens da sequência didática que **não constam no edital**, mostrados com esse aviso, fora do cronograma e fora do %.

**Biologia — 12 etapas** (os 102 tópicos do edital, nenhum removido ou renomeado):
1 Fundamentos (Origem dos seres vivos) · 2 Bioquímica celular (água/sais → carboidratos e lipídios → proteínas e enzimas → vitaminas → ácidos nucleicos) · 3 Citologia (membrana e transporte → parede → citoplasma e organelas → núcleo) · 4 Metabolismo (respiração/fermentação/fotossíntese; síntese e eliminação) · 5 Divisão celular e reprodução (tipos de reprodução; gametas e gametogênese) · 6 Genética (19 tópicos: conceitos → Mendel → ABO/Rh → sexo → mutações → biotecnologia) · 7 Evolução · 8 Diversidade e classificação · **9 Botânica: o edital cadastrado não tem tópicos próprios** (etapa só com base recomendada) · 10 Zoologia e fisiologia animal (inclui embriologia, de "Reprodução") · 11 Ecologia · 12 Biologia aplicada (imunologia + microbiologia/parasitologia).
**Gerais:** Português (Leitura → Ortografia → Morfologia → Sintaxe → Reescrita → Redação oficial), Matemática (Aritmética → Proporcionalidade → Raciocínio lógico → Estatística), Maranhão (Geografia física → humana/econômica → Sociedade e ambiente → História → Cultura e atualidades), Informática (Fundamentos → Escritório → Internet → Segurança e LGPD → IA e governo digital).
Testes em `lib/trilha.test.ts`: todo tópico do edital aparece exatamente uma vez; pré-requisitos existem e vêm antes; dependências pedidas (ex.: genética molecular depois de ácidos nucleicos, núcleo e gametogênese).

### 7.2 Geração automática do cronograma (agendador v2)
Entrada: edital, `Config`, progresso, questões e blocos mantidos. Saída: lista de `Bloco`. **Nada é sorteado.**
1. **Uma fila por área, na ordem da trilha.** O conteúdo novo sai sempre do começo da fila; ao voltar para a área, continua de onde parou. As etapas pré-requisito terminam antes (testado).
2. **Orçamento proporcional aos pontos × fração pendente** (Biologia 60, Português 8, Matemática 4, Maranhão 4, Informática 4), calculado só sobre os dias de conteúdo (sem o dia de consolidação). Com 210 min/dia: ~110 min por tópico de Biologia, ~47 Português, ~25 Matemática, ~20 Informática, ~14 Maranhão (tópicos pequenos são agrupados).
3. **Divisão de um tópico:** ~55% estudo (partes de até `blocoMaxMin`), ~25% revisões, ~20% questões. As questões viram um bloco no fim de cada assunto (≥ 25 min) ou da etapa.
4. **Ordem do dia:** revisões vencidas (no máximo 35% do dia, agrupadas por área, mín. 10 min) → **Biologia** → **uma área de Gerais** (rodízio ponderado pelo peso; ~25% do conteúdo) → redação.
5. **Revisões espaçadas:** 24 h, 7 dias e 30 dias após concluir o tópico (só 7 e 30 se o orçamento < 30 min). Cada bloco guarda `revisaoDias` por tópico (rótulo na interface). **Revisão extra** (`revisaoDias = 0`) para tópico com dificuldade: marcado em "Tive dificuldade" ou acerto < 70% com ≥ 3 questões; uma por semana enquanto durar. Concluir uma extra grava em `revisoesExtras`, não conta como espaçada.
6. **Dia de consolidação** (`diaConsolidacao`, padrão domingo; −1 desliga): sem conteúdo novo; revisões vencidas, "Questões da semana" (Biologia e Gerais) e "Revisão da semana" com os tópicos concluídos desde a última consolidação.
7. **Redação** semanal (`diaRedacao`), 2 por semana nos 60 dias finais.
8. **Reta final** (últimos `diasSimuladoFinal`): simulado a cada 3 dias; nos outros, revisões e "Revisão geral" com os **tópicos mais fracos** (acerto, dificuldade, domínio, nº de revisões), em rodízio.
9. **Não concluiu?** Ao abrir o app, atividades pendentes de dias anteriores vão para o histórico como "não realizadas" (`status: 'pulado'`, `reprogramado: true`) e o conteúdo volta para a fila na mesma posição: a sequência pedagógica não embaralha. Tópico dividido em partes continua da parte que falta (desconta as partes já feitas). Também há o botão "Reorganizar a partir de hoje".
10. Se não couber, aviso gentil; se o tempo de Biologia cair abaixo de 45 min/tópico, outro aviso.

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

### 7.6 Mascote interativo (Biscoito) — preservado
Aparência original mantida (`components/Biscoito/Biscoito.tsx`, sem alterações no desenho). Na v2 ele mora no topo de todas as páginas (`components/Mascote.tsx`), num círculo lavanda com balão de fala de borda fina.
- Falas em `src/data/frases.json` (todas as antigas mantidas + novas categorias: `pendentes`, `reorganizei`, `sessaoConcluida`, `revisao`, `metaSemanal`, `etapaConcluida`, `consolidacao`, `foraDeOrdem`).
- **Sem repetição:** `sortearFrase` (store/ui.ts) evita as últimas 12 falas (guardadas em localStorage).
- Gatilhos: abertura (boas-vindas, migração, reorganização, pendências acumuladas ≥ 3 em 7 dias, véspera, sequência, reta final, consolidação, revisões do dia, curiosidades); concluir atividade (`lib/reacoes.ts`: etapa concluída > meta semanal > dia completo > revisão > atividade); fim do foco no Pomodoro; questões com acerto baixo; tópico marcado fora de ordem.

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
biscoito-estuda/
├─ PLANO.md                ← este arquivo
├─ README.md               (como rodar e publicar)
├─ .github/workflows/deploy.yml (testes + build + GitHub Pages a cada push na main)
├─ vite.config.ts          (React, Tailwind, PWA; base './')
├─ public/icons/           (biscoito.svg + PNGs do PWA)
└─ src/
   ├─ main.tsx / App.tsx   (layout com barra lateral/inferior, Biscoito, avisos, saudação, troca de página)
   ├─ types.ts             (Edital, Bloco, Config, Progresso…)
   ├─ data/edital.json     ← conteúdo programático OFICIAL (editar aqui)
   ├─ data/trilha.ts       ← trilha: áreas, etapas, assuntos, pré-requisitos, base recomendada
   ├─ data/frases.json     ← falas do mascote
   ├─ db/db.ts             (Dexie: v1 + v2 com upgrade da config)
   ├─ db/acoes.ts          (inicializar/migrar, replanejar, status, remarcar, dificuldade, backup…)
   ├─ store/ui.ts          (página por hash, fala/humor sem repetição, menu "Mais")
   ├─ store/pomodoro.ts    (timer global)
   ├─ lib/agendador.ts     ← algoritmo da seção 7.2 (+ agendador.test.ts, 17 testes)
   ├─ lib/trilha.ts        (etapa atual, estado, resumo, pré-requisitos; + trilha.test.ts)
   ├─ lib/revisoes.ts      (24 h / 7 / 30 dias, rótulos, regra de dificuldade)
   ├─ lib/blocos.ts        (disciplina, etapa, assunto e subtópicos de uma atividade)
   ├─ lib/reacoes.ts       (concluir atividade + reação do Biscoito)
   ├─ lib/edital.ts, configPadrao.ts, cores.ts, datas.ts, useDados.ts, desempenho.ts
   ├─ components/          (Biscoito, Mascote, Navegacao, Atividade, Grafico)
   ├─ pages/               (Inicio, Calendario, Trilha, Pomodoro, Questoes, Redacao, Desempenho, Ajustes)
   └─ styles/theme.css     (tokens @theme, .cartao/.botao/.campo/.rotulo)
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
14. ✅ **v2 — reestruturação profunda:** trilha pedagógica com pré-requisitos, agendador sequencial, dia de consolidação, revisões rotuladas e extras, reprogramação automática, painel Início, calendário minimalista, nova paleta e tipografia, Biscoito integrado com falas sem repetição. Migração automática dos dados da v1 testada no navegador (nada perdido).
12. ⏳ **Edital:** conferir no edital oficial a divisão das 20 questões de Gerais.

### Detalhes de implementação do agendador (complementam a seção 7.2)
- **Folga de 8%** (`FATOR_FOLGA = 0.92`) sobre a capacidade dos dias de conteúdo.
- **Blocos fixos:** feitos, pulados e remarcados à mão (de hoje em diante) não são tocados; um tópico já num bloco de estudo remarcado não é agendado de novo.
- **Migração v1 → v2:** `config.versaoAgendador` ausente ou < 2 → `replanejar()` uma vez ao abrir (também após importar backup antigo). O Dexie v2 só acrescenta `diaConsolidacao`. `obterConfig`/`useConfig` completam campos novos com os padrões.
- `inicializar()` tem trava contra execução dupla (StrictMode).
- **Horários:** começam em `horaInicio`, com `pausaEntreBlocosMin`, pulando os blocos fixos. Remarcar coloca o bloco depois do último do dia escolhido.

## 10. Fora do escopo da v1 (ideias futuras)
- Sincronização na nuvem e login (ex.: Supabase).
- Flashcards por tópico.
- Banco de questões integrado.
- Tema escuro pastel.
- Lembretes push agendados.

## 11. Guia rápido para futuras sessões
- **Mudar questões/pesos:** campos `questoes` e `peso` de cada disciplina em `edital.json`; o orçamento de tempo (7.2, item 2) é recalculado a partir deles.
- **Mudar o conteúdo do edital:** editar `src/data/edital.json` e encaixar o tópico novo em `src/data/trilha.ts` (o teste da trilha falha se faltar). Mantenha os `id` dos tópicos já existentes, porque o progresso salvo aponta para eles. Ao adicionar um tópico, use um id novo (ex.: `bio-genetica-20`) em vez de renumerar.
- **Repositório oficial:** `vitoriazs845-lang/biscoito-estuda`. A pasta `estudos-seduc-ma` da primeira sessão é uma cópia antiga; trabalhe no repositório.
- **Publicar:** basta fazer push na `main`. O workflow roda os testes, gera o build e publica no Pages em ~2 min.
- **Rodar:** `npm install`, depois `npm run dev` (desenvolvimento), `npm test` (agendador) e `npm run build` (gera `dist/`).
- **Mudar cores:** bloco `@theme` em `src/styles/theme.css` (classes `bg-lavanda-50`, `text-salvia-700`, `text-cinza` etc.) e `src/lib/cores.ts` (cor de cada tipo de atividade).
- **Mudar a ordem pedagógica:** `src/data/trilha.ts` (mover assuntos/etapas, pré-requisitos). Rode `npm test`: o teste garante que todo tópico do edital continua lá uma única vez.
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
| 15/12/2026 | **v2: reestruturação profunda** pedida pela usuária | o cronograma parecia aleatório e o calendário poluído |
| 15/12/2026 | Trilha em 12 etapas de Biologia (sequência proposta pela usuária) mapeando os 102 tópicos oficiais; itens fora do edital só como "base recomendada" | não inventar exigências da banca; nenhum tópico removido |
| 15/12/2026 | Botânica sem tópicos do edital: etapa exibida, sem agendamento | o edital cadastrado não tem tópicos próprios de Botânica |
| 15/12/2026 | Uma fila sequencial por área no lugar da fila justa entre 11 disciplinas | as 7 disciplinas de Biologia intercaladas pareciam aleatórias |
| 15/12/2026 | Dia: revisões → Biologia → 1 área de Gerais → redação; domingo de consolidação | constância e consolidação semanal sem quebrar a sequência |
| 15/12/2026 | Atividades não feitas viram "não realizadas" no histórico e são reprogramadas automaticamente ao abrir | não perder histórico nem embaralhar a trilha |
| 15/12/2026 | Paleta Lavanda e Sálvia, Fraunces + Nunito, menos cartões; FullCalendar removido (grade própria) | pedido de interface limpa e sofisticada |
| 15/12/2026 | Biscoito preservado (mesmo desenho), em espaço fixo no topo, com falas novas e sem repetição | pedido explícito da usuária |
| — | **Pendente:** confirmar no edital oficial a divisão das 20 questões de Gerais | não consta nas fontes |
