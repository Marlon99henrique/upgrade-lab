"""Gera as imagens PNG do site:

- site/img/og-image.png (1200x630): a prévia que aparece quando alguém
  compartilha o link no WhatsApp, Instagram ou Facebook.
- site/img/apple-touch-icon.png (180x180): o ícone quando alguém salva o
  site na tela inicial do celular.

Como usar (da raiz do projeto):
    python -m pip install --user pillow fonttools brotli   (só na primeira vez)
    python scripts/gerar_imagens.py

Para um cliente: troque as cores e os textos aqui embaixo e rode de novo.
O desenho do símbolo segue docs/direcao-de-arte.md (seção Logo).
"""
import tempfile
from pathlib import Path

from fontTools.ttLib import TTFont
from PIL import Image, ImageDraw, ImageFont

# ---------- Troque aqui para o cliente ----------
NOME = "UPGRADE LAB"
SLOGAN = "Upgrade Lab, seu laboratório de tecnologia."
LINHA = "Sites · Atendimento 24h · Automação"
OBSIDIANA = "#0E1113"
AMBAR = "#E5A93C"
APOIO = "#9CA3AF"
LINHA_ESCURA = "#22272D"
OFF_WHITE = "#F3F4F6"

RAIZ = Path(__file__).resolve().parent.parent
IMG = RAIZ / "site" / "img"
FONTES = RAIZ / "site" / "fonts"

# Símbolo em viewBox 40x40: retângulos (x, y, largura, altura) e polígonos.
SIMBOLO_RETAS = [(0, 18, 11, 22), (14, 29, 11, 11)]
SIMBOLO_POLIGONO = [(28, 6), (39, 0), (39, 40), (28, 40)]
# Favicon em viewBox 32x32 (blocos mais grossos), usado no ícone da Apple.
FAVICON_RETAS = [(6.5, 14, 5, 12), (13.5, 21, 5, 5)]
FAVICON_POLIGONO = [(20.5, 9), (25.5, 6), (25.5, 26), (20.5, 26)]


def preparar_fonte(nome):
    """Converte a letra do site (.woff2) para .ttf numa pasta temporária."""
    destino = Path(tempfile.gettempdir()) / (nome + ".ttf")
    letra = TTFont(FONTES / (nome + ".woff2"))
    letra.flavor = None
    letra.save(destino)
    return destino


def fonte(caminho, tamanho, peso):
    f = ImageFont.truetype(str(caminho), tamanho)
    f.set_variation_by_axes([peso])  # a letra é "variável": escolhemos o peso
    return f


def desenhar_simbolo(d, x, y, escala, retas, poligono):
    """Desenha os três blocos do U. (x, y) é o canto de cima à esquerda."""
    for rx, ry, rw, rh in retas:
        d.rectangle(
            [(x + rx * escala, y + ry * escala),
             (x + (rx + rw) * escala - 1, y + (ry + rh) * escala - 1)],
            fill=OFF_WHITE,
        )
    d.polygon([(x + px * escala, y + py * escala) for px, py in poligono], fill=AMBAR)


def gerar_og(titulo, texto):
    img = Image.new("RGB", (1200, 630), OBSIDIANA)
    d = ImageDraw.Draw(img)
    # grade técnica de 48 px, só na metade direita
    for x in range(600, 1200, 48):
        d.line([(x, 0), (x, 630)], fill=LINHA_ESCURA, width=1)
    for y in range(0, 630, 48):
        d.line([(600, y), (1200, y)], fill=LINHA_ESCURA, width=1)
    # linhas de planta em ângulo reto, com dois quadradinhos âmbar
    d.line([(0, 72), (360, 72), (360, 24)], fill=LINHA_ESCURA, width=2)
    d.rectangle([(357, 21), (363, 27)], fill=AMBAR)
    d.line([(1200, 552), (840, 552), (840, 606)], fill=LINHA_ESCURA, width=2)
    d.rectangle([(837, 603), (843, 609)], fill=AMBAR)
    # símbolo (120 px) e textos
    desenhar_simbolo(d, 80, 130, 3, SIMBOLO_RETAS, SIMBOLO_POLIGONO)
    f_upgrade = fonte(titulo, 64, 700)
    f_lab = fonte(titulo, 64, 400)
    d.text((232, 150), "UPGRADE", font=f_upgrade, fill=OFF_WHITE)
    largura = d.textlength("UPGRADE ", font=f_upgrade)
    d.text((232 + largura, 150), "LAB", font=f_lab, fill=OFF_WHITE)
    d.text((80, 310), SLOGAN, font=fonte(texto, 40, 500), fill=OFF_WHITE)
    d.text((80, 400), LINHA, font=fonte(texto, 32, 600), fill=AMBAR)
    img.save(IMG / "og-image.png", optimize=True)


def gerar_icone():
    """Fundo obsidiana sem cantos (o iOS arredonda) e símbolo com 56% da largura."""
    img = Image.new("RGB", (180, 180), OBSIDIANA)
    d = ImageDraw.Draw(img)
    # no favicon o símbolo ocupa x de 6.5 a 25.5 (19 de 32); escala para 56% de 180
    escala = (180 * 0.56) / 19
    ox = 90 - (16 * escala)          # centro do símbolo (x=16) no meio
    oy = 90 - (16 * escala)          # centro do símbolo (y de 6 a 26) no meio
    desenhar_simbolo(d, ox, oy, escala, FAVICON_RETAS, FAVICON_POLIGONO)
    img.save(IMG / "apple-touch-icon.png", optimize=True)


if __name__ == "__main__":
    gerar_og(preparar_fonte("space-grotesk-variavel"), preparar_fonte("inter-variavel"))
    gerar_icone()
    print("Imagens geradas em", IMG)
