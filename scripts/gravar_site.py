"""Grava um site de exemplo descendo a tela, com os efeitos dele, para a vitrine de Serviços.

Uso (na pasta do projeto):  python scripts/gravar_site.py prumo   (ou talude, ondalta, vellora)
Cria site/img/capturas/<nome>.mp4 e a imagem parada <nome>-poster.webp.

O tempo da página anda quadro a quadro (40 ms por quadro), e não no relógio do computador.
Por isso o movimento sai liso mesmo num computador lento. Leva uns 2 minutos.
Precisa de: playwright, pillow e imageio-ffmpeg.
"""
import functools
import http.server
import io
import subprocess
import sys
import threading
from pathlib import Path

RAIZ = Path(__file__).resolve().parent.parent
TELA = {"width": 1360, "height": 850}   # 16:10, como a janela da vitrine
SAIDA = (960, 600)
QUADRO = 40                             # ms (25 quadros por segundo)

COMPRESSAO = {"talude": "33"}            # maior = arquivo mais leve (a Talude tem muita foto)

# Cada passo: (o que fazer, ...). "ir" para na seção; "ficar" espera; o resto mexe na página.
ROTEIROS = {
    "prumo": ("exemplos/servicos/", [
        ("mouse", 900, 300), ("ficar", 1.6), ("mouse", 1040, 420), ("ficar", 1.6), ("mouse", 8, 842),
        ("ir", ".tratamento:nth-of-type(1)", 2.4), ("ficar", 1.0),
        ("ir", ".tratamento:nth-of-type(2)", 1.6), ("ficar", 0.9),
        ("ir", ".tratamento:nth-of-type(3)", 1.6), ("ficar", 0.9),
        ("ir", "#avaliacao .passos", 2.4), ("ficar", 0.8),
        ("ir", "#avaliacao .passo:last-child", 2.0), ("ficar", 0.8),
        ("ir", "#espaco", 2.0), ("ficar", 0.9), ("fim-de", "#espaco", 2.2), ("ficar", 0.6),
        ("ir", "#horarios", 1.8), ("ficar", 1.6),
        ("ir", "#perguntas", 1.8), ("ficar", 0.4), ("tocar", ".pergunta summary"), ("ficar", 1.8),
        ("ir", ".montar", 2.2), ("ficar", 0.8),
        ("tocar", ".montar input[value=aparelhos]"), ("ficar", 0.9),
        ("tocar", ".montar input[value=quinta]"), ("ficar", 0.8),
        ("tocar", ".montar input[value='de manhã']"), ("ficar", 2.0),
        ("ir", ".rodape", 1.6), ("ficar", 1.4),
        ("topo", 2.6), ("ficar", 0.6),
    ]),
    "talude": ("exemplos/arquitetura/", [
        ("ficar", 1.6), ("ir", "#manifesto", 3.0), ("ficar", 0.8),
        ("ir", ".projeto--encosta", 2.4), ("ficar", 0.6),
        ("tocar", ".projeto--encosta .projeto__abrir"), ("ficar", 1.8),
        ("tocar", ".prancheta [data-passo='1']"), ("ficar", 1.5),
        ("tocar", ".prancheta__fechar"), ("ficar", 0.5),
        ("ir", ".projeto--varanda", 2.6), ("ficar", 0.5),
        ("ir", "#corte", 3.0), ("fim-de", "#corte", 5.0), ("ficar", 0.4),
        ("arrastar", ".hora__barra", 16, 3.0), ("ficar", 0.8),
        ("ir", "#sobre", 2.0), ("ficar", 0.9),
        ("ir", "#o-que-fazemos", 1.8), ("ficar", 0.8),
        ("ir", ".montar", 2.6), ("ficar", 0.6),
        ("tocar", ".montar input[value=sobe]"), ("ficar", 1.2),
        ("tocar", ".montar input[value=desce]"), ("ficar", 1.8),
        ("ir", ".rodape", 1.6), ("ficar", 1.2),
        ("topo", 2.6), ("ficar", 0.6),
    ]),
    "ondalta": ("exemplos/catalogo/", [
        ("mouse", 700, 300), ("ficar", 1.0), ("mouse", 980, 420), ("ficar", 1.6), ("mouse", 8, 842),
        ("ir", "#catalogo", 2.4), ("ficar", 0.7),
        ("tocar", ".filtro[data-categoria=relogios]"), ("ficar", 1.3),
        ("tocar", ".filtro[data-categoria=fones]"), ("ficar", 1.2),
        ("tocar", "li.produto:not([hidden]) .quanto__por"), ("ficar", 1.4),
        ("tocar", ".filtro[data-categoria=todas]"), ("ficar", 1.0),
        ("ir", ".guia__resposta", 3.2), ("ficar", 0.7),
        ("tocar", "#ajuda input[value=casa]"), ("ficar", 1.2),
        ("tocar", "#ajuda input[value=todos]"), ("ficar", 1.2),
        ("tocar", ".guia__resposta .quanto__por"), ("ficar", 1.3),
        ("ir", "#destaque", 2.0), ("ficar", 1.2),
        ("tocar", ".destaque__troca button:nth-of-type(2)"), ("ficar", 1.5),
        ("tocar", ".destaque__troca button:nth-of-type(3)"), ("ficar", 1.5),
        ("ir", "#como-pedir", 2.2), ("ficar", 1.4),
        ("tocar", ".sacola"), ("ficar", 1.8),
        ("tocar", ".pedido__avancar"), ("ficar", 1.0),
        ("tocar", "[name=entrega][value=rapida]"), ("ficar", 1.4),
        ("tocar", ".pedido__avancar"), ("ficar", 1.0),
        ("tocar", "[name=pagar][value=cartao]"), ("ficar", 1.4),
        ("tocar", ".pedido__avancar"), ("ficar", 1.4),
        ("tocar", ".rastro__passar"), ("ficar", 1.0), ("tocar", ".rastro__passar"), ("ficar", 1.4),
        ("tocar", ".pedido__fechar"), ("ficar", 0.5),
        ("ir", ".rodape", 2.4), ("ficar", 1.0),
        ("topo", 2.6), ("ficar", 0.6),
    ]),
    "vellora": ("exemplos/moda/", [
        ("ficar", 1.4),
        ("tocar", "#op-gola"), ("ficar", 1.4), ("tocar", "#op-pantalona"), ("ficar", 1.4),
        ("tocar", "#op-casaco"), ("ficar", 1.4), ("tocar", ".look__pecas [data-cor=marinho]"), ("ficar", 1.5),
        ("tocar", "#op-casaco"), ("ficar", 0.8), ("tocar", "#op-vestido"), ("ficar", 1.6),
        ("tocar", ".look__pecas [data-cor=carmim]"), ("ficar", 1.6),
        ("ir", "#looks", 2.4), ("ficar", 1.6),
        ("ir", ".cartas", 2.6), ("ficar", 1.2),
        ("ir", ".perto", 3.0), ("ficar", 1.2),
        ("ir", "#tamanhos", 2.4), ("arrastar", ".reguas input", 104, 1.6), ("ficar", 1.0),
        ("topo", 2.8), ("ficar", 0.4),
        ("tocar", "[data-pedir]"), ("ficar", 0.6), ("tocar", ".sacola"), ("ficar", 2.4),
        ("tocar", "[data-fechar]"), ("ficar", 0.8),
        ("tocar", "#op-blusa"), ("tocar", "#op-saia"), ("ficar", 1.4),
    ]),
}

PASSO_DAS_ANIMACOES = """(ms) => {
  for (const a of document.getAnimations()) {
    if (a.playState === 'finished') continue;
    if (!a.__presa) { a.pause(); a.__presa = true; }
    const fim = a.effect.getComputedTiming().endTime;
    const t = (a.currentTime || 0) + ms;
    if (t >= fim) a.finish(); else a.currentTime = t;
  }
}"""


def servir(pasta):
    class Mudo(http.server.SimpleHTTPRequestHandler):
        def log_message(self, *a):
            pass
    srv = http.server.ThreadingHTTPServer(("127.0.0.1", 0), functools.partial(Mudo, directory=str(pasta)))
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    return srv


def gravar(nome):
    import imageio_ffmpeg
    from PIL import Image
    from playwright.sync_api import sync_playwright

    caminho, roteiro = ROTEIROS[nome]
    destino = RAIZ / "site" / "img" / "capturas"
    srv = servir(RAIZ / "site")
    ff = subprocess.Popen(
        [imageio_ffmpeg.get_ffmpeg_exe(), "-loglevel", "error", "-y", "-f", "image2pipe", "-c:v", "mjpeg",
         "-r", str(1000 // QUADRO), "-i", "-", "-vf", "scale=%d:%d:flags=lanczos" % SAIDA, "-c:v", "libx264",
         "-preset", "slow", "-crf", COMPRESSAO.get(nome, "30"), "-pix_fmt", "yuv420p", "-movflags", "+faststart", "-an",
         str(destino / f"{nome}.mp4")], stdin=subprocess.PIPE)
    with sync_playwright() as p:
        pag = p.chromium.launch().new_context(viewport=TELA).new_page()
        # terça, 10h em Brasília: a tabela de horários mostra "Aberto agora"
        pag.clock.install(time="2026-01-13T13:00:00Z")
        pag.goto(f"http://127.0.0.1:{srv.server_port}/{caminho}")
        pag.add_style_tag(content=":root{--altura-faixa:0px!important}.faixa-exemplo,.aviso-exemplo{display:none!important}"
                                  "html{scroll-behavior:auto!important}*{outline:none!important}::-webkit-scrollbar{display:none}")
        pag.evaluate("""async () => { document.querySelectorAll('img').forEach(i => i.loading = 'eager');
            await Promise.all([...document.images].map(i => i.decode().catch(() => 0))); await document.fonts.ready; }""")
        pag.clock.pause_at("2026-01-13T13:01:00Z")
        pag.wait_for_timeout(2500)  # a entrada do topo termina antes da imagem parada
        quadros = 0

        def quadro():
            nonlocal quadros
            pag.clock.run_for(QUADRO)
            pag.evaluate(PASSO_DAS_ANIMACOES, QUADRO)
            foto = pag.screenshot(type="jpeg", quality=94)
            if not quadros:
                Image.open(io.BytesIO(foto)).resize(SAIDA, Image.LANCZOS).save(
                    destino / f"{nome}-poster.webp", quality=82, method=6)
            ff.stdin.write(foto)
            quadros += 1

        def rolar(ate, segundos):
            de = pag.evaluate("scrollY")
            n = max(1, round(segundos * 1000 / QUADRO))
            for i in range(1, n + 1):
                t = i / n
                suave = t * t * t * (t * (6 * t - 15) + 10)  # sai e chega devagar
                pag.evaluate("y => scrollTo(0, y)", de + (ate - de) * suave)
                quadro()

        for passo in roteiro:
            acao = passo[0]
            if acao == "ficar":
                for _ in range(round(passo[1] * 1000 / QUADRO)):
                    quadro()
            elif acao == "mouse":
                pag.mouse.move(passo[1], passo[2], steps=4)
            elif acao == "tocar":
                pag.eval_on_selector(passo[1], "e => e.click()")
            elif acao == "arrastar":  # uma barra: até o valor, em tantos segundos
                de = float(pag.eval_on_selector(passo[1], "e => e.value"))
                n = round(passo[3] * 1000 / QUADRO)
                for i in range(1, n + 1):
                    pag.eval_on_selector(passo[1], "(e, v) => { e.value = v; e.dispatchEvent(new Event('input', {bubbles: true})); }",
                                         de + (passo[2] - de) * i / n)
                    quadro()
            elif acao == "topo":
                rolar(0, passo[1])
            else:  # ir (centraliza, ou alinha ao cabeçalho se for alto) e fim-de
                ate = pag.eval_on_selector(passo[1], """(e, fim) => { const r = e.getBoundingClientRect(), h = innerHeight;
                    const y = fim ? r.bottom - h : r.height > h - 90 ? r.top - 60 : r.top - (h + 60 - r.height) / 2;
                    return Math.max(0, Math.min(document.documentElement.scrollHeight - h, y + scrollY)); }""", acao == "fim-de")
                rolar(ate, passo[2])
    ff.stdin.close()
    ff.wait()
    srv.shutdown()
    arq = destino / f"{nome}.mp4"
    print(f"{arq.name}: {quadros * QUADRO / 1000:.0f} s, {arq.stat().st_size // 1024} KB")


if __name__ == "__main__":
    if len(sys.argv) != 2 or sys.argv[1] not in ROTEIROS:
        sys.exit("Uso: python scripts/gravar_site.py " + "|".join(ROTEIROS))
    gravar(sys.argv[1])
