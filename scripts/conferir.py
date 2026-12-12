"""Abre cada página do site no Chrome, em várias larguras, e confere o básico.

Como usar (da raiz do projeto):
    python -m pip install --user playwright   (só na primeira vez; usa o
                                               Google Chrome do computador)
    python scripts/conferir.py [--js on|off] [--movimento on|off]

- --js off: abre sem JavaScript (o site precisa funcionar assim).
- --movimento off: abre como quem pediu "reduzir movimento".
- Salva as capturas em testes/capturas/<pagina>-<largura>.png.
- Imprime "FALHA: ..." para cada problema e sai com código 1 se houver algum.

Para somar uma checagem, escreva uma função checar_<nome>(page, url) que
devolve uma lista de textos de falha e ponha-a na lista CHECAGENS.
"""
import argparse
import http.server
import socketserver
import sys
import threading
from functools import partial
from pathlib import Path

RAIZ = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(RAIZ / "testes"))
from comum import SITE, paginas_html  # noqa: E402

CAPTURAS = RAIZ / "testes" / "capturas"
LARGURAS = [(360, 800), (390, 800), (768, 800), (1366, 768), (1440, 900), (1920, 900)]


def checar_rolagem_horizontal(page, url):
    """Falha se a página rola para o lado."""
    largura = page.evaluate("document.documentElement.scrollWidth")
    janela = page.evaluate("window.innerWidth")
    if largura > janela:
        return [f"rolagem horizontal ({largura}px de conteúdo para {janela}px de janela)"]
    return []


# As Tasks 5 e 11 acrescentam outras funções aqui.
CHECAGENS = [checar_rolagem_horizontal]


class _Silencioso(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass


def subir_servidor():
    """Serve site/ numa porta livre, numa thread. Devolve (servidor, porta)."""
    socketserver.TCPServer.allow_reuse_address = True
    servidor = socketserver.ThreadingTCPServer(
        ("127.0.0.1", 0), partial(_Silencioso, directory=str(SITE)))
    threading.Thread(target=servidor.serve_forever, daemon=True).start()
    return servidor, servidor.server_address[1]


def main():
    ap = argparse.ArgumentParser(description=__doc__.split("\n")[0])
    ap.add_argument("--js", choices=["on", "off"], default="on")
    ap.add_argument("--movimento", choices=["on", "off"], default="on")
    args = ap.parse_args()

    from playwright.sync_api import sync_playwright

    CAPTURAS.mkdir(parents=True, exist_ok=True)
    servidor, porta = subir_servidor()
    falhas = []
    with sync_playwright() as p:
        navegador = p.chromium.launch(channel="chrome")
        for pagina in paginas_html():
            rel = pagina.relative_to(SITE).as_posix()
            url = f"http://127.0.0.1:{porta}/{rel}"
            nome = rel[:-5].replace("/", "-")
            for largura, altura in LARGURAS:
                contexto = navegador.new_context(
                    viewport={"width": largura, "height": altura},
                    java_script_enabled=(args.js == "on"),
                    reduced_motion="reduce" if args.movimento == "off" else "no-preference",
                )
                page = contexto.new_page()
                erros = []
                page.on("pageerror", lambda e: erros.append(f"erro de JavaScript: {e}"))
                page.on("console", lambda m: erros.append(f"erro no console: {m.text}")
                        if m.type == "error" else None)
                page.goto(url, wait_until="load")
                page.wait_for_timeout(300)
                page.screenshot(path=str(CAPTURAS / f"{nome}-{largura}.png"))
                achados = list(erros)
                for checar in CHECAGENS:
                    achados += checar(page, url)
                for achado in achados:
                    falhas.append(f"FALHA: {rel} em {largura}px: {achado}")
                contexto.close()
        navegador.close()
    servidor.shutdown()

    for f in falhas:
        print(f)
    if falhas:
        print(f"{len(falhas)} falha(s).")
        sys.exit(1)
    print("Tudo certo.")


if __name__ == "__main__":
    main()
