"""Confere os documentos de direção do site novo.

Rodar da raiz do projeto:
    python -m unittest discover -s testes -p "test_docs.py" -v

- docs/direcao-de-arte.md: as seções que as outras tarefas leem.
- docs/usabilidade.md: as regras de uso no celular e no simulador.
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
    "## Simulador",
    "## Movimento",
]
SECOES_EXEMPLO = [
    "## Exemplo: arquitetura",
    "## Exemplo: serviços",
    "## Exemplo: catálogo",
]
SECOES_USABILIDADE = ["## Topo no celular", "## Simulador"]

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


if __name__ == "__main__":
    unittest.main()
