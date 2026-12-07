# Painéis de vidro: um padrão só para as caixas do site

Data: 2026-12-07. Tamanho: mudança pequena.

## Por quê

Com o fundo azul contínuo, o site ficou com quatro "superfícies" diferentes:
texto direto no fundo, caixas brancas (serviços, projeto, perguntas), uma caixa
cinza-clara ("Não sabe qual serviço…") e uma caixa azul (formulário). Isso parece
desarrumado. O Marlon quer um padrão só.

## Objetivo

- Uma regra para o site inteiro:
  - **Fica numa caixa** o que a pessoa lê em grupo ou clica: cartões dos serviços,
    caixa "Não sabe qual serviço…", cartão do projeto, lista de perguntas, formulário.
  - **Fica direto no fundo** o resto: títulos, textos de apresentação, primeira tela,
    passos do "Como funciona", "Quem está por trás", rodapé.
- Todas as caixas no mesmo estilo: **vidro escuro**.

## Fora do escopo

- Os painéis de detalhes dos serviços (as janelas que abrem no meio da tela)
  continuam brancos: eles ficam sobre o fundo escurecido, não sobre o fundo do site.
- Nenhum texto muda. A disposição das seções não muda.

## O que não pode acontecer

- Texto difícil de ler com a rede de pontos passando atrás (já foi reclamado nas perguntas).
- Blocos brancos pesados sobre o fundo escuro.

## Opções consideradas

1. **Vidro escuro** (escolhida pelo Marlon): painel azul translúcido, fundo
   desfocado atrás, borda fina clara, texto branco. Combina com o fundo contínuo
   e o desfoque protege a leitura.
2. **Tudo em branco**: contraste máximo, mas blocos pesados sobre o fundo que se mexe.
3. **Tudo sem caixa**: descartada, porque a rede atrás do texto atrapalha a leitura.

## Como fica (decisões do Claude, para o Marlon conferir)

- **O vidro:** fundo `rgba(11, 27, 51, 0.55)`, desfoque de 14px (`backdrop-filter`,
  com o prefixo `-webkit-` para o iPhone), borda de 1px branca a 12%, cantos de 14px.
  Navegador sem desfoque: o painel fica quase sólido (`rgba(11, 27, 51, 0.88)`).
- **A borda laranja em cima** (que hoje está nos cartões, no projeto e nas perguntas)
  passa a estar em **todas** as caixas, inclusive no formulário e na caixa
  "Não sabe qual serviço…". É a marca do padrão.
- **Texto dentro do vidro:** títulos e perguntas em branco; texto de apoio em
  `#C9D3E3` (o cinza-claro que já é usado nas partes escuras); os "vistos" das
  listas em verde `#2ED3A0`.
- **Botões de contorno** dentro do vidro ficam brancos e se preenchem de branco
  ao passar o mouse, como nas partes escuras.
- **Linhas divisórias** (entre as perguntas, por exemplo) em branco a 12%.
- **Arte dos serviços e foto do projeto:** continuam como estão.
- **Ícone "?"** da caixa "Não sabe qual serviço…": fundo branco a 10%, "?" em verde.
- Tudo fica preso à classe `fundo-continuo`: se ela for desligada, as caixas
  voltam ao visual anterior.

## Como conferir

- Testes do site e do WhatsApp passando.
- Capturas das seções com caixa, no computador e no celular, conferindo a leitura.
