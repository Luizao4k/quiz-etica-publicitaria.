# Desenvolvimento

## Requisitos

- Node.js 22.13 ou superior na linha 22, ou 24 em diante.
- npm e Git.

## Instalação

```bash
git clone https://github.com/Luizao4k/quiz-etica-publicitaria.git
cd quiz-etica-publicitaria
npm install
npm run dev
```

## Comandos

| Comando | Função |
|---|---|
| `npm run dev` | Servidor de desenvolvimento |
| `npm test` | Testes em modo de observação |
| `npx vitest run` | Testes uma única vez |
| `npm run lint` | Análise com ESLint |
| `npm run build` | Checagem de tipos e build em `dist/` |
| `npm run preview` | Serve o build localmente |

## Testes

| Arquivo em `tests/` | Cobre |
|---|---|
| `domain/Tentativa.test.ts` | Respostas e navegação |
| `domain/montarDetalhe.test.ts` | Destaque de expressões |
| `domain/montarPerfil.test.ts` | Referências por perfil |
| `application/CalcularResultado.test.ts` | Pesos e desempates |
| `application/prepararTentativa.test.ts` | Sorteio e independência das execuções |
| `application/CarregarQuiz.test.ts` | Carregamento |
| `infrastructure/QuizRepositoryJson.test.ts` | Integridade dos JSON |


## Scripts de análise

```bash
jupyter notebook Analise_.ipynb
```