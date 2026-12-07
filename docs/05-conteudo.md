# Edição do conteúdo

Os textos ficam em `src/data/`. Alterá-los exige gerar um novo build.

## `situacoe.json`

```json
{
  "situacoes": [
    {
      "id": "s1",
      "numero": 1,
      "titulo": "Situação #001: ...",
      "enunciado": "...",
      "opcoes": [
        { "id": "s1-a1", "texto": "...", "perfilAlvo": "ARCO_E_FLECHA" }
      ]
    }
  ]
}
```

São 13 situações, cada uma com quatro opções. O `titulo` não aparece na tela do quiz.

## `perfil.json`

Lista `perfis`, cada um com `id`, `titulo`, `subtitulo`, `descricao` e `detalhes` (dez textos).

## `referencia.json`

```json
{
  "referencias": [
    {
      "id": "arco-flecha-ref-01",
      "perfilId": "ARCO_E_FLECHA",
      "expressao": "ética de bem-viver",
      "obras": [{ "autor": "HABERMAS, Jürgen", "titulo": "A inclusão do outro" }]
    }
  ]
}
```

Regras de destaque:

- A busca ignora maiúsculas e minúsculas e considera apenas palavras inteiras.
- Todas as ocorrências são destacadas.
- Em sobreposição, vale a expressão que começa primeiro; com o mesmo início, a mais longa.

## Cuidados

- Não mude os identificadores sem revisar o código: os pesos dependem de `s1`, `s3`, `s6`, `s8` e `s13`, e as imagens das cartas dependem dos `id` dos perfis.
- Se mudar a quantidade de situações, opções ou tópicos, atualize os testes e os scripts em Python.
- Rode `npx vitest run` depois de qualquer edição.
