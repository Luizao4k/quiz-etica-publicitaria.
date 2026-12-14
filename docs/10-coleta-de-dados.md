# Coleta de dados

A partir da branch `feature/coleta-anonima-supabase`, cada execução finalizada do quiz é registrada de forma anônima no Supabase, para fins de pesquisa. Este documento descreve o que é enviado, como o servidor trata os dados e como publicar e testar a função.

## Visão geral

```mermaid
flowchart LR
    A[App.tsx] -->|prepararParticipacao| B[RegistrarParticipacao]
    B --> C[SupabaseParticipacaoRepository]
    C -->|functions.invoke, chave anon| D[Edge Function registrar-participacao]
    D -->|validar e calcular perfil| D
    D -->|service_role| E[(RPC registrar_participacao)]
```

- O registro acontece **uma vez por execução**, quando a tentativa é finalizada. `REFAZER O QUIZ` começa uma nova execução e, portanto, uma nova participação.
- O envio é feito em segundo plano. Se falhar, o erro vai para o console do navegador e o participante continua vendo o resultado.
- O navegador usa apenas a chave **anon**. A gravação no banco é feita pela Edge Function com a `service_role`, que existe só no ambiente do Supabase.

## Dados enviados

O navegador envia este corpo JSON (`Content-Type: application/json`, até 16 KiB):

```json
{
  "respostas": [
    { "questao_id": "s1", "alternativa_id": "s1-a3" }
  ],
  "duracao_segundos": 154
}
```

| Campo | Regra |
|---|---|
| `respostas` | Lista com exatamente 13 itens, um por situação (`s1` a `s13`), sem repetição. |
| `questao_id` | Texto; deve existir no gabarito do servidor. |
| `alternativa_id` | Texto; deve pertencer à questão informada. |
| `duracao_segundos` | Inteiro maior ou igual a zero, medido no navegador do início da execução até a finalização. |

A ordem sorteada das situações e das alternativas não é enviada. As respostas são identificadas por `id`, então o sorteio não interfere no registro.

**O perfil não é enviado pelo navegador.** A Edge Function o calcula com as mesmas regras do app (pesos e desempates) e passa à função do banco estes parâmetros:

| Parâmetro | Origem |
|---|---|
| `p_perfil_resultado` | Calculado no servidor |
| `p_duracao_segundos` | Enviado pelo navegador, após validação |
| `p_versao_quiz` | Fixo em `"1.0"` no código atual |
| `p_respostas` | Enviadas pelo navegador, após validação |

Não há login, nome, e-mail ou campo de texto livre no envio. Além desses parâmetros, o banco guarda apenas o identificador e a data e hora de criação (ver [Banco de dados](#banco-de-dados)).

> A duração é informada pelo navegador e não pode ser verificada pelo servidor. Trate-a como dado aproximado.

## Edge Function `registrar-participacao`

Arquivos em `supabase/functions/registrar-participacao/`:

| Arquivo | Papel |
|---|---|
| `index.ts` | Recebe a requisição: origem (CORS), método, tipo de conteúdo, tamanho, validação, cálculo e gravação. |
| `validarParticipacao.ts` | Confere formato, quantidade, duplicidade e se cada alternativa pertence à questão. |
| `calcularResultado.ts` | Soma os pontos (com pesos) e aplica o desempate. |
| `quiz.ts` | Gabarito do servidor: cada alternativa e o perfil que ela pontua. |

### Respostas HTTP

| Código | Quando |
|---|---|
| `201` | Registrado. Corpo: `{ "sucesso": true, "participacao_id": ... }`. |
| `400` | JSON inválido ou participação inválida. |
| `403` | Cabeçalho `Origin` fora da lista permitida. |
| `405` | Método diferente de `POST` e `OPTIONS`. |
| `413` | Corpo maior que 16 KiB. |
| `415` | `Content-Type` diferente de JSON. |
| `500` | Falha no cálculo, variáveis de ambiente ausentes ou erro ao gravar no banco. |

As mensagens de erro devolvidas ao navegador são genéricas. Os detalhes ficam nos logs da função.

### Origens permitidas (CORS)

`ORIGENS_PERMITIDAS`, em `index.ts`, contém hoje:

- `http://localhost:5173` (desenvolvimento);
- `https://quiz-etica-publicitaria.vercel.app`.

Ao publicar em outro endereço, como o subdomínio da OPETIC, inclua-o ali e publique a função de novo. A checagem vale para navegadores: uma requisição sem `Origin` (curl, por exemplo) não é barrada por ela.

### Autenticação

Em `supabase/config.jsonc`, a função está com `verify_jwt: false`. Ela é pública, pois o participante é anônimo e não há login. As proteções são a lista de origens, o limite de tamanho e a validação contra o gabarito. Não há limite de requisições por usuário ou IP no código; quem tem o endereço da função pode enviar participações válidas. Se isso virar problema, considere um limite de taxa (no Supabase ou em um proxy) e um filtro dos registros na análise.

## Manter o gabarito sincronizado

O servidor não lê `src/data/situacoe.json`. `quiz.ts` é uma cópia reduzida, e os pesos e desempates em `calcularResultado.ts` repetem os de `src/application/use_cases/CalcularResultado.ts`.

Ao mudar o conteúdo:

| Mudança | Atualizar |
|---|---|
| Alternativa ou perfil associado em `situacoe.json` | `QUESTOES` em `quiz.ts` |
| Número de situações | `QUANTIDADE_QUESTOES` em `quiz.ts` e `QUESTOES` |
| Pesos de pontuação | `PERFIS_PONDERADOS` em `calcularResultado.ts` e `CalcularResultado.ts` |
| Regras de desempate | `REGRAS_DESEMPATE` em `calcularResultado.ts` e `CalcularResultado.ts` |

Depois, rode `npx vitest run` e publique a função. Enquanto a função não for publicada, ela continua gravando com o gabarito antigo. Nenhum teste compara automaticamente o gabarito do servidor com o JSON do app, então a conferência é manual.

## Configuração

### No front-end

Variáveis do Vite, lidas na hora do build (em `.env.local`, localmente, e no painel da hospedagem, em produção):

| Variável | Conteúdo |
|---|---|
| `VITE_SUPABASE_URL` | URL do projeto Supabase |
| `VITE_SUPABASE_ANON_KEY` | Chave pública (anon) |

Sem as duas, `supabaseCliente.ts` lança erro ao carregar e o site não abre. Nunca coloque a `service_role` em variável `VITE_*`: ela iria para o código entregue ao navegador.

### Na função

`SUPABASE_URL` e `SUPABASE_SERVICE_ROLE_KEY` são fornecidas pelo ambiente do Supabase. Se faltarem, a função responde 500 e registra o erro nos logs.

## Banco de dados

Esquema `public` do projeto Supabase de produção, conforme o Schema Visualizer do painel (dezembro de 2026):

```mermaid
erDiagram
    participacoes ||--o{ respostas : possui
    participacoes {
        uuid id PK
        text perfil_resultado
        int4 duracao_segundos "nulável"
        text versao_quiz
        timestamptz created_at
    }
    respostas {
        uuid id PK
        uuid participacao_id FK
        text questao_id
        text alternativa_id
        timestamptz created_at
    }
```

| Tabela | Conteúdo |
|---|---|
| `participacoes` | Uma linha por execução finalizada: perfil calculado, duração em segundos, versão do quiz e data e hora. |
| `respostas` | Uma linha por situação respondida (13 por participação), ligada à participação por `participacao_id`. |

Restrições e valores padrão:

| Coluna | Regra |
|---|---|
| `participacoes.id`, `respostas.id` | `uuid`, gerado por `gen_random_uuid()` |
| `participacoes.perfil_resultado` | Obrigatório; `CHECK` aceita só `ARCO_E_FLECHA`, `ESPELHO`, `BALANCA` ou `ESPADA` |
| `participacoes.duracao_segundos` | Único campo que aceita nulo; se informado, `CHECK` exige valor maior ou igual a zero |
| `participacoes.versao_quiz` | Obrigatório; padrão `'1.0'` |
| `created_at` | `now()` por padrão, nas duas tabelas |
| `respostas.participacao_id` | Chave estrangeira para `participacoes(id)`. Antes da migration de restrições, sem `ON DELETE`; depois dela, `ON DELETE CASCADE` |
| `respostas (participacao_id, questao_id)` | Depois da migration de restrições, `UNIQUE`: uma resposta por questão em cada participação |

Não há coluna de identificação do participante. Não há `CHECK` sobre `questao_id` e `alternativa_id`: o banco não impede identificadores inexistentes, e essa garantia vem só da Edge Function. A repetição de questão é barrada pelo `UNIQUE` acima, depois da migration de restrições.

### Função `registrar_participacao`

A Edge Function grava pela função SQL `registrar_participacao(p_perfil_resultado, p_duracao_segundos, p_versao_quiz, p_respostas)`, que:

1. exige que `p_respostas` seja um array JSON com exatamente 13 itens (senão lança exceção);
2. insere uma linha em `participacoes` (perfil, duração e versão);
3. insere as 13 respostas em `respostas`, ligadas à participação nova (`jsonb_to_recordset` lê `questao_id` e `alternativa_id` de cada item);
4. retorna o `id` da participação.

Tudo corre na mesma chamada, então se a inserção das respostas falhar, a da participação também é desfeita (uma função SQL roda dentro de uma única transação).

A função confere apenas a quantidade de respostas; o `CHECK` da tabela cobre o perfil. Ela **não** confere se as questões e alternativas são válidas nem se há repetição: essa validação está só na Edge Function. Ela usa as permissões do chamador (não é `SECURITY DEFINER`).

Por isso a permissão de execução é restrita: o script da função revoga `EXECUTE` de `PUBLIC`, `anon` e `authenticated` e concede só à `service_role`. Assim, o navegador não consegue chamar `/rest/v1/rpc/registrar_participacao` diretamente, e todo registro passa pela validação da Edge Function. O script está em `supabase/migrations/20261209000000_registrar_participacao.sql`.

> Confirme que esse `REVOKE`/`GRANT` foi aplicado no projeto de produção (consulta abaixo). Se `anon` aparecer na lista, a RPC está aberta e qualquer pessoa com a chave anon pode gravar dados sem validação.

```sql
select grantee, privilege_type
from information_schema.routine_privileges
where routine_schema = 'public' and routine_name = 'registrar_participacao';
```

### Segurança das tabelas (RLS)

Um gatilho de evento (`rls_auto_enable`) liga o RLS automaticamente em toda tabela nova criada em `public`. Sem políticas que liberem `anon`, o navegador não lê nem grava nas tabelas por `supabase-js`, e a gravação passa pela Edge Function, que usa a `service_role` (ela ignora o RLS). Para confirmar que não há política aberta:

```sql
select tablename, policyname, roles, cmd
from pg_policies
where schemaname = 'public';
```

### Versionamento

Em `supabase/migrations/`:

| Arquivo | Conteúdo |
|---|---|
| `20261208000000_tabelas_participacoes_respostas.sql` | Tabelas `participacoes` e `respostas`, com restrições, padrões e RLS ligado. |
| `20261209000000_registrar_participacao.sql` | Função `registrar_participacao` e a restrição de execução à `service_role`. |
| `20261209000100_restricoes_respostas.sql` | `UNIQUE (participacao_id, questao_id)` e `ON DELETE CASCADE` em `respostas`. |

Observações:

- As tabelas foram reconstruídas a partir do esquema de produção e escritas com `IF NOT EXISTS`, então não alteram um banco que já as tem. O `ENABLE ROW LEVEL SECURITY` explícito foi acrescentado por segurança e é idempotente.
- Em **produção**, as duas primeiras migrations já refletem o que existe no banco; só a terceira é mudança nova. O passo a passo está abaixo.
- Em um projeto novo, `npx supabase db push` aplica as três na ordem.
- Ainda não estão versionados as políticas de RLS (se houver) e o gatilho `rls_auto_enable`, que é um gatilho de evento padrão do Supabase. O `supabase/config.jsonc` prevê um `seed.sql`, que não existe e não é necessário para este esquema.

## Passo a passo: aplicar as migrations em produção

Situação de partida: o banco de produção já tem as tabelas e a função, mas o histórico de migrations do Supabase está vazio, e os registros existentes são apenas de teste. O objetivo é (1) limpar os testes, (2) registrar como aplicadas as duas migrations que o banco já reflete, (3) aplicar a nova migration de restrições e (4) conferir. Faça isso **antes** de divulgar o quiz.

Pré-requisito: `npx supabase login` e `npx supabase link --project-ref <ref-do-projeto>` (o ref aparece na URL do painel).

1. **Conferir que não há dados reais.** No SQL Editor do painel:

   ```sql
   select count(*) as participacoes, min(created_at), max(created_at) from public.participacoes;
   ```

   Se todas as datas forem de testes, siga. Se houver dados reais, **pare** e use o passo 1b.

   1b. *(Só se houver dados que devam ser mantidos.)* Procure respostas repetidas, que impediriam o `UNIQUE`:

   ```sql
   select participacao_id, questao_id, count(*)
   from public.respostas
   group by 1, 2
   having count(*) > 1;
   ```

   Se a consulta retornar linhas, resolva-as antes (por exemplo, apagando a participação inteira correspondente). Pule o passo 2.

2. **Apagar os dados de teste.** No SQL Editor:

   ```sql
   truncate public.respostas, public.participacoes;
   ```

   A operação é irreversível. Como os registros são de teste, não é necessário backup.

3. **Registrar como aplicadas as duas primeiras migrations.** Elas já refletem o banco e não precisam rodar de novo:

   ```bash
   npx supabase migration repair --status applied 20261208000000 20261209000000
   npx supabase migration list
   ```

   A listagem deve mostrar as duas como aplicadas (local e remoto) e a `20261209000100` só no local.

4. **Simular e aplicar a nova migration.**

   ```bash
   npx supabase db push --dry-run
   npx supabase db push
   ```

   O `--dry-run` deve listar apenas `20261209000100_restricoes_respostas.sql`. Se listar outras, volte ao passo 3.

5. **Conferir as restrições.** No SQL Editor:

   ```sql
   select conname, contype, pg_get_constraintdef(oid)
   from pg_constraint
   where conrelid = 'public.respostas'::regclass;
   ```

   Devem aparecer: a chave primária, a chave estrangeira com `ON DELETE CASCADE` e `respostas_participacao_questao_key` (`UNIQUE (participacao_id, questao_id)`).

6. **Conferir permissões e políticas** (consultas das seções anteriores): `anon` não pode executar a RPC e `pg_policies` não pode ter política para `anon` em `participacoes` e `respostas`.

7. **Teste de ponta a ponta.** Complete o quiz no site publicado e confira que surgiu uma linha em `participacoes` e 13 em `respostas`:

   ```sql
   select p.id, p.perfil_resultado, count(r.id) as respostas
   from public.participacoes p
   left join public.respostas r on r.participacao_id = p.id
   group by p.id
   order by p.created_at desc
   limit 5;
   ```

   Depois apague os registros desse teste (`truncate` do passo 2). Com o `CASCADE`, apagar só `participacoes` também remove as respostas.

8. **Confirmar que as migrations reproduzem a produção:** `npx supabase db diff`. A saída deve vir vazia (ou só com itens esperados, como o gatilho `rls_auto_enable`, que é do Supabase).

Para **desfazer** a migration de restrições, caso precise:

```sql
alter table public.respostas drop constraint respostas_participacao_questao_key;
alter table public.respostas drop constraint respostas_participacao_id_fkey;
alter table public.respostas add constraint respostas_participacao_id_fkey
  foreign key (participacao_id) references public.participacoes(id);
```

Se o `UNIQUE` for aplicado, uma tentativa de gravar duas respostas da mesma questão faz a função `registrar_participacao` falhar e a Edge Function devolver 500. Na prática isso não deve ocorrer, porque a Edge Function já rejeita questões repetidas antes de gravar.

## Executar e publicar

```bash
# publicar
npx supabase login
npx supabase link --project-ref <ref-do-projeto>
npx supabase functions deploy registrar-participacao

# acompanhar os logs: painel do Supabase, em Edge Functions
```

Para rodar tudo localmente é preciso Docker (`npx supabase start`, `npx supabase functions serve registrar-participacao`) e apontar `VITE_SUPABASE_URL` e `VITE_SUPABASE_ANON_KEY` para a instância local.

## Testes

| Teste | Verifica |
|---|---|
| `tests/application/prepararParticipacao.test.ts` | Só aceita tentativa finalizada e duração válida; uma resposta por situação; alternativa associada à situação correta; não altera a tentativa. |
| `tests/application/RegistrarParticipacao.test.ts` | Repassa a participação ao repositório e propaga erros. |
| `tests/infrastructure/SupabaseParticipacaoRepository.test.ts` | Converte para `questao_id`, `alternativa_id` e `duracao_segundos`, chama `registrar-participacao` e lança erro quando a função falha. |
| `tests/supabase/validarParticipacao.test.ts` | Rejeita formato, quantidade, duplicidade, identificadores e duração inválidos. |
| `tests/supabase/calcularResultado.test.ts` | Perfil resultante quando todas as respostas apontam para um mesmo perfil e rejeição de questão inexistente, alternativa inexistente e questão repetida. Pesos e desempates do servidor não têm teste específico. |

Os testes usam o cliente Supabase simulado. Nada é gravado no banco real e `index.ts` (CORS, limites, gravação) não tem teste automatizado.

## Pendências

- Confirmar em produção que `anon` e `authenticated` não executam `registrar_participacao` e que não há política de RLS liberando as tabelas para `anon`.
- Confirmar com `npx supabase db pull` (ou `db diff`) que as migrations reproduzem o banco de produção, incluindo políticas e o gatilho `rls_auto_enable`.
- Aplicar a migration `20261209000100_restricoes_respostas.sql` em produção (passo a passo acima) e apagar os dados de teste antes de divulgar o quiz.
- Remover o `console.log("TESTE: ...")` de depuração de `App.tsx`.
- Gravar a versão real do quiz em `p_versao_quiz` (hoje `"1.0"`), por exemplo enviando-a do front-end ou lendo de uma constante única.
- Decidir se o participante será informado da coleta (texto na interface) e a base legal (LGPD), com a coordenação.
- Definir quem acessa os dados coletados e por quanto tempo são guardados.
- Avaliar limite de requisições para a função pública.
