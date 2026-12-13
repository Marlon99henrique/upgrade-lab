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
from urllib.parse import urlparse

RAIZ = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(RAIZ / "testes"))
from comum import SITE, paginas_html  # noqa: E402

CAPTURAS = RAIZ / "testes" / "capturas"
LARGURAS = [(320, 800), (360, 800), (390, 800), (768, 800), (1280, 800), (1366, 768), (1440, 900), (1920, 900)]


def checar_rolagem_horizontal(page, url):
    """Falha se a página rola para o lado. Com o movimento ligado, mede
    também no fim da página, com as telas da vitrine 3D giradas para o
    outro lado (no alto da página elas estão em -12°; no fim, em 12°)."""
    def medir(onde):
        largura = page.evaluate("document.documentElement.scrollWidth")
        janela = page.evaluate("window.innerWidth")
        if largura > janela:
            return [f"rolagem horizontal{onde} ({largura}px de conteúdo para {janela}px de janela)"]
        return []
    falhas = medir("")
    if not falhas and _movimento_ligado(page) and page.query_selector(".vitrine"):
        page.evaluate("window.scrollTo({ top: document.documentElement.scrollHeight, behavior: 'instant' })")
        page.wait_for_timeout(1200)  # o scrub da vitrine leva ~1 s para chegar
        falhas = medir(" no fim da página")
        page.evaluate("window.scrollTo({ top: 0, behavior: 'instant' })")
        page.wait_for_timeout(300)
    return falhas


_MEDIR_TOPO = """() => {
  const sec = document.querySelector('#inicio');
  if (!sec) return null;
  const caixa = (el) => { if (!el) return null; const r = el.getBoundingClientRect();
    return {top: r.top, bottom: r.bottom, left: r.left, right: r.right}; };
  const texto = [...sec.querySelectorAll('p')].find(p => p.textContent.includes('Criamos sites'));
  return {
    h1: caixa(sec.querySelector('h1')),
    texto: caixa(texto),
    botao: caixa(sec.querySelector('a.botao[href="#contato"]')),
    link: caixa(sec.querySelector('a.link-secundario[href="#projetos"]')),
    telas: caixa(sec.querySelector('.telas')),
  };
}"""


def checar_topo_cabe(page, url):
    """No índice: em 1366x768, título, texto e os dois botões aparecem sem
    rolar e não ficam embaixo das telas. Em 360 px, o título e o botão
    principal cabem num celular de 640 px de altura."""
    if urlparse(url).path != "/index.html":  # só o índice principal (não os exemplos)
        return []
    largura = page.evaluate("window.innerWidth")
    if largura not in (1366, 360):
        return []
    medidas = page.evaluate(_MEDIR_TOPO)
    if not medidas:
        return ["o índice não tem a seção #inicio"]
    falhas = [f"#inicio sem {nome}" for nome, caixa in medidas.items() if caixa is None]
    if falhas:
        return falhas
    if largura == 360:
        for nome in ("h1", "botao"):
            if medidas[nome]["bottom"] > 640:
                falhas.append(f"topo: {nome} termina em {medidas[nome]['bottom']:.0f}px (> 640)")
        return falhas
    telas = medidas["telas"]
    for nome in ("h1", "texto", "botao", "link"):
        caixa = medidas[nome]
        if caixa["bottom"] > 768:
            falhas.append(f"topo: {nome} termina em {caixa['bottom']:.0f}px (> 768)")
        cruza = (caixa["left"] < telas["right"] and caixa["right"] > telas["left"]
                 and caixa["top"] < telas["bottom"] and caixa["bottom"] > telas["top"])
        if cruza:
            falhas.append(f"topo: {nome} fica embaixo das telas")
    return falhas


# ---------- Movimento (Task 11) ----------

# Mede a opacidade "de verdade" (a do elemento vezes a de todos os pais),
# o corte (clip-path) e o traço das linhas de cada alvo. Devolve só os que
# estão escondidos, cortados ou com a linha por desenhar.
_ESCONDIDOS = """() => {
  const visivel = (el) => el.getClientRects().length > 0;
  const opacidade = (el) => {
    let o = 1;
    for (let e = el; e && e.nodeType === 1; e = e.parentElement) {
      o *= parseFloat(getComputedStyle(e).opacity);
    }
    return o;
  };
  const nome = (el) => {
    const id = el.closest('[id]');
    return el.tagName.toLowerCase() + (el.className && el.className.baseVal === undefined
      ? '.' + String(el.className).trim().split(/\\s+/).join('.') : '')
      + (id ? ' em #' + id.id : '') + ' "' + (el.textContent || '').trim().slice(0, 30) + '"';
  };
  const ruins = [];
  // A tela de "Como funciona" (sem o rascunho, que some no estado
  // "pronto") e as mini-telas do celular também terminam visíveis.
  const alvos = new Set([...document.querySelectorAll(
    'h2, .tela, .tela [data-camada], .tela [data-camada] img, [data-entrada], ' +
    '.tela-montagem:not(.etapa-mini__tela) [data-camada]:not([data-camada="rascunho"]), ' +
    '.tela-montagem:not(.etapa-mini__tela) [data-selo], ' +
    '.tela-montagem:not(.etapa-mini__tela) [data-cuidado], .etapa-mini')]);
  for (const el of alvos) {
    if (!visivel(el)) continue;
    const o = opacidade(el);
    const cs = getComputedStyle(el);
    if (o < 0.999) ruins.push(nome(el) + ' com opacidade ' + o.toFixed(2));
    else if (cs.clipPath && cs.clipPath !== 'none' && !/inset\\(0(px|%)?\\)/.test(cs.clipPath))
      ruins.push(nome(el) + ' cortado (' + cs.clipPath + ')');
    else if (/scale\\(|matrix\\(/.test(cs.transform) && el.getBoundingClientRect().height < 1)
      ruins.push(nome(el) + ' achatado (' + cs.transform + ')');
  }
  for (const linha of document.querySelectorAll('[data-linha]')) {
    if (!visivel(linha)) continue;
    const cs = getComputedStyle(linha);
    if (cs.strokeDasharray !== 'none' && parseFloat(cs.strokeDashoffset) > 0.5)
      ruins.push('linha de planta por desenhar em #' + (linha.closest('[id]') || {}).id);
  }
  return ruins;
}"""

# Desce a página inteira aos poucos (para cada entrada ter a sua vez) e
# espera as animações acabarem.
_DESCER_TUDO = """async () => {
  const dormir = (ms) => new Promise((r) => setTimeout(r, ms));
  const passo = Math.max(200, Math.round(innerHeight * 0.6));
  // "instant": sem a rolagem suave do CSS, cada passo chega na hora.
  for (let y = 0; y < document.documentElement.scrollHeight; y += passo) {
    window.scrollTo({ top: y, behavior: 'instant' });
    await dormir(90);
  }
  window.scrollTo({ top: document.documentElement.scrollHeight, behavior: 'instant' });
  await dormir(2000);
}"""


def _movimento_ligado(page):
    return page.evaluate("document.documentElement.classList.contains('movimento-ligado')")


def checar_sem_esconder(page, url):
    """Todo h2, toda tela do topo (com as suas camadas) e todo [data-entrada]
    terminam visíveis: opacidade 1, sem corte e linhas desenhadas.
    - Com --js off ou --movimento off: confere na hora (nada pode começar
      escondido).
    - Com o movimento ligado: desce a página inteira, espera e confere
      (nenhuma animação pode deixar algo escondido para trás)."""
    if _movimento_ligado(page):
        page.evaluate(_DESCER_TUDO)
    ruins = page.evaluate(_ESCONDIDOS)
    if _movimento_ligado(page):
        page.evaluate("window.scrollTo({ top: 0, behavior: 'instant' })")
        page.wait_for_timeout(300)
    return [f"escondido: {r}" for r in ruins]


_LINKS_DO_MENU = """() => [...document.querySelectorAll('#menu-principal ul a[href^="#"]')]
  .filter((a) => !a.closest('[hidden]')).map((a) => a.getAttribute('href'))"""


def _esperar_parar(page):
    """Espera a rolagem parar (scrollY igual por 4 olhadas seguidas).
    A espera fica no Python: com --js off, o setTimeout da página não roda."""
    antes, parado = -1, 0
    for _ in range(60):
        if parado >= 4:
            break
        page.wait_for_timeout(100)
        agora = page.evaluate("scrollY")
        parado = parado + 1 if agora == antes else 0
        antes = agora


_MEDIR_TITULO = """(alvo) => {
  const sec = document.querySelector(alvo);
  const titulo = sec && sec.querySelector('h1, h2');
  if (!titulo) return null;
  const r = titulo.getBoundingClientRect();
  // Onde o cabeçalho termina na tela. Preso no alto, é a altura dele; sem
  // JS ele não gruda (rola junto) e pode já ter saído da tela (0).
  const topo = document.querySelector('.topo');
  const fim = topo ? Math.max(0, topo.getBoundingClientRect().bottom) : 0;
  return { top: r.top, bottom: r.bottom, altura: innerHeight, cabecalho: Math.round(fim) };
}"""


def checar_ancora_visivel(page, url):
    """No índice (1366 e 390 px): clica em cada link do menu. O título da
    seção para abaixo do cabeçalho e dentro da tela."""
    if urlparse(url).path != "/index.html":
        return []
    if page.evaluate("window.innerWidth") not in (1366, 390):
        return []
    falhas = []
    for alvo in page.evaluate(_LINKS_DO_MENU):
        link = page.locator(f'#menu-principal ul a[href="{alvo}"]')
        if not link.is_visible():
            botao = page.locator(".topo__menu-botao")
            if botao.is_visible():
                botao.click()
        if not link.is_visible():
            falhas.append(f"âncora {alvo}: link do menu não aparece")
            continue
        link.click()
        _esperar_parar(page)
        m = page.evaluate(_MEDIR_TITULO, alvo)
        if m is None:
            falhas.append(f"âncora {alvo}: seção sem título")
            continue
        if m["top"] < m["cabecalho"] - 1:
            falhas.append(f"âncora {alvo}: título em {m['top']:.0f}px, embaixo do "
                          f"cabeçalho ({m['cabecalho']}px)")
        if m["bottom"] > m["altura"]:
            falhas.append(f"âncora {alvo}: título termina em {m['bottom']:.0f}px, "
                          f"fora da tela ({m['altura']}px)")
    page.evaluate("window.scrollTo({ top: 0, behavior: 'instant' })")
    return falhas


# ---------- Como funciona (Task 12) ----------

_LER_COMO_FUNCIONA = """() => {
  const sec = document.querySelector('#como-funciona');
  const etapas = [...sec.querySelectorAll('li[data-etapa]')];
  const tela = sec.querySelector('.tela-montagem:not(.etapa-mini__tela)');
  const rascunho = tela.querySelector('.tm-rascunho');
  const opacidade = (el) => {
    let o = 1;
    for (let e = el; e && e.nodeType === 1; e = e.parentElement) o *= parseFloat(getComputedStyle(e).opacity);
    return o;
  };
  return {
    atuais: etapas.map((li, i) => li.getAttribute('aria-current') === 'step' ? i : -1).filter((i) => i >= 0),
    outros: etapas.filter((li) => li.hasAttribute('aria-current') && li.getAttribute('aria-current') !== 'step').length,
    total: etapas.length,
    estado: tela.getAttribute('data-estado'),
    rascunhoEscondido: rascunho ? rascunho.hidden : true,
    telaTopo: tela.getBoundingClientRect().top,
    selo: opacidade(tela.querySelector('[data-selo]')),
    cuidado: opacidade(tela.querySelector('[data-cuidado]')),
  };
}"""

# Rola até a etapa `i` passar do meio da tela (+ `mais` px) ou, com i = -1,
# até o fim da seção (o fim dela encosta no fim da tela).
_ROLAR_COMO_FUNCIONA = """([i, mais]) => {
  const sec = document.querySelector('#como-funciona');
  const etapas = sec.querySelectorAll('li[data-etapa]');
  const alvo = i < 0
    ? sec.getBoundingClientRect().bottom + scrollY - innerHeight
    : etapas[i].getBoundingClientRect().top + scrollY - innerHeight * 0.5 + 40 + mais;
  window.scrollTo({ top: Math.max(0, alvo), behavior: 'instant' });
}"""

ESTADOS = ["rascunho", "cores", "conteudo", "pronto", "no-ar", "cuidado"]


def checar_como_funciona(page, url):
    """No índice, em 1366 px. Com o movimento ligado:
    - no meio da seção, a tela fica presa (não se mexe ao rolar 120 px),
      só uma etapa tem aria-current="step" e a tela está no estado dela;
    - rolando até o fim da seção, a última etapa fica com
      aria-current="step" e a tela termina pronta, com o selo "No ar" e o
      indicador "Cuidado todo mês" visíveis.
    Sem JS ou com "reduzir movimento": a tela fica como no HTML (pronta,
    sem data-estado, rascunho escondido) e nenhuma etapa é marcada."""
    if urlparse(url).path != "/index.html":
        return []
    if page.evaluate("window.innerWidth") != 1366:
        return []
    if not page.query_selector("#como-funciona .tela-montagem"):
        return ["#como-funciona sem a tela-montagem"]
    falhas = []
    if not _movimento_ligado(page):
        m = page.evaluate(_LER_COMO_FUNCIONA)
        if m["estado"] is not None:
            falhas.append(f"como funciona: tela com data-estado={m['estado']} sem movimento")
        if m["atuais"] or m["outros"]:
            falhas.append("como funciona: etapa marcada com aria-current sem movimento")
        if not m["rascunhoEscondido"]:
            falhas.append("como funciona: rascunho aparecendo sem movimento")
        return falhas

    def ir(i, mais=0):
        page.evaluate(_ROLAR_COMO_FUNCIONA, [i, mais])
        _esperar_parar(page)
        page.wait_for_timeout(600)  # a troca leva 0,4 s
        return page.evaluate(_LER_COMO_FUNCIONA)

    # Meio da seção: a 3ª etapa (Testes) está ativa e a tela, presa.
    antes = ir(2)
    depois = ir(2, 120)
    if antes["atuais"] != [2]:
        falhas.append(f"como funciona: no meio, aria-current em {antes['atuais']} (esperado [2])")
    if antes["estado"] != ESTADOS[2]:
        falhas.append(f"como funciona: no meio, a tela está em {antes['estado']} (esperado {ESTADOS[2]})")
    if abs(antes["telaTopo"] - depois["telaTopo"]) > 1:
        falhas.append(f"como funciona: a tela não ficou presa ({antes['telaTopo']:.0f}px → "
                      f"{depois['telaTopo']:.0f}px)")
    # Fim da seção: a última etapa é a atual e a tela termina pronta.
    fim = ir(-1)
    ultima = fim["total"] - 1
    if fim["atuais"] != [ultima]:
        falhas.append(f"como funciona: no fim, aria-current em {fim['atuais']} (esperado [{ultima}])")
    if fim["outros"]:
        falhas.append("como funciona: aria-current com valor diferente de step")
    if fim["estado"] != ESTADOS[-1]:
        falhas.append(f"como funciona: no fim, a tela está em {fim['estado']} (esperado {ESTADOS[-1]})")
    if fim["selo"] < 0.999 or fim["cuidado"] < 0.999:
        falhas.append(f"como funciona: no fim, selo {fim['selo']:.2f} e indicador {fim['cuidado']:.2f}")
    page.evaluate("window.scrollTo({ top: 0, behavior: 'instant' })")
    page.wait_for_timeout(300)
    return falhas


CHECAGENS = [checar_rolagem_horizontal, checar_topo_cabe,
             checar_sem_esconder, checar_ancora_visivel, checar_como_funciona]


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
    try:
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
                    # Com o movimento ligado, espera a montagem do topo acabar
                    # (2,25 s depois do DOMContentLoaded), para a captura mostrar
                    # o site pronto.
                    page.wait_for_timeout(300)
                    if args.js == "on" and _movimento_ligado(page):
                        page.wait_for_timeout(2300)
                    page.screenshot(path=str(CAPTURAS / f"{nome}-{largura}.png"))
                    achados = list(erros)
                    for checar in CHECAGENS:
                        achados += checar(page, url)
                    for achado in achados:
                        falhas.append(f"FALHA: {rel} em {largura}px: {achado}")
                    contexto.close()
            navegador.close()
    finally:
        servidor.shutdown()
        servidor.server_close()

    for f in falhas:
        print(f)
    if falhas:
        print(f"{len(falhas)} falha(s).")
        sys.exit(1)
    print("Tudo certo.")


if __name__ == "__main__":
    main()
