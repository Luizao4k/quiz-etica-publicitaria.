# Publicação

## Gerar o build

```bash
npm ci
npx vitest run
npm run lint
npm run build
```

O conteúdo de `dist/` é estático e pode ser servido por qualquer hospedagem web.

## Endereços

- As metatags de `index.html` apontam para `https://quiz-etica-publicitaria.vercel.app/`.
- A publicação no subdomínio da OPETIC está pendente.

O projeto usa caminhos a partir da raiz. Para publicar em um subdiretório, configure `base` em `vite.config.ts` e revise o caminho do favicon.

## Ao mudar de endereço

Atualize `og:url` e `og:image` em `index.html`.

## Checklist

- [ ] Testes, lint e build sem erros.
- [ ] Quiz completo percorrido no celular e no computador.
- [ ] Carta e referências testadas com mouse, toque e teclado.
- [ ] Prévia do link conferida no WhatsApp ou LinkedIn.
- [ ] Nomes de arquivos com acento conferidos (ex.: `Oficina-de-criação.png`).

## Pendências com a equipe

- Validar com o professor os pesos, o desempate, os textos e as referências.
- Definir o link do quiz na navegação do site da OPETIC.
- Combinar os procedimentos de publicação e atualização no subdomínio.
- Definir a licença.
