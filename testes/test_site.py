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
        for proibido in ("#ff8a2b", "#2ed3a0", "Sora", "Inter"):
            self.assertNotIn(proibido.lower(), css.lower(), proibido)

    def test_fontes_antigas_removidas(self):
        antigas = [p.name for p in (SITE / "fonts").glob("*")
                   if p.name.startswith(("sora-", "inter-"))]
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
SECOES = ["inicio", "por-que", "servicos", "simulador", "como-funciona",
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
        cls.html = ler("index.html")
        cls.p = analisar("index.html")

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
        self.assertEqual(dados["slogan"], "Tecnologia que impulsiona negócios.")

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
        self.assertRegex(self.html, r'<section[^>]*id="projetos"[^>]*\bhidden\b')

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
        esperado = ["js/config.js", "js/whatsapp.js", "js/main.js", "js/simulador.js",
                    "js/vendor/gsap.min.js", "js/vendor/ScrollTrigger.min.js",
                    "js/vendor/lenis.min.js", "js/movimento.js"]
        scripts = re.findall(r"<script\b([^>]*\bsrc=[^>]*)>", self.html)
        srcs = [re.search(r'src="([^"]+)"', s).group(1) for s in scripts]
        self.assertEqual(srcs, esperado[:len(srcs)])
        self.assertGreaterEqual(len(srcs), 3)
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
        self.assertIn("Tecnologia que impulsiona negócios.", rodape)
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
                alvo = (pag.parent / ref.split("#")[0].split("?")[0]).resolve()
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

    def test_termos_so_sites(self):
        texto = analisar("termos.html").texto_limpo.lower()
        for proibido in ("automação", "automações", "inteligência artificial", "r$"):
            self.assertNotIn(proibido, texto, proibido)
        for exigido in ("site", "assinatura", "12 meses", "mensalidade"):
            self.assertIn(exigido, texto, exigido)

    def test_privacidade_lgpd_sem_ia(self):
        texto = analisar("privacidade.html").texto_limpo
        self.assertIn("LGPD", texto)
        self.assertIn("seus direitos", texto.lower())
        self.assertNotIn("inteligência artificial", texto.lower())

    def test_legais_com_mesmo_cabecalho_e_rodape(self):
        for nome in ("privacidade.html", "termos.html"):
            html = ler(nome)
            self.assertEqual(len(analisar(nome).todas("h1")), 1, nome)
            self.assertIn("<footer", html, nome)
            self.assertIn("Tecnologia que impulsiona negócios.", html, nome)
            self.assertIn("css/estilo.css", html, nome)
            self.assertIn("data-ano", html, nome)

    def test_sem_cores_antigas(self):
        for css in SITE.rglob("*.css"):
            texto = css.read_text(encoding="utf-8").lower()
            for proibido in ("#ff8a2b", "#2ed3a0", "sora", "inter"):
                if proibido == "inter":
                    achou = re.search(r"\binter\b", texto)
                elif proibido == "sora":
                    achou = re.search(r"\bsora\b", texto)
                else:
                    achou = proibido in texto
                self.assertFalse(achou, f"{css.name}: {proibido}")


class TestMovimentoSeguro(unittest.TestCase):
    def test_css_nao_esconde_conteudo(self):
        problemas = []
        for css in SITE.rglob("*.css"):
            texto = re.sub(r"/\*.*?\*/", "", css.read_text(encoding="utf-8"), flags=re.S)
            for seletor, corpo in re.findall(r"([^{}]+)\{([^{}]*)\}", texto):
                esconde = re.search(
                    r"(?<![-\w])(opacity\s*:\s*0\s*(;|$)|visibility\s*:\s*hidden|clip-path\s*:)",
                    corpo.strip())
                if not esconde:
                    continue
                for parte in seletor.split(","):
                    parte = " ".join(parte.split())
                    if parte.startswith((".movimento-ligado", "html.movimento-ligado")):
                        continue
                    if "[hidden]" in parte or ".visualmente-escondido" in parte:
                        continue
                    if parte.startswith("html:not(.sem-js)") and "menu" in parte:
                        continue
                    problemas.append(f"{css.name}: {parte} {{ {corpo.strip()} }}")
        self.assertEqual(problemas, [])


if __name__ == "__main__":
    unittest.main()
