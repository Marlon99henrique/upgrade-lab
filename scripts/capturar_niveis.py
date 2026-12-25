"""Refaz a imagem de um exemplo na vitrine dos seis níveis.

Como usar (da raiz do projeto):
    python scripts/capturar_niveis.py cafe
Nomes: moveis, barbearia, cafe, oficina. Grava site/img/capturas/nivel-<nome>.webp.
"""
import io
import sys
from pathlib import Path

from PIL import Image
from playwright.sync_api import sync_playwright

SITE = Path(__file__).resolve().parent.parent / "site"
NOMES = ("moveis", "barbearia", "cafe", "oficina")


def capturar(nome):
    # a oficina é um painel com menos coisa: numa janela menor ela preenche melhor
    largura, altura = (1040, 650) if nome == "oficina" else (1280, 800)
    with sync_playwright() as p:
        navegador = p.chromium.launch()
        pagina = navegador.new_page(viewport={"width": largura, "height": altura})
        pagina.goto((SITE / "exemplos" / nome / "index.html").as_uri())
        pagina.add_style_tag(content=":root{--altura-faixa:0px!important}.faixa-exemplo{display:none!important}")
        if nome == "oficina":
            pagina.click(".entrada .azul")
            pagina.mouse.move(0, 0)
        pagina.wait_for_timeout(700)
        foto = Image.open(io.BytesIO(pagina.screenshot())).convert("RGB")
        navegador.close()
    destino = SITE / "img" / "capturas" / f"nivel-{nome}.webp"
    foto.save(destino, quality=80, method=6)
    print("Gravada:", destino)


if __name__ == "__main__":
    if len(sys.argv) != 2 or sys.argv[1] not in NOMES:
        sys.exit("Diga qual: " + ", ".join(NOMES))
    capturar(sys.argv[1])
