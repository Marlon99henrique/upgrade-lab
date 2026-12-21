"""Testes do gerador de quadros das cenas (scripts/gerar_cenas.py).

Rodar da raiz do projeto:
    python -m unittest testes.test_gerar_cenas -v
"""
import re
import sys
import unittest
from pathlib import Path

try:
    import numpy as np
    from PIL import Image
except ImportError:  # no GitHub Actions não há numpy: o gerador só roda no computador
    raise unittest.SkipTest("numpy ou Pillow não instalados")

RAIZ = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(RAIZ / "scripts"))
import gerar_cenas as g  # noqa: E402

CENAS_IMG = RAIZ / "site" / "img" / "cenas"
DADOS_JS = RAIZ / "site" / "js" / "cenas-dados.js"


def quadro_com_verde():
    q = np.full((100, 100, 3), 128, dtype=np.uint8)
    q[30:70, 20:60] = (0, 255, 0)
    return q


class TestFuncoes(unittest.TestCase):
    def test_mascara_acha_o_verde(self):
        m = g.mascara_verde(quadro_com_verde())
        self.assertEqual(int(m.sum()), 1600)
        self.assertEqual(g.caixa(m), (20, 30, 60, 70))

    def test_sem_verde_devolve_none(self):
        q = np.full((100, 100, 3), 128, dtype=np.uint8)
        self.assertIsNone(g.caixa(g.mascara_verde(q)))

    def test_compor_so_troca_o_verde(self):
        tela = Image.new("RGB", (64, 40), (255, 0, 0))
        out = g.compor(quadro_com_verde(), tela)
        r, gg, b = out[50, 40]
        self.assertGreater(int(r), 200)
        self.assertLess(int(gg), 60)
        self.assertEqual(tuple(int(v) for v in out[5, 5]), (128, 128, 128))

    def test_compor_cobre_marcador_dentro_da_tela(self):
        # um marcador preto pequeno dentro do verde (como os do notebook) também é coberto
        q = quadro_com_verde()
        q[45:50, 35:40] = (0, 0, 0)
        out = g.compor(q, Image.new("RGB", (64, 40), (255, 0, 0)), fechar=8)
        self.assertGreater(int(out[47, 37][0]), 200)

    def test_sem_fechar_o_que_esta_na_frente_fica(self):
        # sem `fechar`, o que passa na frente da tela (a mão no celular) continua na frente
        q = quadro_com_verde()
        q[45:50, 35:40] = (0, 0, 0)
        out = g.compor(q, Image.new("RGB", (64, 40), (255, 0, 0)))
        self.assertLess(int(out[47, 37][0]), 20)  # só a borda suavizada, nada de tela

    def test_verde_solto_longe_da_tela_e_ignorado(self):
        # um pontinho verde na mesa (longe da tela) não pode puxar os cantos da tela
        q = quadro_com_verde()
        q[90:93, 95:98] = (0, 255, 0)
        m = g.maior_parte(g.mascara_verde(q))
        self.assertEqual(g.caixa(m), (20, 30, 60, 70))

    def test_preencher_cobre_toda_a_area_entre_os_cantos(self):
        # no notebook nada passa na frente: os marcadores na beirada também são cobertos
        q = quadro_com_verde()
        q[45:55, 20:25] = (0, 0, 0)  # marcador no meio da borda esquerda, como no vídeo
        out = g.compor(q, Image.new("RGB", (64, 40), (255, 0, 0)), preencher=True)
        self.assertGreater(int(out[50, 22][0]), 200)

    def test_cantos_de_uma_tela_girada(self):
        # o celular é um retângulo comprido, de quinas arredondadas, girado: os cantos são os 4 dele
        import math
        from PIL import ImageDraw
        for graus in (20, 39, 44, 46, 60, 120):
            a = math.radians(graus)
            esperado = [(150 + dx * math.cos(a) - dy * math.sin(a), 150 + dx * math.sin(a) + dy * math.cos(a))
                        for dx, dy in ((-80, -32), (80, -32), (80, 32), (-80, 32))]
            im = Image.new("RGB", (300, 300), (128, 128, 128))
            ImageDraw.Draw(im).polygon(esperado, fill=(0, 255, 0))
            # quinas arredondadas: um pouco de cinza em cada canto
            d = ImageDraw.Draw(im)
            for ex, ey in esperado:
                d.ellipse((ex - 4, ey - 4, ex + 4, ey + 4), fill=(128, 128, 128))
            cantos = g._cantos(g.mascara_verde(np.asarray(im)))
            achados = sorted(min(range(4), key=lambda k: (x - esperado[k][0]) ** 2 + (y - esperado[k][1]) ** 2)
                             for x, y in cantos)
            self.assertEqual(achados, [0, 1, 2, 3], (graus, cantos))
            for x, y in cantos:
                self.assertTrue(any(abs(x - ex) <= 7 and abs(y - ey) <= 7 for ex, ey in esperado), (graus, x, y))

    def test_corte_vertical_nao_sai_do_quadro(self):
        self.assertEqual(g.corte_vertical(1280, 720, 0.0), (0, 0, 405, 720))
        self.assertEqual(g.corte_vertical(1280, 720, 1.0), (875, 0, 1280, 720))
        self.assertEqual(g.corte_vertical(1280, 720, 0.5), (437, 0, 842, 720))


@unittest.skipUnless(CENAS_IMG.exists() and DADOS_JS.exists(), "quadros ainda não gerados")
class TestArquivosGerados(unittest.TestCase):
    def setUp(self):
        texto = DADOS_JS.read_text(encoding="utf-8")
        self.quadros = {nome: (int(pc), int(cel)) for nome, pc, cel in
                        re.findall(r"(\w+):\s*\{\s*pc:\s*(\d+),\s*cel:\s*(\d+)\s*\}", texto)}

    def test_dados_js_bate_com_os_arquivos(self):
        self.assertEqual(sorted(self.quadros), ["entrada", "fumaca", "nucleo", "sites", "whatsapp"])
        for nome, (pc, cel) in self.quadros.items():
            self.assertEqual(pc, len(list((CENAS_IMG / nome / "pc").glob("*.webp"))), nome)
            self.assertEqual(cel, len(list((CENAS_IMG / nome / "cel").glob("*.webp"))), nome)

    def test_peso_das_cenas(self):
        for nome in self.quadros:
            for tipo, limite in (("pc", 2.5e6), ("cel", 1.0e6)):
                peso = sum(f.stat().st_size for f in (CENAS_IMG / nome / tipo).glob("*.webp"))
                self.assertLessEqual(peso, limite, f"{nome}/{tipo}: {peso / 1e6:.2f} MB")

    def test_poster_de_cada_cena(self):
        for nome in ("entrada", "sites", "whatsapp", "nucleo"):
            self.assertTrue((CENAS_IMG / nome / "poster.webp").exists(), nome)


if __name__ == "__main__":
    unittest.main()
