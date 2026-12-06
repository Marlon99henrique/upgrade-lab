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
        self.assertIn("Brasília", titulo)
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
        self.assertIn("Testado, medido, melhorado.", self.p.texto_limpo)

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


if __name__ == "__main__":
    unittest.main()
