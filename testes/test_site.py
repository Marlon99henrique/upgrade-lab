"""Testes automáticos do site.

Rodar da raiz do projeto:  python -m unittest discover -s testes -v

Cada classe confere uma parte do site. Se um teste falhar, a mensagem
explica o que está errado.
"""
import json
import re
import struct
import unittest
import xml.etree.ElementTree as ET
from html.parser import HTMLParser
from pathlib import Path

RAIZ = Path(__file__).resolve().parent.parent
SITE = RAIZ / "site"


def ler(caminho_relativo):
    """Lê um arquivo dentro de site/ como texto."""
    return (SITE / caminho_relativo).read_text(encoding="utf-8")


class Pagina(HTMLParser):
    """Lê um HTML e guarda as tags, o texto e os comentários."""

    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.tags = []          # lista de (tag, dict de atributos)
        self.texto = ""         # todo o texto visível junto
        self.comentarios = []
        self._pilha_ignorar = 0

    def handle_starttag(self, tag, attrs):
        self.tags.append((tag, dict(attrs)))
        if tag in ("script", "style"):
            self._pilha_ignorar += 1

    def handle_endtag(self, tag):
        if tag in ("script", "style") and self._pilha_ignorar:
            self._pilha_ignorar -= 1

    def handle_data(self, data):
        if not self._pilha_ignorar:
            self.texto += data

    def handle_comment(self, data):
        self.comentarios.append(data)

    @property
    def texto_limpo(self):
        """Texto com espaços e quebras de linha juntados num espaço só."""
        return " ".join(self.texto.split())

    def todas(self, tag):
        return [a for t, a in self.tags if t == tag]


def analisar(caminho_relativo):
    pagina = Pagina()
    pagina.feed(ler(caminho_relativo))
    return pagina


# ---------------------------------------------------------------- Task 1
class TestCoresEFontes(unittest.TestCase):
    CORES = {
        "--cor-azul-noite": "#0b1b33",
        "--cor-laranja": "#ff8a2b",
        "--cor-verde": "#2ed3a0",
        "--cor-fundo": "#f7f8fb",
        "--cor-texto": "#1a2233",
        "--cor-cinza": "#55607a",
        "--cor-whatsapp": "#25d366",
    }
    FONTES = {"sora-600.woff2", "sora-700.woff2", "inter-400.woff2", "inter-600.woff2"}

    def test_cores_exatas(self):
        css = ler("css/cores-e-fontes.css").lower()
        for nome, valor in self.CORES.items():
            achado = re.search(re.escape(nome) + r"\s*:\s*(#[0-9a-f]{6})", css)
            self.assertIsNotNone(achado, f"variável {nome} não encontrada")
            self.assertEqual(achado.group(1), valor, nome)

    def test_fontes_locais_existem(self):
        css = ler("css/cores-e-fontes.css")
        blocos = re.findall(r"@font-face\s*{([^}]*)}", css)
        self.assertEqual(len(blocos), 4)
        usadas = set()
        for bloco in blocos:
            self.assertRegex(bloco, r"font-display\s*:\s*swap")
            for url in re.findall(r"url\(['\"]?([^'\")]+)['\"]?\)", bloco):
                arquivo = (SITE / "css" / url).resolve()
                self.assertTrue(arquivo.is_file(), f"fonte não existe: {url}")
                self.assertEqual(arquivo.parent, (SITE / "fonts").resolve())
                usadas.add(arquivo.name)
        self.assertEqual(usadas, self.FONTES)


# ---------------------------------------------------------------- Task 3
class TestIndexBase(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.html = ler("index.html")
        cls.p = analisar("index.html")

    def meta(self, **filtro):
        for a in self.p.todas("meta"):
            if all(a.get(k) == v for k, v in filtro.items()):
                return a.get("content", "")
        return None

    def test_lang(self):
        self.assertEqual(self.p.todas("html")[0].get("lang"), "pt-BR")

    def test_um_h1(self):
        self.assertEqual(len(self.p.todas("h1")), 1)

    def test_head_seo(self):
        titulo = re.search(r"<title>(.*?)</title>", self.html, re.S).group(1)
        self.assertIn("automações", titulo)
        self.assertIn("Brasília", self.meta(name="description"))
        for prop in ("og:title", "og:description", "og:url"):
            self.assertTrue(self.meta(property=prop), prop)
        self.assertTrue(self.meta(property="og:image").endswith("og-image.png"))
        self.assertTrue(self.meta(name="twitter:card"))
        self.assertTrue(self.meta(name="viewport"))
        canon = [a for a in self.p.todas("link") if a.get("rel") == "canonical"]
        self.assertEqual(canon[0]["href"], "https://upgradelabdf.com.br/")

    def test_jsonld(self):
        bruto = re.search(
            r'<script type="application/ld\+json">(.*?)</script>', self.html, re.S
        ).group(1)
        dados = json.loads(bruto)
        self.assertEqual(dados["@type"], "ProfessionalService")
        self.assertEqual(dados["name"], "Upgrade Lab")
        self.assertIn("Brasília", json.dumps(dados["areaServed"], ensure_ascii=False))
        self.assertIn("url", dados)
        self.assertIn("telephone", dados)

    def test_slogan(self):
        self.assertIn("Testado, validado, melhorado.", self.p.texto_limpo)

    def test_links_whatsapp_tem_reserva(self):
        links = [a for a in self.p.todas("a") if "data-wa" in a]
        self.assertTrue(links)
        for a in links:
            self.assertTrue(a.get("href", "").startswith("https://wa.me/55"), a)
            self.assertEqual(a.get("target"), "_blank", a)
            self.assertIn("noopener", a.get("rel", ""), a)
        chaves = {a["data-wa"] for a in links}
        self.assertIn("flutuante", chaves)
        self.assertIn("hero", chaves)

    def test_scripts_classicos(self):
        scripts = [a for a in self.p.todas("script") if "src" in a]
        self.assertFalse([a for a in self.p.todas("script") if a.get("type") == "module"])
        self.assertEqual(
            [a["src"] for a in scripts], ["js/config.js", "js/whatsapp.js", "js/main.js"]
        )
        for a in scripts:
            self.assertIn("defer", a)

    def test_marcadores_de_secao(self):
        for pos, nome in [(m.start(), m.group(1)) for m in
                          re.finditer(r"<!-- ===== SEÇÃO: ([\w-]+) ===== -->", self.html)]:
            fim = self.html.find(f"<!-- ===== FIM: {nome} ===== -->", pos)
            self.assertGreater(fim, pos, f"falta o FIM da seção {nome}")
        self.assertIn("SEÇÃO: TOPO", self.html)
        self.assertIn("SEÇÃO: INICIO", self.html)

    def test_sem_google_fonts(self):
        for pagina in SITE.glob("*.html"):
            self.assertNotIn("fonts.googleapis", pagina.read_text(encoding="utf-8"))


class Trecho(HTMLParser):
    """Pega só o pedaço do HTML dentro do elemento com um certo id."""

    VAZIAS = {"area", "base", "br", "col", "embed", "hr", "img", "input",
              "link", "meta", "source", "track", "wbr"}

    def __init__(self, id_alvo):
        super().__init__(convert_charrefs=True)
        self.id_alvo = id_alvo
        self.nivel = 0
        self.tags = []
        self.texto = ""

    def handle_starttag(self, tag, attrs):
        a = dict(attrs)
        if self.nivel == 0 and a.get("id") == self.id_alvo:
            self.nivel = 1
            self.tags.append((tag, a))
            return
        if self.nivel:
            self.tags.append((tag, a))
            if tag not in self.VAZIAS:
                self.nivel += 1

    def handle_endtag(self, tag):
        if self.nivel and tag not in self.VAZIAS:
            self.nivel -= 1

    def handle_data(self, data):
        if self.nivel:
            self.texto += data

    @property
    def texto_limpo(self):
        return " ".join(self.texto.split())

    def todas(self, tag):
        return [a for t, a in self.tags if t == tag]

    def com_classe(self, classe):
        return [a for t, a in self.tags if classe in a.get("class", "").split()]


def trecho(id_alvo, pagina="index.html"):
    t = Trecho(id_alvo)
    t.feed(ler(pagina))
    return t


def arquivos_do_site():
    """Todos os HTML e JS publicados."""
    return list(SITE.rglob("*.html")) + list((SITE / "js").glob("*.js"))


# ---------------------------------------------------------------- Task 4
class TestConteudo(unittest.TestCase):
    def test_ids_secoes(self):
        html = ler("index.html")
        for id_ in ("servicos", "como-funciona", "sobre", "perguntas"):
            self.assertIn(f'id="{id_}"', html)
            self.assertIn(f"<!-- ===== SEÇÃO: {id_.upper().replace('-', '_')} ===== -->", html)

    def test_servicos(self):
        s = trecho("servicos")
        self.assertEqual(len(s.com_classe("cartao")), 3)
        chaves = [a["data-wa"] for a in s.todas("a") if "data-wa" in a]
        for chave in ("sites", "automacoes", "whatsappIA"):
            self.assertIn(chave, chaves)

    def test_como_funciona(self):
        """Uma aba por serviço, cada uma com os 4 passos do método."""
        s = trecho("como-funciona")
        self.assertEqual(len(s.todas("ol")), 3)
        self.assertEqual(len(s.todas("li")), 12)
        self.assertIn("10 dias", trecho("como-site").texto_limpo)

    def test_perguntas(self):
        s = trecho("perguntas")
        self.assertEqual(len(s.todas("details")), 9)
        perguntas = re.findall(r"<summary[^>]*>(.*?)</summary>",
                               ler("index.html"), re.S)
        esperado = ["Quanto custa", "Quanto tempo", "entender de tecnologia",
                    "fora de Brasília", "automatizar", "oficial",
                    "trocar meu número", "fidelidade", "dados"]
        self.assertEqual(len(perguntas), 9)
        for pergunta, trecho_esperado in zip(perguntas, esperado):
            self.assertIn(trecho_esperado, pergunta)
        texto = s.texto_limpo
        # só o atendente é mensal (decisão do Marlon em 2026-12-07)
        self.assertIn("O atendente de IA é mensal", texto)
        self.assertNotIn("É mensal, sem fidelidade", texto)
        self.assertIn('href="privacidade.html"', ler("index.html")[ler("index.html").index('id="perguntas"'):])

    def test_sem_preco(self):
        # O iFood pode aparecer: o Marlon pediu para citar que trabalha lá (2026-12-07)
        proibidos = ["r$", "adesão", "a partir de", "chatbot", "landing page"]
        for arquivo in arquivos_do_site():
            texto = arquivo.read_text(encoding="utf-8").lower()
            for palavra in proibidos:
                self.assertNotIn(palavra, texto, f"{palavra!r} em {arquivo.name}")

    def test_sobre_tem_foto_com_alt(self):
        s = trecho("sobre")
        self.assertTrue(s.texto_limpo, "a seção sobre está vazia")
        fotos = [a for a in s.todas("img") if a.get("src") == "img/foto.webp"]
        self.assertEqual(len(fotos), 1)
        self.assertIn("Marlon", fotos[0].get("alt", ""))
        self.assertIn("Sou Marlon", s.texto_limpo)
        self.assertIn("iFood", s.texto_limpo)
        self.assertNotIn("bike", s.texto_limpo)
        foto = SITE / "img" / "foto.webp"
        self.assertEqual(foto.read_bytes()[8:12], b"WEBP")
        self.assertLess(foto.stat().st_size, 80_000, "foto pesada demais para o celular")


# ---------------------------------------------------------------- Task 5
class TestDemoEPortfolio(unittest.TestCase):
    def test_demo_rotulo(self):
        self.assertIn("Exemplo de conversa", trecho("demonstracao").texto_limpo)

    def test_demo_mensagens_no_html(self):
        s = trecho("demonstracao")
        self.assertEqual(len(s.com_classe("demo-chat")), 1)
        msgs = [a.get("class", "") for t, a in s.tags if t == "li" and "msg" in a.get("class", "").split()]
        self.assertGreaterEqual(len(msgs), 6)
        lados = ["msg--cliente" in c.split() for c in msgs]
        self.assertTrue(lados[0], "a conversa começa pelo cliente")
        for i in range(1, len(lados)):
            self.assertNotEqual(lados[i], lados[i - 1], "cliente e robô devem alternar")
        self.assertIn("pintura", s.texto_limpo.lower())
        # O botão fica no painel do WhatsApp, logo abaixo das conversas.
        botoes = [a for a in trecho("painel-whatsapp").todas("a") if a.get("data-wa") == "demo"]
        self.assertEqual(len(botoes), 1)
        self.assertIn("data-demo-botao", botoes[0])

    def test_projetos_escondido(self):
        """A seção Projetos começa escondida e só aparece com o primeiro projeto no ar."""
        s = trecho("projetos")
        self.assertIn("hidden", s.tags[0][1], "a seção projetos deve começar escondida")
        self.assertIn("Projetos entregues", s.texto_limpo)
        html = ler("index.html")
        self.assertIn("<!-- ===== SEÇÃO: PROJETOS ===== -->", html)
        self.assertNotIn('id="resultados"', html)
        # nada de números inventados: o bloco de antes e depois só entra com dados reais
        self.assertEqual(len(s.com_classe("case__numeros")), 0)
        self.assertIsNone(re.search(r"\d\s*%|\+\s*\d", s.texto), "nada de números inventados")

    def test_cartao_do_projeto(self):
        """Por enquanto o projeto é o portfólio do Marlon; amanhã entra a Reforlar."""
        s = trecho("projetos")
        self.assertEqual(len(s.com_classe("case")), 1)
        self.assertEqual(len(s.com_classe("case__servicos")), 1)
        imagens = [a for a in s.todas("img") if "case__imagem" in a.get("class", "")]
        self.assertEqual(len(imagens), 1)
        self.assertTrue(imagens[0].get("alt", "").strip())
        self.assertTrue((SITE / imagens[0]["src"]).exists())
        links = [a for a in s.todas("a") if a.get("href", "").startswith("https://")]
        self.assertEqual(len(links), 1, "o cartão precisa do botão para ver o site no ar")
        self.assertEqual(links[0].get("rel"), "noopener")
        self.assertNotIn("[AGUARDANDO]", s.texto_limpo)

    def test_link_do_menu_some_junto_com_a_secao(self):
        links = [a for a in analisar("index.html").todas("a") if a.get("href") == "#projetos"]
        self.assertEqual(len(links), 1)
        self.assertIn("data-link-projetos", links[0])
        js = ler("js/main.js")
        self.assertIn("getElementById('projetos')", js)
        self.assertIn("data-link-projetos", js)


# ---------------------------------------------------------------- Task 6
class TestContatoELegais(unittest.TestCase):
    def test_form_labels(self):
        f = trecho("form-contato")
        forms = f.todas("form")
        self.assertEqual(len(forms), 1)
        self.assertNotIn("action", forms[0])
        self.assertNotEqual(forms[0].get("method", "").lower(), "post")
        campos = f.todas("input") + f.todas("textarea")
        rotulos = {a.get("for") for a in f.todas("label")}
        ids = {a.get("id") for a in campos}
        self.assertEqual(ids, {"campo-nome", "campo-negocio", "campo-precisa"})
        for campo in campos:
            self.assertIn(campo["id"], rotulos, f"campo sem label: {campo['id']}")
        por_id = {a["id"]: a for a in campos}
        self.assertIn("required", por_id["campo-nome"])
        self.assertIn("required", por_id["campo-negocio"])
        self.assertNotIn("required", por_id["campo-precisa"])
        texto = trecho("contato").texto_limpo
        self.assertIn("Qual é a sua empresa?", texto)
        self.assertIn("O que está tomando o seu tempo?", texto)
        self.assertNotIn("loja de celular", ler("index.html"))
        erro = f.com_classe("form-erro")
        self.assertEqual(len(erro), 1)
        self.assertEqual(erro[0].get("aria-live"), "polite")

    def test_contato_tem_botao_final(self):
        s = trecho("contato")
        self.assertIn("final", [a.get("data-wa") for a in s.todas("a")])

    def test_rodape(self):
        r = trecho("rodape")
        hrefs = [a.get("href") for a in r.todas("a")]
        self.assertIn("privacidade.html", hrefs)
        self.assertIn("termos.html", hrefs)
        for texto in ("Testado, validado, melhorado.", "Brasília-DF"):
            self.assertIn(texto, r.texto_limpo)
        # E-mail e Instagram só entram quando existirem (o Marlon ainda não tem)
        for h in hrefs:
            self.assertNotIn("[", h or "", f"link com espaço vazio: {h}")
        self.assertTrue([a for a in r.todas("span") if "data-ano" in a])

    def test_paginas_legais(self):
        for nome in ("privacidade.html", "termos.html"):
            p = analisar(nome)
            self.assertEqual(p.todas("html")[0].get("lang"), "pt-BR", nome)
            self.assertEqual(len(p.todas("h1")), 1, nome)
            css = [a.get("href") for a in p.todas("link") if a.get("rel") == "stylesheet"]
            self.assertEqual(css, ["css/cores-e-fontes.css", "css/estilo.css"], nome)
            self.assertIn("index.html", [a.get("href") for a in p.todas("a")], nome)
        texto = analisar("privacidade.html").texto_limpo
        for trecho_ in ("LGPD", "Quem é o responsável", "Os seus direitos"):
            self.assertIn(trecho_, texto)
        self.assertIn("só abre o WhatsApp", texto)

    def test_links_externos_seguros(self):
        for pagina in SITE.glob("*.html"):
            for a in analisar(pagina.name).todas("a"):
                if a.get("target") == "_blank":
                    self.assertIn("noopener", a.get("rel", ""), f"{pagina.name}: {a}")


# ---------------------------------------------------------------- Task 7
def tamanho_png(caminho):
    """Largura e altura de um PNG, lidas do cabeçalho do arquivo."""
    with open(caminho, "rb") as f:
        cabecalho = f.read(24)
    assert cabecalho[:8] == bytes.fromhex("89504e470d0a1a0a"), "não é PNG"
    return struct.unpack(">II", cabecalho[16:24])


class TestArquivos(unittest.TestCase):
    def test_referencias_locais_existem(self):
        externos = ("http:", "https:", "#", "mailto:", "tel:")
        for pagina in SITE.glob("*.html"):
            for _, a in analisar(pagina.name).tags:
                for attr in ("href", "src"):
                    valor = a.get(attr)
                    if not valor or valor.startswith(externos):
                        continue
                    alvo = SITE / valor.split("#")[0].split("?")[0]
                    self.assertTrue(alvo.is_file(), f"{pagina.name}: {valor} não existe")
        for css in (SITE / "css").glob("*.css"):
            for url in re.findall(r"url\(['\"]?([^'\")]+)['\"]?\)", css.read_text(encoding="utf-8")):
                if url.startswith(("data:", "http")):
                    continue
                self.assertTrue((css.parent / url).resolve().is_file(), f"{css.name}: {url}")

    def test_imagens_com_alt(self):
        for pagina in SITE.glob("*.html"):
            for img in analisar(pagina.name).todas("img"):
                self.assertIn("alt", img, f"{pagina.name}: {img}")

    def test_og_image(self):
        self.assertEqual(tamanho_png(SITE / "img" / "og-image.png"), (1200, 630))
        self.assertEqual(tamanho_png(SITE / "img" / "apple-touch-icon.png"), (180, 180))

    def test_logo_e_favicon(self):
        for nome in ("logo.svg", "favicon.svg"):
            raiz = ET.parse(SITE / "img" / nome).getroot()
            self.assertTrue(raiz.tag.endswith("svg"), nome)

    def test_robots_sitemap(self):
        self.assertIn("Sitemap: https://upgradelabdf.com.br/sitemap.xml", ler("robots.txt"))
        raiz = ET.parse(SITE / "sitemap.xml").getroot()
        ns = {"s": "http://www.sitemaps.org/schemas/sitemap/0.9"}
        urls = {u.text for u in raiz.findall("s:url/s:loc", ns)}
        self.assertEqual(urls, {
            "https://upgradelabdf.com.br/",
            "https://upgradelabdf.com.br/privacidade.html",
            "https://upgradelabdf.com.br/termos.html",
        })


# ---------------------------------------------------------------- Task 8
class TestLeiame(unittest.TestCase):
    def test_leiame(self):
        texto = (RAIZ / "LEIAME.md").read_text(encoding="utf-8")
        for secao in ("## Como ver o site no seu computador",
                      "## Como publicar no GitHub Pages",
                      "## Como ligar o domínio",
                      "## Como reaproveitar para um cliente",
                      "## O que ainda falta preencher"):
            self.assertIn(secao, texto)
        falta = texto.split("## O que ainda falta preencher", 1)[1]
        for item in ("E-mail", "Instagram", "CNPJ", "inteligência artificial"):
            self.assertIn(item, falta)

    def test_site_sem_espacos_vazios(self):
        """Nada de [EMAIL], [INSTAGRAM] etc. aparecendo para o visitante."""
        for pagina in ("index.html", "privacidade.html", "termos.html"):
            texto = analisar(pagina).texto_limpo
            for marcador in ("[EMAIL]", "[INSTAGRAM]", "[NOME", "[FORNECEDOR", "[A CONFIRMAR]", "[NUMERO]"):
                self.assertNotIn(marcador, texto, f"{marcador} visível em {pagina}")
        self.assertNotIn("[EMAIL]", ler("index.html"), "ficha do Google com e-mail vazio")
        privacidade = analisar("privacidade.html").texto_limpo
        self.assertIn("GitHub", privacidade)
        self.assertNotIn("Cloudflare", privacidade)


# ---------------------------------------------------------------- Revisão final
class TestSemJavaScript(unittest.TestCase):
    """O site precisa continuar usável se o JavaScript falhar."""

    def test_topo_nao_fica_fixo_sem_js_no_celular(self):
        css = ler("css/estilo.css")
        self.assertRegex(css, r"\.sem-js \.topo\s*{[^}]*position:\s*(static|absolute)")
        self.assertRegex(css, r"\.sem-js \.topo__linha\s*{[^}]*flex-wrap:\s*wrap")

    def test_formulario_escondido_sem_js(self):
        self.assertRegex(ler("css/estilo.css"), r"\.sem-js \.formulario\s*{[^}]*display:\s*none")

    def test_sem_js_so_sai_depois_de_tudo_iniciar(self):
        js = ler("js/main.js")
        corpo = js[js.index("function iniciar()"):]
        corpo = corpo[:corpo.index(chr(10) + "}" + chr(10))]
        self.assertGreater(corpo.index("remove('sem-js')"), corpo.index("preencherAno"),
                           "a classe sem-js deve sair só no fim do iniciar()")
        self.assertIn("try", corpo, "cada parte deve rodar protegida (try/catch)")


# ---------------------------------------------------------------- Painéis dos serviços
class TestPaineis(unittest.TestCase):
    """Clicar num cartão de serviço abre um painel no meio da tela."""

    PAINEIS = {"painel-sites": "sites", "painel-automacoes": "automacoes", "painel-whatsapp": "demo"}

    def test_tres_paineis(self):
        dialogos = analisar("index.html").todas("dialog")
        self.assertEqual({d.get("id") for d in dialogos}, set(self.PAINEIS))
        for d in dialogos:
            self.assertIn("painel", d.get("class", "").split())

    def test_cada_cartao_abre_um_painel(self):
        s = trecho("servicos")
        botoes = [a for a in s.todas("button") if "data-painel" in a]
        self.assertEqual(len(botoes), 3)
        self.assertEqual({b.get("aria-controls") for b in botoes}, set(self.PAINEIS))
        for b in botoes:
            self.assertEqual(b.get("aria-haspopup"), "dialog")
            self.assertEqual(b.get("type"), "button")

    def test_painel_tem_titulo_fechar_e_botao_whatsapp(self):
        for id_, chave in self.PAINEIS.items():
            p = trecho(id_)
            titulo = p.tags[0][1].get("aria-labelledby")
            self.assertTrue(titulo and [a for a in p.todas("h2") if a.get("id") == titulo], id_)
            fechar = [a for a in p.todas("button") if "data-fechar" in a]
            self.assertEqual(len(fechar), 1, id_)
            self.assertEqual(fechar[0].get("aria-label"), "Fechar")
            chaves = [a["data-wa"] for a in p.todas("a") if "data-wa" in a]
            self.assertEqual(chaves, [chave], id_)

    def test_conteudo_dos_paineis(self):
        sites = trecho("painel-sites").texto_limpo
        self.assertIn("10 dias", sites)
        self.assertIn("exemplo do que eu entrego", sites)
        auto = trecho("painel-automacoes").texto_limpo
        for palavra in ("PDF", "planilha", "boletos", "testo"):
            self.assertIn(palavra, auto)
        zap = trecho("painel-whatsapp")
        self.assertEqual(len(zap.com_classe("conversa-perdida")), 1)
        self.assertEqual(len(zap.com_classe("demo-chat")), 1)
        self.assertIn("demonstracao", [a.get("id") for _, a in zap.tags])

    def test_secoes_antigas_sairam(self):
        html = ler("index.html")
        self.assertNotIn('id="problema"', html)
        self.assertNotIn("SEÇÃO: DEMONSTRACAO", html)
        self.assertNotIn('href="#demonstracao"', html)

    def test_sem_marketing(self):
        """O marketing digital saiu: o foco é site, atendente de IA e automações."""
        for pagina in ("index.html", "privacidade.html", "termos.html"):
            texto = analisar(pagina).texto_limpo.lower()
            for palavra in ("anúncio", "marketing"):
                self.assertNotIn(palavra, texto, f"{pagina} ainda fala de {palavra}")
        self.assertIn("Tecnologia para pequenas e médias empresas", trecho("inicio").texto_limpo)
        # "pequenas e médias empresas" é como muita gente pesquisa no Google
        titulo = re.search(r"<title>(.*?)</title>", ler("index.html"), re.S).group(1)
        self.assertIn("pequenas e médias empresas", titulo)
        self.assertIn("pequenas e médias empresas", trecho("como-funciona").texto_limpo.lower())
        index = analisar("index.html").texto_limpo
        self.assertIn("Automações sob medida", index)
        self.assertIn("Que tipo de tarefa dá para automatizar?", index)

    def test_degraus_sobem_em_sequencia(self):
        """Cada degrau aparece depois que o anterior "deu certo" (✓), uma vez só,
        e só para quem não pediu para reduzir movimento."""
        css = ler("css/estilo.css")
        self.assertIn("@keyframes degrau-sobe", css)
        self.assertIn("@keyframes check-entra", css)
        bloco = css[css.index("/* Degraus em sequência"):]
        self.assertTrue(bloco.startswith("/* Degraus em sequência") and
                        "@media (prefers-reduced-motion: no-preference)" in bloco[:400],
                        "a animação dos degraus deve ficar dentro do bloco no-preference")
        self.assertNotIn("infinite", bloco[:2000], "a animação roda uma vez só")

    def test_cartoes_explicam_para_quem_nao_conhece(self):
        """Cada cartão começa pela dor e diz o que o serviço é, sem jargão."""
        s = trecho("servicos")
        self.assertEqual(len(s.com_classe("cartao__dor")), 3)
        self.assertEqual(len(s.com_classe("cartao__oque")), 3)
        texto = s.texto_limpo
        self.assertIn("Três jeitos de a tecnologia trabalhar pela sua empresa", texto)
        self.assertIn("Você contrata só o que a sua empresa precisa.", texto)
        self.assertNotIn("Escolha um, dois", texto)
        self.assertNotIn("Contrate um serviço ou os três", texto)
        self.assertIn("Quero automatizar<", ler("index.html"))
        # sem faixa de pacote: cada serviço resolve uma dor, não é venda casada
        self.assertNotIn('class="pacote"', ler("index.html"))
        self.assertNotIn("Quero os três", texto)
        self.assertIn("Não sabe qual serviço resolve o seu problema?", texto)
        # é só uma observação para o cliente: nada clicável dentro dela
        html = ler("index.html")
        ajuda = html[html.index('class="servicos__ajuda"'):]
        ajuda = ajuda[:ajuda.index("</div>")]
        self.assertNotIn("<a ", ajuda)

    def test_como_funciona_conta_o_slogan(self):
        """Em cada serviço os passos são o método do slogan."""
        html = ler("index.html")
        secao = html[html.index('id="como-funciona"'):html.index("FIM: COMO_FUNCIONA")]
        titulos = re.findall(r"<h4>(.*?)</h4>", secao)
        self.assertEqual(titulos, ["Conversa", "Testado", "Validado", "Melhorado"] * 3)
        self.assertNotIn("Todo mês", secao, "não prometer acompanhamento mensal ainda")

    def test_como_funciona_tem_abas_acessiveis(self):
        s = trecho("como-funciona")
        listas = [a for a in s.todas("div") if a.get("role") == "tablist"]
        self.assertEqual(len(listas), 1)
        abas = [a for a in s.todas("button") if a.get("role") == "tab"]
        self.assertEqual([a.get("aria-controls") for a in abas],
                         ["como-site", "como-atendente", "como-automacoes"])
        self.assertEqual([a.get("aria-selected") for a in abas], ["true", "false", "false"])
        for aba in abas:
            self.assertEqual(aba.get("type"), "button")
            painel = trecho(aba["aria-controls"])
            self.assertEqual(painel.tags[0][1].get("role"), "tabpanel")
            self.assertEqual(painel.tags[0][1].get("aria-labelledby"), aba.get("id"))
            # sem JavaScript os três aparecem: nenhum começa escondido no HTML
            self.assertNotIn("hidden", painel.tags[0][1])
        js = ler("js/main.js")
        self.assertIn("function iniciarAbas()", js)
        corpo = js[js.index("function iniciar()"):]
        self.assertIn("iniciarAbas", corpo[:corpo.index(chr(10) + "}" + chr(10))])

    def test_main_inicia_paineis(self):
        js = ler("js/main.js")
        self.assertIn("function iniciarPaineis()", js)
        corpo = js[js.index("function iniciar()"):]
        self.assertIn("iniciarPaineis", corpo[:corpo.index(chr(10) + "}" + chr(10))])


# ---------------------------------------------------------------- Painéis de vidro
class TestPaineisDeVidro(unittest.TestCase):
    """Com o fundo contínuo, toda caixa do site é de vidro escuro (um padrão só)."""

    CAIXAS = (
        ".fundo-continuo .cartao",
        ".fundo-continuo .servicos__ajuda",
        ".fundo-continuo .case",
        ".fundo-continuo .perguntas__lista",
        ".fundo-continuo .formulario",
    )

    def setUp(self):
        self.css = ler("css/estilo.css")

    def regra(self, seletor):
        """Texto entre { e } do primeiro bloco cuja lista de seletores tem `seletor`."""
        for m in re.finditer(r"([^{}]+)\{([^{}]*)\}", self.css):
            seletores = [s.strip() for s in m.group(1).split(",")]
            seletores = [s.split("*/")[-1].strip() for s in seletores]  # tira comentário antes
            if seletor in seletores:
                return m.group(2)
        self.fail(f"nenhuma regra para {seletor!r} no estilo.css")

    def test_caixas_transparentes_como_os_passos(self):
        # sem fundo, sem embaçado e sem borda em volta: o texto fica direto no fundo
        # que se mexe, só com a linha fina em cima, igual aos passos de "Como funciona"
        for caixa in self.CAIXAS:
            corpo = self.regra(caixa)
            self.assertIn("background: transparent", corpo, caixa)
            self.assertIn("backdrop-filter: none", corpo, caixa)
            self.assertIn("border: 0", corpo, caixa)
            self.assertIn("border-top: 1px solid rgba(255, 255, 255, 0.15)", corpo, caixa)
            self.assertIn("border-radius: 0", corpo, caixa)
            self.assertIn("box-shadow: none", corpo, caixa)
            self.assertIn("padding: var(--espaco-2) 0 0", corpo, caixa)
        self.assertIn("rgba(255, 255, 255, 0.15)", self.regra(".passo"))  # mesma linha dos passos
        self.assertNotIn("@supports not ((backdrop-filter", self.css)  # sem vidro, sem reserva

    def test_servicos_um_abaixo_do_outro(self):
        # do tablet para cima: um serviço por linha, arte à esquerda e texto à direita
        self.assertIn("grid-template-columns: 1fr", self.regra(".fundo-continuo .servicos__grade"))
        cartao = self.regra(".fundo-continuo .servicos__grade .cartao")
        self.assertIn("display: grid", cartao)
        self.assertIn("grid-template-columns: 320px 1fr", cartao)
        self.assertIn("grid-column: 2", self.regra(".fundo-continuo .servicos__grade .cartao > *"))
        arte = self.regra(".fundo-continuo .servicos__grade .cartao__arte")
        self.assertIn("grid-column: 1", arte)
        self.assertIn("grid-row: 1 / span 8", arte)
        # o botão fica do tamanho do texto, não estica na linha toda
        self.assertIn("justify-self: start", self.regra(".fundo-continuo .servicos__grade .cartao .botao"))
        # deitado, o título não precisa mais da altura de duas linhas
        self.assertIn("min-height: 0", self.regra(".fundo-continuo .servicos__grade .cartao h3"))
        # a regra fica dentro do bloco do tablet (no celular já é um abaixo do outro)
        i = self.css.index("@media (min-width: 768px)")
        self.assertGreater(self.css.index(".fundo-continuo .servicos__grade {"), i)

    def test_titulo_do_servico_parece_titulo(self):
        # bem maior que a pergunta logo abaixo, e mais forte
        corpo = self.regra(".fundo-continuo .cartao h3")
        self.assertIn("font-size: clamp(1.6rem, 2.8vw, 2.1rem)", corpo)
        self.assertIn("font-weight: 700", corpo)
        self.assertIn("margin-bottom: var(--espaco-2)", corpo)

    def test_como_funciona_no_mesmo_padrao(self):
        # título da etapa do mesmo tamanho do nome do serviço
        titulo = self.regra(".fundo-continuo .passo h4")
        self.assertIn("font-size: clamp(1.6rem, 2.8vw, 2.1rem)", titulo)
        self.assertIn("font-weight: 700", titulo)
        # do tablet para cima: uma etapa abaixo da outra, título à esquerda e texto à direita
        i = self.css.index("@media (min-width: 768px)")
        no_tablet = re.search(r"\.fundo-continuo \.passos \{([^}]*)\}", self.css[i:])
        self.assertIsNotNone(no_tablet)
        self.assertIn("grid-template-columns: 1fr", no_tablet.group(1))
        passo = self.regra(".fundo-continuo .passos .passo")
        self.assertIn("display: grid", passo)
        self.assertIn("grid-template-columns: 320px 1fr", passo)  # mesma coluna das artes
        self.assertIn("grid-column: 1", self.regra(".fundo-continuo .passos .passo h4"))
        texto = self.regra(".fundo-continuo .passos .passo p")
        self.assertIn("grid-column: 2", texto)
        self.assertIn("padding-top: calc((var(--bola) - 1.6em) / 2)", texto)  # alinhado com o título

    def test_como_funciona_e_um_caminho(self):
        # sem linhas cortando a lista: as bolinhas são ligadas por um caminho
        self.assertIn("border-top: 0", self.regra(".fundo-continuo .passo"))
        # bolinha maior, do tamanho da linha do título
        self.assertIn("width: var(--bola)", self.regra(".fundo-continuo .passo::before"))
        self.assertIn("min-height: var(--bola)", self.regra(".fundo-continuo .passo h4"))
        # o caminho liga uma etapa à outra (a última não tem)
        trilho = self.regra(".fundo-continuo .passo:not(:last-child)::after")
        self.assertIn("width: 2px", trilho)
        # do laranja ao verde, como a linha do tempo de "Quem está por trás"
        self.assertIn("var(--cor-laranja)", self.regra(".fundo-continuo .passo:nth-child(1)::after"))
        self.assertIn("var(--cor-verde)", self.regra(".fundo-continuo .passo:nth-child(3)::after"))
        # a última etapa ("Melhorado") tem a bolinha verde
        self.assertIn("var(--cor-verde)", self.regra(".fundo-continuo .passo--verde::before"))

    def test_perguntas_sem_linha_dupla(self):
        # as perguntas já têm linha entre elas: a lista não ganha outra em cima
        corpo = self.regra(".fundo-continuo #perguntas .perguntas__lista")
        self.assertIn("border-top: 0", corpo)
        self.assertIn("padding: 0", corpo)

    def test_projeto_sem_caixa(self):
        # o texto do projeto encosta na esquerda, alinhado com a imagem
        self.assertIn("padding: var(--espaco-2) 0 0", self.regra(".fundo-continuo .case__corpo"))
        # deitado (imagem ao lado do texto): espaço entre a imagem e o texto
        self.assertIn("padding: 0 0 0 var(--espaco-4)",
                      self.regra(".fundo-continuo .projetos__grade .case:only-child .case__corpo"))
        # a pílula "Site profissional" era azul-noite e sumiria no fundo
        self.assertIn("rgba(255, 255, 255, 0.1)", self.regra(".fundo-continuo .case__servicos li"))

    def test_vidro_so_com_fundo_continuo(self):
        # o vidro só existe com .fundo-continuo na frente: sem a classe, nada muda
        sem_classe = re.findall(
            r"(?m)^\.(cartao|case|perguntas__lista|formulario|servicos__ajuda)\s*\{[^}]*backdrop-filter", self.css)
        self.assertEqual(sem_classe, [])
        # a regra antiga que deixava o texto das caixas escuro saiu
        self.assertNotIn("var(--cor-texto)", self.regra(".fundo-continuo .servicos__ajuda"))

    def test_janelas_dos_servicos_continuam_brancas(self):
        self.assertNotIn(".fundo-continuo .painel", self.css)

    def test_texto_claro_dentro_do_vidro(self):
        claros = {
            ".fundo-continuo .cartao p": "var(--cor-texto-claro)",
            ".fundo-continuo .case dd": "var(--cor-texto-claro)",
            ".fundo-continuo .case__ramo": "var(--cor-texto-claro)",
            ".fundo-continuo .case__rotulo": "var(--cor-texto-claro)",  # "Antes"/"Depois" do modelo
            ".fundo-continuo .perguntas__lista details p": "var(--cor-texto-claro)",
            ".fundo-continuo .servicos__ajuda p": "var(--cor-texto-claro)",
            ".fundo-continuo .cartao .cartao__dor": "var(--cor-branco)",
            ".fundo-continuo .cartao__dica": "var(--cor-branco)",
            ".fundo-continuo .servicos__ajuda strong": "var(--cor-branco)",
        }
        for seletor, cor in claros.items():
            self.assertIn("color: " + cor, self.regra(seletor), seletor)
        for caixa in self.CAIXAS:
            self.assertIn("color: var(--cor-branco)", self.regra(caixa), caixa)

    def test_vistos_e_divisorias_no_vidro(self):
        # o visto verde-claro é só para os cartões: nas janelas brancas ele sumiria
        self.assertIn("var(--cor-verde)", self.regra(".fundo-continuo .cartao .lista-check li::before"))
        self.assertNotIn(".fundo-continuo .lista-check li::before", self.css)
        self.assertIn("rgba(255, 255, 255, 0.12)", self.regra(".fundo-continuo .perguntas__lista details"))
        # a primeira pergunta tem regra própria de borda: precisa da mesma cor
        self.assertIn("rgba(255, 255, 255, 0.12)",
                      self.regra(".fundo-continuo .perguntas__lista details:first-child"))
        icone = self.regra(".fundo-continuo .servicos__ajuda-icone")
        self.assertIn("rgba(255, 255, 255, 0.1)", icone)
        self.assertIn("var(--cor-verde)", icone)

    def test_botao_de_contorno_no_vidro(self):
        for seletor in (".fundo-continuo .cartao .botao--contorno:hover",
                        ".fundo-continuo .case .botao--contorno:hover"):
            hover = self.regra(seletor)
            self.assertIn("var(--cor-branco)", hover, seletor)          # preenche de branco
            self.assertIn("color: var(--cor-azul-noite)", hover, seletor)  # texto não some


if __name__ == "__main__":
    unittest.main()
