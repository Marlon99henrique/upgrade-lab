"""Baixa as fotos dos sites de exemplo e grava em webp, leves.

Como usar (da raiz do projeto):
    python -m pip install --user pillow   (só na primeira vez)
    python scripts/preparar_fotos.py            (grava as que faltam)
    python scripts/preparar_fotos.py --refazer  (grava todas de novo)

Cada foto vem do Unsplash ou do Pexels (licenças livres). A lista FOTOS diz:
- o nome do arquivo (sem o tamanho),
- o endereço da imagem original,
- as larguras que o site usa (o arquivo sai como <nome>-<largura>.webp),
- o recorte opcional (esquerda, cima, direita, baixo, em fração da foto),
- "apagar" (opcional): um trecho do recorte a borrar, para sumir com logo de marca,
- a qualidade opcional do webp (padrão 78; 70 nas fotos de 1400 px ou mais).

As larguras são o dobro do maior tamanho na tela (para telas retina).
Para usar uma foto maior num site de exemplo (Tasks 7 a 9), some a
largura na lista e rode de novo. Toda foto nova precisa de uma linha em
docs/creditos-imagens.md (arquivo, autor, link da página da foto).
"""
import argparse
import io
import urllib.request
from pathlib import Path

from PIL import Image, ImageFilter

RAIZ = Path(__file__).resolve().parent.parent
PASTA = RAIZ / "site" / "img" / "exemplos"
QUALIDADE = 78
# Fotos grandes (topo do exemplo em tela cheia) saem um pouco mais leves.
QUALIDADE_GRANDE = 70

U = "https://images.unsplash.com/photo-"
P = "https://images.pexels.com/photos/"
FOTOS = [
    # Talude Arquitetura (exemplo institucional)
    {"nome": "talude-casa-noite", "url": U + "1748063578185-3d68121b11ff",
     "larguras": [640], "recorte": (0.08, 0.0, 0.92, 1.0)},
    {"nome": "talude-sala-concreto", "url": U + "1758565811178-6341e9999f48",
     "larguras": [360], "recorte": (0.0, 0.30, 1.0, 0.82)},
    {"nome": "talude-cozinha-concreto", "url": U + "1758565811430-3423f31396f9",
     "larguras": [360], "recorte": (0.0, 0.40, 1.0, 0.90)},
    # Talude: o site de exemplo completo (site/exemplos/arquitetura/)
    {"nome": "talude-topo", "url": U + "1748063578185-3d68121b11ff",
     "larguras": [1600, 2400]},
    {"nome": "talude-topo-retrato", "url": U + "1748063578185-3d68121b11ff",
     "larguras": [800], "recorte": (0.30, 0.04, 0.88, 1.0)},
    {"nome": "talude-projeto-encosta", "url": U + "1758565811178-6341e9999f48",
     "larguras": [640, 1160], "recorte": (0.0, 0.06, 1.0, 0.94)},
    {"nome": "talude-projeto-mirante", "url": U + "1774516534068-77422d9226e6",
     "larguras": [640, 980]},
    {"nome": "talude-projeto-varanda", "url": U + "1757524492552-d47a66a2b63e",
     "larguras": [800, 1600], "recorte": (0.0, 0.10, 1.0, 0.944), "qualidade": 64},
    {"nome": "talude-projeto-patio", "url": U + "1758565811430-3423f31396f9",
     "larguras": [640, 980], "recorte": (0.0, 0.10, 1.0, 0.933)},
    {"nome": "talude-projeto-ripa", "url": U + "1759435530019-10b2c9f0f315",
     "larguras": [640, 980], "recorte": (0.05, 0.0, 0.5833, 1.0), "qualidade": 60},
    {"nome": "talude-sobre-prancheta", "url": U + "1781888688940-5730c3fd5baf",
     "larguras": [640, 980], "recorte": (0.0, 0.05, 1.0, 0.883)},
    # Prumo Fisioterapia e Pilates (exemplo de serviços)
    {"nome": "prumo-estudio-pilates", "url": U + "1717500252709-05a73fc4f1da",
     "larguras": [360], "recorte": (0.10, 0.0, 0.90, 1.0)},
    # Prumo: o site de exemplo completo (site/exemplos/servicos/)
    {"nome": "prumo-topo", "url": U + "1717500252709-05a73fc4f1da",
     "larguras": [720, 1200], "recorte": (0.14, 0.0, 0.81, 1.0)},
    {"nome": "prumo-fisioterapia", "url": U + "1649751361457-01d3a696c7e6",
     "larguras": [640, 1000], "recorte": (0.0, 0.0, 0.94, 1.0)},
    {"nome": "prumo-espaco-acessorios", "url": U + "1771270786606-f5a0e57db762",
     "larguras": [640, 1000], "recorte": (0.28, 0.24, 0.97, 0.80)},
    {"nome": "prumo-espaco-solo", "url": U + "1763403921315-f2ef8697199f",
     "larguras": [640, 1000], "recorte": (0.0, 0.05, 1.0, 0.95)},
    {"nome": "prumo-aparelhos", "url": P + "25596679/pexels-photo-25596679.jpeg",
     "larguras": [640, 1000], "recorte": (0.10, 0.0, 0.76, 1.0),
     "apagar": (0.516, 0.795, 0.545, 0.832)},
    {"nome": "prumo-espaco-sala", "url": P + "25596894/pexels-photo-25596894.jpeg",
     "larguras": [640, 1280], "recorte": (0.0, 0.08, 1.0, 0.86)},
    # Ondalta (exemplo de catálogo)
    {"nome": "ondalta-fone-destaque", "url": U + "1599669454699-248893623440",
     "larguras": [480], "recorte": (0.16, 0.0, 0.84, 1.0)},
    {"nome": "ondalta-fone-estudio", "url": U + "1599855129460-58c62b60e3df",
     "larguras": [200], "recorte": (0.0, 0.40, 1.0, 0.85)},
    {"nome": "ondalta-caixa-som", "url": U + "1675319245480-215961c129f1",
     "larguras": [200], "recorte": (0.18, 0.0, 0.82, 1.0)},
    {"nome": "ondalta-relogio", "url": U + "1762768771889-39edca398901",
     "larguras": [200], "recorte": (0.27, 0.0, 0.73, 1.0)},
    # Fone Leve: a mesma foto do produto no site completo (sem logo de marca).
    {"nome": "ondalta-fones-intra", "url": U + "1606220588913-b3aacb4d2f46",
     "larguras": [200], "recorte": (0.04, 0.06, 0.96, 0.94)},
    # Ondalta: o site de exemplo completo (site/exemplos/catalogo/)
    {"nome": "ondalta-topo", "url": U + "1599669454699-248893623440",
     "larguras": [720, 1400], "recorte": (0.06, 0.0, 0.96, 1.0)},
    {"nome": "ondalta-destaque-brasa", "url": U + "1695305098144-24d4a245ff92",
     "larguras": [720, 1200], "recorte": (0.14, 0.0, 0.86, 1.0)},
    # Produtos: recorte quadrado, 400 px na grade e 800 px no detalhe.
    {"nome": "ondalta-produto-estudio", "url": U + "1599855129460-58c62b60e3df",
     "larguras": [400, 800], "recorte": (0.0, 0.25, 1.0, 0.917)},
    {"nome": "ondalta-produto-leve", "url": U + "1606220588913-b3aacb4d2f46",
     "larguras": [400, 800], "recorte": (0.19, 0.0, 0.857, 1.0)},
    {"nome": "ondalta-produto-brasa", "url": U + "1695305098144-24d4a245ff92",
     "larguras": [400, 800], "recorte": (0.219, 0.0, 0.781, 1.0)},
    {"nome": "ondalta-produto-trilho", "url": U + "1624978960894-bed9218acd39",
     "larguras": [400, 800], "recorte": (0.152, 0.0, 0.948, 1.0)},
    {"nome": "ondalta-produto-mini", "url": U + "1675319245480-215961c129f1",
     "larguras": [400, 800], "recorte": (0.167, 0.0, 0.833, 1.0)},
    {"nome": "ondalta-produto-estante", "url": U + "1608538770329-65941f62f9f8",
     "larguras": [400, 800], "recorte": (0.0, 0.2938, 1.0, 1.0)},
    {"nome": "ondalta-produto-cubo", "url": U + "1747666095272-e53fc1593e2a",
     "larguras": [400, 800], "recorte": (0.12, 0.0, 0.6825, 1.0)},
    {"nome": "ondalta-produto-pulso", "url": U + "1762768771889-39edca398901",
     "larguras": [400, 800], "recorte": (0.219, 0.0, 0.781, 1.0)},
    {"nome": "ondalta-produto-giro", "url": U + "1632794716789-42d9995fb5b6",
     "larguras": [400, 800], "recorte": (0.147, 0.0, 0.813, 1.0)},
    {"nome": "ondalta-produto-capa", "url": U + "1612188533534-a64bb2d3da17",
     "larguras": [400, 800], "recorte": (0.125, 0.0, 0.875, 1.0)},
    {"nome": "ondalta-produto-suporte", "url": U + "1605984522226-1b840e9c1de2",
     "larguras": [400, 800], "recorte": (0.0, 0.2, 1.0, 0.95)},
    {"nome": "ondalta-produto-cabo", "url": U + "1782070331586-cd832b23a434",
     "larguras": [400, 800], "recorte": (0.118, 0.0, 0.782, 1.0)},
]


def baixar(url, largura=2000):
    w = max(2000, largura)
    ajuste = f"?auto=compress&cs=tinysrgb&w={w}" if url.startswith(P) else f"?w={w}&q=85&fm=jpg"
    pedido = urllib.request.Request(url + ajuste,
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
        imagem = baixar(foto["url"], max(foto["larguras"]) * 2)
        if foto.get("recorte"):
            e, c, d, b = foto["recorte"]
            w, h = imagem.size
            imagem = imagem.crop((round(e * w), round(c * h), round(d * w), round(b * h)))
        if foto.get("apagar"):
            w, h = imagem.size
            e, c, d, b = (round(f * t) for f, t in zip(foto["apagar"], (w, h, w, h)))
            trecho = imagem.crop((e, c, d, b))
            borrado = trecho.filter(ImageFilter.MaxFilter(21)).filter(ImageFilter.GaussianBlur(4))
            mascara = Image.new("L", trecho.size, 0)
            mascara.paste(255, (6, 6, trecho.width - 6, trecho.height - 6))
            imagem.paste(borrado, (e, c), mascara.filter(ImageFilter.GaussianBlur(3)))
        for largura, destino in zip(foto["larguras"], destinos):
            altura = round(imagem.height * largura / imagem.width)
            menor = imagem.resize((largura, altura), Image.LANCZOS)
            qualidade = foto.get("qualidade") or (QUALIDADE_GRANDE if largura >= 1400 else QUALIDADE)
            menor.save(destino, "WEBP", quality=qualidade, method=6)
            print(f"{destino.name}: {largura}x{altura}, {destino.stat().st_size // 1024} KB")


if __name__ == "__main__":
    main()
