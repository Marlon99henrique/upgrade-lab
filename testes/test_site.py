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
        "--cor-tinta": "#050c18",
        "--cor-gelo": "#eef3fa",
        "--cor-texto-claro": "#b8c5da",
        "--cor-nevoa": "#8d9bb5",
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
        # slogan escolhido pelo Marlon em 2026-12-08
        # (antes: "Testado, validado, melhorado." e "Do diagnóstico ao upgrade contínuo.")
        self.assertIn("Seu laboratório de automação e inovação.", self.p.texto_limpo)
        for pagina in ("index.html", "privacidade.html", "termos.html"):
            self.assertNotIn("melhorado.", ler(pagina), pagina)
            self.assertNotIn("Do diagnóstico ao upgrade", ler(pagina), pagina)
        self.assertIn('"slogan": "Seu laboratório de automação e inovação."', ler("index.html"))

    def test_topo_sem_faixa_de_slogan(self):
        # o Marlon testou o slogan no pé da primeira tela e não gostou (2026-12-08)
        self.assertNotIn("hero__slogan", ler("index.html"))
        self.assertNotIn("hero__slogan", ler("css/estilo.css"))

    def test_topo_sem_degraus(self):
        # pedido do Marlon (2026-12-08): o topo estava poluído
        self.assertNotIn('class="degraus"', ler("index.html"))
        self.assertNotIn(".degrau", ler("css/estilo.css"))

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
        """Uma aba por serviço, cada uma com os seus tipos e demonstrações.
        A escada de passos saiu a pedido do Marlon (2026-12-08); o slogan
        continua no topo do site."""
        s = trecho("como-funciona")
        self.assertEqual(len(s.com_classe("escada")), 0)
        self.assertEqual(len(s.com_classe("tipos__area")), 3)
        self.assertNotIn("degrau", s.texto_limpo.lower(), "o texto de abertura não fala mais da escada")
        self.assertNotIn("function iniciarEscada", ler("js/main.js"))

    def test_perguntas(self):
        s = trecho("perguntas")
        self.assertEqual(len(s.todas("details")), 8)
        perguntas = re.findall(r"<summary[^>]*>(.*?)</summary>",
                               ler("index.html"), re.S)
        esperado = ["Quanto custa", "Quanto tempo", "entender de tecnologia",
                    "fora de Brasília", "automatizar",
                    "trocar meu número", "fidelidade", "dados"]
        self.assertEqual(len(perguntas), 8)
        for pergunta, trecho_esperado in zip(perguntas, esperado):
            self.assertIn(trecho_esperado, pergunta)
        texto = s.texto_limpo
        # só o agente de IA é mensal (decisões do Marlon em 2026-12-07 e 2026-12-08)
        self.assertIn("O agente de IA é mensal", texto)
        self.assertNotIn("É mensal, sem fidelidade", texto)
        self.assertIn('href="privacidade.html"', ler("index.html")[ler("index.html").index('id="perguntas"'):])

    def test_sem_preco(self):
        # O iFood pode aparecer: o Marlon pediu para citar que trabalha lá (2026-12-07)
        # "chatbot" saiu da lista: virou um tipo vendido (decisão do Marlon em 2026-12-08)
        proibidos = ["r$", "adesão", "a partir de", "landing page"]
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

    def test_sobre_em_paragrafos_com_o_laboratorio(self):
        """Quem está por trás é contado em parágrafos (sem linha do tempo) e cita a
        iniciação científica júnior na Católica (2008, antes do varejo), de onde vem o
        método analisar, testar e aprovar. O texto não explica o "Lab" do nome."""
        s = trecho("sobre")
        self.assertEqual(len(s.com_classe("trajetoria")), 0)
        self.assertNotIn(".trajetoria", ler("css/estilo.css"))
        self.assertIn("Universidade Católica de Brasília", s.texto_limpo)
        self.assertIn("iniciação científica júnior", s.texto_limpo)
        texto = s.texto_limpo
        self.assertLess(texto.index("iniciação científica"), texto.index("2016"),
                        "a iniciação científica veio antes da faculdade")
        self.assertNotIn("Lab” d", texto)
        for trecho_ in ("2016", "Ciência de Dados", "iFood", "entender, testar, validar"):
            self.assertIn(trecho_, s.texto_limpo)
        # só um ano no texto: a entrada na faculdade, que mostra 10 anos estudando a área
        self.assertEqual(re.findall(r"\b(?:19|20)\d\d\b", s.texto_limpo), ["2016"])
        self.assertNotIn("melhora", s.texto_limpo.lower(), "o Marlon não gosta de melhorado/melhora")
        lead = s.com_classe("sobre__lead")
        self.assertEqual(len(lead), 1)
        for palavra in ("formado", "formação", "semestre"):
            self.assertNotIn(palavra, s.texto_limpo.lower())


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
        """Dois projetos no ar: o site da Reforlar (primeiro) e o portfólio do Marlon."""
        s = trecho("projetos")
        self.assertEqual(len(s.com_classe("case")), 2)
        self.assertEqual(len(s.com_classe("case__servicos")), 2)
        imagens = [a for a in s.todas("img") if "case__imagem" in a.get("class", "")]
        self.assertEqual(len(imagens), 2)
        for imagem in imagens:
            self.assertTrue(imagem.get("alt", "").strip())
            self.assertTrue((SITE / imagem["src"]).exists(), imagem["src"])
        links = [a for a in s.todas("a") if a.get("href", "").startswith("https://")]
        self.assertEqual(len(links), 2, "cada cartão precisa do botão para ver o site no ar")
        for link in links:
            self.assertEqual(link.get("rel"), "noopener")
        self.assertEqual(links[0]["href"], "https://marlon99henrique.github.io/reforlar/",
                         "a Reforlar vem primeiro: é o trabalho para um cliente")
        self.assertIn("Reforlar", s.texto_limpo)
        self.assertNotIn("[AGUARDANDO]", s.texto_limpo)

    def test_projetos_lado_a_lado_no_computador(self):
        """Com mais de um projeto, cada cartão continua com a foto ao lado do texto."""
        css = ler("css/estilo.css")
        self.assertNotIn(".case:only-child", css)
        self.assertRegex(css, r"\.projetos__grade \.case \{ grid-template-columns:")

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
        for texto in ("Seu laboratório de automação e inovação.", "Brasília-DF"):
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


# ---------------------------------------------------------------- Repaginada (2026-12-07)
def blocos_media(css, condicao):
    """Trechos (início, fim) de cada bloco @media com a condição dada."""
    trechos = []
    inicio = 0
    while True:
        i = css.find(condicao, inicio)
        if i < 0:
            return trechos
        abre = css.index("{", i)
        nivel = 0
        for j in range(abre, len(css)):
            if css[j] == "{":
                nivel += 1
            elif css[j] == "}":
                nivel -= 1
                if nivel == 0:
                    trechos.append((abre, j))
                    break
        inicio = abre + 1


def regra(css, seletor):
    """Texto entre { e } da primeira regra cuja lista de seletores tem `seletor`."""
    for m in re.finditer(r"([^{}]+)\{([^{}]*)\}", css):
        seletores = [s.split("*/")[-1].strip() for s in m.group(1).split(",")]
        if seletor in seletores:
            return m.group(2)
    return None


def corpo_da_funcao(js, nome):
    """O texto de uma função do main.js, do nome até a chave que fecha."""
    corpo = js[js.index(f"function {nome}()"):]
    return corpo[:corpo.index(chr(10) + "}" + chr(10))]


class TestRepaginada(unittest.TestCase):
    """O site vira uma vitrine de automações funcionando (pedido do Marlon em 2026-12-07)."""

    @classmethod
    def setUpClass(cls):
        cls.html = ler("index.html")
        cls.css = ler("css/estilo.css")
        cls.js = ler("js/main.js")
        cls.iniciar = corpo_da_funcao(cls.js, "iniciar")

    def test_fundo_e_uma_malha_de_sinais(self):
        # a rede de pontinhos (cara de modelo pronto) saiu; entra a malha com sinais em degraus
        canvas = analisar("index.html").todas("canvas")
        self.assertEqual(len(canvas), 1, "um fundo só, para a página inteira")
        self.assertIn("data-sinais", canvas[0])
        self.assertNotIn("distanciaLigacao", self.js)
        self.assertNotIn("data-rede", self.html)
        self.assertIn("iniciarFundo", self.iniciar)
        self.assertIn("prefers-reduced-motion", corpo_da_funcao(self.js, "iniciarFundo"))
        self.assertIn("visibilitychange", self.js, "o fundo para quando a aba fica escondida")

    def test_maquina_do_topo_mostra_os_tres_servicos(self):
        s = trecho("inicio")
        self.assertEqual(len(s.com_classe("maquina")), 1)
        for classe in ("estacao--whats", "estacao--planilha", "estacao--resumo"):
            self.assertEqual(len(s.com_classe(classe)), 1, classe)
        palco = s.com_classe("maquina__palco")
        self.assertEqual(palco[0].get("aria-hidden"), "true", "o desenho não é lido; a legenda explica")
        inicio = self.html[self.html.index('id="inicio"'):]
        legenda = re.search(r"<figcaption[^>]*>(.*?)</figcaption>", inicio, re.S).group(1)
        self.assertIn("Exemplo", legenda)
        self.assertIn("iniciarMaquina", self.iniciar)
        self.assertIn("prefers-reduced-motion", corpo_da_funcao(self.js, "iniciarMaquina"))

    def test_topo_tem_titulo_slogan_e_chamada(self):
        s = trecho("inicio")
        self.assertIn("Sua empresa funcionando sozinha enquanto você cuida do que importa.", s.texto_limpo)
        self.assertIn("hero", [a.get("data-wa") for a in s.todas("a")])

    def test_demo_do_site_troca_computador_e_celular(self):
        s = trecho("servicos")
        self.assertEqual(len(s.com_classe("demo-site")), 1)
        botoes = [a for a in s.todas("button") if "data-tela" in a]
        self.assertEqual([b["data-tela"] for b in botoes], ["computador", "celular"])
        self.assertEqual([b.get("aria-pressed") for b in botoes], ["true", "false"])
        self.assertIn("iniciarDemoSite", self.iniciar)

    def test_demo_do_atendente_responde_perguntas(self):
        s = trecho("servicos")
        self.assertEqual(len(s.com_classe("demo-zap")), 1)
        perguntas = [a for a in s.todas("button") if "data-resposta" in a]
        self.assertGreaterEqual(len(perguntas), 3)
        respostas = " ".join(p["data-resposta"] for p in perguntas)
        self.assertIn("responsável", respostas, "mostrar que ele passa a conversa para o dono")
        logs = [a for a in s.todas("ol") if a.get("role") == "log"]
        self.assertTrue(logs)
        for log in logs:
            self.assertEqual(log.get("aria-live"), "polite")
        self.assertIn("Simulação", s.texto_limpo)
        self.assertIn("iniciarDemoAtendente", self.iniciar)

    def test_demo_da_automacao_roda_as_notas(self):
        s = trecho("servicos")
        self.assertEqual(len(s.com_classe("demo-auto")), 1)
        self.assertEqual(len([a for a in s.todas("button") if "data-rodar" in a]), 1)
        notas = s.com_classe("nota")
        self.assertEqual(len(notas), 3)
        for nota in notas:
            for campo in ("data-fornecedor", "data-vencimento", "data-valor"):
                self.assertIn(campo, nota)
        self.assertEqual(len(s.todas("table")), 1, "a planilha é uma tabela de verdade")
        self.assertIn("iniciarDemoAutomacao", self.iniciar)

    def test_ver_detalhes_abre_a_janela(self):
        # o cartão inteiro deixou de ser um botão: agora ele tem demonstrações para clicar
        textos = re.findall(r"<button[^>]*data-painel[^>]*>(.*?)</button>", self.html, re.S)
        self.assertEqual(len(textos), 3)
        for texto in textos:
            self.assertEqual(" ".join(texto.split()), "Ver detalhes")
        self.assertNotIn(".cartao__abrir::after", self.css)

    def test_cada_secao_comeca_com_o_marco(self):
        for id_ in ("servicos", "como-funciona", "projetos", "sobre", "perguntas", "contato"):
            marcos = trecho(id_).com_classe("marco")
            self.assertEqual(len(marcos), 1, id_)
            self.assertEqual(marcos[0].get("aria-hidden"), "true", id_)

    def test_contato_mostra_a_previa_da_mensagem(self):
        c = trecho("contato")
        previas = c.com_classe("previa")
        self.assertEqual(len(previas), 1)
        self.assertEqual(previas[0].get("aria-hidden"), "true")
        self.assertTrue([a for _, a in c.tags if "data-previa" in a])
        self.assertIn("iniciarPrevia", self.iniciar)
        self.assertIn("partesDaPrevia", corpo_da_funcao(self.js, "iniciarPrevia"))

    def test_o_que_a_pessoa_digita_nunca_vira_html(self):
        self.assertNotIn("innerHTML", self.js)
        self.assertNotIn("insertAdjacentHTML", self.js)

    def test_movimento_sem_fim_so_para_quem_nao_pediu_para_reduzir(self):
        trechos = blocos_media(self.css, "@media (prefers-reduced-motion: no-preference)")
        for m in re.finditer(r"infinite", self.css):
            self.assertTrue(any(a < m.start() < b for a, b in trechos),
                            "animação sem fim fora do bloco no-preference: "
                            + self.css[max(0, m.start() - 120):m.start()])

    def test_sem_js_mostra_o_resultado_parado(self):
        for seletor in (".sem-js .demo-site__trocar", ".sem-js .demo-zap__perguntas",
                        ".sem-js .demo-auto__rodar", ".sem-js .previa"):
            self.assertRegex(self.css, re.escape(seletor) + r"[^{]*\{[^}]*display:\s*none", seletor)

    def test_rodape_tem_fundo_proprio(self):
        corpo = regra(self.css, ".rodape")
        self.assertIsNotNone(corpo)
        self.assertIn("background: var(--cor-tinta)", corpo)

    def test_letra_das_telas_vem_do_aparelho(self):
        # a letra "de máquina" das telas de exemplo é a do sistema: nada a mais para baixar
        self.assertRegex(ler("css/cores-e-fontes.css"), r"--fonte-maquina:\s*ui-monospace")



# ---------------------------------------------------------------- Tipos em "Como funciona" (2026-12-08)
TIPOS = {
    "como-site": ["tipo-pagina-unica", "tipo-institucional", "tipo-catalogo"],
    "como-atendente": ["tipo-chatbot", "tipo-agente"],
    "como-automacoes": ["tipo-notas", "tipo-relatorio", "tipo-cobranca", "tipo-formulario"],
}


class TestTiposComoFunciona(unittest.TestCase):
    """Cada aba de "Como funciona" mostra os tipos do serviço, com demonstração."""

    def test_cada_aba_tem_botoes_de_tipo(self):
        for painel, ids in TIPOS.items():
            p = trecho(painel)
            grupos = [a for a in p.todas("div") if "data-tipos" in a]
            self.assertEqual(len(grupos), 1, painel)
            self.assertEqual(grupos[0].get("role"), "group")
            botoes = [a for a in p.todas("button") if "data-tipo" in a]
            self.assertEqual([b["aria-controls"] for b in botoes], ids)
            self.assertEqual([b["aria-pressed"] for b in botoes], ["true"] + ["false"] * (len(ids) - 1))
            for id_ in ids:
                bloco = trecho(id_).tags[0][1]
                self.assertIn("tipo", bloco.get("class", "").split())
                self.assertNotIn("hidden", bloco, "sem JS todos aparecem")
                self.assertNotIn("role", bloco, "não é tabpanel: não confunde com as abas")

    def test_tipo_em_duas_colunas_no_computador(self):
        css = ler("css/estilo.css")
        trechos = blocos_media(css, "@media (min-width: 1024px)")
        self.assertTrue(any(".tipo { grid-template-columns" in css[a:b] for a, b in trechos),
                        "no computador, texto de um lado e demonstração do outro")

    def test_abertura_explica_o_metodo_e_convida(self):
        # pedido do Marlon (2026-12-08): sem a escada, o texto resume o método
        html = ler("index.html")
        intro = html[html.index('id="titulo-como"'):html.index('class="abas"')]
        texto = " ".join(re.sub(r"<[^>]+>", "", intro).split()).lower()
        # texto do Marlon (2026-12-08): analisar o negócio, protótipo, testar, aprovar, upgrade contínuo
        for palavra in ("analisar o seu negócio", "protótipo", "testado", "aprovação", "upgrade contínuo",
                        "laboratório", "exemplos", "chatbot", "agente de ia", "automações"):
            self.assertIn(palavra, texto)
        self.assertIn('href="#contato"', intro, "o convite leva ao contato")

    def test_sem_titulo_repetido_antes_dos_tipos(self):
        # pedido do Marlon (2026-12-08): "Exemplos de automação" ficava como um segundo título
        self.assertNotIn("tipos__rotulo", ler("index.html"))

    def test_site_sem_loja_virtual(self):
        texto = trecho("como-site").texto_limpo.lower()
        for palavra in ("loja virtual", "carrinho", "pagamento"):
            self.assertNotIn(palavra, texto)

    def test_js_e_sem_js_dos_tipos(self):
        self.assertIn("iniciarTipos", corpo_da_funcao(ler("js/main.js"), "iniciar"))
        self.assertRegex(ler("css/estilo.css"), r"\.sem-js \.tipos[^{]*\{[^}]*display:\s*none")

    def test_demos_de_site_tem_js(self):
        js = ler("js/main.js")
        iniciar = corpo_da_funcao(js, "iniciar")
        for nome in ("iniciarDemoInstitucional", "iniciarDemoCatalogo"):
            self.assertIn(nome, iniciar)
        inst = trecho("tipo-institucional")
        self.assertEqual([a["data-pagina"] for a in inst.todas("button") if "data-pagina" in a],
                         ["inicio", "servicos", "contato"])
        cat = trecho("tipo-catalogo")
        self.assertGreaterEqual(len([a for a in cat.todas("button") if "data-produto" in a]), 3)
        self.assertIn("Vi no site e quero", corpo_da_funcao(js, "iniciarDemoCatalogo"))

    def test_whatsapp_sem_plataforma_e_com_novo_nome(self):
        # o Marlon ainda não escolheu a plataforma (2026-12-08): o site não fala dela
        for arquivo in arquivos_do_site():
            self.assertNotIn("plataforma", arquivo.read_text(encoding="utf-8").lower(), arquivo.name)
        html = ler("index.html")
        self.assertNotIn("Atendente de IA 24h no WhatsApp", html)
        self.assertGreaterEqual(html.count("Atendimento 24h no WhatsApp"), 4)

    def test_chatbot_tem_menu_e_agente_entende_texto_solto(self):
        bot = trecho("tipo-chatbot")
        opcoes = [a for a in bot.todas("button") if "data-resposta" in a]
        self.assertGreaterEqual(len(opcoes), 3)
        self.assertIn("Chatbot de mensagens automáticas", bot.texto_limpo)
        agente = trecho("tipo-agente")
        self.assertIn("Agente de IA", agente.texto_limpo)
        self.assertGreaterEqual(len([a for a in agente.todas("button") if "data-resposta" in a]), 3)
        for t in (bot, agente):
            self.assertEqual(len(t.com_classe("demo-zap")), 1)
            self.assertNotIn("textarea", [tag for tag, _ in t.tags], "sem caixa de texto livre")
            respostas = " ".join(a["data-resposta"] for a in t.todas("button") if "data-resposta" in a)
            self.assertIn("responsável", respostas, "os dois passam a conversa para o dono")

    def test_automacoes_tem_quatro_exemplos_e_a_frase_final(self):
        p = trecho("como-automacoes")
        self.assertEqual(len(trecho("tipo-notas").com_classe("demo-auto")), 1)
        for id_ in ("tipo-relatorio", "tipo-cobranca", "tipo-formulario"):
            t = trecho(id_)
            self.assertEqual(len(t.com_classe("demo-etapas")), 1, id_)
            self.assertGreaterEqual(len([a for _, a in t.tags if "data-etapa" in a]), 3, id_)
            self.assertEqual(len([a for a in t.todas("button") if "data-rodar" in a]), 1, id_)
        self.assertIn("E qualquer outra tarefa repetida da sua empresa", p.texto_limpo)

    def test_executor_de_etapas(self):
        js = ler("js/main.js")
        self.assertIn("iniciarDemoEtapas", corpo_da_funcao(js, "iniciar"))
        corpo = corpo_da_funcao(js, "iniciarDemoEtapas")
        for trecho_js in ("prefers-reduced-motion", "aria-disabled", "quandoAparecer", "etapa--feita"):
            self.assertIn(trecho_js, corpo)
        self.assertRegex(ler("css/estilo.css"), r"\.demo-etapas--esperando \[data-etapa\]")

    def test_sem_js_a_pagina_unica_fica_parada_e_inteira(self):
        # conferência no navegador (2026-12-08): sem JS a animação deixava a janela meio vazia
        corpo = regra(ler("css/estilo.css"), ".sem-js .exemplo--rola .exemplo__rolo")
        self.assertIsNotNone(corpo)
        self.assertIn("animation: none", corpo)
        self.assertIn("transform: none", corpo)

    def test_mensagem_do_catalogo_nao_tampa_os_produtos(self):
        # revisão final (2026-12-08): a mensagem cobria os botões da segunda fileira
        css = ler("css/estilo.css")
        self.assertIn("pointer-events: none", regra(css, ".exemplo__msg"))
        self.assertIsNotNone(regra(css, "[data-demo-catalogo].navegador--tipo"))

    def test_planilha_de_clientes_cabe_no_celular(self):
        # revisão final (2026-12-08): a coluna de telefone era cortada em 360 px
        cabecalhos = re.findall(r"<th[^>]*>(.*?)</th>", ler("index.html")[ler("index.html").index('id="tipo-formulario"'):ler("index.html").index('id="tipo-formulario"') + 4000])
        self.assertLessEqual(len(cabecalhos), 2)

    def test_exemplos_de_varios_tipos_de_negocio(self):
        # pedido do Marlon (2026-12-08): não só reformas; barbearia, lanchonete e outros
        ids = [i for lista in TIPOS.values() for i in lista]
        textos = {i: trecho(i).texto_limpo for i in ids}
        com_reforma = [i for i, t in textos.items() if "Pinturas e Reformas" in t]
        self.assertLessEqual(len(com_reforma), 1, com_reforma)
        tudo = " ".join(textos.values())
        for negocio in ("Barbearia", "Lanchonete", "Academia", "Pet"):
            self.assertIn(negocio, tudo)

    def test_botoes_de_tipo_grudam_no_celular(self):
        # pedido do Marlon (2026-12-08): no celular a pessoa troca de tipo sem voltar
        html = ler("index.html")
        for painel in TIPOS:
            area = html[html.index(f'id="{painel}"'):]
            area = area[area.index('class="tipos__area"'):]
            fim = area.find('role="tabpanel"')
            area = area[:fim if fim > 0 else area.index("FIM: COMO_FUNCIONA")]
            self.assertIn("data-tipos", area, "os botões ficam dentro da área")
            self.assertIn('class="tipo"', area)
        css = ler("css/estilo.css")
        trechos = blocos_media(css, "@media (max-width: 1023px)")
        self.assertTrue(any("position: sticky" in css[a:b] and ".tipos" in css[a:b] for a, b in trechos),
                        "no celular os botões grudam (position: sticky)")
        self.assertIn("scrollTo", corpo_da_funcao(ler("js/main.js"), "iniciarTipos"),
                      "ao trocar de tipo com os botões grudados, a página vai para o começo do tipo")


if __name__ == "__main__":
    unittest.main()
