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
  js/main.js               ← faz o menu, a demonstração e o formulário funcionarem
  img/  fonts/             ← imagens e fontes
  robots.txt, sitemap.xml  ← ajudam o Google a encontrar as páginas
testes/                    ← testes automáticos (conferem as regras do site)
scripts/                   ← ferramentas: gerar imagens, mostrar links
docs/                      ← design e plano. TEM PREÇOS INTERNOS: nunca publique.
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
- `mostrarPortfolio: true`: mostra a seção **Resultados**. Antes, preencha os cartões (`<article class="case">`) no `index.html` com dados **reais** do cliente. Nunca coloque números inventados.

## Como publicar no Cloudflare Pages

É grátis.

1. Crie uma conta em `dash.cloudflare.com`.
2. Vá em **Workers e Pages** → **Criar** → **Pages** → **Enviar arquivos** (*Upload assets*).
3. Dê um nome ao projeto (ex.: `upgradelab`) e **envie a pasta `site`**. Atenção: a pasta `site`, nunca a pasta do projeto inteiro, porque a pasta `docs` tem os seus preços internos.
4. Pronto: o site fica no ar num endereço tipo `upgradelab.pages.dev`.

Para atualizar depois, entre no projeto e faça um novo envio da pasta `site`.

(Mais para frente, dá para ligar o Cloudflare ao GitHub e publicar sozinho a cada mudança. Nesse caso, configure o **diretório de saída** como `site`.)

## Como ligar o domínio

1. Registre `upgradelabdf.com.br` em `registro.br` (cerca de R$ 40 por ano).
2. No Cloudflare, clique em **Adicionar um domínio**, digite `upgradelabdf.com.br` e escolha o plano **Free**. O Cloudflare mostra dois **servidores DNS** (algo como `xxx.ns.cloudflare.com`).
3. No registro.br, abra o domínio → **DNS** → **Alterar servidores DNS** e cole os dois servidores do Cloudflare. Pode levar algumas horas para valer.
4. No Cloudflare, abra o projeto do Pages → **Domínios personalizados** → adicione `upgradelabdf.com.br` (e `www.upgradelabdf.com.br`).
5. Teste: compartilhe o link no WhatsApp. Deve aparecer a imagem com "Upgrade Lab, testado, validado, melhorado".

## Como reaproveitar para um cliente

Exemplo: o site da empresa de reformas do seu irmão.

1. Copie a pasta inteira do projeto para uma pasta nova (ex.: `site-reformas`). Apague a pasta `docs` da cópia.
2. **Cores e fontes:** troque os valores em `site/css/cores-e-fontes.css`. Confira se o texto continua legível (pesquise "contrast checker" e teste as cores: o mínimo é 4.5).
3. **Configuração:** em `site/js/config.js`, mude `geral` (nome, número, e-mail, Instagram) e as `mensagens`. A parte `upgradeLab` só faz sentido no seu site; no do cliente pode deixar `false`.
4. **Imagens:** troque o que está em `site/img/` (logo, favicon, foto). Para a imagem de compartilhamento, mude as cores e os textos no começo de `scripts/gerar_imagens.py` e rode `python scripts/gerar_imagens.py`.
5. **Textos:** edite o `index.html`. Apague seções inteiras que não servem, do `SEÇÃO:` até o `FIM:`. Por exemplo, num site de reformas, apague **DEMONSTRACAO** e **RESULTADOS** e crie uma galeria de trabalhos. O JavaScript ignora as seções que não existem.
6. **SEO:** no começo do `index.html`, troque título, descrição, endereço (`canonical`, `og:url`) e a ficha da empresa. Troque o domínio também em `robots.txt` e `sitemap.xml`.
7. **Páginas legais:** troque o responsável e os contatos em `privacidade.html` e `termos.html`.
8. **Testes:** alguns testes são específicos da Upgrade Lab (slogan, seções de demonstração e resultados, domínio). Na cópia do cliente, ajuste ou apague esses testes e mantenha os outros: eles continuam pegando links quebrados, imagens sem descrição e preço esquecido.
9. Rode os testes, veja no celular e publique (outro projeto no Cloudflare Pages).

## O que ainda falta preencher

Use a busca do VS Code (**Ctrl+Shift+F**) procurando `[` para achar tudo:

- `[NUMERO]`: seu WhatsApp (em `config.js`, nos `href` dos botões e no `telephone` do `index.html`)
- `[NOME]`: seu nome, na seção "Quem está por trás"
- Foto: troque `img/foto-placeholder.svg` por uma foto sua (`img/foto.webp`, 320x380) e mude o `src`
- `[EMAIL]` e `[INSTAGRAM]`: rodapé, privacidade, termos e ficha do Google
- `[NOME/CPF ou CNPJ]`: responsável na Política de Privacidade (converse com um contador sobre MEI ou CNPJ)
- `[FORNECEDOR DE IA — A CONFIRMAR]` e `[A CONFIRMAR]` (tempo de guarda dos dados): na Política de Privacidade, quando o robô do WhatsApp estiver pronto
- `[AGUARDANDO PRIMEIROS CLIENTES]`: cartões de resultados (a seção fica escondida até lá)
- Logo final: hoje o logo é provisório (o degrau laranja + o nome)
- Domínio: registrar `upgradelabdf.com.br`

## Avisos importantes

- **Páginas legais:** os textos de privacidade e termos são um modelo em linguagem simples, não aconselhamento jurídico. Quando tiver clientes pagando, vale uma revisão com um advogado ou contador.
- **Se adicionar Google Analytics ou pixel de anúncios** (Meta, Google Ads), atualize a Política de Privacidade e coloque um aviso de cookies.
- **Primeiro case:** comece a medir o negócio do seu irmão já, antes de entregar o site: quantos pedidos de orçamento chegam por mês e quanto tempo ele demora para responder. Sem o "antes", não existe "antes e depois".
