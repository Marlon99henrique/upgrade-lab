"""Testes automáticos do site novo.

Rodar da raiz do projeto:  python -m unittest discover -s testes -v

Cada classe confere uma parte do site. Se um teste falhar, a mensagem
explica o que está errado. Os ajudantes ficam em testes/comum.py.
"""
import re
import unittest
import xml.dom.minidom

import json

from comum import SITE, analisar, ler, paginas_html, tamanho_png

# O site de antes (sites só) foi guardado como reserva na área de protótipos.
# A página inicial agora é o jogo 3D (ver TestJogo3D).
ANTERIOR = "prototipos/site-anterior/index.html"
VIDEO = "prototipos/fundo-video/index.html"


def ler_anterior():
    """O site de antes, com os caminhos "../../" tirados (como era na raiz).

    Os testes de página inteira (TestTodasAsPaginas) conferem os caminhos reais."""
    return ler(ANTERIOR).replace('="../../', '="')


def analisar_anterior():
    from comum import Pagina
    pagina = Pagina()
    pagina.feed(ler_anterior())
    return pagina


# ---------------------------------------------------------------- Task 2
class TestIdentidade(unittest.TestCase):
    CORES = {
        "--cor-navy": "#101828",
        "--cor-off-white": "#f7f8fa",
        "--cor-azul": "#315ef7",
        "--cor-azul-royal": "#2447c7",
        "--cor-azul-gelo": "#e9efff",
        "--cor-grafite": "#172033",
        "--cor-cinza": "#667085",
        "--cor-borda": "#e4e7ec",
        "--cor-branco": "#ffffff",
        "--cor-whatsapp": "#25d366",
    }

    def test_cores_exatas(self):
        css = ler("css/cores-e-fontes.css").lower()
        for nome, valor in self.CORES.items():
            achado = re.search(re.escape(nome) + r"\s*:\s*(#[0-9a-f]{6})", css)
            self.assertIsNotNone(achado, f"variável {nome} não encontrada")
            self.assertEqual(achado.group(1), valor.lower(), nome)

    def test_fonte_manrope_local(self):
        css = ler("css/cores-e-fontes.css")
        blocos = re.findall(r"@font-face\s*{([^}]*)}", css)
        self.assertEqual(len(blocos), 1, "deve haver um @font-face só (Manrope variável)")
        bloco = blocos[0]
        self.assertRegex(bloco, r'font-family\s*:\s*"Manrope"')
        self.assertRegex(bloco, r"url\(['\"]?\.\./fonts/manrope-variavel\.woff2['\"]?\)")
        self.assertRegex(bloco, r"font-display\s*:\s*swap")
        self.assertRegex(bloco, r"font-weight\s*:\s*200\s+800")
        self.assertTrue((SITE / "fonts" / "manrope-variavel.woff2").is_file())

    def test_tokens_sem_cores_antigas(self):
        css = ler("css/cores-e-fontes.css")
        for proibido in ("#ff8a2b", "#2ed3a0"):
            self.assertNotIn(proibido.lower(), css.lower(), proibido)
        for fonte in ("Sora", "Inter"):  # palavra inteira (não pega "interno")
            self.assertNotRegex(css, rf"(?i)\b{fonte}\b", fonte)

    def test_fontes_antigas_removidas(self):
        antigas = [p.name for p in (SITE / "fonts").glob("*")
                   if p.name.startswith("sora-")]  # Inter voltou com o laboratório (dez/2026)
        self.assertEqual(antigas, [])

    def test_logo_e_favicon_svg(self):
        for nome in ("logo.svg", "favicon.svg"):
            doc = xml.dom.minidom.parseString(ler(f"img/{nome}"))
            self.assertEqual(doc.documentElement.tagName, "svg", nome)
        self.assertIn("#315EF7", ler("img/logo.svg"))

    def test_png_tamanhos(self):
        self.assertEqual(tamanho_png(SITE / "img" / "og-image.png"), (1200, 630))
        self.assertEqual(tamanho_png(SITE / "img" / "apple-touch-icon.png"), (180, 180))


# ---------------------------------------------------------------- Task 3
BASE = "https://marlon99henrique.github.io/upgrade-lab/"
SECOES = ["inicio", "por-que", "servicos", "como-funciona",
          "assinatura", "projetos", "sobre", "perguntas", "contato"]
MENU = [("#inicio", "Início"), ("#servicos", "Serviços"),
        ("#como-funciona", "Como funciona"), ("#projetos", "Projetos"),
        ("#contato", "Contato")]


def _meta(pagina, chave, valor):
    for a in pagina.todas("meta"):
        if a.get(chave) == valor:
            return a.get("content", "")
    return None


def _link(pagina, rel):
    for a in pagina.todas("link"):
        if a.get("rel") == rel:
            return a.get("href", "")
    return None


class TestIndice(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.html = ler_anterior()
        cls.p = analisar_anterior()

    def test_lang_um_h1_sem_js(self):
        html_tag = re.search(r"<html\b[^>]*>", self.html).group(0)
        self.assertIn('lang="pt-BR"', html_tag)
        self.assertRegex(html_tag, r'class="[^"]*\bsem-js\b')
        self.assertEqual(len(self.p.todas("h1")), 1)

    def test_head_seo(self):
        titulo = re.search(r"<title>(.*?)</title>", self.html, re.S).group(1)
        self.assertIn("Upgrade Lab", titulo)
        self.assertIn("site", titulo.lower())
        desc = _meta(self.p, "name", "description")
        self.assertTrue(120 <= len(desc) <= 160, f"description tem {len(desc)} caracteres")
        self.assertTrue(_link(self.p, "canonical").startswith(BASE))
        self.assertTrue(_meta(self.p, "property", "og:url").startswith(BASE))
        self.assertTrue(_meta(self.p, "property", "og:image").startswith(BASE))
        self.assertIsNotNone(_meta(self.p, "name", "twitter:card"))

    def test_jsonld(self):
        bruto = re.search(r'<script type="application/ld\+json">(.*?)</script>',
                          self.html, re.S).group(1)
        dados = json.loads(bruto)
        self.assertEqual(dados["@type"], "ProfessionalService")
        self.assertEqual(dados["url"], BASE)
        self.assertEqual(dados["slogan"], "Upgrade Lab, seu laboratório de tecnologia.")

    def test_ordem_das_secoes(self):
        ids = [a["id"] for t, a in self.p.tags if t == "section" and "id" in a]
        self.assertEqual(ids, SECOES)

    def test_marcadores_de_secao(self):
        for sid in SECOES:
            x = sid.upper()
            ini = f"<!-- ===== SEÇÃO: {x} ===== -->"
            fim = f"<!-- ===== FIM: {x} ===== -->"
            self.assertIn(ini, self.html, ini)
            self.assertIn(fim, self.html, fim)
            self.assertLess(self.html.index(ini), self.html.index(fim), x)
        self.assertNotRegex(self.html, r'<section[^>]*id="projetos"[^>]*\bhidden\b')

    def test_menu(self):
        nav = re.search(r'<nav[^>]*id="menu-principal"[^>]*>(.*?)</nav>', self.html, re.S).group(1)
        achados = re.findall(r'<a\b[^>]*href="(#[^"]+)"[^>]*>([^<]+)</a>', nav)
        achados = [(h, t.strip()) for h, t in achados if t.strip() != "Solicitar orçamento"]
        self.assertEqual(achados, MENU)

    def test_botao_orcamento(self):
        botoes = [a for a in self.p.todas("a")
                  if a.get("href") == "#contato" and "botao" in a.get("class", "").split()]
        self.assertTrue(botoes, "falta a.botao[href=#contato]")
        self.assertRegex(self.html, r'<a[^>]*class="botao[^"]*"[^>]*href="#contato"[^>]*>\s*Solicitar orçamento')

    def test_botao_flutuante(self):
        fl = [a for a in self.p.todas("a") if a.get("data-wa") == "flutuante"]
        self.assertEqual(len(fl), 1)
        self.assertIn("flutuante", fl[0].get("class", "").split())
        self.assertTrue(fl[0]["href"].startswith("https://wa.me/55"))
        self.assertEqual(fl[0].get("target"), "_blank")
        self.assertIn("noopener", fl[0].get("rel", ""))

    def test_scripts_em_ordem_com_defer(self):
        esperado = ["js/config.js", "js/whatsapp.js", "js/main.js",
                    "js/vendor/gsap.min.js", "js/vendor/ScrollTrigger.min.js",
                    "js/vendor/lenis.min.js", "js/movimento.js"]
        scripts = re.findall(r"<script\b([^>]*\bsrc=[^>]*)>", self.html)
        srcs = [re.search(r'src="([^"]+)"', s).group(1) for s in scripts]
        self.assertEqual(srcs, esperado)
        for s in scripts:
            self.assertIn("defer", s)
            self.assertNotIn("module", s)

    def test_scroll_margin(self):
        css = re.sub(r"/\*.*?\*/", "", ler("css/estilo.css"), flags=re.S)
        regras = re.findall(r"([^{}]+)\{([^{}]*)\}", css)
        ok = [c for sel, c in regras
              if "section[id]" in sel and "scroll-margin-top" in c and "--altura-cabecalho" in c]
        self.assertTrue(ok, "section[id] precisa de scroll-margin-top com --altura-cabecalho")

    def test_rodape(self):
        rodape = re.search(r"<footer\b.*?</footer>", self.html, re.S).group(0)
        self.assertIn("<svg", rodape)
        self.assertIn("Upgrade Lab", rodape)
        self.assertIn("Upgrade Lab, seu laboratório de tecnologia.", rodape)
        self.assertIn('href="privacidade.html"', rodape)
        self.assertIn('href="termos.html"', rodape)
        self.assertIn("data-ano", rodape)


class TestTodasAsPaginas(unittest.TestCase):
    def test_sem_google_fonts(self):
        for pag in paginas_html():
            self.assertNotRegex(pag.read_text(encoding="utf-8"),
                                r"fonts\.(googleapis|gstatic)\.com", pag.name)

    def test_links_externos_seguros(self):
        for pag in paginas_html():
            p = analisar(pag.relative_to(SITE).as_posix())
            for a in p.todas("a"):
                if a.get("href", "").startswith("http"):
                    self.assertEqual(a.get("target"), "_blank", f"{pag.name}: {a['href']}")
                    self.assertIn("noopener", a.get("rel", ""), f"{pag.name}: {a['href']}")

    def test_referencias_locais_existem(self):
        for pag in paginas_html():
            p = analisar(pag.relative_to(SITE).as_posix())
            refs = [a["href"] for t, a in p.tags if t in ("a", "link") and "href" in a]
            refs += [a["src"] for t, a in p.tags if t in ("script", "img", "source") and "src" in a]
            for ref in refs:
                if re.match(r"(https?:|mailto:|tel:|#|data:|javascript:)", ref):
                    continue
                # a página de erro usa o endereço inteiro, porque aparece em qualquer pasta
                base = SITE if pag.name == "404.html" else pag.parent
                ref = ref.replace("/upgrade-lab/", "./", 1) if pag.name == "404.html" else ref
                alvo = (base / ref.split("#")[0].split("?")[0]).resolve()
                self.assertTrue(alvo.exists(), f"{pag.name}: {ref} não existe")
            for css in {(pag.parent / r).resolve() for r in refs if r.endswith(".css")}:
                texto = re.sub(r"/\*.*?\*/", "", css.read_text(encoding="utf-8"), flags=re.S)
                for u in re.findall(r"url\(['\"]?([^)'\"]+)['\"]?\)", texto):
                    if u.startswith(("data:", "http", "#")):
                        continue
                    self.assertTrue((css.parent / u.split("#")[0].split("?")[0]).exists(),
                                    f"{css.name}: url({u}) não existe")

    def test_imagens_com_alt(self):
        for pag in paginas_html():
            for a in analisar(pag.relative_to(SITE).as_posix()).todas("img"):
                self.assertIn("alt", a, f"{pag.name}: <img src={a.get('src')}> sem alt")

    def test_robots_sitemap(self):
        self.assertIn("Sitemap: " + BASE + "sitemap.xml", ler("robots.txt"))
        locs = re.findall(r"<loc>([^<]+)</loc>", ler("sitemap.xml"))
        self.assertEqual(locs, [BASE, BASE + "privacidade.html", BASE + "termos.html"])

    def test_termos_dos_3_servicos(self):
        texto = analisar("termos.html").texto_limpo
        self.assertNotIn("R$", texto)
        for exigido in ("sites profissionais, atendimento 24h no WhatsApp e automação sob encomenda",
                        "adesão + mensalidade", "um orçamento para cada problema e sem mensalidade",
                        "Na assinatura, o primeiro contrato é de 12 meses",
                        "O domínio fica no nome do cliente desde o começo."):
            self.assertIn(exigido, texto, exigido)

    def test_mesmas_cores_nas_3_paginas(self):
        for nome in ("index.html", "privacidade.html", "termos.html"):
            folhas = [a["href"] for a in analisar(nome).todas("link") if a.get("rel") == "stylesheet"]
            self.assertEqual(folhas[-1], "css/cores-atuais.css", nome)
            self.assertNotIn("#315ef7", ler(nome).lower(), nome)

    def test_menu_abre_o_whatsapp(self):
        for nome in ("index.html", "privacidade.html", "termos.html"):
            botao = [a for a in analisar(nome).todas("a") if "botao--pequeno" in a.get("class", "")]
            self.assertEqual(len(botao), 1, nome)
            self.assertEqual(botao[0].get("data-wa"), "padrao", nome)
            self.assertTrue(botao[0]["href"].startswith("https://wa.me/5561981788041?text="), nome)

    def test_privacidade_lgpd_e_ia_so_no_atendimento(self):
        texto = analisar("privacidade.html").texto_limpo
        self.assertIn("LGPD", texto)
        self.assertIn("seus direitos", texto.lower())
        # a IA só entra no serviço do cliente; o site em si não usa
        antes, depois = texto.split("Dados dos clientes da sua empresa")
        self.assertNotIn("inteligência artificial", antes.lower())
        self.assertIn("inteligência artificial", depois.lower())

    def test_legais_com_mesmo_cabecalho_e_rodape(self):
        for nome in ("privacidade.html", "termos.html"):
            html = ler(nome)
            self.assertEqual(len(analisar(nome).todas("h1")), 1, nome)
            self.assertIn("<footer", html, nome)
            self.assertIn("Upgrade Lab, seu laboratório de tecnologia.", html, nome)
            self.assertIn("css/estilo.css", html, nome)
            self.assertIn("data-ano", html, nome)

    def test_sem_cores_antigas(self):
        for css in SITE.rglob("*.css"):
            if css.name == "cores-atuais.css":
                continue  # a Inter voltou com o visual obsidiana e âmbar
            texto = css.read_text(encoding="utf-8").lower()
            for proibido in ("#ff8a2b", "#2ed3a0", "sora", "inter"):
                if proibido == "inter" and css.name == "exemplos.css":
                    continue  # a faixa dos exemplos usa a letra atual da marca
                if proibido == "inter":
                    achou = re.search(r"\binter\b", texto)
                elif proibido == "sora":
                    achou = re.search(r"\bsora\b", texto)
                else:
                    achou = proibido in texto
                self.assertFalse(achou, f"{css.name}: {proibido}")


def _regras_css(texto):
    """Devolve (seletor, corpo) de cada regra, inclusive as dentro de @media.

    Tira os comentários e, de cada bloco @algo { ... }, tira a "abertura"
    (@media (...) {) e olha as regras de dentro como regras comuns.
    """
    texto = re.sub(r"/\*.*?\*/", "", texto, flags=re.S)
    texto = re.sub(r"@(?:media|supports|layer|container)\b[^{};]*\{", "{", texto)
    regras = []
    for sel, corpo in re.findall(r"([^{}]*)\{([^{}]*)\}", texto):
        if sel.strip():
            regras.append((sel, corpo))
    return regras


# display:none que são de propósito (seletor exato -> motivo). Qualquer outro
# display:none fora de html.movimento-ligado reprova o teste.
DISPLAY_NONE_PERMITIDO = {
    ".topo__menu-botao": "botão do menu: só aparece no celular",
    ".topo__nav:not(:popover-open)": "menu fechado do celular (popover nativo, não depende de JS)",
    ".perguntas__lista summary::-webkit-details-marker": "troca a seta padrão do <details>",
    ".form-erro:empty": "aviso de erro vazio",
    ".sem-js .formulario": "sem JS o formulário sai e fica o link direto do WhatsApp",
    ".telas__linha-extra": "linha extra das telas, só em tela larga",
    ".tela--navegador .tela__barra i": "topo: bolinhas da janela (enfeite) saem no celular",
    ".tela--navegador": "topo: no telefone ficam só o site e o celular; a automação está em Serviços",
    # Páginas de exemplo: o menu em linha e o menu <details> se revezam por largura.
    ".marca__ramo": "exemplos: subtítulo da marca some em tela estreita",
    ".cabecalho__nav": "exemplos: menu em linha some no celular (o <details> .menu assume)",
    ".cab > nav": "Vellora: menu em linha some no celular (o <details> .menu assume)",
    ".menu": "exemplos: <details> do celular some no computador (a .cabecalho__nav assume)",
    ".menu summary::-webkit-details-marker": "exemplos: troca a seta padrão do <details>",
    ".pergunta summary::-webkit-details-marker": "exemplos: troca a seta padrão do <details>",
    ".casa__aviso": "Vitta: o aviso de arrastar só aparece em tela de toque",
    ".casa--anda .casa__aviso": "Vitta: no computador a rolagem anda pela casa, não se arrasta",
    ".casa--anda .casa__guia": "Vitta: no computador as setas não são precisas",
    ".casa--viu .casa__aviso": "Vitta: o aviso some depois do primeiro arraste",
    ".filtros::-webkit-scrollbar": "exemplos: esconde só a barra de rolagem, não o conteúdo",
    ".botao--pequeno::after": "Prumo: a seta (enfeite) sai do botão pequeno",
    ".topo__rotulo::after": "Prumo: o traço do rótulo (enfeite) sai no celular",
    ".vitrine": "Prumo: a foto parada de Tratamentos é só do computador; no celular cada tratamento mostra a sua",
    ".vitrine__quadro img": "Prumo: cópias das fotos dos tratamentos (aria-hidden), uma de cada vez",
    ".tratamento__foto": "Prumo: no computador a foto parada (vitrine) mostra a mesma foto",
    ".destaque--troca .destaque__grade:not(.atual)": "Ondalta: classe posta pelo loja.js, mostra um destaque por vez",
    ".produto__pe .produto__acao::after": "Ondalta: o tracinho (enfeite) sai no celular",
    ".sacola__texto": "Ondalta: no celular a sacola fica só com o ícone (o nome segue para leitor de tela)",
    ".cab nav": "exemplo de móveis: menu de âncoras some no celular; o catálogo já é a página",
    ".cab ul": "exemplos de barbearia e cafés: menu de enfeite some no celular",
    ".peca i": "exemplo de móveis: o 'Ver detalhes' sai no celular; a peça inteira é o botão",
    ".nv .nv-opcao": "seis níveis: a opção nativa; quem se vê é a barra (label)",
    ".nv-pe": "seis níveis: dica e pular só servem com a rolagem ligada pelo JS",
    ".nv-trilho": "seis níveis: no celular entram os cartões, com os mesmos textos",
    '.nvm': "seis níveis: versão do celular; no computador entra o bloco com as barras",
    '.nv-apoio': "seis níveis: no celular entra um texto mais curto",
    "#sites:has(#ex-oficina:not([hidden])) .sv-acao .sv-proximo": "seis níveis: no último, o mesmo botão já está dentro do cartão",
    ".sv-viu .sv-roda-aviso": "carrossel do celular: o convite para arrastar some depois do primeiro arraste",
    ".cab > .botao": "Vitta e Lord's Barber: em tela menor, o botão flutuante fica no lugar dele",
    ".quadro__poste": "Lord's Barber: listras do poste (enfeite); no celular o poste não aparece na foto",
    "html:not(.gira) .quadro i": "Lord's Barber: enfeites da sala, sem função quando a cadeira não gira",
    "html:not(.gira) .quadro canvas": "Lord's Barber: a tela do giro fica vazia sem JS; a foto da sala continua",
    "html:not(.gira) .giro__dica": "Lord's Barber: 'Role e a cadeira gira' só vale quando ela gira",
    ".barra-agendar": "Lord's Barber: a barra fixa de agendar é só do celular, depois do topo",
    ".carimbo": "Lord's Barber: enfeite que aparece ao reservar; o aviso em texto diz o mesmo",
    ".topo__fotos picture": "Vitta: só a sala da tinta escolhida aparece (escolha feita em CSS, com :has)",
    ".tintas input": "Vitta: o rádio fica invisível por cima da lata de tinta desenhada",
    ".ponto span": "Vitta: nome da peça aparece no mouse e no foco; no celular fica sempre à vista",
    ".flutuante.guardado": "Vitta: o botão flutuante sai do topo e do medidor, que têm o próprio botão",
    ".so-leitor": "Vitta: contagem do filtro, só para leitor de tela",
    ".perguntas summary::-webkit-details-marker": "troca a seta padrão do <details>",
    ".menu summary::-webkit-details-marker": "troca a seta padrão do <details>",
    ".nv-barra": "seis níveis: clip-path só inclina o topo da barra, como no logo",
    ".nv-tela": "seis níveis: mostra a tela do nível escolhido, por CSS, sem depender de JS",
    ".nv-info": "seis níveis: mostra o texto do nível escolhido, por CSS, sem depender de JS",
    ".br-car>input": "protótipo das barras: a opção nativa; quem se vê é a barra (label)",
    ".br-torre": "protótipo das barras: clip-path só inclina o topo da barra, como no logo",
    ".br-info": "protótipo das barras: mostra a explicação da barra aberta, por CSS, sem depender de JS",
    ".servico__foto": "Talude: foto de enfeite (alt vazio) só no celular; no computador ficam os textos, a pedido do Marlon",
}


def _problemas_de_css(nome, texto):
    problemas = []
    for seletor, corpo in _regras_css(texto):
        esconde = re.search(
            r"(?<![-\w])(opacity\s*:\s*0\s*(;|$)|visibility\s*:\s*hidden|clip-path\s*:|display\s*:\s*none)",
            corpo.strip())
        if not esconde:
            continue
        for parte in seletor.split(","):
            parte = " ".join(parte.split())
            # html.js: só esconde com o JS rodando (o laboratório troca o painel
            # aceso). [data-modo="real"]: exemplo que some no modo real.
            if parte.startswith((".movimento-ligado", "html.movimento-ligado", "html.js",
                                 '[data-modo="real"]')):
                continue
            if "[hidden]" in parte or ".visualmente-escondido" in parte:
                continue
            if parte in DISPLAY_NONE_PERMITIDO:
                continue
            problemas.append(f"{nome}: {parte} {{ {corpo.strip()} }}")
    return problemas


class TestMovimentoSeguro(unittest.TestCase):
    def test_css_nao_esconde_conteudo(self):
        problemas = []
        for css in SITE.rglob("*.css"):
            problemas += _problemas_de_css(css.name, css.read_text(encoding="utf-8"))
        self.assertEqual(problemas, [])

    def test_autoteste_do_verificador(self):
        ok = "@media (min-width: 900px) { .movimento-ligado .x { opacity: 0; } }"
        self.assertEqual(_problemas_de_css("t.css", ok), [])
        ok2 = "@media (min-width: 900px) { html.movimento-ligado .x { opacity: 0 } .y { color: red } }"
        self.assertEqual(_problemas_de_css("t.css", ok2), [])
        ruim = "@media (min-width: 900px) { .x { opacity: 0; } }"
        self.assertEqual(len(_problemas_de_css("t.css", ruim)), 1)
        ruim2 = "@media (min-width: 900px) { .y { color: red } .x { visibility: hidden } }"
        self.assertEqual(len(_problemas_de_css("t.css", ruim2)), 1)
        # display:none também reprova (com ou sem espaço), como o menu antigo.
        for decl in ("display:none", "display: none"):
            self.assertEqual(len(_problemas_de_css("t.css", f".x {{ {decl} }}")), 1)
        antigo = "@media (max-width: 899px) and (scripting: enabled) { .topo__nav:not(.aberto) { display: none; } }"
        self.assertEqual(len(_problemas_de_css("t.css", antigo)), 1)
        self.assertEqual(_problemas_de_css("t.css", "html.movimento-ligado .x { display: none }"), [])

    def test_autoteste_transicao_de_pagina(self):
        # A transição de página (Task 11) não esconde conteúdo: o navegador
        # cuida dela e, sem suporte, a página abre normal.
        ok = ("@media (prefers-reduced-motion: no-preference) {"
              " @view-transition { navigation: auto; }"
              " ::view-transition-old(root) { animation-duration: 200ms; }"
              " ::view-transition-group(*) { animation-duration: 450ms; }"
              " .tela--computador { view-transition-name: tela-arquitetura; } }")
        self.assertEqual(_problemas_de_css("t.css", ok), [])
        # Mas uma regra comum escondendo algo continua sendo pega, mesmo
        # junto da transição.
        ruim = ("@media (prefers-reduced-motion: no-preference) {"
                " @view-transition { navigation: auto; } .x { opacity: 0 } }")
        self.assertEqual(len(_problemas_de_css("t.css", ruim)), 1)


# ---------------------------------------------------------------- Task 4
SOBRE_PARAGRAFOS = [
    "Sou Marlon Henrique. Antes de trabalhar com tecnologia, passei anos no varejo de celulares.",
    "Comecei como funcionário, me tornei sócio e cheguei a montar minha própria loja. Conheço de perto a rotina de quem atende clientes, prepara orçamentos, controla estoque, negocia com fornecedores e fecha o caixa. Já estive do outro lado do balcão e sei como o excesso de tarefas pode consumir o tempo de quem empreende.",
    "Minha relação com a tecnologia e a ciência começou antes mesmo da faculdade. Sempre tive afinidade com exatas e participei de um programa de <strong>iniciação científica júnior</strong> em um laboratório da <strong>Universidade Católica de Brasília</strong>. Foi ali que desenvolvi uma maneira de pensar que continua presente no meu trabalho: observar, investigar, experimentar e buscar soluções baseadas em resultados.",
    "Em <strong>2016</strong>, entrei na faculdade de Análise e Desenvolvimento de Sistemas e, desde então, continuo estudando e explorando novas tecnologias. Atualmente, estudo Ciência de Dados, aprofundando meus conhecimentos em Python, automação, análise de dados e inteligência artificial.",
    "Além disso, meu trabalho no iFood me proporciona contato frequente com diferentes estabelecimentos e empreendedores. Essa vivência reforça uma percepção: muitos negócios têm potencial para crescer, mas ainda perdem tempo com processos manuais, tarefas repetitivas e atendimentos que poderiam ser automatizados.",
    "Foi dessa combinação de experiências que nasceu a Upgrade Lab: a união entre conhecimento tecnológico e compreensão das necessidades reais de uma empresa.",
    "Meu objetivo é desenvolver soluções que simplifiquem processos, economizem tempo e ajudem negócios a evoluir. Sempre seguindo o mesmo princípio: entender, testar, validar e evoluir sempre.",
]


def _secao_html(html, sid):
    m = re.search(r'<section\b[^>]*\bid="%s"[^>]*>(.*?)</section>' % re.escape(sid), html, re.S)
    assert m, f"seção {sid} não encontrada"
    return m.group(0)


def _secao(sid):
    from comum import Pagina
    p = Pagina()
    p.feed(_secao_html(ler_anterior(), sid))
    return p


def _texto_fora_do_sobre():
    html = ler_anterior()
    html = html.replace(_secao_html(html, "sobre"), "")
    html = re.sub(r"<script\b.*?</script>", "", html, flags=re.S)
    from comum import Pagina
    p = Pagina()
    p.feed(html)
    return p.texto_limpo


class TestConteudo(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.html = ler_anterior()

    def test_tipos_de_site(self):
        sec = _secao_html(self.html, "servicos")
        artigos = re.findall(r'<article\b[^>]*class="[^"]*\btipo\b[^"]*"[^>]*>(.*?)</article>', sec, re.S)
        self.assertEqual(len(artigos), 3)
        exemplos = re.findall(r'<article\b[^>]*class="[^"]*\btipo\b[^"]*"[^>]*data-exemplo="([^"]+)"', sec)
        self.assertEqual(exemplos, ["servicos", "arquitetura", "catalogo"])  # mesma ordem dos títulos
        titulos = [re.sub(r"<[^>]+>", "", re.search(r"<h3[^>]*>(.*?)</h3>", a, re.S).group(1)).strip()
                   for a in artigos]
        self.assertEqual(titulos, ["Página única", "Institucional", "Catálogo"])
        for nome, a in zip(["servicos", "arquitetura", "catalogo"], artigos):
            self.assertRegex(a, r'<a\b[^>]*href="exemplos/%s/"[^>]*>\s*Ver site de exemplo' % nome)
        p = _secao("servicos")
        wa = [a for t, a in p.tags if t == "a" and a.get("data-wa") == "servicos"]
        self.assertEqual(len(wa), 1)

    def test_etapas(self):
        sec = _secao_html(self.html, "como-funciona")
        self.assertIn('<ol class="etapas"', sec)
        itens = re.findall(r'<li\b[^>]*data-etapa[^>]*>(.*?)</li>', sec, re.S)
        nomes = [re.sub(r"<[^>]+>", "", re.search(r"<h3[^>]*>(.*?)</h3>", i, re.S).group(1)).strip()
                 for i in itens]
        self.assertEqual(nomes, ["Diagnóstico", "Versão beta", "Testes", "Aprovação",
                                 "No ar", "Cuidado todo mês"])
        self.assertIn('class="tela-montagem"', sec)

    def test_assinatura(self):
        p = _secao("assinatura")
        texto = p.texto_limpo.lower()
        for t in ("assinatura", "adesão", "mensalidade fixa", "12 meses", "mês a mês",
                  "suporte técnico"):
            self.assertIn(t, texto, t)
        for frase in re.split(r"(?<=[.!?])\s+", texto):
            if "hospedagem" in frase:
                self.assertIn("não é só", frase)
        wa = [a for t, a in p.tags if t == "a" and a.get("data-wa") == "assinatura"]
        self.assertEqual(len(wa), 1)

    def test_por_que(self):
        p = _secao("por-que")
        self.assertTrue(p.todas("h2"))
        self.assertNotRegex(p.texto_limpo, r"\d\s*%")
        self.assertGreater(len(p.texto_limpo), 200)
        self.assertNotIn("quase todo", p.texto_limpo)

    def test_ctas_whatsapp(self):
        p = analisar_anterior()
        for chave in ("servicos", "assinatura", "final", "flutuante"):
            achados = [a for a in p.todas("a") if a.get("data-wa") == chave]
            self.assertTrue(achados, chave)
            for a in achados:
                self.assertTrue(a["href"].startswith("https://wa.me/5561981788041?text=Ol%C3%A1!%20Vi%20o%20site%20da%20Upgrade%20Lab"), chave)
                self.assertEqual(a.get("target"), "_blank")
                self.assertIn("noopener", a.get("rel", ""))

    def test_perguntas(self):
        sec = _secao_html(self.html, "perguntas")
        blocos = re.findall(r"<details\b[^>]*>\s*<summary[^>]*>(.*?)</summary>(.*?)</details>", sec, re.S)
        mapa = {re.sub(r"<[^>]+>", "", q).strip(): re.sub(r"<[^>]+>", " ", r) for q, r in blocos}
        def achar(parte):
            for q, r in mapa.items():
                if parte.lower() in q.lower():
                    return r
            self.fail(f"pergunta com '{parte}' não encontrada: {list(mapa)}")
        achar("Quanto custa?")
        self.assertIn("10 dias corridos", achar("Quanto tempo leva"))
        self.assertIn("materiais", achar("Quanto tempo leva"))
        fid = achar("fidelidade")
        self.assertIn("12 meses", fid)
        self.assertIn("mês a mês", fid)
        achar("mensalidade")

    def test_sem_preco(self):
        texto = analisar_anterior().texto_limpo
        self.assertNotIn("R$", texto)
        self.assertNotRegex(texto, r"\d\s*reais")
        self.assertNotRegex(texto, r"(?i)\bmil\s+reais\b")
        self.assertNotRegex(texto, r"(?<![A-Za-z])\$\s*\d")

    def test_sem_servicos_fora_da_oferta(self):
        texto = _texto_fora_do_sobre().lower()
        for t in ("automação", "automações", "inteligência artificial", "chatbot",
                  "agente de ia", "loja virtual"):
            self.assertNotIn(t, texto, t)

    def test_sobre_texto_do_marlon(self):
        sec = _secao_html(self.html, "sobre")
        achados = re.findall(r"<p\b[^>]*>(.*?)</p>", sec, re.S)
        achados = [" ".join(a.split()) for a in achados]
        self.assertEqual(achados, SOBRE_PARAGRAFOS)

    def test_sobre_foto_com_alt(self):
        p = _secao("sobre")
        fotos = [a for a in p.todas("img") if a.get("src") == "img/foto.webp"]
        self.assertEqual(len(fotos), 1)
        self.assertTrue(fotos[0].get("alt", "").strip())
        self.assertIn("Fundador da Upgrade Lab", p.texto_limpo)

    def test_projetos_visivel_e_cartoes(self):
        # Sem JS a seção aparece (o link do menu não pode ser um beco sem saída);
        # o main.js só a esconde quando mostrarPortfolio é false.
        self.assertNotRegex(self.html, r'<section[^>]*id="projetos"[^>]*\bhidden\b')
        js = ler("js/main.js")
        self.assertIn("mostrarPortfolio", js)
        self.assertIn("data-depende", js)
        self.assertIn("hidden", js)
        sec = _secao_html(self.html, "projetos")
        self.assertIn('class="vitrine"', sec)
        self.assertEqual(len(re.findall(r'<article\b[^>]*class="[^"]*\bprojeto\b', sec)), 1)
        self.assertNotIn("projeto-portfolio-marlon", sec)
        for href, img in (("https://marlon99henrique.github.io/reforlar/", "img/projeto-reforlar.webp"),):
            self.assertIn(f'href="{href}"', sec)
            self.assertIn(f'src="{img}"', sec)
        nav = re.search(r'<nav[^>]*id="menu-principal"[^>]*>(.*?)</nav>', self.html, re.S).group(1)
        self.assertRegex(nav, r'<a\b(?=[^>]*href="#projetos")(?=[^>]*data-depende="projetos")[^>]*>')

    def test_form_labels(self):
        sec = _secao_html(self.html, "contato")
        self.assertIn('id="form-contato"', sec)
        for campo in ("campo-nome", "campo-negocio", "campo-precisa"):
            self.assertIn(f'id="{campo}"', sec)
            self.assertRegex(sec, r'<label\b[^>]*for="%s"' % campo)
        self.assertRegex(sec, r"O que você precisa no site\?\s*<span[^>]*>\(opcional\)</span>")
        self.assertNotIn('class="previa"', sec)  # a prévia da mensagem saiu (2026-12-16)
        p = _secao("contato")
        self.assertTrue([a for a in p.todas("a") if a.get("data-wa") == "final"])

    def test_erros_por_campo_com_aria_describedby(self):
        sec = _secao_html(self.html, "contato")
        for campo, erro in (("campo-nome", "erro-nome"), ("campo-negocio", "erro-negocio")):
            self.assertRegex(sec, r'<input\b(?=[^>]*id="%s")(?=[^>]*aria-describedby="%s")[^>]*>' % (campo, erro))
            self.assertRegex(sec, r'<p\b(?=[^>]*id="%s")(?=[^>]*class="form-erro")[^>]*></p>' % erro)

    def test_sem_brasilia_como_limite(self):
        html = ler_anterior()
        resto = html.replace(_secao_html(html, "sobre"), "")
        self.assertNotIn("Brasília", resto)


# ---------------------------------------------------------------- Task 5
TOPO_TEXTO = ("Criamos sites profissionais, rápidos e estratégicos para transformar "
              "sua presença digital em novas oportunidades.")
DIFERENCIAIS = [
    ("Design sob medida", "Um site único para o seu negócio."),
    ("Rápido e responsivo", "Performance em todos os dispositivos."),
    ("Pronto para o Google", "Estrutura preparada para mecanismos de busca."),
]
TELAS = [
    # (classe, data-exemplo, aria-label)
    ("tela--computador", "arquitetura", "Ver o site de exemplo de arquitetura"),
    ("tela--navegador", "catalogo", "Ver o site de exemplo de catálogo de produtos"),
    ("tela--celular", "servicos", "Ver o site de exemplo de clínica de fisioterapia e pilates"),
]
CAMADAS = ("rascunho", "blocos", "cores", "conteudo")


def _limpar(html):
    """Tira as tags e junta os espaços."""
    return " ".join(re.sub(r"<[^>]+>", " ", html).split())


def _telas(sec):
    """Devolve {data-exemplo: (tag de abertura, conteúdo)} de cada a.tela."""
    achadas = {}
    for abertura, corpo in re.findall(r'(<a\b[^>]*class="tela [^"]*"[^>]*>)(.*?)</a>', sec, re.S):
        nome = re.search(r'data-exemplo="([^"]+)"', abertura).group(1)
        achadas[nome] = (abertura, corpo)
    return achadas


class TestTopo(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.html = ler_anterior()
        cls.sec = _secao_html(cls.html, "inicio")
        cls.p = _secao("inicio")

    def test_textos_exatos(self):
        h1 = re.search(r"<h1\b[^>]*>(.*?)</h1>", self.sec, re.S).group(1)
        self.assertEqual(" ".join(h1.split()),
                         'Seu negócio merece um site <span class="destaque">à altura.</span>')
        self.assertRegex(self.sec, r'class="selo"[^>]*>\s*Estúdio de tecnologia\s*<')
        paragrafos = [_limpar(t) for t in re.findall(r"<p\b[^>]*>(.*?)</p>", self.sec, re.S)]
        self.assertIn(TOPO_TEXTO, paragrafos)
        botao = re.search(r'<a\b[^>]*class="botao"[^>]*>(.*?)</a>', self.sec, re.S)
        self.assertIsNotNone(botao, "falta o botão principal")
        self.assertIn('href="#contato"', botao.group(0))
        self.assertEqual(_limpar(botao.group(1)), "Quero meu site")
        link = re.search(r'<a\b[^>]*class="link-secundario"[^>]*>(.*?)</a>', self.sec, re.S)
        self.assertIsNotNone(link, "falta o link secundário")
        self.assertIn('href="#projetos"', link.group(0))
        self.assertEqual(_limpar(link.group(1)), "Conhecer projetos")

    def test_diferenciais(self):
        ul = re.search(r'<ul\b[^>]*class="diferenciais"[^>]*>(.*?)</ul>', self.sec, re.S)
        self.assertIsNotNone(ul, "falta ul.diferenciais")
        itens = re.findall(r"<li\b[^>]*>(.*?)</li>", ul.group(1), re.S)
        self.assertEqual(len(itens), 3)
        for (titulo, frase), item in zip(DIFERENCIAIS, itens):
            # Título em <strong>: um h3 logo depois do h1 pularia um nível
            self.assertEqual(_limpar(re.search(r"<strong\b[^>]*>(.*?)</strong>", item, re.S).group(1)), titulo)
            self.assertEqual(_limpar(re.search(r"<p\b[^>]*>(.*?)</p>", item, re.S).group(1)), frase)

    def test_tres_telas(self):
        self.assertIn('<div class="telas"', self.sec)
        telas = _telas(self.sec)
        self.assertEqual(list(telas), [t[1] for t in TELAS])  # ordem do HTML
        for classe, nome, rotulo in TELAS:
            abertura, corpo = telas[nome]
            self.assertRegex(abertura, r'class="tela %s"' % classe)
            self.assertIn(f'href="exemplos/{nome}/"', abertura)
            self.assertIn(f'aria-label="{rotulo}"', abertura)
            # Tudo de dentro é enfeite: um bloco só, escondido do leitor de tela
            self.assertRegex(corpo.strip(), r'^<div\b[^>]*aria-hidden="true"', nome)
            self.assertNotRegex(corpo, r"<(a|button|input|select|textarea)\b", nome)

    def test_legenda_exemplo(self):
        legenda = re.search(r'<p\b[^>]*class="telas__legenda"[^>]*>(.*?)</p>', self.sec, re.S)
        self.assertIsNotNone(legenda)
        self.assertEqual(_limpar(legenda.group(1)), "Exemplos criados pela Upgrade Lab")

    def test_camadas(self):
        for nome, (_, corpo) in _telas(self.sec).items():
            achadas = set(re.findall(r'data-camada="([^"]+)"', corpo))
            self.assertEqual(achadas, set(CAMADAS), nome)

    def test_sem_brasilia_no_topo(self):
        self.assertNotIn("Brasília", self.p.texto_limpo)
        self.assertNotIn("Brasília", self.sec)

    def test_fotos_das_telas(self):
        fotos = [a for a in self.p.todas("img") if a.get("src", "").startswith("img/exemplos/")]
        self.assertGreaterEqual(len(fotos), 3)
        for a in fotos:
            self.assertEqual(a.get("alt"), "", a["src"])          # a tela inteira já tem aria-label
            self.assertEqual(a.get("fetchpriority"), "low", a["src"])  # o LCP é o h1
            self.assertTrue(a["src"].endswith(".webp"), a["src"])
        self.assertIn('href="css/telas.css"', self.html)

    def test_creditos(self):
        pasta = SITE / "img" / "exemplos"
        fotos = sorted(pasta.glob("*.*")) if pasta.exists() else []
        self.assertTrue(fotos, "site/img/exemplos/ está vazia")
        creditos = (SITE.parent / "docs" / "creditos-imagens.md").read_text(encoding="utf-8")
        for f in fotos:
            if f.name.startswith("vitta-"):  # imagens em 3D nossas, com modelos CC0
                self.assertRegex(creditos, r"vitta-\*\.webp[\s\S]*polyhaven\.com[\s\S]*CC0")
                continue
            linha = next((l for l in creditos.splitlines() if f.name in l), None)
            self.assertIsNotNone(linha, f"{f.name} sem crédito em docs/creditos-imagens.md")
            # as do StockSnap são CC0 (uso livre, sem crédito obrigatório)
            self.assertRegex(linha, r"https://(unsplash\.com|www\.pexels\.com)/|StockSnap|stocksnap\.io/photo/", f.name)

    def test_imagens_tem_tamanho(self):
        for pag in paginas_html():
            for a in analisar(pag.relative_to(SITE).as_posix()).todas("img"):
                self.assertTrue(a.get("width") and a.get("height"),
                                f"{pag.name}: <img src={a.get('src')}> sem width/height")


# ---------------------------------------------------------------- Task 6
class TestSemJavaScript(unittest.TestCase):
    """O site precisa continuar usável se o JavaScript falhar."""

    def test_menu_do_celular_funciona_sem_main_js(self):
        for pagina in (ANTERIOR, "privacidade.html", "termos.html"):
            html = ler(pagina)
            self.assertRegex(html, r'<button[^>]*class="topo__menu-botao"[^>]*popovertarget="menu-principal"', pagina)
            self.assertRegex(html, r'<nav[^>]*id="menu-principal"[^>]*\bpopover\b', pagina)
            self.assertNotRegex(html, r'<button[^>]*class="topo__menu-botao"[^>]*aria-expanded', pagina)
        css = ler("css/estilo.css")
        self.assertNotRegex(css, r"\.topo__nav:not\(\.aberto\)")
        self.assertNotRegex(css, r"\.sem-js \.topo")

    def test_impressao_mostra_o_conteudo_animado(self):
        css = ler("css/movimento.css")
        m = re.search(r"@media print\s*{(.*)}\s*$", css, re.S)
        self.assertTrue(m, "falta @media print no movimento.css")
        for item in ("opacity: 1", "clip-path: none", "visibility: visible", "transform: none"):
            self.assertIn(item, m.group(1))

    def test_privacidade_cita_o_aviso_na_aba(self):
        self.assertIn("sessionStorage", ler("privacidade.html"))

    def test_prazo_de_10_dias_sempre_com_ressalva(self):
        html = ler_anterior()
        trechos = re.findall(r"<(?:p|li)\b[^>]*>(?:(?!</(?:p|li)>).)*?10 dias corridos.*?</(?:p|li)>", html, re.S)
        self.assertGreaterEqual(len(trechos), 3)
        for t in trechos:
            self.assertIn("variar", t, t)

    def test_formulario_escondido_sem_js_e_link_direto_visivel(self):
        css = ler("css/estilo.css")
        self.assertRegex(css, r"\.sem-js \.formulario\s*{[^}]*display:\s*none")
        sec = _secao_html(ler_anterior(), "contato")
        link = re.search(r'<a\b[^>]*data-wa="final"[^>]*>', sec).group(0)
        self.assertNotIn("hidden", link)
        self.assertNotRegex(css, r"\.sem-js[^{]*\[data-wa\][^{]*{[^}]*display:\s*none")

    def test_sem_js_so_sai_depois_de_tudo_iniciar(self):
        js = ler("js/main.js")
        corpo = js[js.index("function iniciar()"):]
        corpo = corpo[:corpo.index(chr(10) + "}" + chr(10))]
        self.assertGreater(corpo.index("remove('sem-js')"), corpo.index("preencherAno"),
                           "a classe sem-js deve sair só no fim do iniciar()")
        self.assertIn("try", corpo, "cada parte deve rodar protegida (try/catch)")
        for parte in ("aplicarLinksWhatsApp", "iniciarMenu", "iniciarBotaoFlutuante",
                      "iniciarPortfolio", "iniciarFormulario"):
            self.assertIn(parte, corpo)


class TestScriptsEPrevia(unittest.TestCase):
    def test_main_js_sem_innerHTML(self):
        js = ler("js/main.js")
        self.assertNotIn("innerHTML", js)
        self.assertNotIn("insertAdjacentHTML", js)

    def test_scripts_classicos(self):
        html = ler_anterior()
        for tag in re.findall(r"<script\b[^>]*\bsrc=[^>]*>", html):
            self.assertNotIn("module", tag)
            self.assertIn("defer", tag)
        for nome in ("js/main.js", "js/whatsapp.js", "js/config.js",
                     "js/movimento.js"):
            js = ler(nome)
            self.assertNotRegex(js, r"(?m)^\s*(import|export)\s")

    def test_flutuante_so_se_desloca(self):
        js = ler("js/main.js")
        self.assertIn("data-escondido", js)
        self.assertIn("inert", js)


# ---------------------------------------------------------------- Task 11
VENDOR = {
    "gsap.min.js": ("gsap", "standard-license"),
    "ScrollTrigger.min.js": ("gsap", "standard-license"),
    "lenis.min.js": ("lenis", "MIT"),
}


def _blocos_que_contem(texto, marca):
    """Para cada `marca` no CSS, devolve a lista das aberturas de bloco
    (o texto antes de cada "{") que a envolvem, de fora para dentro."""
    texto = re.sub(r"/\*.*?\*/", "", texto, flags=re.S)
    achados = []
    pilha = []
    inicio = 0
    i = 0
    while i < len(texto):
        if texto.startswith(marca, i):
            achados.append([" ".join(a.split()) for a in pilha])
        c = texto[i]
        if c == "{":
            pilha.append(texto[inicio:i].strip().split(";")[-1].split("}")[-1])
            inicio = i + 1
        elif c == "}":
            if pilha:
                pilha.pop()
            inicio = i + 1
        elif c == ";":
            inicio = i + 1
        i += 1
    return achados


class TestMovimento(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.html = ler_anterior()
        cls.p = analisar_anterior()
        cls.js = ler("js/movimento.js")
        cls.css = ler("css/movimento.css")

    def test_vendor_local(self):
        for nome, (pacote, licenca) in VENDOR.items():
            caminho = SITE / "js" / "vendor" / nome
            self.assertTrue(caminho.exists(), nome)
            topo = caminho.read_text(encoding="utf-8")[:600]
            self.assertTrue(topo.lstrip().startswith("/*"), f"{nome}: falta o comentário no topo")
            self.assertIn(pacote, topo.lower(), nome)
            self.assertRegex(topo, r"\b\d+\.\d+\.\d+\b", f"{nome}: falta a versão")
            self.assertIn(licenca, topo, f"{nome}: falta a licença")
            self.assertNotIn("sourceMappingURL", caminho.read_text(encoding="utf-8"), nome)
        srcs = [s.get("src", "") for s in self.p.todas("script") if s.get("src")]
        for nome in VENDOR:
            self.assertIn("js/vendor/" + nome, srcs)
        # Nenhuma página carrega script de fora (CDN).
        for pag in paginas_html():
            for s in analisar(pag.relative_to(SITE).as_posix()).todas("script"):
                self.assertFalse(re.match(r"(https?:)?//", s.get("src", "")),
                                 f"{pag.name}: {s.get('src')}")

    def test_movimento_css_linkado(self):
        folhas = [a["href"] for a in self.p.todas("link") if a.get("rel") == "stylesheet"]
        self.assertEqual(folhas[-1], "css/movimento.css")

    def test_movimento_respeita_reducao(self):
        self.assertIn("prefers-reduced-motion", self.js)
        self.assertIn("movimento-ligado", self.js)
        self.assertIn("function iniciarMovimento", self.js)
        for parte in ("montarTelasDoTopo", "animarEntradas", "inclinarComMouse"):
            self.assertIn("function " + parte, self.js)
        # Se der erro, tudo volta a aparecer.
        self.assertIn("catch", self.js)
        self.assertIn("clearProps", self.js)
        self.assertIn("progress(1)", self.js)
        # Inclinação só com ponteiro fino; nunca apaga o style inteiro
        # (as caixas do topo guardam --x, --y, --l e --a no style).
        self.assertIn("(pointer: fine)", self.js)
        self.assertNotRegex(self.js, r"clearProps\s*:\s*['\"]all['\"]")
        self.assertNotRegex(self.js, r"clearProps\s*:\s*true")

    def test_lenis_respeita_cabecalho(self):
        self.assertIn("--altura-cabecalho", self.js)
        self.assertIn("new Lenis", self.js)
        # Lenis precisa da rolagem do navegador sem "smooth" por cima.
        self.assertRegex(self.css, r"html\.lenis[^{]*\{[^}]*scroll-behavior\s*:\s*auto")

    def test_view_transition_so_sem_reducao(self):
        for nome in ("css/movimento.css", "exemplos/exemplos.css"):
            texto = ler(nome)
            for marca in ("@view-transition", "view-transition-name", "::view-transition"):
                blocos = _blocos_que_contem(texto, marca)
                if marca == "@view-transition":
                    self.assertEqual(len(blocos), 1, f"{nome}: um @view-transition")
                for envolve in blocos:
                    self.assertTrue(
                        any(b.startswith("@media") and "prefers-reduced-motion: no-preference" in b
                            for b in envolve),
                        f"{nome}: {marca} fora de @media (prefers-reduced-motion: no-preference)")
            self.assertRegex(texto, r"@view-transition\s*\{\s*navigation\s*:\s*auto\s*;?\s*\}")

    def test_view_transition_nomes(self):
        # A Ondalta saiu do topo em 2026-12-22 (entrou a automação): sem par na página inicial.
        self.assertNotIn("view-transition-name: tela-catalogo", self.css)
        pares = {"arquitetura": "tela--computador", "servicos": "tela--celular"}
        for exemplo, classe in pares.items():
            nome_vt = "tela-" + exemplo
            # No índice: a tela certa leva o nome, e só ela.
            regras = [sel for sel, corpo in _regras_css(self.css)
                      if re.search(r"view-transition-name\s*:\s*" + nome_vt + r"\b", corpo)]
            self.assertEqual(len(regras), 1, nome_vt)
            self.assertIn(classe, regras[0])
            # No exemplo: o topo leva o mesmo nome, por data-transicao.
            html = ler(f"exemplos/{exemplo}/index.html")
            self.assertEqual(html.count(f'data-transicao="{nome_vt}"'), 1, exemplo)
            self.assertRegex(html, r'<section\b[^>]*class="topo"[^>]*data-transicao="%s"' % nome_vt)
        css_ex = ler("exemplos/exemplos.css")
        for exemplo in pares:
            self.assertRegex(css_ex, r'\[data-transicao="tela-%s"\]\s*\{[^}]*view-transition-name\s*:\s*tela-%s'
                             % (exemplo, exemplo))

    def test_h1_sem_data_entrada(self):
        self.assertNotRegex(self.html, r"<h1\b[^>]*data-entrada")
        # Nenhum pai do h1 é animado na entrada.
        sec = _secao_html(self.html, "inicio")
        antes_do_h1 = sec.split("<h1")[0]
        self.assertNotIn("data-entrada", antes_do_h1)
        # O movimento.js nunca mira o h1.
        sem_comentarios = re.sub(r"/\*.*?\*/|//[^\n]*", "", self.js, flags=re.S)
        for texto in re.findall(r"(['\"`])(.*?)\1", sem_comentarios):
            self.assertNotRegex(texto[1], r"\bh1\b", "o movimento.js não pode mirar o h1")

    def test_mascara_so_nos_titulos(self):
        for tag, attrs in self.p.tags:
            if attrs.get("data-entrada") == "mascara":
                self.assertEqual(tag, "h2", attrs)
            if "data-entrada" in attrs:
                self.assertIn(attrs["data-entrada"], ("mascara", "subir"))
        h2s = self.p.todas("h2")
        self.assertTrue(all(h.get("data-entrada") == "mascara" for h in h2s))

    def test_conferir_tem_as_checagens(self):
        import importlib.util
        from comum import RAIZ
        spec = importlib.util.spec_from_file_location("conferir", RAIZ / "scripts" / "conferir.py")
        conferir = importlib.util.module_from_spec(spec)
        spec.loader.exec_module(conferir)
        nomes = [f.__name__ for f in conferir.CHECAGENS]
        self.assertIn("checar_ancora_visivel", nomes)
        self.assertIn("checar_sem_esconder", nomes)
        # Fundo em vídeo: #contato abre no Núcleo, pôster antes dos quadros, barra do celular, efeitos antigos.
        self.assertIn("checar_fundo", nomes)
        self.assertNotIn("checar_estacoes", nomes)

    def test_autoteste_blocos(self):
        css = "@media (x) { a { b: c } @media (prefers-reduced-motion: no-preference) { @view-transition { navigation: auto; } } }"
        blocos = _blocos_que_contem(css, "@view-transition")
        self.assertEqual(blocos, [["@media (x)", "@media (prefers-reduced-motion: no-preference)"]])
        self.assertEqual(_blocos_que_contem("@view-transition { navigation: auto; }", "@view-transition"), [[]])


# ---------------------------------------------------------------- Task 12
class TestMovimentoII(unittest.TestCase):
    """Como funciona que se monta e vitrine 3D dos projetos."""

    @classmethod
    def setUpClass(cls):
        cls.html = ler_anterior()
        cls.sec = _secao_html(cls.html, "como-funciona")
        cls.js = ler("js/movimento.js")
        cls.css = ler("css/movimento.css")

    def test_como_funciona_estado_final_no_html(self):
        """Sem JS, a tela-montagem mostra o estado "pronto": nenhum estado
        de montagem no HTML, o rascunho escondido, o selo e o indicador
        no lugar, e nenhuma etapa marcada como a atual."""
        self.assertRegex(self.sec, r'<div class="tela-montagem"[^>]*role="img"')
        self.assertNotIn("data-estado", self.sec)
        self.assertRegex(self.sec, r'<div class="tm-rascunho"[^>]*\bhidden\b')
        self.assertRegex(self.sec, r'<span class="tm-selo" data-selo>No ar</span>')
        self.assertRegex(self.sec, r'data-cuidado><i></i>Cuidado todo mês</span>')
        self.assertNotIn("aria-current", self.sec)
        # As camadas que a animação esconde estão no HTML, sem hidden.
        for camada in ("blocos", "cores", "conteudo"):
            self.assertNotRegex(self.sec, r'data-camada="%s"[^>]*\bhidden\b' % camada)

    def test_estados_da_montagem_so_com_movimento(self):
        """Toda regra de CSS dos estados da montagem, das mini-telas e da
        vitrine começa com html.movimento-ligado (sem JS, nada disso vale)."""
        for nome in ("css/estilo.css", "css/cores-e-fontes.css", "css/telas.css"):
            self.assertNotIn("data-estado", ler(nome), nome)
            self.assertNotIn("etapa-mini", ler(nome), nome)
        achou = False
        for seletor, _ in _regras_css(self.css):
            for parte in seletor.split(","):
                parte = " ".join(parte.split())
                if re.search(r"data-estado|etapa-mini|data-feita|aria-current|vitrine|projeto__tela", parte):
                    achou = True
                    self.assertTrue(parte.startswith("html.movimento-ligado"), parte)
        self.assertTrue(achou, "movimento.css sem os estados da montagem")
        # Cada etapa troca o estado da tela em 0,4 s, na curva suave.
        self.assertIn("--troca-etapa: 400ms", self.css)
        self.assertIn("cubic-bezier(0.22, 1, 0.36, 1)", self.css)

    def test_partes_novas_no_movimento(self):
        for parte in ("fixarComoFunciona", "vitrine3D"):
            self.assertIn("function " + parte, self.js)
            self.assertRegex(self.js, r"DESFAZER\s*=\s*\{[\s\S]*\b%s\(\)\s*\{" % parte)
        # Presa só no computador; o matchMedia do GSAP desfaz ao mudar a largura.
        self.assertIn("gsap.matchMedia", self.js)
        self.assertIn("(min-width: 900px)", self.js)
        self.assertIn("aria-current", self.js)
        self.assertIn("'step'", self.js)
        # O rascunho só aparece com o movimento ligado e volta ao hidden.
        self.assertIn("hidden", self.js)
        # Atualiza as posições depois das fontes.
        self.assertIn("document.fonts", self.js)

    def test_conferir_tem_checar_como_funciona(self):
        import importlib.util
        from comum import RAIZ
        spec = importlib.util.spec_from_file_location("conferir", RAIZ / "scripts" / "conferir.py")
        conferir = importlib.util.module_from_spec(spec)
        spec.loader.exec_module(conferir)
        self.assertIn("checar_como_funciona", [f.__name__ for f in conferir.CHECAGENS])
        # A rolagem horizontal é conferida desde 320 px.
        self.assertIn((320, 800), conferir.LARGURAS)
        # 1280 px: notebook comum, onde a vitrine e as telas chegam perto da borda.
        self.assertIn(1280, [largura for largura, _ in conferir.LARGURAS])


# ---------------------------------------------------------------- Task 13
class TestLeiame(unittest.TestCase):
    """O LEIAME é o guia do Marlon para mexer no site sozinho."""

    SECOES = [
        "## Como ver o site no seu computador",
        "## Como trocar textos",
        "## Como trocar cores e letra",
        "## Os sites de exemplo",
        "## Como publicar no GitHub Pages",
        "## Quando tiver domínio próprio",
        "## O que ainda falta preencher",
        "## Créditos das imagens",
    ]

    @classmethod
    def setUpClass(cls):
        from comum import RAIZ
        cls.texto = (RAIZ / "LEIAME.md").read_text(encoding="utf-8")

    def _secao(self, titulo):
        inicio = self.texto.index(titulo)
        fim = self.texto.find("\n## ", inicio + len(titulo))
        return self.texto[inicio:] if fim < 0 else self.texto[inicio:fim]

    def test_leiame(self):
        for titulo in self.SECOES:
            self.assertRegex(self.texto, r"(?m)^" + re.escape(titulo) + r"\s*$", titulo)
        # Na ordem combinada.
        posicoes = [self.texto.index(t) for t in self.SECOES]
        self.assertEqual(posicoes, sorted(posicoes))

    def test_dominio_lista_os_lugares(self):
        sec = self._secao("## Quando tiver domínio próprio")
        for lugar in ("config.js", "index.html", "JSON-LD", "sitemap.xml", "robots.txt",
                      "privacidade.html", "termos.html"):
            self.assertIn(lugar, sec, lugar)

    def test_o_que_falta(self):
        sec = self._secao("## O que ainda falta preencher").lower()
        for item in ("e-mail", "instagram", "cnpj", "domínio", "preços"):
            self.assertIn(item, sec, item)

    def test_creditos_apontam_para_o_arquivo(self):
        sec = self._secao("## Créditos das imagens")
        self.assertIn("docs/creditos-imagens.md", sec)
        from comum import RAIZ
        self.assertTrue((RAIZ / "docs" / "creditos-imagens.md").is_file())

    def test_guia_cobre_o_dia_a_dia(self):
        for termo in ("mostrarPortfolio", "61981788041", "Olá! Vi o site da Upgrade Lab",
                      "python -m unittest discover -s testes -v", "node --test testes/",
                      "scripts/conferir.py", "--js off", "--movimento off"):
            self.assertIn(termo, self.texto, termo)
        # Não descreve mais o site antigo.
        for antigo in ("máquina do topo", "Sora", "upgradelabdf.com.br/\"", "automações funcionarem"):
            self.assertNotIn(antigo, self.texto, antigo)


# ---------------------------------------------------------------- Cidade 3D
ESTACOES_LAB = ["inicio", "presenca", "formatos", "metodo", "atendimento", "automacao",
                "contratar", "projetos", "quem", "duvidas", "contato"]

# Regras do <style> do laboratório que escondem enfeite, não texto.
ENFEITES_DO_LABORATORIO = {
    "#gl canvas": "a cena 3D aparece quando fica pronta (o pôster fica por baixo)",
    ".fx-off #gl": "efeitos desligados: some a cena 3D",
    ".backdrop": "fundo liso, só com os efeitos desligados",
    ".rail a span": "nome da estação no trilho, aparece no ponto ativo",
    ".rail": "o trilho some no celular",
    "nav": "menu em linha some em tela estreita (o botão de menu assume)",
    "nav#menu": "menu do celular fechado",
    ".menubtn": "botão do menu, só em tela estreita",
    ".menubtn[aria-expanded=true] i:nth-child(2)": "traço do meio do ícone do menu",
    ".scrollcue": "aviso de rolagem some no celular",
    ".logo span": "nome escrito da marca some em tela muito estreita (o link tem aria-label)",
    "60%": "quadro da animação do aviso de rolagem",
}


def _script_do_laboratorio(html):
    """O <script> sem src e sem tipo do fim da página (menu, WhatsApp, abas, formulário, efeitos)."""
    for m in re.finditer(r"<script>(.*?)</script>", html, re.S):
        if "montarMensagemFormulario" in m.group(1):
            return m.group(1)
    return ""


class TestPagina(unittest.TestCase):
    """A página do fundo em vídeo (foi a inicial em dez/2026), guardada em protótipos: 11 seções em 4 capítulos."""

    @classmethod
    def setUpClass(cls):
        cls.html = ler(VIDEO)
        cls.p = analisar(VIDEO)

    def test_fontes_locais(self):
        for nome in ("space-grotesk-variavel.woff2", "inter-variavel.woff2"):
            self.assertIn(f"fonts/{nome}", self.html, nome)
            self.assertTrue((SITE / "fonts" / nome).is_file(), nome)
        for nome in ("space-grotesk-LICENCA-OFL.txt", "inter-LICENCA-OFL.txt"):
            self.assertTrue((SITE / "fonts" / nome).is_file(), nome)

    def _estacoes(self):
        return [a for a in self.p.todas("section") if "stage" in a.get("class", "").split()]

    def test_onze_estacoes(self):
        secs = self._estacoes()
        self.assertEqual([a.get("id") for a in secs], ESTACOES_LAB)
        self.assertNotIn('id="ecossistema"', self.html)
        for a in secs:
            self.assertNotIn("fixa", a["class"].split(), a["id"])
            self.assertEqual(_secao_html(self.html, a["id"]).count('class="panel'), 1, a["id"])
            if "data-passos" in a:
                passos = re.findall(r'data-passo="(\d+)"', _secao_html(self.html, a["id"]))
                self.assertEqual(passos, [str(i) for i in range(int(a["data-passos"]))], a["id"])
        com_passos = [a["id"] for a in secs if "data-passos" in a]
        self.assertEqual(com_passos, ["presenca", "metodo", "atendimento"])

    def test_textos_da_redacao(self):
        doc = (SITE.parent / "docs" / "textos-laboratorio.md").read_text(encoding="utf-8")
        titulos = [l.split("Título:", 1)[1].strip() for l in doc.splitlines() if l.startswith("Título:")]
        self.assertEqual(len(titulos), 11)
        for t in titulos:
            self.assertIn(t, self.p.texto_limpo, t)
        for termo in ("Feito sob medida", "Sem pagar tudo de uma vez", "Atendimento online, em qualquer cidade",
                      "Role a página", "Contar a minha dor", "Quero saber os valores",
                      "Enviar pelo WhatsApp", "Se preferir, chame direto no WhatsApp.", "(61) 98178-8041"):
            self.assertIn(termo, self.p.texto_limpo, termo)

    def test_sem_js_tudo_visivel(self):
        estilo = "\n".join(re.findall(r"<style>(.*?)</style>", self.html, re.S))
        self.assertIn('href="../../css/secoes.css"', self.html)
        problemas = []
        for nome, texto in (("index.html", estilo), ("secoes.css", ler("css/secoes.css")), ("fundo.css", ler("css/fundo.css"))):
            for seletor, corpo in _regras_css(texto):
                if not re.search(r"(?<![-\w])(opacity\s*:\s*0\s*(;|$)|display\s*:\s*none)", corpo.strip()):
                    continue
                for parte in seletor.split(","):
                    parte = " ".join(parte.split())
                    if parte.startswith(("html.js", '[data-modo="real"]')):
                        continue
                    if nome == "index.html" and parte in ENFEITES_DO_LABORATORIO:
                        continue
                    problemas.append(f"{nome}: {parte} {{ {corpo.strip()} }}")
        self.assertEqual(problemas, [])
        # Escondido no HTML só o que depende de JS: abas, seletor e formulário.
        escondidos = sorted(a.get("id") or a.get("role") for t, a in self.p.tags if "hidden" in a)
        self.assertEqual(escondidos, ["antesdepois-grupo", "form-contato", "tablist"])
        for nome in ("prumo", "talude", "ondalta"):
            self.assertIn(f'src="../../img/capturas/{nome}.webp"', self.html, nome)
        doc = (SITE.parent / "docs" / "textos-laboratorio.md").read_text(encoding="utf-8")
        mensagens = re.findall(r"^\d\. (?:Cliente|Robô), \d\d:\d\d: (.+)$", doc, re.M)
        lados = re.findall(r"^\s+- (?:Antes|Depois): (.+)$", doc, re.M)
        self.assertEqual((len(mensagens), len(lados)), (6, 6))
        for trecho in mensagens + lados:
            self.assertIn(trecho, self.p.texto_limpo, trecho)
        self.assertGreaterEqual(len(self.p.todas("details")), 7)
        self.assertRegex(self.html, r"(?s)<noscript>(?:(?!</noscript>).)*wa\.me/5561981788041")

    def test_modo_prototipo(self):
        classes = [a.get("class", "") for t, a in self.p.tags if "so-prototipo" in a.get("class", "").split()]
        self.assertTrue(any("previa" in c.split() for c in classes), "a faixa precisa de so-prototipo")
        self.assertIn("Prévia: fotos, textos e depoimentos de exemplo", self.p.texto_limpo)
        css = ler("css/secoes.css")
        self.assertRegex(css, r'\[data-modo="real"\] \.so-prototipo\s*\{[^}]*display:\s*none')
        js = _script_do_laboratorio(self.html)
        self.assertIn("CONFIG.modo", js)
        # Spec: no modo real a conversa vira ilustração parada, com o selo "Exemplo de conversa".
        self.assertFalse(any("chat" in c.split() or "celular-wrap" in c.split() for c in classes),
                         "a conversa não some no modo real")
        self.assertRegex(self.html, r'<figcaption class="selo">Exemplo de conversa</figcaption>')
        self.assertRegex(css, r'\[data-modo="real"\] \.chat \.msg[^{]*\{[^}]*opacity:\s*1')
        self.assertIn("chatParado", js)

    def test_cobranca_sem_preco(self):
        texto = self.p.texto_limpo
        self.assertNotIn("R$", self.html)
        self.assertNotRegex(texto, r"(?i)\d\s*reais")
        for termo in ("adesão + mensalidade", "orçamento por problema"):
            self.assertIn(termo, texto, termo)
        baixo = texto.lower()
        achados = [m.start() for m in re.finditer("até 10 dias corridos", baixo)]
        self.assertGreaterEqual(len(achados), 2)
        for i in achados:
            self.assertIn("pode variar", baixo[i:i + 200], baixo[i:i + 200])
        for palavra in ("formado", "semestre", "bike", "brasília"):
            self.assertNotIn(palavra, baixo, palavra)

    def test_vigia_do_js(self):
        """Se o script principal não rodar (erro, iPhone antigo), a classe js sai e tudo fica à vista."""
        head = self.html.split("</head>")[0]
        vigia = [m.group(1) for m in re.finditer(r"<script>(.*?)</script>", head, re.S) if "classList.add('js')" in m.group(1)]
        self.assertEqual(len(vigia), 1, "o <head> põe a classe js num script só")
        self.assertRegex(vigia[0], r"DOMContentLoaded[\s\S]*setTimeout[\s\S]*if\(!window\.__paginaOk\)\w+\.classList\.remove\('js'\)")
        js = _script_do_laboratorio(self.html)
        # A confirmação é a última coisa do script principal, depois de applyMode().
        self.assertRegex(js, r"applyMode\(\);\s*(?:/\*.*?\*/\s*)?window\.__paginaOk=true;\s*\}\);\s*$")
        # Sintaxe que o Safari antigo (iOS < 13.4) não entende: nada de ?. ou ??
        codigo = re.sub(r"/\*.*?\*/|`[^`]*`|'[^'\n]*'", "", js, flags=re.S)
        self.assertNotRegex(codigo, r"\?\.|\?\?")

    def test_interacoes(self):
        abas = [a for a in self.p.todas("button") if a.get("role") == "tab"]
        self.assertEqual([a.get("data-captura") for a in abas], ["prumo", "talude", "ondalta"])
        botao = [a for a in self.p.todas("button") if a.get("id") == "antesdepois"]
        self.assertEqual(len(botao), 1)
        self.assertIn("aria-pressed", botao[0])
        self.assertIn('<form id="form-contato"', self.html)
        js = _script_do_laboratorio(self.html)
        for termo in ("montarMensagemFormulario", "montarLinkWhatsApp",
                      "um projeto para a minha empresa", "uma automação", "ArrowRight", "ArrowLeft"):
            self.assertIn(termo, js, termo)
        self.assertIn("Nada fica guardado no site", self.p.texto_limpo)
        portas = re.findall(r'class="porta[^"]*" href="(#\w+)"', self.html)
        self.assertEqual(portas, ["#presenca", "#atendimento", "#automacao"])

    def test_topo_e_rodape(self):
        for termo in ('id="menubtn"', "Falar no WhatsApp", 'href="#presenca"', 'href="#automacao"',
                      'href="#contratar"', 'href="#duvidas"', "Iniciar projeto no WhatsApp",
                      "Ver projetos no ar", 'href="#projetos"', "61981788041",
                      'href="../../privacidade.html"', 'href="../../termos.html"'):
            self.assertIn(termo, self.html, termo)
        self.assertLess(self.html.index('<footer'), self.html.index('id="fx"'))

    def test_efeitos_podem_ser_reduzidos(self):
        for termo in ('id="fx"', "prefers-reduced-motion", "lite", "off"):
            self.assertIn(termo, self.html, termo)

    def test_paleta_obsidiana_e_ambar(self):
        for cor in ("#0E1113", "#181C20", "#22272D", "#E5A93C", "#38BDF8", "#F3F4F6", "#9CA3AF", "#2E343B"):
            tudo = self.html.lower()
            self.assertIn(cor.lower(), tudo, cor)
        self.assertNotIn('id="pal"', self.html)

    def test_so_projetos_reais(self):
        self.assertNotIn("R$", self.html)
        for termo in ("Upgrade Lab", "Reforlar", "https://marlon99henrique.github.io/reforlar/"):
            self.assertIn(termo, self.html, termo)

    def test_imagens_existem(self):
        for ref in set(re.findall(r"img/[\w/-]+\.webp", self.html)):
            self.assertTrue((SITE / ref).is_file(), ref)

    def test_compartilhamento(self):
        self.assertIn('property="og:image"', self.html)
        self.assertIn('<link rel="canonical" href="' + BASE + 'prototipos/fundo-video/">', self.html)
        self.assertIn('name="robots" content="noindex"', self.html)


class TestFundoVideo(unittest.TestCase):
    """Fundo em vídeo ligado à rolagem (plano de 2026-12-21), guardado em protótipos: 4 capítulos sobre um canvas."""

    @classmethod
    def setUpClass(cls):
        cls.html = ler(VIDEO)
        cls.p = analisar(VIDEO)

    def _capitulos(self):
        return [a for t, a in self.p.tags if t == "div" and "capitulo" in a.get("class", "").split()]

    def test_quatro_capitulos_em_ordem(self):
        self.assertEqual([a.get("data-cena") for a in self._capitulos()],
                         ["entrada", "sites", "whatsapp", "nucleo"])

    def test_ids_das_secoes_mantidos(self):
        ids = [a["id"] for t, a in self.p.tags if t == "section" and "id" in a]
        self.assertEqual(ids, ESTACOES_LAB)

    def test_sem_laboratorio_3d(self):
        for termo in ("laboratorio.js", "estacoes", "three", 'id="gl"', 'id="rail"', "Zona 0"):
            self.assertNotIn(termo, self.html, termo)
        for arq in ("js/laboratorio.js", "js/estacoes.js", "css/estacoes.css"):
            self.assertFalse((SITE / arq).exists(), arq)

    def test_scripts_do_fundo_em_ordem(self):
        srcs = [a["src"] for t, a in self.p.tags if t == "script" and a.get("src")]
        self.assertEqual(srcs, ["../../js/config.js", "../../js/whatsapp.js", "../../js/fundo.js", "../../js/cenas-dados.js", "../../js/fundo-cena.js"])
        for t, a in self.p.tags:
            if t == "script" and a.get("src"):
                self.assertIn("defer", a, a["src"])
        self.assertLess(self.html.index('src="../../js/fundo-cena.js"'), self.html.index(_script_do_laboratorio(self.html)))

    def test_poster_de_cada_capitulo_existe(self):
        # declarado no próprio css/fundo.css: url() relativa à folha de estilo
        # em todos os navegadores (no style="" do HTML, cada navegador lê diferente)
        self.assertNotIn("--poster:", self.html)
        css = (SITE / "css" / "fundo.css").read_text(encoding="utf-8")
        achados = dict(re.findall(
            r'\.capitulo\[data-cena="?(\w+)"?\]\{--poster:url\(([^)]+)\)\}', css))
        self.assertEqual(sorted(achados), ["entrada", "nucleo", "sites", "whatsapp"])
        for nome, ref in achados.items():
            self.assertEqual(ref, f"../img/cenas/{nome}/poster.webp")
            self.assertTrue((SITE / "css" / ref).resolve().is_file(), ref)

    def test_sem_js_mostra_o_poster(self):
        css = ler("css/fundo.css")
        self.assertRegex(css, r"html:not\(\.js\) \.capitulo[^{]*\{[^}]*var\(--poster\)")
        # o .fundo não está no HTML: o js/fundo-cena.js cria; sem JS, ele nem existe
        self.assertNotIn('class="fundo"', self.html)

    def test_chave_nova_dos_efeitos(self):
        js = _script_do_laboratorio(self.html)
        self.assertIn("ul-fundo", js)
        self.assertNotIn("ul-fx2", js)

    def test_textos_dos_capitulos(self):
        doc = (SITE.parent / "docs" / "textos-laboratorio.md").read_text(encoding="utf-8")
        secao = doc.split("## Página que rola (2026-12-21)", 1)[1]
        for titulo in re.findall(r"^Título de abertura: (.+)$", secao, re.M):
            self.assertIn(titulo, self.p.texto_limpo, titulo)
        for sid, rotulo in re.findall(r"^- `#(\w+)`: (.+)$", secao, re.M):
            self.assertIn(rotulo, _secao_html(self.html, sid), sid)

    def test_fundo_cena_respeita_reduzir_movimento(self):
        js = ler("js/fundo-cena.js")
        self.assertIn("fundo-parado", js)
        self.assertIn("parado", js)
        # parado: nada de laço de desenho
        self.assertRegex(js, r"if\s*\(\s*parado\s*\|\|\s*modo\s*===\s*'off'\s*\)")

    def test_quadros_do_celular_so_no_celular(self):
        # os quadros "cel" são recortes em pé: numa tela deitada (computador no modo leve) ficariam borrados
        self.assertRegex(ler("js/fundo-cena.js"), r"function tipo\(\) \{ return celular \? 'cel' : 'pc'; \}")

    def test_fundo_cena_sem_innerHTML(self):
        self.assertNotIn("innerHTML", ler("js/fundo-cena.js"))

    def test_mouse_so_no_ponteiro_fino(self):
        self.assertIn("(pointer: fine)", ler("js/fundo-cena.js"))

    def test_fundo_cena_usa_as_contas_do_fundo(self):
        js = ler("js/fundo-cena.js")
        for f in ("trocaEm", "capituloEm", "faixaDoCapitulo", "progressoNoCapitulo", "quadroMaisPerto",
                  "ordemDeCarga", "zoomDaTroca", "pico"):
            self.assertIn("F." + f, js, f)
        self.assertIn("aria-hidden", js)

    def test_creditos_no_rodape(self):
        rodape = re.search(r"<footer\b.*?</footer>", self.html, re.S).group(0)
        self.assertIn("Mixkit", rodape)


class TestPaginaInicial(unittest.TestCase):
    """A página inicial (desde 2026-12-21): o layout do site anterior com as cores
    atuais (obsidiana e âmbar) e os 3 serviços: sites, atendimento 24h e automação."""

    @classmethod
    def setUpClass(cls):
        cls.html = ler("index.html")
        cls.p = analisar("index.html")

    def test_um_h1_e_slogan(self):
        self.assertEqual(len(self.p.todas("h1")), 1)
        self.assertIn("Upgrade Lab, seu laboratório de tecnologia.", self.p.texto_limpo)

    def test_compartilhamento(self):
        self.assertIn('<link rel="canonical" href="' + BASE + '">', self.html)
        self.assertNotIn('content="noindex"', self.html)
        self.assertTrue(_meta(self.p, "property", "og:image").startswith(BASE))

    def test_ordem_nova_das_secoes(self):
        # ordem combinada em 2026-12-22: Projetos sobe para depois de Serviços
        ids = re.findall(r'<section\b[^>]*\bid="([\w-]+)"', self.html)
        self.assertEqual(ids, ["inicio", "por-que", "servicos", "projetos", "metodo",
                               "assinatura", "sobre", "perguntas", "contato"])
        self.assertIn('class="projeto-proximo"', self.html)
        # o formulário tem as pílulas dos serviços
        self.assertEqual(self.html.count('name="servico"'), 4)
        self.assertIn("input[name=\"servico\"]:checked", (SITE / "js" / "main.js").read_text(encoding="utf-8"))

    def test_demo_atendimento(self):
        # chatbot clicável x agente de IA com a conversa pronta (aba Atendimento 24h)
        self.assertIn('class="sv-demo"', self.html)
        self.assertEqual(self.html.count('data-opcao='), 4)
        for resposta in ("Hoje tem pão de campanha, pão de grãos e focaccia, a partir das 7h.",
                         "Rua dos Ipês, 45. Abrimos de terça a domingo, das 7h às 19h.",
                         "Separo para amanhã cedo. Qual você prefere?",
                         "Certo! Um atendente vai continuar a conversa com você.",
                         "Tô com dor nas costas faz uma semana",
                         "O cliente escolhe no menu e recebe a resposta pronta",
                         "Entende a mensagem inteira e resolve de uma vez"):
            self.assertIn(resposta, self.p.texto_limpo + self.html, resposta)
        self.assertIn('<script src="js/sv-demo.js" defer></script>', self.html)
        js = (SITE / "js" / "sv-demo.js").read_text(encoding="utf-8")
        self.assertIn("prefers-reduced-motion", js)
        self.assertNotIn("innerHTML", js)

    def test_seis_niveis(self):
        """Serviços > Sites: cada nível tem opção, tela, barra e texto com o mesmo número (2026-12-24)."""
        self.assertIn("Um site para cada etapa do seu negócio.", self.html)
        self.assertIn("não pacotes fechados", self.html)
        self.assertEqual(re.findall(r'id="nv(\d)"[^>]* checked', self.html), ["1"])
        exemplos = ["servicos", "moveis", "moda", "barbearia", "catalogo", "oficina"]
        for n, exemplo in enumerate(exemplos, 1):
            for peca in (f'id="nv{n}"', f'class="nv-tela nv-tela--{n}"', f'for="nv{n}"', f'class="nv-info nv-info--{n}"'):
                self.assertEqual(self.html.count(peca), 1, peca)
            # computador e celular têm blocos próprios, com o mesmo botão e a mesma lista
            self.assertEqual(self.html.count(f'data-wa="nivel{n}"'), 2)
            info = re.search(rf'<article class="nv-info nv-info--{n}">.*?</article>', self.html, re.S).group(0)
            cel = re.findall(r'<article class="sv-banner" .*?</article>', self.html, re.S)[n - 1]
            for item in re.findall(r"</svg><span>(.*?)</span>", info):
                self.assertIn(item.lower(), cel.lower(), n)
            self.assertEqual(re.findall(r"<h4>(.*?)</h4>", info), re.findall(r"<h4>(.*?) <small>", cel), n)
            self.assertIn(re.search(r'nv-desc">(.*?)</p>', info).group(1), cel, n)
            self.assertIn(f'href="exemplos/{exemplo}/"', cel)
            self.assertIn(f'class="nv-ver" href="exemplos/{exemplo}/"', self.html)
            self.assertTrue((SITE / "exemplos" / exemplo / "index.html").is_file(), exemplo)
        for exemplo in ("moveis", "barbearia", "oficina"):
            self.assertIn(f'src="img/capturas/nivel-{exemplo}.webp"', self.html)
            self.assertTrue((SITE / "img" / "capturas" / f"nivel-{exemplo}.webp").is_file(), exemplo)
        self.assertEqual(self.html.count("· site fictício"), 12)  # 6 no computador e 6 no celular
        self.assertIn('<script src="js/niveis.js" defer></script>', self.html)

    def test_servicos_em_abas(self):
        # as 3 soluções, uma por vez; sem JS as abas ficam escondidas e os painéis empilhados
        self.assertIn('class="sv-abas" role="tablist"', self.html)
        self.assertIn('aria-label="Escolha a solução" hidden>', self.html)
        for i in ("sites", "atendimento", "automacao"):
            self.assertIn(f'id="{i}" role="tabpanel"', self.html, i)
            self.assertIn(f'aria-controls="{i}"', self.html, i)
        self.assertNotIn('role="tabpanel" hidden', self.html)
        # Prumo, Vellora e Ondalta aparecem em vídeo, com os efeitos delas
        for exemplo in ("prumo", "vellora", "ondalta"):
            self.assertIn(f'poster="img/capturas/{exemplo}-poster.webp"><source src="img/capturas/{exemplo}.mp4"', self.html, exemplo)
            for arquivo in (f"{exemplo}.mp4", f"{exemplo}-poster.webp"):
                self.assertTrue((SITE / "img" / "capturas" / arquivo).is_file(), arquivo)
        self.assertIn('class="sv-escolha sv-escolha--dois"', self.html)
        self.assertEqual(self.html.count('class="sv-auto-painel"'), 8)
        self.assertIn('class="sv-tarefas" role="tablist"', self.html)
        self.assertIn('<script src="js/servicos-abas.js" defer></script>', self.html)
        js = (SITE / "js" / "servicos-abas.js").read_text(encoding="utf-8")
        self.assertIn("prefers-reduced-motion", js)
        self.assertNotIn("innerHTML", js)

    def test_tres_servicos(self):
        texto = self.p.texto_limpo
        for termo in ("Sites", "Atendimento 24h no WhatsApp", "Chatbot", "Agente de IA", "Automação",
                      "adesão + mensalidade", "orçamento por problema"):
            self.assertIn(termo, texto, termo)
        for chave in ("servicos", "atendimento", "automacao", "valores", "contato"):
            self.assertIn(f'data-wa="{chave}"', self.html, chave)

    def test_cores_atuais(self):
        css = ler("css/cores-atuais.css").lower()
        for cor in ("#0e1113", "#181c20", "#e5a93c", "#f3f4f6"):
            self.assertIn(cor, css, cor)
        self.assertIn("../fonts/space-grotesk-variavel.woff2", css)
        self.assertNotIn("#315ef7", self.html.lower() + css)

    def test_sem_preco_e_regras_de_texto(self):
        self.assertNotIn("R$", self.html)
        # Brasília só no nome da universidade: a cidade não pode parecer limite de atendimento
        self.assertIn("Universidade Católica de Brasília (UCB)", self.p.texto_limpo)
        baixo = self.p.texto_limpo.lower().replace("universidade católica de brasília", "")
        for palavra in ("formado", "semestre", "bike", "brasília"):
            self.assertNotIn(palavra, baixo, palavra)
        for i in [m.start() for m in re.finditer("até 10 dias corridos", baixo)]:
            self.assertIn("pode variar", baixo[i:i + 200])

    def test_celular_com_a_conversa(self):
        # o celular do topo mostra o atendimento: conversa inteira no HTML (sem JS ela aparece toda)
        self.assertIn('class="ms ms--zap"', self.html)
        self.assertEqual(self.html.count('class="zap__msg'), 4)
        self.assertIn('src="js/topo-conversa.js"', self.html)
        self.assertLess(self.html.index('src="js/movimento.js"'), self.html.index('src="js/topo-conversa.js"'))
        js = ler("js/topo-conversa.js")
        self.assertIn("movimento-ligado", js)  # só anima quando o movimento está ligado (respeita "reduzir movimento")
        self.assertNotIn("innerHTML", js)
        self.assertIn("visibilitychange", js)
        # a Talude tem conteúdo abaixo do topo, para rolar na tela do computador
        for parte in ("talude__projetos", "talude__sobre", "talude__contato"):
            self.assertIn(parte, self.html, parte)

    def test_caminhos_da_raiz(self):
        self.assertNotIn("../", self.html)
        # os rascunhos continuam guardados, mas sem link para o cliente
        self.assertNotIn('href="prototipos/"', self.html)

    def test_telas_do_topo_sem_clique(self):
        # pedido do Marlon em 2026-12-22: o clique quebrava a imersão; os exemplos abrem em Serviços
        for tela in ("computador", "navegador", "celular"):
            self.assertIn(f'<div class="tela tela--{tela}"', self.html)
        self.assertNotIn('<a class="tela ', self.html)
        # a Talude (arquitetura) saiu da vitrine em 2026-12-24: fica só na tela do topo
        for exemplo in ("servicos", "moveis", "catalogo", "barbearia", "moda", "oficina"):
            self.assertIn(f'href="exemplos/{exemplo}/"', self.html)

    def test_barbearia_cobre_a_tela_quando_a_barra_do_celular_some(self):
        # 2026-12-25: com svh sobrava uma faixa lisa embaixo da cadeira ao rolar no celular
        css = (SITE / "exemplos" / "barbearia" / "estilo.css").read_text(encoding="utf-8")
        palco = re.search(r"html\.gira \.giro__palco \{(.*?)\}", css).group(1)
        self.assertIn("height: calc(100lvh", palco)
        self.assertIn("--barra: calc(100lvh - 100svh)", css)

    def test_faixa_em_calibracao(self):
        faixa = re.search(r'<aside class="calibracao".*?</aside>', self.html, re.S).group(0)
        self.assertEqual(re.findall(r"<li>(.*?)</li>", faixa),
                         ["Aplicativos de gestão", "Aplicativos de venda", "Análise de dados"])
        self.assertIn("Ainda não estão à venda.", faixa)
        self.assertNotIn("<a ", faixa)

    def test_duvidas(self):
        perguntas = re.findall(r"<summary>(.*?)</summary>", self.html)
        self.assertEqual(len(perguntas), 11)
        self.assertEqual(perguntas[:3], ["Quanto custa?", "Pode ter custo extra de IA ou WhatsApp?", "Tem fidelidade?"])
        # decidido em 2026-12-22: uso até um volume combinado; nada a mais sem o sim do cliente
        self.assertIn("nada é cobrado a mais sem o seu sim.", self.p.texto_limpo)
        # decidido em 2026-12-22: domínio do cliente desde o começo; o site, depois de 12 meses
        self.assertIn("O domínio fica no seu nome desde o começo. Depois dos 12 meses, se você quiser sair, "
                      "leva também o site.", self.p.texto_limpo)

    def test_quem_faz(self):
        texto = self.p.texto_limpo
        for frase in ("Já estive do outro lado do balcão.", "estudo Ciência de Dados",
                      "primeiro entendemos o problema, depois desenvolvemos a solução. Um upgrade de cada vez."):
            self.assertIn(frase, texto, frase)

    def test_como_contratar_por_escolha(self):
        sec = self.html.split("SEÇÃO: ASSINATURA", 1)[1].split("FIM: ASSINATURA", 1)[0]
        paineis = re.findall(r'<article class="pg__painel" id="pg-(\w+)".*?</article>', sec, re.S)
        self.assertEqual(paineis, ["site", "atendimento", "automacao"])
        for p in paineis:
            self.assertIn(f'aria-controls="pg-{p}"', sec)
        site, atendimento, automacao = sec.split('<article class="pg__painel"')[1:]
        # o contrato de 12 meses vale para site e atendimento (decidido em 2026-12-22)
        for painel in (site, atendimento):
            for termo in ("adesão + mensalidade", "12 meses", "mês a mês", "rescisão", "Incluído todo mês"):
                self.assertIn(termo, painel, termo)
            self.assertEqual(painel.count('class="pg__mes" '), 12)
            self.assertIn("A mensalidade só começa quando o serviço entra no ar.", painel)
        self.assertIn("Uso do WhatsApp e da IA até o volume combinado", atendimento)
        # decidido em 2026-12-23: só o atendimento tem 30 dias de teste
        self.assertIn("30 dias para testar", atendimento)
        self.assertNotIn("30 dias para testar", site)
        self.assertIn("são de teste", ler("termos.html"))
        self.assertNotIn('class="pg__mes', automacao)
        for termo in ("orçamento por problema", "Paga um valor único", "Sem mensalidade", "Exemplos do que dá para automatizar"):
            self.assertIn(termo, automacao, termo)
        self.assertNotIn("R$", sec)
        self.assertEqual(sec.count("data-wa="), 1)
        self.assertRegex(sec, r'(?s)class="passo".*data-wa="valores"[^>]*>Quero saber os valores')

    def test_metodo_lab_em_5_etapas(self):
        sec = self.html.split("SEÇÃO: METODO", 1)[1].split("FIM: METODO", 1)[0]
        self.assertIn('id="metodo"', sec)
        self.assertIn("Método LAB</h2>", sec)
        etapas = re.findall(r'<li class="ml__etapa" data-etapa="\d">.*?<h3>(.*?)</h3><p>.+?</p><p class="ml__recebe"><b>Você recebe</b> .+?</p>',
                            sec, re.S)
        self.assertEqual(etapas, ["Diagnóstico", "Proposta", "Desenvolvimento",
                                  "Testes e lançamento", "Evolução contínua"])
        self.assertIn("Nada vai ao ar sem o seu sim.", sec)
        self.assertEqual(sec.count("ml__selo"), 1)
        self.assertIn("site, atendimento ou automação", sec)
        self.assertNotIn("data-wa", sec)  # o convite fica só no fim de Como contratar
        self.assertNotIn("como-funciona", self.html)
        js = ler("js/metodo-lab.js")
        self.assertIn("movimento-ligado", js)
        self.assertNotIn("innerHTML", js)

    def test_resposta_sobre_os_dados(self):
        self.assertNotIn("não repassamos para ninguém", self.p.texto_limpo)
        self.assertIn("Eles passam apenas pelas ferramentas necessárias para isso, como o WhatsApp, "
                      "e nunca são vendidos.", self.p.texto_limpo)


class TestCidade3D(unittest.TestCase):
    """A cidade 3D com o carro (foi a página inicial em dez/2026) fica em protótipos."""

    @classmethod
    def setUpClass(cls):
        cls.html = ler("prototipos/cidade/index.html")

    def test_three_local(self):
        self.assertIn('src="../../js/vendor/three.min.js"', self.html)

    def test_modo_dirigir(self):
        for termo in ("data-play", "Sair e rolar", 'data-k="gas"', "Como dirigir", "61981788041"):
            self.assertIn(termo, self.html, termo)

    def test_caminhos_da_pasta(self):
        for termo in ('"../../fonts/pixelify-sans-700.woff2"', 'href="../../privacidade.html"'):
            self.assertIn(termo, self.html, termo)
        self.assertNotRegex(self.html, r"""["'(`](img|fonts|js)/""")


class TestPrototipos(unittest.TestCase):
    """Toda versão feita fica guardada em site/prototipos/, fora do Google."""

    VERSOES = ["fundo-video", "laboratorio-ambar", "laboratorio-azul", "laboratorio-grafite", "cidade", "laboratorio-3d", "fliperama", "rpg", "site-anterior"]

    def test_cada_versao_guardada(self):
        indice = ler("prototipos/index.html")
        self.assertIn('name="robots" content="noindex"', indice)
        for nome in self.VERSOES:
            pagina = f"prototipos/{nome}/index.html"
            self.assertTrue((SITE / pagina).is_file(), pagina)
            self.assertIn('name="robots" content="noindex"', ler(pagina), nome)
            self.assertIn(f'href="{nome}/"', indice, nome)

    def test_imagens_dos_jogos_existem(self):
        for nome in self.VERSOES:
            pasta = SITE / "prototipos" / nome
            for ref in set(re.findall(r"(?:\.\./)+img/[\w/-]+\.webp", ler(f"prototipos/{nome}/index.html"))):
                self.assertTrue((pasta / ref).resolve().is_file(), f"{nome}: {ref}")

    def test_site_anterior_guardado(self):
        self.assertTrue((SITE / ANTERIOR).is_file())


if __name__ == "__main__":
    unittest.main()
