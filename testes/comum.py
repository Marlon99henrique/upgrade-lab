"""Ajudantes compartilhados pelos testes e pelo scripts/conferir.py."""
import struct
from html.parser import HTMLParser
from pathlib import Path

RAIZ = Path(__file__).resolve().parent.parent
SITE = RAIZ / "site"


def ler(caminho_relativo):
    """Lê um arquivo dentro de site/ como texto (aceita subpastas)."""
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
    """Lê site/<caminho_relativo> (pode ter subpastas) e devolve uma Pagina."""
    pagina = Pagina()
    pagina.feed(ler(caminho_relativo))
    return pagina


def paginas_html():
    """Todas as páginas .html dentro de site/, em qualquer subpasta."""
    return sorted(SITE.rglob("*.html"))


def tamanho_png(caminho):
    """Largura e altura de um PNG, lidas do cabeçalho do arquivo."""
    with open(caminho, "rb") as f:
        cabecalho = f.read(24)
    assert cabecalho[:4] == bytes([0x89]) + b"PNG", f"não é PNG: {caminho}"
    return struct.unpack(">II", cabecalho[16:24])
