# 🐶 Biscoito Estuda: roteiro de estudos SEDUC-MA

Web app (PWA) que monta e acompanha o cronograma de estudos para o concurso de
**Professora de Biologia da SEDUC-MA** (Concurso Unificado MA 2026, banca FCC),
organizado como uma **trilha de aprendizagem** (do básico ao avançado, com pré-requisitos),
com painel de acompanhamento, calendário e o mascote original **Biscoito**.

Todas as decisões do projeto estão em [`PLANO.md`](./PLANO.md). Leia antes de mudar algo.

## Rodar no computador

Precisa do Node.js 20 ou mais novo.

```bash
npm install
```

```bash
npm run dev
```

Depois, abra o endereço que aparecer (normalmente http://localhost:5173).

## Testes (agendador, trilha e desempenho)

```bash
npm test
```

## Gerar a versão para publicar

```bash
npm run build
```

A pasta `dist/` é um site estático: pode ir para GitHub Pages, Netlify ou Vercel.
O site precisa ser servido por **HTTPS** para ser instalável no celular e funcionar offline.

## Seus dados

Tudo fica salvo **só no navegador do aparelho** (IndexedDB). Use **Ajustes → Exportar backup**
toda semana e **Importar backup** para levar os dados do PC para o celular (ou vice-versa).
