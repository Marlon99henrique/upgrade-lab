# Site da Upgrade Lab — Design

Data: 2026-12-06 · Status: aguardando aprovação do dono (revisado com as respostas de 2026-12-06)

## 1. Intenção e porquê

A Upgrade Lab é uma empresa nova, de um dono só, que vende para pequenos negócios de Brasília-DF três serviços:

1. **Sites** profissionais.
2. **Marketing digital** (anúncios que levam clientes ao site).
3. **Agentes de IA para WhatsApp** (atendimento automático que responde, coleta dados de orçamento e agenda).

O site é a **vitrine** da empresa. Ele precisa:

- fazer o dono de pequeno negócio entender em segundos o que a Upgrade Lab faz;
- levá-lo a **chamar no WhatsApp** (conversão principal);
- passar confiança mesmo sem cases ainda;
- ser, ele mesmo, a prova do nível de site entregue;
- servir de **modelo reaproveitável** para os sites dos clientes (trocar logo, cores, textos).

Meta de negócio: 15 clientes com mensalidade, depois 25.

**Nome e slogan (decididos):** Upgrade Lab — *"Testado, validado, melhorado."* (trocado em 2026-12-06: o dono não gostou de "medido"; "validado" mantém o tom de laboratório e o slogan continua terminando no resultado)
O nome é parte do marketing: quando alguém elogia a mudança de um cliente, a resposta é "claro que mudou, deu um upgrade". "Lab" conecta com a história do dono (Ciência de Dados, iniciação científica) e com a promessa de **medir resultado**, que será a base do portfólio.

## 2. Público e tom

Donos de pequenos negócios do DF: lojas (principalmente de celular), prestadores de serviço (reforma, pintura, elétrica, gesso), espaços de eventos, comércio local. Ocupados, respondem cliente no WhatsApp o dia todo, não gostam de termo técnico. A maioria abre o site pelo celular, vindo do WhatsApp ou Instagram.

Tom: português do Brasil simples, direto, próximo. Falar de resultado ("mais clientes, menos tempo respondendo a mesma pergunta"), não de tecnologia. Evitar "chatbot", "API", "SEO", "landing page" no texto visível.

## 3. Objetivos, não-objetivos e anti-objetivos

**Objetivos**
- Página única, rolagem, focada em celular, rápida (meta: Lighthouse ≥ 90 em performance e acessibilidade no celular).
- Botão de WhatsApp sempre acessível (topo, hero, flutuante, final).
- SEO local para "site e automação de WhatsApp em Brasília".
- Estrutura de arquivos que o dono entende e reaproveita sozinho.

**Não-objetivos (agora)**
- Blog, área do cliente, loja virtual, pagamento online.
- Serviço de ciência de dados/relatórios para empresas (futuro, não aparece).
- Painel administrativo ou CMS.

**Anti-objetivos (seria fracasso mesmo funcionando)**
- **Inventar** depoimentos, clientes, números ou resultados. Nenhum dado falso, nem como "exemplo" sem rótulo.
- Parecer template genérico.
- Mostrar o valor de **adesão** em qualquer lugar.
- Ficar lento ou pesado no celular.
- Depender de ferramenta que o dono não consegue mexer sozinho.

## 4. Restrições

- Hospedagem gratuita; domínio .com.br (~R$ 40/ano).
- Sem backend. Sem banco de dados.
- Sem dependências pesadas (nenhum framework JS, nenhuma biblioteca de animação).
- LGPD: política de privacidade e termos simples.
- O dono está aprendendo: código comentado em português, nomes claros.

## 5. Abordagens consideradas

| Abordagem | Prós | Contras |
|---|---|---|
| **HTML + CSS + JS puro (escolhida)** | Nada para instalar; o dono abre e edita; o mais rápido possível; fácil de copiar para cliente | Textos ficam no HTML (trocar por cliente = editar o HTML); sem componentes |
| Astro (gerador estático) | Componentes, textos centralizados, ótimo para muitos sites | Exige Node e build; mais uma ferramenta para aprender agora |
| Wix / WordPress / construtor | Rápido de montar | Lento, mensalidade, visual de template, mostra nível menor do que o vendido |

**Escolhida: HTML + CSS + JS puro**, por ser o que o dono consegue entender e refazer sozinho e por ser o mais leve. Aprovada pelo dono. Se no futuro o número de clientes tornar a cópia manual cansativa, migrar o modelo para Astro é um passo natural.

**Hospedagem:** Cloudflare Pages (grátis, rápido no Brasil, cuida do DNS do domínio). Escolha do Claude, aprovada.

## 6. Identidade visual (aprovada)

**Paleta** (contrastes conferidos pelas regras WCAG):

| Nome | Cor | Uso |
|---|---|---|
| Azul-noite | `#0B1B33` | Fundo das seções escuras, títulos |
| Laranja-amanhecer | `#FF8A2B` | Botões e destaques. **Texto sobre ele sempre azul-noite** (7,3:1). Branco sobre laranja é proibido (2,3:1) |
| Verde-resultado | `#2ED3A0` | Números, resultados, destaque do "melhorado" (sobre azul-noite: 9:1) |
| Fundo claro | `#F7F8FB` | Fundo das seções claras |
| Texto | `#1A2233` | Texto corrido (15:1 no fundo claro) |
| Cinza | `#55607A` | Texto secundário (5,9:1 no fundo claro) |

O botão flutuante usa o **verde do WhatsApp** (`#25D366`) para ser reconhecido na hora, com ícone e contorno escuros para garantir contraste.

**Fontes:** Sora (títulos) e Inter (texto), ambas **hospedadas no próprio site** (arquivos `.woff2` em `fonts/`, só os pesos usados, `font-display: swap`). Nada de Google Fonts por link externo.

**Personalidade visual:** limpo, bastante espaço em branco, alternância de seções claras e escuras. Elemento de identidade: a ideia de "subir de nível" e de "medir" (por exemplo, uma linha ou degrau que sobe, pequenos marcadores de medição). Detalhes ficam com o construtor, dentro desta paleta.

**Logo:** ainda não existe. Usar um logotipo de texto provisório ("Upgrade Lab" em Sora, com "Lab" ou um detalhe em laranja), feito em SVG, fácil de trocar depois.

## 7. Estrutura de arquivos (aprovada)

```
index.html              ← o site (página única)
privacidade.html        ← Política de Privacidade (LGPD)
termos.html             ← Termos de uso simples
css/cores-e-fontes.css  ← variáveis: cores, fontes, espaçamentos (trocar por cliente)
css/estilo.css          ← o resto do visual
js/config.js            ← número do WhatsApp, mensagem padrão, e-mail, Instagram
js/main.js              ← botão flutuante, menu, perguntas frequentes, chat de exemplo, formulário
img/                    ← logo.svg, favicon, og-image (1200x630), foto do dono (webp)
fonts/                  ← Sora e Inter em woff2
robots.txt
sitemap.xml
LEIAME.md               ← passo a passo em português: como publicar e como reaproveitar para um cliente
```

Regra do modelo: **para fazer o site de um cliente, o dono mexe em `cores-e-fontes.css`, `config.js`, `img/` e nos textos do `index.html`**, e em nada mais. O `LEIAME.md` explica isso.

`config.js` é a fonte única do número do WhatsApp: todos os links de WhatsApp da página são montados pelo JS a partir dele. Os links também devem existir no HTML com um `href` funcional de reserva (o número placeholder), para que funcionem mesmo se o JS falhar.

## 8. Seções da página (ordem)

1. **Topo fixo:** logo, menu simples (Serviços, Como funciona, Demonstração, Perguntas), botão "Chamar no WhatsApp". No celular, o menu vira um botão de abrir/fechar.
2. **Hero:** frase de impacto sobre levar o negócio para o próximo nível + subtítulo dizendo concretamente o que é feito (site, anúncios e WhatsApp que atende sozinho) + botão de WhatsApp + slogan "Testado, validado, melhorado." visível.
3. **O problema:** perde cliente por demorar a responder; repete as mesmas respostas o dia todo; não tem site que passa confiança; ninguém encontra o negócio no Google.
4. **Serviços (3 cartões, contratáveis separados ou juntos):** Sites · Marketing digital · Agente de IA no WhatsApp. Cada cartão: frase de resultado, 3–4 itens do que entrega, botão de WhatsApp com mensagem pré-preenchida citando o serviço. Abaixo dos cartões, uma faixa: "Juntos funcionam melhor: o site atrai, os anúncios trazem gente, o WhatsApp atende na hora." com botão "Quero o pacote completo".
5. **Como funciona (4 passos):** conversa → montagem → no ar em até 10 dias → acompanhamento mensal (medir e melhorar).
6. ~~Planos~~ **(removida):** o dono ainda não definiu preços e vende cada serviço separado. **Nenhum preço aparece no site.** Todo pedido de valor leva a "Peça um orçamento sem compromisso" no WhatsApp. (Os planos Essencial/Completo continuam como referência interna, fora do site.)
7. **Demonstração:** tela de celular com **conversa de exemplo animada** mostrando o agente atendendo um cliente fictício de um negócio genérico (ex.: pedido de orçamento de pintura). Rótulo visível **"Exemplo de conversa"**. Botão "Chamar no WhatsApp". Um ajuste em `config.js` (ex.: `demoAoVivo: true`) troca o texto do botão para **"Teste você mesmo"** quando o robô real existir. Animação respeita `prefers-reduced-motion` (mostra a conversa inteira parada).
8. **Resultados / portfólio:** estrutura pronta com cartões de case (nome do negócio, ramo, desafio, o que foi feito, números de antes/depois), **escondida** enquanto não houver case real (ex.: `hidden` no HTML ou flag em `config.js`, com instrução no LEIAME). Nenhum número fictício nos cartões; o modelo usa placeholders `[AGUARDANDO PRIMEIROS CLIENTES]` e permanece escondido. Primeiro case previsto: empresa de reformas do irmão do dono (pintura, elétrica, gesso), que recebe site + agente de IA **gratuitamente** em troca de ser o primeiro portfólio. Medir desde o início (pedidos de orçamento por mês, tempo de resposta, visitas) para ter "antes e depois" real. Outro possível: aluguel de chácara para eventos.
9. **Quem está por trás:** foto e nome (`[NOME]`, foto placeholder), história: mexe com celular desde 2010; 5 anos e meio em loja de celular fazendo de tudo (atendimento, orçamento, conserto, compras, estoque, financeiro); estudante de Ciência de Dados; iniciação científica júnior na Universidade Católica de Brasília com artigos apresentados (seleção de 10 candidatos, 4 aprovados); conhece o dia a dia do comércio de Brasília. **Não citar o iFood** sem confirmação do dono (decisão do construtor: deixar fora; ver seção 11).
10. **Perguntas frequentes** (abre/fecha, com `<details>`). Respostas propostas (o construtor ajusta a redação, não os fatos):
    - *Quanto custa?* Depende do que o seu negócio precisa; você pode contratar só o site, só os anúncios, só o WhatsApp ou tudo junto. Orçamento sem compromisso pelo WhatsApp.
    - *Quanto tempo leva?* O site fica no ar em até 10 dias corridos depois que você manda as informações.
    - *O WhatsApp é oficial e seguro?* Usamos a plataforma oficial do WhatsApp (Meta), sem gambiarra que arrisque bloqueio do número.
    - *Preciso trocar meu número?* Depende do seu caso; a gente vê isso juntos na primeira conversa. (Não prometer manter o número até o robô estar testado.)
    - *Tem fidelidade?* Não. Mensal, sem fidelidade: você fica porque está dando resultado.
    - *Posso contratar só uma parte?* Sim, cada serviço pode ser contratado separado.
11. **Contato final:** chamada curta + **formulário que abre o WhatsApp** (campos: nome, tipo de negócio, o que precisa — opcional). O JS monta a mensagem e abre `wa.me`. Nada é enviado a servidor nem guardado. Botão de WhatsApp direto ao lado.
12. **Rodapé:** logo, slogan, links (Privacidade, Termos), Instagram e e-mail (placeholders), "Brasília-DF", ano.

**Botão flutuante de WhatsApp:** fixo no canto inferior direito em toda a página, com mensagem pré-preenchida. Não pode cobrir botões importantes no celular.

## 9. Técnico

- **Mobile-first:** layout pensado para 360px de largura primeiro, depois telas maiores.
- **Links de WhatsApp:** `https://wa.me/55[NUMERO]?text=<mensagem codificada>`. Mensagens diferentes conforme a origem (hero, cada serviço, pacote completo, demo, formulário).
- **SEO local:** `<title>` e `<meta description>` com "site e automação de WhatsApp em Brasília"; Open Graph e Twitter Card com `og-image`; schema JSON-LD do tipo `ProfessionalService` (ou `LocalBusiness`) com nome, área atendida (Brasília-DF), telefone e URL em placeholder; `sitemap.xml` e `robots.txt`; `lang="pt-BR"`; URL canônica `https://upgradelabdf.com.br/`.
- **Acessibilidade:** contraste conforme a paleta; `alt` em imagens; foco visível; navegação por teclado; tamanho mínimo de fonte 16px no texto; áreas de toque ≥ 44px; um só `<h1>`.
- **Performance:** imagens em WebP com tamanho certo e `loading="lazy"` fora da primeira tela; CSS e JS pequenos, sem bibliotecas; fontes locais com pré-carregamento só da fonte do título.
- **Sem cookies e sem rastreamento** nesta versão. (Pixel de anúncios / Google Analytics ficam para depois; se forem adicionados, a política de privacidade precisa ser atualizada e talvez um aviso de cookies.)
- **Páginas legais:** Responsável legal pelos dados: `[NOME/CPF ou CNPJ]` (o dono ainda vai definir se atua como pessoa física ou abre empresa; recomendar conversar com um contador). Serviços que tratam dados das conversas no WhatsApp: Meta (WhatsApp) e `[FORNECEDOR DE IA — A CONFIRMAR]`; tempo de guarda: `[A CONFIRMAR]`. Esses pontos são completados no projeto do robô. `privacidade.html` explica que o site não coleta dados por conta própria, que o formulário só abre o WhatsApp, e como os dados das conversas no WhatsApp são tratados (finalidade: atendimento e orçamento), com contato para pedidos do titular. `termos.html` simples. Ambas com visual do site e texto em linguagem clara. Texto é modelo, não aconselhamento jurídico (nota para o dono no LEIAME).

## 10. Placeholders (o dono preenche depois)

Todos marcados de forma fácil de achar com busca (colchetes):

- `[NUMERO]` — WhatsApp da Upgrade Lab (só em `config.js` + reservas no HTML)
- `[NOME]` e foto do dono
- `[EMAIL]`, `[INSTAGRAM]`
- Logo final (provisório em texto/SVG)
- Cases: `[AGUARDANDO PRIMEIROS CLIENTES]` (seção escondida)
- Domínio `upgradelabdf.com.br` (a registrar)

## 11. Fica com o construtor

- Textos exatos de cada seção (dentro do tom e dos fatos acima; nada inventado).
- Ícones (SVG próprios ou inline, leves).
- Detalhes do layout, animações sutis, a conversa de exemplo da demonstração.
- Deixar o iFood fora da seção "Quem está por trás" (decisão do Claude: é bom para contar pessoalmente, mas no site pode diminuir a imagem de empresa; o dono pode pedir para incluir).
- **Reaproveitamento (decisão do Claude):** cada seção do `index.html` é um bloco independente, marcado com comentários `<!-- ===== SEÇÃO: NOME ===== -->` / `<!-- ===== FIM: NOME ===== -->`, que pode ser apagado sem quebrar nada (o JS ignora seções que não existem). Em `config.js`, separar as configurações gerais (número, mensagens, redes) das que só valem para a Upgrade Lab (`demoAoVivo`, portfólio). Site de cliente (ex.: reformas) tipicamente apaga "Demonstração" e adiciona uma galeria de trabalhos.
- Como o portfólio é escondido/ativado (flag em `config.js` ou atributo no HTML), desde que o LEIAME explique.
- Conteúdo do `LEIAME.md`: como testar localmente (abrir o `index.html` ou usar a extensão Live Server do VS Code), como publicar no Cloudflare Pages, como apontar o domínio, e o checklist "reaproveitar para um cliente".

## 12. Depois do site (fora deste projeto)

1. Fluxo/robô de WhatsApp da Upgrade Lab (vira a demo real: `demoAoVivo: true`).
2. Site e automação da empresa de reformas do irmão (pintura, elétrica, gesso), usando este site como modelo.
