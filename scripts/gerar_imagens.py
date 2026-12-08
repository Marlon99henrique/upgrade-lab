"""Gera as imagens PNG do site:

- site/img/og-image.png (1200x630): a prévia que aparece quando alguém
  compartilha o link no WhatsApp, Instagram ou Facebook.
- site/img/apple-touch-icon.png (180x180): o ícone quando alguém salva o
  site na tela inicial do celular.

Como usar (da raiz do projeto):
    python -m pip install --user pillow   (só na primeira vez)
    python scripts/gerar_imagens.py

Para um cliente: troque as cores e os textos aqui embaixo e rode de novo.
"""
import tempfile
import urllib.request
from pathlib import Path

from PIL import Image, ImageDraw, ImageFont

# ---------- Troque aqui para o cliente ----------
NOME = "Upgrade Lab"
SLOGAN = "Seu laboratório de automação e inovação."
LINHA = "Tecnologia para pequenas e médias empresas"
AZUL_NOITE = "#0B1B33"
LARANJA = "#FF8A2B"
VERDE = "#2ED3A0"
BRANCO = "#FFFFFF"
TEXTO_CLARO = "#C9D3E3"

RAIZ = Path(__file__).resolve().parent.parent
IMG = RAIZ / "site" / "img"
URL_SORA = "https://github.com/google/fonts/raw/main/ofl/sora/Sora%5Bwght%5D.ttf"


def baixar_fonte():
    """Baixa a Sora (TTF) para uma pasta temporária. Ela não vai para o site."""
    destino = Path(tempfile.gettempdir()) / "Sora-variavel.ttf"
    if not destino.exists():
        urllib.request.urlretrieve(URL_SORA, destino)
    return destino


def fonte(caminho, tamanho, peso):
    f = ImageFont.truetype(str(caminho), tamanho)
    f.set_variation_by_axes([peso])  # a Sora é "variável": escolhemos o peso
    return f


def desenhar_degraus(d, x, y, passo, grossura, cor):
    """O degrau da marca: três patamares subindo."""
    pontos = [
        (x, y), (x + passo, y), (x + passo, y - passo),
        (x + 2 * passo, y - passo), (x + 2 * passo, y - 2 * passo),
        (x + 3 * passo, y - 2 * passo),
    ]
    d.line(pontos, fill=cor, width=grossura, joint="curve")


def gerar_og(sora):
    img = Image.new("RGB", (1200, 630), AZUL_NOITE)
    d = ImageDraw.Draw(img)
    desenhar_degraus(d, 80, 150, 34, 12, LARANJA)
    d.text((80, 200), NOME, font=fonte(sora, 104, 700), fill=BRANCO)
    d.text((84, 345), SLOGAN, font=fonte(sora, 46, 600), fill=VERDE)
    d.text((84, 440), LINHA, font=fonte(sora, 34, 400), fill=TEXTO_CLARO)
    d.rectangle([(0, 600), (1200, 630)], fill=LARANJA)
    img.save(IMG / "og-image.png", optimize=True)


def gerar_icone(sora):
    img = Image.new("RGB", (180, 180), AZUL_NOITE)
    d = ImageDraw.Draw(img)
    desenhar_degraus(d, 38, 136, 34, 16, LARANJA)
    img.save(IMG / "apple-touch-icon.png", optimize=True)


if __name__ == "__main__":
    caminho_sora = baixar_fonte()
    gerar_og(caminho_sora)
    gerar_icone(caminho_sora)
    print("Imagens geradas em", IMG)
