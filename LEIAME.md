# Site da Upgrade Lab: guia do dono

Este guia explica como o site funciona, como colocar no ar e como usar o site como modelo para os seus clientes. Leia com calma: ele foi escrito para você conseguir fazer tudo sozinho.

## Como o projeto está organizado

```
site/                      ← o site. SÓ ESTA PASTA vai para a internet.
  index.html               ← a página principal (todas as seções)
  privacidade.html         ← Política de Privacidade (LGPD)
  termos.html              ← Termos de uso
  css/cores-e-fontes.css   ← cores, fontes e espaçamentos (a "cara" do site)
  css/estilo.css           ← o resto do visual
  js/config.js             ← número do WhatsApp, mensagens, chaves liga/desliga
  js/whatsapp.js           ← monta os links do WhatsApp
  js/main.js               ← faz o menu, a máquina do topo, as demonstrações, as janelas dos serviços, as abas do "Como funciona", o fundo e o formulário funcionarem
  img/  fonts/             ← imagens e fontes
  robots.txt, sitemap.xml  ← ajudam o Google a encontrar as páginas
testes/                    ← testes automáticos (conferem as regras do site)
scripts/                   ← ferramentas: gerar imagens, mostrar links
docs/                      ← design e plano do site (não vão para o site, mas ficam visíveis no GitHub)
.github/workflows/         ← automação que testa e publica a pasta site/ no GitHub Pages
```

Cada seção do `index.html` começa com `<!-- ===== SEÇÃO: NOME ===== -->` e termina com `<!-- ===== FIM: NOME ===== -->`. Assim fica fácil achar, mudar ou apagar uma parte inteira.

## Como ver o site no seu computador

Jeito mais fácil: no VS Code, instale a extensão **Live Server**, abra `site/index.html` e clique em **Go Live** (canto de baixo). O site abre no navegador e atualiza sozinho quando você salva.

Sem extensão: abra o terminal na pasta `site` e rode:

```
python -m http.server 8000
```

Depois abra `http://localhost:8000` no navegador. Para ver como fica no celular, aperte **F12** e clique no ícone de celular (ou **Ctrl+Shift+M**).

Abrir o `index.html` com dois cliques também funciona.

## Como rodar os testes

Na pasta principal do projeto (não dentro de `site`), rode:

```
python -m unittest discover -s testes -v
node --test testes/
```

Se tudo estiver certo, aparece `OK` e `fail 0`. Se algo falhar, a mensagem diz o quê. Os testes conferem, por exemplo: que não tem preço no site, que todo botão de WhatsApp funciona, que toda imagem tem descrição e que nenhum arquivo está faltando.

**Rode os testes sempre antes de publicar.**

## Como mudar o número ou as mensagens do WhatsApp

1. Abra `site/js/config.js` e troque `whatsapp: '[NUMERO]'` pelo seu número com DDD, só os dígitos (ex.: `'61999999999'`). Mude as mensagens se quiser.
2. Cada botão no HTML também tem o link escrito no `href` (é a reserva, caso o JavaScript falhe). Para atualizar, rode `node scripts/mostrar_links.js`. Ele mostra o link certo de cada mensagem; copie cada um para o `href` do botão com o mesmo `data-wa`.
3. Rode os testes. Se esqueceu algum botão, o teste avisa qual.
4. No `index.html`, troque também `"telephone": "+55[NUMERO]"` (na ficha da empresa para o Google, no começo do arquivo).

## Chaves liga/desliga (em `site/js/config.js`)

- `demoAoVivo: true`: quando o robô do WhatsApp estiver pronto, o botão da demonstração vira **"Teste você mesmo"**.
- `mostrarPortfolio: true`: mostra a seção **Projetos** e o link "Projetos" do menu. Antes, preencha os cartões (`<article class="case">`) no `index.html` com dados **reais** do cliente: imagem do site, desafio, o que foi feito e o link. Nunca coloque números inventados; o bloco de antes e depois (está comentado no HTML) só entra com números medidos.

## Como mudar as demonstrações

O site mostra o trabalho funcionando, em vez de só falar dele. Quem ligou "reduzir movimento" no aparelho vê tudo parado, já com o resultado pronto.

**A máquina do topo** (WhatsApp → planilha → resumo para o dono):

- Os exemplos ficam em `site/js/config.js`, em `upgradeLab.cenarios`. A máquina mostra um depois do outro e recomeça.
- Cada exemplo tem: `hora`, `cliente`, `servico`, `bairro`, `visita`, a `conversa` (4 mensagens: cliente, atendente, cliente, atendente), `resumoHora` e `resumo`.
- Mensagens curtas (até 60 letras), para caber no balão.
- O **primeiro** exemplo também está escrito no `index.html`: é o que aparece sem JavaScript. Se mudar o primeiro no `config.js`, mude no HTML também. O teste avisa se ficar diferente.
- A posição de cada tela fica no `estilo.css`, no bloco `@container maquina`. As linhas que ligam as telas ficam no `index.html` (`<path class="trilha" d="...">`). Se mudar uma tela de lugar, mude o `d` da linha também, senão a linha não encosta na tela.

**As demonstrações dos serviços** (seção SERVICOS do `index.html`):

- **Site:** o site de exemplo é HTML comum, dentro de `<div class="mini-site">`. Os botões "Computador" e "Celular" só mudam a largura dele.
- **Atendente:** cada pergunta é um botão com `data-resposta="..."`. O texto do botão é a pergunta; o `data-resposta` é o que o atendente responde. Para trocar, mude os dois.
- **Automações:** cada nota é um `<li class="nota">` com `data-fornecedor`, `data-vencimento` e `data-valor`. A tabela "Contas a pagar" já vem preenchida no HTML (é o que aparece sem JavaScript): se mudar uma nota, mude a linha dela na tabela também.
- O atendente e as automações tocam sozinhos uma vez, quando aparecem na tela. Depois, quem quiser aperta os botões.

**Os tipos em "Como funciona"** (seção COMO_FUNCIONA do `index.html`):

- Cada aba (`#como-site`, `#como-atendente`, `#como-automacoes`) tem uma fileira de botões (`data-tipo`) e um bloco `<div class="tipo" id="...">` para cada tipo. O `aria-controls` do botão é o `id` do bloco.
- **Para criar um tipo:** copie um botão e um bloco, troque o `id` nos dois e mude os textos. O primeiro botão fica com `aria-pressed="true"`, os outros com `"false"`.
- **Site institucional:** os botões do menu têm `data-pagina="nome"` e cada página tem `data-pagina-conteudo="nome"` com o mesmo nome.
- **Catálogo:** cada botão tem `data-produto="nome do produto"`. É esse nome que entra na mensagem pronta.
- **Chatbot e agente de IA:** funcionam igual ao atendente dos serviços (botão com `data-resposta`).
- **Automações novas (relatório, cobrança, formulário):** cada parte do desenho com `data-etapa="frase"` acende na ordem em que está no HTML, e a frase vai para o registro. Para criar outra automação, é só escrever o desenho com `data-etapa`; não precisa mexer no JavaScript.
- Sem JavaScript, os botões somem e todos os tipos aparecem um embaixo do outro, já prontos.

**O fundo:** uma malha de pontos com sinais que sobem em degraus, do laranja ao verde. Os sinais desviam sozinhos de textos, botões e imagens, então você pode mudar os textos à vontade.

## Como publicar no GitHub Pages

É grátis. O repositório precisa ser **público**: qualquer pessoa pode ver os arquivos do projeto, mas só a pasta `site` vira o site.

**Uma vez só, para ligar:**

1. No repositório no GitHub, vá em **Settings → Pages**.
2. Em **Source**, escolha **GitHub Actions**.

**Para publicar:** é só enviar as mudanças (`git push`). A automação em `.github/workflows/publicar.yml` faz o resto:

1. Roda os testes. **Se algum falhar, nada é publicado** (o site antigo continua no ar).
2. Publica só a pasta `site`.

Acompanhe na aba **Actions** do repositório: bolinha verde é sucesso, vermelha é erro (clique para ver qual teste falhou). Em 1 ou 2 minutos o site fica em `https://SEU-USUARIO.github.io/NOME-DO-REPOSITORIO/`.

Enquanto o domínio não estiver ligado, a prévia com imagem não aparece quando você compartilha o link no WhatsApp, porque ela aponta para `upgradelabdf.com.br`. O site funciona normalmente.

## Como ligar o domínio

1. Registre `upgradelabdf.com.br` em `registro.br` (cerca de R$ 40 por ano).
2. No registro.br, abra o domínio → **DNS** → **Configurar zona DNS** e crie:
   - 4 entradas do tipo **A** para o domínio (deixe o nome em branco), uma para cada IP do GitHub: `185.199.108.153`, `185.199.109.153`, `185.199.110.153` e `185.199.111.153`.
   - 1 entrada do tipo **CNAME** com o nome `www` apontando para `SEU-USUARIO.github.io`.
3. No GitHub, **Settings → Pages → Custom domain**: digite `upgradelabdf.com.br` e salve. Pode levar algumas horas para valer.
4. Quando aparecer a opção, marque **Enforce HTTPS** (o cadeado do navegador).
5. Teste: compartilhe o link no WhatsApp. Deve aparecer a imagem com "Upgrade Lab" e o slogan "Seu laboratório de automação e inovação."

(Outra opção grátis é o Cloudflare Pages, que aceita repositório **privado**: crie um projeto ligado ao GitHub e configure o **diretório de saída** como `site`.)

## Como reaproveitar para um cliente

Exemplo: o site da empresa de reformas do seu irmão.

1. Copie a pasta inteira do projeto para uma pasta nova (ex.: `site-reformas`). Apague as pastas `docs` e `.git` da cópia e crie um repositório novo para o cliente.
2. **Cores e fontes:** troque os valores em `site/css/cores-e-fontes.css`. Confira se o texto continua legível (pesquise "contrast checker" e teste as cores: o mínimo é 4.5).
3. **Configuração:** em `site/js/config.js`, mude `geral` (nome, número, e-mail, Instagram) e as `mensagens`. A parte `upgradeLab` só faz sentido no seu site; no do cliente pode deixar `false`.
4. **Imagens:** troque o que está em `site/img/` (logo, favicon, foto). A foto do "Quem está por trás" é `foto.webp`: recorte no formato 320x380, salve com o dobro do tamanho (640x760) em WebP e deixe com menos de 80 KB. Para a imagem de compartilhamento, mude as cores e os textos no começo de `scripts/gerar_imagens.py` e rode `python scripts/gerar_imagens.py`.
5. **Textos:** edite o `index.html`. Apague seções inteiras que não servem, do `SEÇÃO:` até o `FIM:`. Por exemplo, num site de reformas, apague **PROJETOS**, troque os três cartões e janelas da seção **SERVICOS** pelos serviços do cliente (pintura, elétrica, gesso) e crie uma galeria de trabalhos. O JavaScript ignora as seções que não existem.
6. **SEO:** no começo do `index.html`, troque título, descrição, endereço (`canonical`, `og:url`) e a ficha da empresa. Troque o domínio também em `robots.txt` e `sitemap.xml`.
7. **Páginas legais:** troque o responsável e os contatos em `privacidade.html` e `termos.html`.
8. **Testes:** alguns testes são específicos da Upgrade Lab (slogan, seções de demonstração e projetos, domínio). Na cópia do cliente, ajuste ou apague esses testes e mantenha os outros: eles continuam pegando links quebrados, imagens sem descrição e preço esquecido.
9. Rode os testes, veja no celular e publique (outro repositório no GitHub, com a mesma automação).

## O que ainda falta preencher

Hoje nada aparece vazio para o visitante: o que ainda não existe foi tirado do site ou trocado por um texto neutro. Quando você tiver:

- **Número definitivo do WhatsApp:** em `config.js`, nos `href` dos botões (`node scripts/mostrar_links.js`) e no `telephone` do `index.html`
- **E-mail da empresa:** volte a colocar no rodapé das três páginas (`<li><a href="mailto:SEU-EMAIL">SEU-EMAIL</a></li>`), na ficha do Google do `index.html` (`"email": "SEU-EMAIL",`), em `config.js` e como contato na Política de Privacidade e nos Termos
- **Instagram:** no rodapé das três páginas (`<li><a href="https://instagram.com/SEU-PERFIL" target="_blank" rel="noopener">Instagram: @SEU-PERFIL</a></li>`) e em `config.js`
- **CNPJ ou nome completo do responsável:** na Política de Privacidade, em "Quem é o responsável pelos dados" (converse com um contador sobre MEI ou CNPJ)
- **Serviço de inteligência artificial do atendente:** quando o robô do WhatsApp estiver pronto, diga na Política de Privacidade qual serviço de IA ele usa e por quanto tempo as conversas ficam guardadas
- **Projetos:** troque ou acrescente o cartão da Reforlar quando o site dela estiver no ar
- **Logo final:** hoje o logo é provisório (o degrau do laranja ao verde + o nome)
- **Domínio:** registrar `upgradelabdf.com.br`

## Avisos importantes

- **Páginas legais:** os textos de privacidade e termos são um modelo em linguagem simples, não aconselhamento jurídico. Quando tiver clientes pagando, vale uma revisão com um advogado ou contador.
- **Se adicionar Google Analytics ou pixel de anúncios** (Meta, Google Ads), atualize a Política de Privacidade e coloque um aviso de cookies.
- **Primeiro case:** comece a medir o negócio do seu irmão já, antes de entregar o site: quantos pedidos de orçamento chegam por mês e quanto tempo ele demora para responder. Sem o "antes", não existe "antes e depois".
