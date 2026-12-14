# Changelog

Todas as mudanças relevantes do projeto são documentadas neste arquivo.

## [Não lançado]

### Adicionado
- Registro anônimo das participações no Supabase ao finalizar o quiz: respostas por situação e duração em segundos.
- Edge Function `registrar-participacao`, que valida as respostas, recalcula o perfil no servidor e grava por meio da função `registrar_participacao` do banco, com restrição de origens (CORS) e limite de tamanho da requisição.
- Contrato `ParticipacaoRepository`, caso de uso `RegistrarParticipacao`, serviço `prepararParticipacao` e implementação `SupabaseParticipacaoRepository`.
- Variáveis de ambiente `VITE_SUPABASE_URL` e `VITE_SUPABASE_ANON_KEY`.
- Testes do serviço de preparação, do caso de uso, do repositório e da Edge Function (validação e cálculo).
- Migrations em `supabase/migrations/`: tabelas `participacoes` e `respostas` (`20261208000000_...`) função `registrar_participacao` com execução restrita à `service_role` (`20261209000000_...`) e restrições em `respostas`: `UNIQUE (participacao_id, questao_id)` e `ON DELETE CASCADE` (`20261209000100_...`).
- Documento [Coleta de dados](10-coleta-de-dados.md).

### Alterado
- A falha no registro não interrompe a experiência: o resultado é exibido normalmente.
- Documentação atualizada (README, arquitetura, desenvolvimento, publicação e requisitos). O README passou a citar o notebook `Analise_.ipynb`, no lugar dos scripts em Python que não existem no repositório.

### Melhorado
- Ajustes de CSS relacionados à responsividade da aplicação.

### Pendente
- Aplicar as migrations em produção e apagar os dados de teste (ver [Coleta de dados](10-coleta-de-dados.md)); remover o `console.log` de depuração em `App.tsx`; alinhar `p_versao_quiz` (hoje `"1.0"`) com a versão do projeto.

## [1.1.0] - 2026-12-07

### Adicionado
- Página de ficha técnica com informações sobre a equipe, instituições e créditos do projeto.
- Acesso à ficha técnica por meio do rodapé da página de resultados.
- Metadados SEO e Open Graph para melhorar a indexação e a apresentação do projeto em compartilhamentos.

### Melhorado
- Acessibilidade da carta de perfil em dispositivos móveis e tablets.
- Indicador visual de rotação centralizado na carta, com animação suave e desaparecimento após a primeira interação por toque.
- Experiência de navegação e apresentação visual da aplicação.
- Documentação das análises de probabilidades e simulações comportamentais, com utilização do notebook `Analise_.ipynb`.

## [1.0.0] - 2026-12-02

### Adicionado
- Disponibilização da versão 1.0.0 para homologação.
- Fluxo completo de realização do quiz e apresentação dos resultados.

### Melhorado
- Responsividade da tela inicial.
- Modal de compartilhamento.
- Ajustes após feedback e preparação do build de produção.
- Atualização da documentação do projeto.

---

[1.1.0]: https://github.com/Luizao4k/quiz-etica-publicitaria./compare/v1.0.0...v1.1.0
[1.0.0]: https://github.com/Luizao4k/quiz-etica-publicitaria./releases/tag/v1.0.0
[1.2.0]: https://github.com/Luizao4k/quiz-etica-publicitaria./compare/v1.1.0...v1.2.0