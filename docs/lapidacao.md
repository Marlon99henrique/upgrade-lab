# Lapidação do laboratório interativo

Data: 2026-12-20. Ramo `laboratorio-interativo`. Página: `site/index.html` (as 11 estações).

## Notas do Lighthouse (celular)

Lighthouse pelo `npx lighthouse`, modo celular (o padrão), com o Chromium do Playwright sem janela, em `http://127.0.0.1`. "Antes" é o site do último commit antes desta lapidação (`6fbba1f`); "depois" é o site desta entrega. Cada linha mostra a mediana de 3 medições (entre parênteses, a menor e a maior).

| | Desempenho | Acessibilidade | Boas práticas | SEO | Topo aparece (LCP) | Bloqueio (TBT) | Pulo de layout (CLS) |
|---|---|---|---|---|---|---|---|
| Antes | 42 (41 a 43) | 100 | 100 | 100 | 8,1 s | 5,9 s | 0 |
| **Depois** | **69 (66 a 69)** | **100** | **100** | **100** | **1,1 s** | 6,8 s | **0** |

- Nenhuma nota caiu. O desempenho subiu 27 pontos.
- **Por que não chega a 90:** quase todo o tempo vai na montagem da cena 3D (`js/laboratorio.js`, 7,3 s de processador no celular simulado, que é 4 vezes mais lento que um notebook). Isso não mudou nesta lapidação. O TBT subiu um pouco (5,9 → 6,8 s): ele só conta o bloqueio depois que o primeiro texto aparece, e como o topo agora aparece uns 7 s antes, mais da montagem da cena cai dentro da conta. Ele também varia bastante de uma medição para outra (5,6 a 7,3 s). A meta de 90 do lapidador não cabe num site com cena 3D; a regra deste plano era não perder mais de 5 pontos, e ganhou 27.
- O que mais pesou para subir: o topo (a Entrada) agora aparece na hora, sem esperar o JavaScript (LCP de 8,1 s para 1,1 s).

## O que foi limpo e acertado

- **Topo na hora:** o painel da Entrada nasce aceso pelo CSS (`html.js .hero .panel:not(.saiu)` em `css/estacoes.css`). Antes ele esperava o JS para aparecer.
- **Scripts que travavam a página:** `gsap.min.js` e `ScrollTrigger.min.js` ganharam `defer` (eram os dois que seguravam o primeiro desenho).
- **"Reduzir movimento":** os painéis ainda esmaeciam; agora aparecem na hora (`!important` no bloco `prefers-reduced-motion`).
- **Câmera:** o olhar gira num ritmo constante entre as estações (a meia-volta entre Automação e Como contratar ficou suave) e, no celular, a câmera não sai mais pela parede da sala (trava `naSala`).
- **Tela 3D da zona 01:** a captura só troca quando a imagem nova chegou (sem piscar escuro) e desenha por cima da grade.
- **Faixa de prévia:** o painel preso para acima dela no computador.
- **Painel que rola por dentro:** a parte de baixo esmaece enquanto tem mais conteúdo (`.tem-mais`).
- **Sem JS no celular:** os links do menu ficam à vista (antes o botão de menu não fazia nada).
- **Acabamento:** aspas tipográficas, `text-wrap: balance` nos títulos, estado de toque nos botões, cor do hover dentro da paleta, colunas do celular em `minmax(0, 1fr)`.
- **Arquivos:** nenhum apagado. Nada sobrando foi achado na página inicial (as imagens já são WebP com `width`, `height` e `loading="lazy"`).

## Os 5 efeitos de "site caro"

| Efeito | Ficou? | Por quê | Onde fica / como desligar |
|---|---|---|---|
| 1. Rolagem com inércia | Não | A rolagem comanda a câmera e os passos de cada estação; inércia por cima atrasaria a câmera e brigaria com a rolagem dentro dos painéis. | — |
| 2. Texto revelado por máscara | Não | O painel inteiro já entra subindo, com os blocos em escada (movimento-assinatura da direção de arte). Máscara no título seria um segundo efeito no mesmo lugar. | — |
| 3. Foto viva no topo | Já existe | O topo é a própria cena 3D, que se mexe sozinha. | Botão "Efeitos" no rodapé (leves ou desligados). |
| 4. História contada na rolagem, com pin | Já existe | É o laboratório: painéis presos (`position: sticky`) com passos que acendem (Presença, Método, Atendimento). | Em `index.html`, `const estatico=()=>true;` deixa todos os painéis e passos acesos. |
| 5. Transição entre páginas | Não | A página inicial é uma página só; privacidade e termos abrem em aba nova. | — |

Novo nesta lapidação, só como aviso: o esmaecido embaixo do painel que rola por dentro. Para desligar, apague a regra `html.js .panel.tem-mais{...}` em `css/estacoes.css`.

## Sugestões que não eram minhas para decidir

- Montar a sala da zona 03 só quando a câmera chega perto (ou montar a cena em pedaços) deve levar o desempenho do celular para perto de 80 a 90. Mexe na cena inteira: precisa do "sim" do Marlon.
- Tirar o GSAP e o ScrollTrigger da página inicial (120 KB que hoje só avisam o `refresh`). O teste `test_scripts_locais` lista os dois.
- No celular, pôr a conversa do Atendimento antes do texto (mudança de direção de arte).

---

## Fundo em vídeo (2026-12-21)

Lighthouse no modo celular, em http://127.0.0.1:8765/ (Chromium do Playwright).

| | Velocidade | Acessibilidade | Boas práticas | SEO | Primeiro conteúdo | Bloqueio | Deslocamento |
|---|---|---|---|---|---|---|---|
| Antes da lapidação | 98 | 100 | 100 | 100 | 1,2 s | 150 ms | 0 |
| Depois | 99 | 100 | 100 | 100 | 1,2 s | 130 ms | 0 |

O que mudou:
- Os quadros do fundo só começam a descer depois que a página carregou. Antes, eles disputavam a internet com o texto e as fontes.
- O pôster da Entrada é pré-carregado no `<head>`: a primeira cena aparece antes dos quadros.
- O site não carrega mais o GSAP nem o ScrollTrigger (a prova mostrou que não precisa).

O que fica para depois:
- A página baixa cerca de 3,8 MB no celular (quase tudo são quadros). Cada cena respeita o limite (1 MB no celular), mas a carga é de todas, uma depois da outra.
- No notebook da cena de Sites sobra um fio verde na borda direita da tela em alguns quadros.
