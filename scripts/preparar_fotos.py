"""Baixa as fotos dos sites de exemplo e grava em webp, leves.

Como usar (da raiz do projeto):
    python -m pip install --user pillow   (só na primeira vez)
    python scripts/preparar_fotos.py            (grava as que faltam)
    python scripts/preparar_fotos.py --refazer  (grava todas de novo)

Cada foto vem do Unsplash (licença livre). A lista FOTOS diz:
- o nome do arquivo (sem o tamanho),
- o endereço da imagem original,
- as larguras que o site usa (o arquivo sai como <nome>-<largura>.webp),
- o recorte opcional (esquerda, cima, direita, baixo, em fração da foto).

As larguras são o dobro do maior tamanho na tela (para telas retina).
Para usar uma foto maior num site de exemplo (Tasks 7 a 9), some a
largura na lista e rode de novo. Toda foto nova precisa de uma linha em
docs/creditos-imagens.md (arquivo, autor, link da página da foto).
"""
import argparse
import io
import urllib.request
from pathlib import Path

from PIL import Image

RAIZ = Path(__file__).resolve().parent.parent
PASTA = RAIZ / "site" / "img" / "exemplos"
QUALIDADE = 78

U = "https://images.unsplash.com/photo-"
FOTOS = [
    # Talude Arquitetura (exemplo institucional)
    {"nome": "talude-casa-noite", "url": U + "1748063578185-3d68121b11ff",
     "larguras": [640], "recorte": (0.08, 0.0, 0.92, 1.0)},
    {"nome": "talude-sala-concreto", "url": U + "1758565811178-6341e9999f48",
     "larguras": [360], "recorte": (0.0, 0.30, 1.0, 0.82)},
    {"nome": "talude-cozinha-concreto", "url": U + "1758565811430-3423f31396f9",
     "larguras": [360], "recorte": (0.0, 0.40, 1.0, 0.90)},
    # Prumo Fisioterapia e Pilates (exemplo de serviços)
    {"nome": "prumo-estudio-pilates", "url": U + "1717500252709-05a73fc4f1da",
     "larguras": [360], "recorte": (0.10, 0.0, 0.90, 1.0)},
    # Ondalta (exemplo de catálogo)
    {"nome": "ondalta-fone-destaque", "url": U + "1599669454699-248893623440",
     "larguras": [480], "recorte": (0.16, 0.0, 0.84, 1.0)},
    {"nome": "ondalta-fone-estudio", "url": U + "1599855129460-58c62b60e3df",
     "larguras": [200], "recorte": (0.0, 0.40, 1.0, 0.85)},
    {"nome": "ondalta-caixa-som", "url": U + "1675319245480-215961c129f1",
     "larguras": [200], "recorte": (0.18, 0.0, 0.82, 1.0)},
    {"nome": "ondalta-relogio", "url": U + "1762768771889-39edca398901",
     "larguras": [200], "recorte": (0.27, 0.0, 0.73, 1.0)},
    {"nome": "ondalta-fones-intra", "url": U + "1722439667098-f32094e3b1d4",
     "larguras": [200], "recorte": (0.0, 0.18, 1.0, 0.72)},
]


def baixar(url):
    pedido = urllib.request.Request(url + "?w=2000&q=85&fm=jpg",
                                    headers={"User-Agent": "Mozilla/5.0"})
    with urllib.request.urlopen(pedido, timeout=60) as resposta:
        return Image.open(io.BytesIO(resposta.read())).convert("RGB")


def main():
    ap = argparse.ArgumentParser(description=__doc__.split("\n")[0])
    ap.add_argument("--refazer", action="store_true", help="grava de novo as que já existem")
    args = ap.parse_args()
    PASTA.mkdir(parents=True, exist_ok=True)

    for foto in FOTOS:
        destinos = [PASTA / f"{foto['nome']}-{w}.webp" for w in foto["larguras"]]
        if not args.refazer and all(d.exists() for d in destinos):
            continue
        imagem = baixar(foto["url"])
        if foto.get("recorte"):
            e, c, d, b = foto["recorte"]
            w, h = imagem.size
            imagem = imagem.crop((round(e * w), round(c * h), round(d * w), round(b * h)))
        for largura, destino in zip(foto["larguras"], destinos):
            altura = round(imagem.height * largura / imagem.width)
            menor = imagem.resize((largura, altura), Image.LANCZOS)
            menor.save(destino, "WEBP", quality=QUALIDADE, method=6)
            print(f"{destino.name}: {largura}x{altura}, {destino.stat().st_size // 1024} KB")


if __name__ == "__main__":
    main()
