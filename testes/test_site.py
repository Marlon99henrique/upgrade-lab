"""Testes automáticos do site novo.

Rodar da raiz do projeto:  python -m unittest discover -s testes -v

Cada classe confere uma parte do site. Se um teste falhar, a mensagem
explica o que está errado. Os ajudantes ficam em testes/comum.py.
"""
import re
import unittest
import xml.dom.minidom

from comum import SITE, ler, tamanho_png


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


if __name__ == "__main__":
    unittest.main()
