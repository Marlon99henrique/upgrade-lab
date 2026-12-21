# Revisão do laboratório interativo (Task 6)

Data: 2026-12-20. Ramo `laboratorio-interativo`. Lapidador, revisor e testador da equipe, nesta ordem, na página inicial (`site/index.html`, 11 estações).

As skills `impeccable` e `hallmark` estão instaladas na pasta `sites/.claude/skills/`, mas não carregaram como skill nesta sessão (ela foi aberta dentro de `site minha loja`). A revisão seguiu o roteiro delas lendo os arquivos. A `hallmark` rodou só no modo auditoria, com o script `sloplint.mjs`, numa cópia do `index.html` e do `estacoes.css` fora do projeto (apagada no fim). Nada pago foi usado.

As notas do Lighthouse estão em `docs/lapidacao.md`. As capturas para o Marlon estão em `docs/capturas-laboratorio/`.

## Problemas encontrados e o que foi feito

### Grave

1. **"Reduzir movimento" ainda esmaecia os painéis.** A regra do painel aceso (`html.js .panel.ativo`) é mais específica que a regra de "reduzir movimento", então o painel subia e esmaecia em 0,45 s com escada de 60 ms. O `conferir.py --movimento off` pegou os títulos com opacidade 0,4. **Corrigido** em `site/css/estacoes.css`: no bloco `prefers-reduced-motion`, `transition:none!important` e `transform:none!important`.
2. **Sem JavaScript, no celular, o menu não abria.** O botão de três traços aparecia, mas precisa de JS; os links do menu ficavam inacessíveis. **Corrigido:** o botão só aparece com JS (`html.js .menubtn` no `index.html`); sem JS, os links ficam numa linha embaixo do logo, o cabeçalho entra no fluxo da página e a faixa de prévia fica acima dele (`estacoes.css`, bloco "sem JS, tela estreita").
3. **No celular, a câmera da estação Dúvidas (k 9) ficava atrás da parede da sala.** A câmera recuada do celular parava a 17,4 do centro da sala; a parede está a 17. **Corrigido** em `site/js/laboratorio.js`: a trava `naSala` segura a câmera recuada a até 15,5 do centro. Conferido com uma conta em planta (vista de cima) de todas as 11 paradas e de todo o caminho entre elas, no computador e no celular: nenhuma parada nem trecho do caminho passa de parede, teto ou fachada.
4. **O topo demorava 8 s para aparecer no celular** (LCP do Lighthouse). O painel da Entrada começava apagado e só acendia depois do JS, que ainda esperava o GSAP e o ScrollTrigger (scripts que travavam a página). **Corrigido:** a Entrada já nasce acesa pelo CSS (`html.js .hero .panel:not(.saiu)`), o JS sempre põe `.ativo` e `.saiu` (para ela apagar ao ficar para trás) e os dois scripts do GSAP ganharam `defer`. LCP 8,0 s → 1,1 s; desempenho no celular 43 → 69.

### Médio

5. **A faixa de prévia encostava no pé do painel preso** (até 27 px em 1366 × 768, nas estações 1 a 4). O texto não ficava coberto (caía no espaço interno), mas a pílula montava na borda do painel. **Corrigido:** no computador, com a faixa visível (modo protótipo ou sem JS), o painel preso termina 36 px mais acima (`max-height: calc(100svh - 156px)`). Para compensar, no notebook de tela baixa o espaço interno do painel ficou 26 × 30 px.
6. **Painéis que rolam por dentro não avisavam que tinham mais.** No celular, o painel do Atendimento esconde até 700 px (a conversa e a lista); no notebook 1366 × 768, o Método passa uns 30 px. **Corrigido:** o JS marca `.tem-mais` no painel preso enquanto ainda há conteúdo embaixo, e o CSS esmaece os últimos 64 px (máscara). Some quando a pessoa chega ao fim do painel. Nada fica cortado: tudo se alcança rolando dentro do painel.
7. **Meia-volta brusca entre Automação (5) e Como contratar (6).** A câmera mirava um ponto que passava perto dela no meio do caminho, e o giro se concentrava num trecho curto: pico de 10,9° a cada 0,5% da rolagem (e 7,3° entre 4 e 5). **Corrigido:** entre duas paradas o olhar gira por ângulo, num ritmo constante. Pico agora 2,1° (5 → 6) e 2,0° (4 → 5). As paradas não mudaram.
8. **Piscar escuro ao trocar para Talude ou Ondalta pela primeira vez.** A tela 3D trocava para a imagem nova antes de ela chegar. **Corrigido:** a troca só acontece quando a imagem carregou; até lá fica a anterior. Conferido bloqueando a imagem do Talude: a tela continua no Prumo.
9. **A grade âmbar da tela 3D aparecia por cima da captura do site** (as duas camadas são transparentes e a ordem de desenho variava). **Corrigido:** `renderOrder = 1` na captura.
10. **Os nomes do trilho sumiam sobre a tela 3D clara** (ex.: "02 WhatsApp" em Formatos). **Corrigido:** sombra escura no texto do trilho.

### Detalhe

11. Aspas retas no texto do Método e da conversa ("pode publicar", "atendente") viraram aspas tipográficas (“ ”), no `index.html` e em `docs/textos-laboratorio.md`.
12. O botão secundário ficava branco puro no hover (`#fff`); agora usa o `#F3F4F6` da paleta.
13. Títulos com quebra equilibrada (`text-wrap: balance`), botões com estado de toque (`:active` desce 1 px) e colunas do celular em `minmax(0, 1fr)` (imagem nunca alarga a coluna).
14. O `scripts/conferir.py` ainda conferia a página inicial antiga (telas do topo, "Como funciona", menu `#menu-principal`). Agora ele entende o laboratório: o topo mede o título, o texto e os botões da Entrada (no celular, o WhatsApp do cabeçalho, que fica sempre à vista); o teste de "nada escondido" fica com a nova `checar_estacoes` quando a câmera comanda os painéis; o teste de âncoras clica no menu novo; e as versões guardadas em `site/prototipos/` não são mais conferidas (ficam como estavam). O título "Manifesto" do exemplo Talude, escondido de propósito para leitor de tela, deixou de ser contado como erro.

## Auditoria de "cara de IA" (hallmark, só relatório)

Ficaram como estão, porque a direção de arte (`docs/direcao-de-arte.md`, "Laboratório interativo") ou o Marlon pediram assim:

- Painel de vidro escuro com desfoque, borda fina e sombra larga (componente `.panel` da direção de arte).
- Selo "Laboratório de tecnologia" antes do título e rótulos do trilho em maiúsculas espaçadas (pedidos na direção de arte).
- Setas "→" nos links ("Ver o site de exemplo →") e nas portas da Entrada (texto do redator e direção de arte).
- Pílulas em rótulos (`.svc`, `.selo`) e no seletor Antes/Depois (direção de arte).
- 1.778 palavras na página e parágrafo do topo com 23 palavras: os textos foram aprovados pelo Marlon em `docs/textos-laboratorio.md`.
- Dois botões cheios no topo ("Iniciar projeto" âmbar e "Ver projetos" escuro com borda): é o par `.btn.pri` + `.btn.sec` da direção de arte.
- "UPGRADE" em maiúsculas no logo: é a marca.

Avisos só de código (cores fora dos tokens, espaçamentos fora da escala de 4 px, falta do carimbo da hallmark) não aparecem para o visitante e não entraram.

## Sugestões que não eram minhas para decidir

- **Desempenho no celular (69):** quem segura a nota é a montagem da cena 3D (`laboratorio.js` usa 7,3 s de processador no celular simulado do Lighthouse; tempo de bloqueio de 5,8 s). Montar a sala da zona 03 só quando a câmera chega perto, ou dividir a montagem em pedaços, deve subir a nota. É mudança grande na cena: fica para o Marlon decidir.
- **GSAP e ScrollTrigger (120 KB)** hoje só servem para o aviso de `refresh`. Dá para tirar os dois da página inicial (o `resize` e o `load` já medem as faixas de novo). O teste `test_scripts_locais` lista os dois: tirar precisa do "sim" do Marlon.
- **Atendimento no celular:** a conversa (o pico da página) começa no pé do painel, depois do texto, como a direção de arte pede. Pôr a conversa antes do parágrafo, só no celular, mostraria o pico sem rolar dentro do painel. Mudança de direção de arte.
- **Spec do laboratório:** a linha 86 diz que, no modo real, a conversa vira ilustração com o aviso de exemplo; a linha 115 diz que ela some. O site segue a linha 86 e a direção de arte. Vale o Marlon confirmar.

---

# Histórico: revisão do site anterior (Task 13, 2026-12-12)


Data: 2026-12-12. Ramo `site-novo`. Revisor e testador da equipe.

A skill `impeccable` não está instalada nesta máquina. A revisão foi feita com o olhar do revisor, contra a spec (`docs/superpowers/specs/2026-12-12-site-novo-estudio-design.md`), as regras globais, `docs/direcao-de-arte.md` e `docs/usabilidade.md`, com Lighthouse, o `conferir.py` nos três modos e scripts de medição no Chrome.

## Lighthouse (celular)

`npx lighthouse` 13.8.0, modo celular, Chrome local sem janela. Os arquivos JSON ficam em `testes/capturas/` (fora do Git).

| Página | Desempenho | Acessibilidade | Boas práticas | SEO | Maior elemento (LCP) |
|---|---|---|---|---|---|
| Índice, antes | 91 | 96 | 100 | 100 | h1 do topo, 1,7 s |
| **Índice, depois** | **99** | **100** | **100** | **100** | **h1 do topo**, 1,7 s |
| Talude (arquitetura) | 100 | 100 | 100 | 69* | foto do topo, 1,8 s |
| Prumo (serviços) | 99 | 100 | 100 | 69* | foto do topo, 2,2 s |
| Ondalta (catálogo) | 100 | 100 | 100 | 69* | foto do topo, 1,7 s |

\* O SEO dos exemplos fica fora da meta de propósito: eles têm `noindex` (a única nota baixa é "a página pode ser indexada").

- **LCP é o h1 do índice**, mesmo com a montagem das telas (o título não espera a animação).
- **Letra legível (mini-telas de 5 a 7 px):** o Lighthouse 13 não tem mais a checagem `font-size` (saiu do SEO). O SEO do índice deu 100. As letras pequenas ficam só dentro das telas de enfeite, que são `aria-hidden`; o texto de verdade tem 12 px ou mais (legendas) e 16 px no corpo.
- O CLS do índice caiu de 0,179 para 0 (veja "Grave 1").

## Problemas encontrados e o que foi feito

### Grave

1. **O topo pulava 160 px no celular ao terminar de carregar** (CLS 0,179). Sem JS, o menu fica aberto; com JS, ele fechava só quando o `main.js` tirava o `sem-js`, e todo o topo subia. **Corrigido** em `site/css/estilo.css`: com o JavaScript ligado no navegador (`@media (scripting: enabled)`), o menu já nasce fechado. Sem JavaScript (`scripting: none`), o menu continua aberto, como antes. Conferido no Chrome com JS ligado e desligado. Limite: se o `main.js` não carregar de jeito nenhum, o botão "Menu" aparece mas não abre (os links do topo e o rodapé continuam lá).

### Médio

2. **Contraste:** "seusite" na barra da tela de "Como funciona" (#667085 sobre #E4E7EC, 4,0:1) e as lacunas "seu nome" e "sua empresa" na prévia da mensagem (#667085 sobre #E9EFFF, 4,3:1). **Corrigido:** a barra de endereço ficou branca com borda (4,8:1) e as lacunas ficaram em azul royal (6,5:1), com o tracejado embaixo.
3. **A 6ª etapa de "Como funciona" não ficava ativa em 1920×1080:** no fim da seção, a última etapa parava 1 px abaixo do meio da tela. **Corrigido** em `site/js/movimento.js` (`etapaAtiva`): no computador, quando o fim da lista já está na tela, a última etapa é a ativa. Teste novo em `testes/movimento.test.js`. Conferido: em 1920×1080 a tela termina em "cuidado"; em 1366 continua como antes.
4. **LEIAME descrevia o site antigo.** **Reescrito** do zero para o Marlon (seções da Task 13, testes, `conferir.py`, WhatsApp, `mostrarPortfolio`, exemplos, simulador, domínio, créditos, montagem uma vez por aba). Teste `TestLeiame` novo.

### Detalhe

5. **Foco do teclado nas telas do topo:** conferido em 1366×768 e 1920×1080: o contorno das três telas aparece inteiro. Em 1280 px, a tela do catálogo passa 17 px da borda direita de propósito (o topo corta as telas sem criar rolagem), então o lado direito do contorno dela fica cortado; os outros três lados aparecem. **Aceito.**
6. **Vitrine 3D em 1280 px:** `conferir.py` agora passa também em 1280 px. Medido de 900 a 1920 px, com as telas giradas na entrada, no meio e na saída: nenhuma quina sai da tela. **OK.**
7. **Ctrl+clique num produto do catálogo** abria a janela em vez de abrir a ficha em outra aba. **Corrigido** em `catalogo.js` (Ctrl, Shift, Cmd, Alt e botão do meio seguem o link).
8. **Três seções com `class="secao "`** (espaço sobrando). **Corrigido.**
9. **Docs diferentes do código:** a faixa dos exemplos gruda a partir de 720 px (não 600), a limpeza usa a lista `LIMPAR` (não `clearProps: "all"`) e as linhas do topo vão de 0,2 s a 1,4 s com o quadradinho até 1,60 s. **Corrigido** em `docs/direcao-de-arte.md`.
10. **`label-content-name-mismatch` nas telas do topo** (Lighthouse, peso 0): o nome do link ("Ver o site de exemplo de arquitetura") não contém o texto da mini-tela. O conteúdo da tela é enfeite com `aria-hidden`, e o nome diz o que o link faz. **Aceito.**

## Achados adiados das tarefas anteriores

| Tarefa | Achado | Decisão |
|---|---|---|
| 1 | Regra de linhas do título em 320 px (usabilidade × piso de 38 px) | Aceito: o `conferir.py` confirma que o título e o botão cabem em 320 e 360 px. |
| 1 | Texto do `data-wa` ambíguo na direção de arte | Aceito: o LEIAME explica que `data-wa` é o nome da mensagem no `config.js`. |
| 1 | 4 camadas por tela no topo (DOM pesado) | Aceito: desempenho 99, bloqueio 50 ms. |
| 1 | Archivo de ~90 KB no exemplo | Aceito: Talude com desempenho 100. |
| 1 | `test_docs.py` raso | Aceito: os testes do site e o `conferir.py` cobrem o comportamento. |
| 1 | Cor "Dourado" #B8892B do simulador parece âmbar | **Para o Marlon.** |
| 1 | Linhas do topo 1,4 s × 1,60 s | Corrigido na direção de arte (item 9). |
| 1 | `.flutuante[data-escondido]` fora do `movimento-ligado` | Aceito como exceção: o atributo só existe quando o JS o coloca; sem JS o botão nunca some. |
| 1 | Botão flutuante com "reduzir movimento" (usabilidade × direção) | Aceito: vale a direção de arte. |
| 1 | Linha do tempo do celular: ≤ 599 px × "sem ponteiro fino" | Aceito: o código usa a largura; conferido em 320 a 768 px. |
| 2 | Servidor do `conferir.py` sem `try/finally` | Corrigido (`finally` com `shutdown` e `server_close`). |
| 2 | Teste "Inter" pegava qualquer palavra | Corrigido (palavra inteira). |
| 2 | Polígono sem suavização nos ícones (PIL) | Aceito: só a borda inclinada do símbolo, imperceptível em 180 px. |
| 3 | Regex do teste de CSS juntava `@media` ao seletor | Já resolvido na Task 4. |
| 3 | Link "Projetos" das páginas legais | OK: tem `data-depende="projetos"` e some junto com a seção. |
| 3 | Espaço em `class="secao "`, CSS sem uso | Espaço corrigido. CSS sem uso (11 KB, inclui estados de JS): aceito. |
| 4 | Frase "seguimos a LGPD" | **Para o Marlon.** |
| 4 | Teste de preço sem "mil reais" e "$" | Corrigido. |
| 5 | Letra de 5 a 7 px nas mini-telas | Aceito (veja Lighthouse). |
| 5 | Foco cortado nas telas do topo | Conferido (item 5). |
| 5 | Créditos das imagens no LEIAME | Corrigido. |
| 6 | Comentário do `window.open`, -64 px fixo, recorte do teste, prévia `aria-hidden` | Aceito: sem efeito para quem usa. |
| 7 | Faixa presa a partir de 720 px | Docs corrigidos (item 9). Lighthouse dos exemplos rodado. |
| 8 | Exceção de `visualmente-escondido` por substring | Aceito. |
| 8 | Menu sem JS fica aberto depois do toque; `scroll-padding` +330 px fixo | Aceito (limite do modo sem JS). |
| 9 | Ctrl+clique no catálogo | Corrigido (item 7). |
| 9 | Fechar arrastando no fundo, botão fechar não fixo, foco vermelho forte no título, sem teste de DOM | Aceito. |
| 9 | Foto da "Caixa Cubo" parece desenho 3D | **Para o Marlon.** |
| 10 | Aviso do simulador poderia ser `<noscript>`, resumo duplicado, `input`+`change`, `role=group` | Aceito. |
| 11 | Lista `LIMPAR` em vez de "all" | Docs corrigidos (item 9). |
| 11 | Corte × traço, foco depois de âncora interrompida, "reduzir movimento" lido uma vez, medidas no carregamento, teste de transição, aba que abre com `#` | Aceito. |
| 11 | LCP continua sendo o h1 com a montagem | Confirmado no Lighthouse. |
| 12 | Etapa 1 marcada antes de chegar à seção | Aceito (é a etapa inicial). |
| 12 | 1280 px no `conferir.py` | Feito (item 6). |
| 12 | `matchMedia` que engole erro; `assertIn("hidden")` fraco | Aceito. |
| 12 | Tela pisca ao recarregar no meio da seção | Aceito; avisado no LEIAME. |
| 12 | 6ª etapa tarde em 1080 px | Corrigido (item 3). |

## Para o Marlon decidir

1. **Cor "Dourado" do simulador (#B8892B):** é a cor de destaque que o visitante pode escolher para a prévia dele. Fica perto do âmbar/laranja. Não é cor da Upgrade Lab, mas se quiser zero tom alaranjado no site, dá para trocar por outra.
2. **"Seguimos a LGPD"** na resposta sobre segurança dos dados, em Perguntas frequentes (veio do site antigo, que você aprovou). É uma promessa legal: vale confirmar com um contador ou advogado.
3. **Foto da "Caixa Cubo"** no exemplo Ondalta parece um desenho 3D, não uma foto. Se incomodar, trocar por outra do Unsplash (`scripts/preparar_fotos.py`).
4. **Textos de apoio** (Por que site, Serviços, Assinatura, Como funciona, Perguntas) foram escritos pela equipe e esperam a sua leitura.

## Testador: o que foi rodado

- `python -m unittest discover -s testes -v`: OK.
- `node --test testes/`: `fail 0`.
- `python scripts/conferir.py` (normal, `--movimento off` e `--js off`), de 320 a 1920 px, agora com 1280: `Tudo certo.` nos três.
- Capturas olhadas: índice em 390 e 1366, catálogo em 390, vitrine em 1280. Nenhum erro no console.

## Correções finais (2026-12-12)
- "Dourado" #B8892B trocado por "Petróleo" #0E7490 (azul-esverdeado; branco sobre ele dá 5,4:1). Vinho já existia no simulador, por isso não foi repetido.
- Menu do celular agora é nativo (atributo popover): abre e fecha sem o main.js.

## Revisão final da branch (2026-12-20)

- **Texto escondido se o script principal não rodar (I1):** corrigido. O script do `<head>` põe a classe `js` e arma um vigia: logo depois do `DOMContentLoaded`, se o script principal não marcou `window.__estacoesOk` (erro de sintaxe, erro no meio, iPhone antigo), a classe sai e a página fica como sem JS, com tudo à vista. O script principal não usa mais `?.` (iOS antes do 13.4 não entende). Testado com erro de sintaxe, `?.` quebrado e erro na execução: nenhum painel apagado.
- **Painel que rolava por dentro no celular (I2):** corrigido. Ver a linha de 2026-12-20 em `docs/direcao-de-arte.md`. O `conferir.py` agora confere em 390x800 que o passo aceso fica à vista e que o dedo e a rodinha em cima do painel rolam a página.
- **Faixa de prévia no modo real sem JS (menor):** o modo vem do `config.js`, que só roda com JS. Ficou como passo no LEIAME: ao trocar para `'real'`, pôr `data-modo="real"` no `<html>` do `index.html`.

---

## Fundo em vídeo (2026-12-21)

Revisão do ramo `fundo-video` contra o desenho (`docs/superpowers/specs/2026-12-20-fundo-video-rolagem-design.md`) e as regras da pasta `sites`.

**Conferido e certo:**
- As 10 mensagens de WhatsApp começam com "Olá! Vi o site da Upgrade Lab". Não há preço nem "Brasília".
- Sem JavaScript: o fundo nem é criado, cada capítulo mostra o seu pôster e todo o texto fica à vista (testes `TestPagina.test_sem_js_tudo_visivel` e `TestFundoVideo.test_sem_js_mostra_o_poster`).
- "Reduzir movimento": o fundo fica parado (pôsteres), os painéis e os passos já começam acesos.
- A faixa "Prévia" continua (`so-prototipo`), e os créditos dos vídeos estão no rodapé.
- Os ids das 11 seções não mudaram, então os links do menu e os de fora (`#contato`) continuam valendo.
- Lighthouse no celular: 99, 100, 100, 100.

**Corrigido nesta revisão:**
- No modo "leves", o computador usava os quadros do celular, que são recortes em pé, e a cena ficava ampliada e borrada. Agora o tipo de quadro depende só do aparelho (teste `test_quadros_do_celular_so_no_celular`).

**Para o Marlon decidir:**
- O texto apagado "ACCESS GRANTED" na parede da cena de Entrada (vem do vídeo).
- Na cena do WhatsApp o dia é claro (mesa de madeira). O véu escurece, mas é a cena menos "noturna".
