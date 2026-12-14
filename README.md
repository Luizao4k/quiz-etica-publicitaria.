# Quiz Oráculo da Ética Publicitária

**Versão 1.1.0**

Produto de divulgação científica do Observatório de Publicidade e Ética no Consumo (Opetic). É uma aplicação web, feita com React e TypeScript, que apresenta 13 situações sobre ética publicitária e revela o perfil profissional do participante a partir de suas escolhas.

## Novidades da versão 1.1.0

- Pontuação ponderada em algumas situações e regras de desempate: o resultado passa a ser sempre uma única carta.
- Carta que vira ao passar o mouse ou ao toque, com o aviso "Toque para girar".
- Referências teóricas exibidas ao passar o mouse, além de toque e teclado.
- Ficha técnica, acessada pelo rodapé da tela de resultado.
- Botão de reinício renomeado para **REFAZER O QUIZ**.
- Notebook Jupyter (`Analise_.ipynb`) para analisar probabilidades e simular participantes.

## Em desenvolvimento: coleta anônima de participações

Nesta branch, cada execução concluída passa a ser registrada de forma anônima no Supabase (respostas, perfil calculado e duração), para fins de pesquisa. O envio é feito por uma Edge Function que valida as respostas e recalcula o perfil no servidor. Se o envio falhar, o participante continua vendo o resultado normalmente. Detalhes em [Coleta anônima de participações](#coleta-anônima-de-participações) e em [`docs/10-coleta-de-dados.md`](docs/10-coleta-de-dados.md).

## Objetivo

Desenvolver uma aplicação interativa que apresente situações relacionadas à ética publicitária, registre as respostas e calcule o perfil resultante de acordo com as opções selecionadas.

O projeto também tem como objetivo aplicar boas práticas de desenvolvimento de software, priorizando organização, legibilidade, desacoplamento e facilidade de manutenção.

## Funcionalidades

- [x] Estrutura inicial do projeto.
- [x] Modelagem das entidades e contratos do domínio.
- [x] Carregamento dos dados do questionário a partir de três arquivos JSON (perfis, referências teóricas e situações).
- [x] Registro de respostas por identificador, imutáveis depois de registradas.
- [x] Cálculo do resultado com pontuação ponderada e desempate.
- [x] Testes automatizados da tentativa, dos casos de uso e do repositório.
- [x] Implementação da interface do questionário, com a tela inicial e o botão INICIAR em destaque.
- [x] Navegação entre as situações (avanço automático após a escolha e consulta de respostas anteriores) e indicador de progresso.
- [x] Apresentação visual do resultado: carta virável (RF03), leitura complementar em acordeão (RF04) e balão de referências teóricas (RF05).
- [x] Reinício imediato do questionário pelo botão REFAZER O QUIZ, com nova randomização.
- [x] Ficha técnica com equipe e instituições.
- [x] Registro anônimo das participações no Supabase, por Edge Function com validação e recálculo do perfil no servidor.
- [x] Esquema do banco versionado em `supabase/migrations/` (tabelas e função `registrar_participacao`).
- [ ] Testes automatizados do fluxo completo da interface.
- [ ] Publicação no subdomínio da OPETIC.

> Os itens em aberto, e as validações que dependem de outras pessoas, estão detalhados em *Status do projeto*.

## Perfis de personalidade

O questionário trabalha com quatro perfis:

| Perfil | Carta | Característica |
|---|---|---|
| `ARCO_E_FLECHA` | Arco e Flecha | Execução |
| `ESPELHO` | Espelho | Autoconfiança |
| `BALANCA` | Balança | Equilíbrio |
| `ESPADA` | Espada | Justiça |

## Pontuação e desempate

Cada resposta soma pontos ao perfil associado à alternativa (`perfilAlvo`). O valor padrão é 1 ponto, com estas exceções:

| Situações | Perfis que recebem 2 pontos |
|---|---|
| `s1`, `s3` | Arco e Flecha |
| `s6`, `s8`, `s13` | Espelho e Espada |

As situações são identificadas pelo `id`, portanto o sorteio da ordem não altera a pontuação.

Havendo empate na maior pontuação, o perfil final é definido pela tabela abaixo. Em alguns casos, ele não está entre os empatados.

| Perfis empatados | Resultado |
|---|---|
| Arco e Flecha + Espelho | Arco e Flecha |
| Arco e Flecha + Balança | Balança |
| Arco e Flecha + Espada | Arco e Flecha |
| Espelho + Balança | Espelho |
| Espelho + Espada | Balança |
| Balança + Espada | Espada |
| Arco e Flecha + Espelho + Balança | Balança |
| Arco e Flecha + Espelho + Espada | Balança |
| Arco e Flecha + Balança + Espada | Balança |
| Espelho + Balança + Espada | Espada |
| Os quatro perfis | Balança |

Essas regras ficam em `src/application/use_cases/CalcularResultado.ts`.

## Como o quiz funciona

- **Início:** o botão INICIAR começa uma nova execução. A ordem das situações e das alternativas é sorteada a cada execução, sem alterar a pontuação.
- **Responder:** ao escolher uma alternativa, a resposta é registrada, a escolha fica em destaque por um instante e o quiz avança sozinho para a próxima situação.
- **Consultar:** o botão ANTERIOR volta às situações já respondidas. As respostas aparecem bloqueadas e o avanço é feito pelo botão PRÓXIMO. A consulta não altera as respostas nem o resultado.
- **Resultado:** a carta do perfil identificado aparece de frente. Com mouse, ela vira quando o ponteiro entra e volta quando ele sai; em telas de toque, vira a cada toque. O verso traz o subtítulo, o resumo e o botão **LEIA MAIS SOBRE O SEU PERFIL**, que abre os dez tópicos complementares.
- **Referências:** as expressões destacadas mostram um balão com as obras, ao passar o mouse, tocar ou usar Enter/Espaço.
- **Ficha técnica:** o botão **Por trás do Oráculo**, no rodapé do resultado, apresenta a equipe e as instituições. **VOLTAR AO RESULTADO** retorna sem perder as respostas.
- **Refazer:** o botão REFAZER O QUIZ começa imediatamente uma nova execução, sem voltar à tela inicial e sem aproveitar respostas anteriores.

## Conteúdo do quiz (arquivos JSON)

Os textos e as regras de pontuação ficam em `src/data/`, separados do código:

| Arquivo | Conteúdo |
|---|---|
| `perfil.json` | Os quatro perfis: título, subtítulo, resumo e os dez tópicos complementares de cada um. |
| `referencia.json` | As referências teóricas: perfil, expressão a destacar e as obras (autor e título). |
| `situacoe.json` | As situações, com suas quatro opções e o `perfilAlvo` de cada uma. |

Regras para editar `referencia.json`:

- A `expressao` deve aparecer nos tópicos do perfil indicado em `perfilId`. A busca ignora maiúsculas e minúsculas, considera apenas palavras inteiras (`outro` não casa com `outros`) e destaca todas as ocorrências.
- Se duas expressões se sobrepõem no mesmo trecho, prevalece a que começa primeiro e, com o mesmo início, a mais longa.
- Uma expressão que não aparece nos tópicos do perfil não é exibida. Os testes de `QuizRepositoryJson` avisam quando isso acontece, então execute-os depois de alterar qualquer arquivo de conteúdo.
- Mantenha os identificadores (`id`, `perfilId`, `perfilAlvo`): a pontuação, as imagens das cartas e os testes dependem deles.

## Tecnologias

- **React** — construção da interface.
- **TypeScript** — tipagem estática.
- **Vite** — ambiente de desenvolvimento e build.
- **JSON** — armazenamento dos dados do questionário.
- **Supabase** — registro anônimo das participações (Edge Functions em Deno e banco PostgreSQL).
- **Testes automatizados** — validação da tentativa, dos casos de uso, do repositório e dos arquivos de conteúdo.

## Arquitetura do projeto

O código está organizado em camadas, separando as regras de negócio, os casos de uso, o acesso aos dados e a apresentação.

```text
src/
├── application/
│   ├── repositories/
│   │   └── ParticipacaoRepository.ts
│   ├── services/
│   │   ├── prepararParticipacao.ts
│   │   └── prepararTentativa.ts
│   ├── use_cases/
│   │   ├── CalcularResultado.ts
│   │   ├── CarregarQuiz.ts
│   │   └── RegistrarParticipacao.ts
│   └── utils/
│       └── embaralhar.ts
├── data/
│   ├── perfil.json
│   ├── referencia.json
│   └── situacoe.json
├── domain/
│   ├── entities/
│   │   ├── Detalhe.ts
│   │   ├── Opcao.ts
│   │   ├── Personalidade.ts
│   │   ├── Quiz.ts
│   │   ├── Referencia.ts
│   │   ├── Situacao.ts
│   │   └── Tentativa.ts
│   └── services/
│       ├── montarDetalhe.ts
│       └── montarPerfil.ts
├── infrastructure/
│   └── repositories/
│       ├── config/
│       │   └── supabaseCliente.ts
│       ├── participacao/
│       │   └── SupabaseParticipacaoRepository.ts
│       ├── QuizRepository.ts
│       └── QuizRepositoryJson.ts
├── presentation/
│   ├── assets/
│   ├── components/    # CartaPerfil, TopicosPerfil, BalaoReferencias, Footer
│   ├── pages/         # Início, Quiz, Resultado, Ficha Técnica
│   └── styles/
├── App.tsx
├── App.css
├── index.css
└── main.tsx

supabase/
├── config.jsonc
└── functions/
    └── registrar-participacao/
        ├── index.ts                 # entrada da Edge Function (CORS, limites, gravação)
        ├── quiz.ts                  # cópia reduzida do gabarito (questão, alternativa e perfil)
        ├── validarParticipacao.ts
        └── calcularResultado.ts

tests/
├── application/
├── domain/
├── infrastructure/
├── supabase/
└── Analise_.ipynb
```

### Responsabilidade das camadas

- **Domain:** define os conceitos centrais do questionário e suas entidades. A `Tentativa` representa uma execução do quiz e concentra as regras de resposta e navegação: a resposta registrada não pode ser alterada, só se avança depois de responder, é possível voltar para consultar respostas anteriores e avançar a partir da última situação respondida encerra a tentativa. Os serviços `montarPerfil` e `montarDetalhe` associam a cada perfil apenas as suas referências e localizam, nos tópicos, as expressões que as possuem.
- **Application:** implementa os casos de uso e serviços, como carregar o questionário, preparar a tentativa (com a randomização de situações e alternativas), calcular o resultado e registrar a participação. O contrato `ParticipacaoRepository` fica nesta camada, e `prepararParticipacao` converte uma tentativa finalizada nos dados a enviar.
- **Infrastructure:** define o contrato `QuizRepository` e implementa o acesso aos dados, reunindo os três arquivos JSON de `src/data/` no formato do domínio. `SupabaseParticipacaoRepository` implementa `ParticipacaoRepository` chamando a Edge Function, e `supabaseCliente.ts` cria o cliente Supabase.
- **Supabase (servidor):** a Edge Function `registrar-participacao` valida a participação, recalcula o perfil e grava no banco. Roda em Deno e tem uma cópia própria do gabarito, descrita em [Coleta anônima de participações](#coleta-anônima-de-participações).
- **Presentation:** concentra a interface e a interação com o usuário. Na tela de resultado, `CartaPerfil` controla o giro e o acordeão, `TopicosPerfil` destaca as expressões, `BalaoReferencias` lista as obras e `Footer` dá acesso à ficha técnica.

Essa separação facilita a manutenção e permite substituir implementações de infraestrutura sem espalhar detalhes técnicos pelas regras da aplicação.

## Requisitos

Para executar o projeto localmente, é necessário ter instalado:

- Node.js 22.13 ou superior na linha 22, ou 24 em diante.
- Um projeto Supabase com a Edge Function publicada, ou o Supabase CLI (já listado como dependência de desenvolvimento, use `npx supabase`) para rodar localmente. Sem isso o quiz abre, mas o registro das participações falha.
- Python 3 com Jupyter, apenas para o notebook de análise (opcional).
- npm, normalmente instalado junto com o Node.js.
- Git, caso queira clonar e versionar o repositório.

## Como executar

### 1. Obter o código

Se o repositório estiver publicado no GitHub:

```bash
git clone https://github.com/Luizao4k/quiz-etica-publicitaria.git
cd quiz-etica-publicitaria
```

### 2. Instalar as dependências

```bash
npm install
```

### 3. Configurar as variáveis de ambiente

Crie um arquivo `.env.local` na raiz (arquivos `.env*` não são versionados):

```bash
VITE_SUPABASE_URL=https://<seu-projeto>.supabase.co
VITE_SUPABASE_ANON_KEY=<chave-anon-publica>
```

As duas variáveis são obrigatórias: sem elas a aplicação lança um erro ao iniciar. Use somente a chave **anon**; a chave `service_role` fica apenas na Edge Function e nunca deve ir para o front-end.

### 4. Iniciar o ambiente de desenvolvimento

```bash
npm run dev
```

O Vite exibirá no terminal o endereço local para abrir a aplicação no navegador.

### 5. Executar os testes

```bash
npm test
```

O comando executa o Vitest em modo de observação. Para uma execução única, por exemplo em integração contínua, use `npx vitest run`.

### 6. Gerar a versão de produção

O `.env.local` não é copiado para o build: configure as mesmas variáveis no serviço de hospedagem.

```bash
npm run build
```

Os arquivos gerados serão disponibilizados no diretório `dist/`.

## Testes e qualidade

Os testes automatizados estão organizados de acordo com as camadas da aplicação.

Os principais comportamentos verificados incluem:

- Registro de respostas por identificador, sempre na situação atual.
- Imutabilidade da resposta registrada, inclusive durante a consulta de situações anteriores.
- Validação de opções pertencentes à situação correspondente.
- Navegação: avançar somente depois de responder, voltar para consulta e encerrar na última situação.
- Preparação da tentativa: todas as situações uma única vez, conteúdo preservado e dados originais intactos.
- Cálculo da pontuação por perfil.
- Pontuação ponderada e tratamento de empates.
- Validação de referências a perfis inexistentes.
- Carregamento dos dados do questionário e integridade dos arquivos JSON: identificadores únicos, dez tópicos por perfil, `perfilAlvo` válido e todas as referências associadas a uma expressão destacada.
- Associação das referências às expressões dos tópicos: palavras inteiras, maiúsculas e minúsculas, ocorrências repetidas e sobreposição.
- Preparação da participação: só tentativas finalizadas, duração válida, uma resposta por situação e alternativas coerentes com a situação.
- Caso de uso `RegistrarParticipacao` e `SupabaseParticipacaoRepository`: formato do envio à Edge Function e tratamento de erro.
- Edge Function (`tests/supabase/`): validação das respostas (13 respostas, sem repetição, identificadores válidos, duração inteira não negativa) e cálculo do perfil no servidor (um perfil por vez e rejeição de respostas inválidas; os desempates do servidor ainda não têm teste próprio).

## Coleta anônima de participações

Ao finalizar o quiz, `App.tsx` mede a duração, monta a participação com `prepararParticipacao` e a envia com `RegistrarParticipacao`. O envio acontece uma vez por execução e é feito em segundo plano: falhas são apenas registradas no console e não afetam o que o participante vê.

```mermaid
sequenceDiagram
    participant App as Navegador (App.tsx)
    participant Edge as Edge Function registrar-participacao
    participant DB as Banco (RPC registrar_participacao)
    App->>Edge: respostas (questão e alternativa) + duração
    Edge->>Edge: valida e recalcula o perfil com o gabarito do servidor
    Edge->>DB: perfil, duração, versão e respostas (service_role)
    DB-->>Edge: id da participação
    Edge-->>App: 201 { sucesso, participacao_id }
```

O que é enviado: o par questão/alternativa de cada uma das 13 situações e a duração em segundos. O navegador **não** envia o perfil: o servidor o calcula, então um cliente adulterado não consegue gravar um resultado inconsistente com as respostas. Não há login, nome, e-mail nem outro dado pessoal no envio.

Pontos de atenção:

- **Gabarito duplicado:** `supabase/functions/registrar-participacao/quiz.ts` é uma cópia reduzida de `situacoe.json`, e os pesos e desempates de `calcularResultado.ts` repetem os de `CalcularResultado.ts`. Ao alterar alternativas, perfis, pesos ou desempates, atualize os dois lados e rode os testes.
- **CORS:** a função só aceita as origens `http://localhost:5173` e `https://quiz-etica-publicitaria.vercel.app`. Ao mudar de endereço (como no subdomínio da OPETIC), inclua o novo em `ORIGENS_PERMITIDAS`, em `index.ts`.
- **Banco:** a função chama a RPC `registrar_participacao` com a `service_role`. No Supabase há duas tabelas, `participacoes` (perfil, duração, versão e data) e `respostas` (questão e alternativa, ligadas à participação). A RPC grava a participação e as 13 respostas na mesma transação e só a `service_role` pode executá-la; a validação do conteúdo fica na Edge Function. As tabelas e a função estão versionadas em `supabase/migrations/`; veja [`docs/10-coleta-de-dados.md`](docs/10-coleta-de-dados.md#banco-de-dados).
- **Versão do quiz gravada:** `index.ts` grava `p_versao_quiz` fixo em `"1.0"`, enquanto o projeto está na 1.1.0.

Mais detalhes (contrato, respostas HTTP, publicação e execução local) em [`docs/10-coleta-de-dados.md`](docs/10-coleta-de-dados.md).

## Análise de probabilidades e simulação

As análises de probabilidades e simulações comportamentais são realizadas por meio do notebook Jupyter `Analise_.ipynb`.

```bash
jupyter notebook Analise_.ipynb
```

As configurações e os parâmetros utilizados nas análises e simulações são definidos no próprio notebook.

Os perfis de comportamento utilizados nas simulações são hipóteses, não dados de participantes reais.

> **Atenção:** os pesos e critérios de desempate utilizados nas análises devem ser considerados conforme a implementação atual de `CalcularResultado.ts`. Resultados de simulações não devem ser interpretados como dados reais de participantes.

## Status do projeto

**Versão 1.1.0, em desenvolvimento.**

O domínio, os casos de uso, o acesso aos dados e a interface (tela inicial, situações, resultado e ficha técnica) estão implementados. A branch de coleta anônima acrescenta o registro das participações no Supabase. Os testes automatizados cobrem a tentativa, a pontuação, a preparação da tentativa, a montagem dos tópicos com referências, a integridade dos arquivos de conteúdo, a preparação e o envio da participação e a validação e o cálculo na Edge Function.

Pendências:

- Aplicar em produção a migration de restrições (`UNIQUE` e `ON DELETE CASCADE` em `respostas`) e apagar os dados de teste antes de divulgar o quiz. Passo a passo em [`docs/10-coleta-de-dados.md`](docs/10-coleta-de-dados.md#passo-a-passo-aplicar-as-migrations-em-produção).
- Confirmar em produção que `anon` não executa a RPC `registrar_participacao` (consulta em `docs/10-coleta-de-dados.md`).
- Remover o `console.log("TESTE: ...")` de depuração em `App.tsx`.
- Alinhar a versão gravada (`p_versao_quiz`) com a versão do projeto.
- Revisar o texto de informação ao participante e a base legal da coleta (LGPD) com a coordenação, caso se decida avisar na interface.
- Combinar com a equipe do site os procedimentos de publicação e de atualização no subdomínio.


## Equipe

| Função | Integrantes |
|---|---|
| Coordenação Geral | Fábio Hansen |
| Concepção, Pesquisa, Fundamentação e Conteúdo | Emilly Ananda Monteiro Fontineli, Gabriella Daud Quaresma Peres, Jordan Castro Damasceno, Laysse de Nazaré Oliveira de Sousa, Fábio Hansen |
| Direção de Arte | Marcio de Oliveira Almeida Novelino |
| Ilustrações | Heitor Maués Rodrigues |
| Programação | Luiz Paulo Mesquita |
| Revisão e Validação | Gabriella Daud Quaresma Peres |
| Colaboração | Thaíssa Gabrielle Silva Caldas |

**Realização:** Opetic. **Apoio:** Oficina de Criação da UFPA, Faculdade de Comunicação da UFPA, UFPA e CNPq.

## Licença

Licença ainda não definida.