"""Confere os documentos de direção do site novo.

Rodar da raiz do projeto:
    python -m unittest discover -s testes -p "test_docs.py" -v

- docs/direcao-de-arte.md: as seções que as outras tarefas leem.
- docs/usabilidade.md: as regras de uso no celular.
- docs/textos-laboratorio.md: os textos das 11 estações do laboratório.
"""
import re
import unittest
from pathlib import Path

RAIZ = Path(__file__).resolve().parent.parent
DOCS = RAIZ / "docs"

SECOES_DIRECAO = [
    "## Logo",
    "## Topo",
    "## Exemplo: arquitetura",
    "## Exemplo: serviços",
    "## Exemplo: catálogo",
    "## Movimento",
]
SECOES_EXEMPLO = [
    "## Exemplo: arquitetura",
    "## Exemplo: serviços",
    "## Exemplo: catálogo",
]
SECOES_USABILIDADE = ["## Topo no celular"]

HEX = re.compile(r"#[0-9A-Fa-f]{6}\b")


def ler_doc(nome):
    caminho = DOCS / nome
    if not caminho.exists():
        raise AssertionError(f"Falta o arquivo docs/{nome}.")
    return caminho.read_text(encoding="utf-8")


def trecho_da_secao(texto, titulo):
    """Devolve o texto da seção (do título até o próximo '## ')."""
    linhas = texto.splitlines()
    dentro = False
    trecho = []
    for linha in linhas:
        if linha.strip() == titulo:
            dentro = True
            continue
        if dentro and linha.startswith("## "):
            break
        if dentro:
            trecho.append(linha)
    return "\n".join(trecho)


def titulos(texto):
    return {linha.strip() for linha in texto.splitlines() if linha.startswith("## ")}


class TestDocs(unittest.TestCase):
    def test_direcao_de_arte_tem_secoes(self):
        texto = ler_doc("direcao-de-arte.md")
        existentes = titulos(texto)
        for titulo in SECOES_DIRECAO:
            self.assertIn(titulo, existentes, f"Falta a seção '{titulo}' na direção de arte.")
        for titulo in SECOES_EXEMPLO:
            trecho = trecho_da_secao(texto, titulo)
            self.assertRegex(trecho, HEX, f"A seção '{titulo}' precisa de cores em hex (#RRGGBB).")
            self.assertIn("Nome:", trecho, f"A seção '{titulo}' precisa dizer 'Nome:' do exemplo.")

    def test_usabilidade_existe(self):
        texto = ler_doc("usabilidade.md")
        existentes = titulos(texto)
        for titulo in SECOES_USABILIDADE:
            self.assertIn(titulo, existentes, f"Falta a seção '{titulo}' na usabilidade.")


ESTACOES = [
    "Entrada", "Presença", "Formatos", "Método",
    "Atendimento 24h", "Automação",
    "Como contratar", "Projetos", "Quem está por trás", "Dúvidas", "Contato",
]


class TestTextosLaboratorio(unittest.TestCase):
    def setUp(self):
        self.texto = ler_doc("textos-laboratorio.md")

    def test_onze_estacoes_em_ordem(self):
        achados = [l.strip() for l in self.texto.splitlines() if re.match(r"## \d+ · ", l)]
        esperados = [f"## {k} · {nome}" for k, nome in enumerate(ESTACOES)]
        self.assertEqual(achados, esperados, "As 11 estações precisam estar em ordem, de 0 a 10.")

    def test_sem_preco_e_termos_proibidos(self):
        self.assertNotIn("R$", self.texto)
        self.assertNotRegex(self.texto, r"(?i)\d\s*(mil\s+)?reais")
        for palavra in ("formado", "semestre", "bike", "brasília"):
            self.assertNotIn(palavra, self.texto.lower(), f"Palavra proibida: {palavra}")

    def test_modelos_de_cobranca(self):
        for trecho in ("adesão + mensalidade", "orçamento por problema", "até 10 dias corridos"):
            self.assertIn(trecho, self.texto, f"Falta '{trecho}' nos textos.")


class TestCenas(unittest.TestCase):
    """scripts/cenas.json: as 4 cenas do fundo em vídeo (Tarefa 1 do plano de 2026-12-21)."""

    LICENCA = "Mixkit Stock Video Free License"

    def setUp(self):
        import json
        caminho = RAIZ / "scripts" / "cenas.json"
        if not caminho.exists():
            raise AssertionError("Falta scripts/cenas.json.")
        self.dados = json.loads(caminho.read_text(encoding="utf-8"))
        self.cenas = self.dados["cenas"]

    def test_quatro_cenas_em_ordem(self):
        self.assertEqual([c["nome"] for c in self.cenas], ["entrada", "sites", "whatsapp", "nucleo"])

    def test_licenca_livre(self):
        for c in self.cenas + [self.dados["fumaca"]]:
            self.assertEqual(c["licenca"], self.LICENCA, c.get("nome", "fumaca"))
            self.assertTrue(c["fonte"].startswith("https://mixkit.co/free-stock-video/"), c["fonte"])

    def test_tela_verde_nas_cenas_certas(self):
        por_nome = {c["nome"]: c for c in self.cenas}
        for nome in ("sites", "whatsapp"):
            self.assertIsNotNone(por_nome[nome]["tela"], nome)
            self.assertTrue((RAIZ / por_nome[nome]["tela"]).exists(), por_nome[nome]["tela"])
        for nome in ("entrada", "nucleo"):
            self.assertIsNone(por_nome[nome]["tela"], nome)

    @unittest.skipUnless((RAIZ / "arquivos" / "cenas").exists(), "os vídeos ficam fora do Git (só no computador do Marlon)")
    def test_videos_existem(self):
        for c in self.cenas + [self.dados["fumaca"]]:
            self.assertTrue((RAIZ / c["video"]).exists(), c["video"])

    def test_direcao_cita_o_fundo(self):
        self.assertIn("Fundo em vídeo (2026-12-21)", ler_doc("direcao-de-arte.md"))


class TestTextosCapitulos(unittest.TestCase):
    """docs/textos-laboratorio.md, seção "Página que rola (2026-12-21)"."""

    def setUp(self):
        texto = ler_doc("textos-laboratorio.md")
        marca = "## Página que rola (2026-12-21)"
        self.assertIn(marca, texto)
        self.secao = texto.split(marca, 1)[1]

    def test_quatro_aberturas(self):
        aberturas = re.findall(r"^Título de abertura: (.+)$", self.secao, re.M)
        self.assertEqual(len(aberturas), 4)
        for a in aberturas:
            self.assertLessEqual(len(a.split()), 6, a)

    def test_sem_laboratorio_3d(self):
        for termo in ("Role para entrar", "Zona", "estação"):
            self.assertNotIn(termo, self.secao)

    def test_rotulos_novos(self):
        rotulos = re.findall(r"^- `#(\w+)`: (.+)$", self.secao, re.M)
        self.assertEqual([r[0] for r in rotulos],
                         ["inicio", "presenca", "formatos", "metodo", "atendimento", "automacao",
                          "contratar", "projetos", "quem", "duvidas", "contato"])


if __name__ == "__main__":
    unittest.main()
