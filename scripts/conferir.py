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
import re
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
  // Página inicial em capítulos (desde 2026-12-21): texto .lead, botão .btn.pri
  // e link .btn.sec; o fundo em vídeo não é HTML, então não há telas para medir.
  const lab = !!sec.closest('main') && !!document.querySelector('.capitulo');
  const texto = lab ? sec.querySelector('p.lead')
    : [...sec.querySelectorAll('p')].find(p => p.textContent.includes('Criamos sites'));
  const medidas = {
    h1: caixa(sec.querySelector('h1')),
    texto: caixa(texto),
    botao: caixa(sec.querySelector(lab ? 'a.btn.pri' : 'a.botao[href="#contato"]')),
    link: caixa(sec.querySelector(lab ? 'a.btn.sec[href="#projetos"]' : 'a.link-secundario[href="#projetos"]')),
  };
  if (!lab) medidas.telas = caixa(sec.querySelector('.telas'));
  // No celular do laboratório, o WhatsApp do cabeçalho é o botão sempre à vista.
  if (lab) medidas.whatsapp = caixa(document.querySelector('body > header a.diag'));
  return medidas;
}"""


def checar_topo_cabe(page, url):
    """No índice: em 1366x768, título, texto e os dois botões aparecem sem
    rolar e não ficam embaixo das telas. Em 360 px, o título e o botão
    principal cabem num celular de 640 px de altura (no laboratório, o
    botão do WhatsApp do cabeçalho, que fica sempre à vista)."""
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
        # No laboratório, as três portas vêm antes dos botões; o WhatsApp
        # fica no cabeçalho, sempre à vista (direção de arte, 2026-12-19).
        for nome in ("h1", "whatsapp" if "whatsapp" in medidas else "botao"):
            if medidas[nome]["bottom"] > 640:
                falhas.append(f"topo: {nome} termina em {medidas[nome]['bottom']:.0f}px (> 640)")
        return falhas
    telas = medidas.get("telas")
    for nome in ("h1", "texto", "botao", "link"):
        caixa = medidas[nome]
        if caixa["bottom"] > 768:
            falhas.append(f"topo: {nome} termina em {caixa['bottom']:.0f}px (> 768)")
        cruza = telas and (caixa["left"] < telas["right"] and caixa["right"] > telas["left"]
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
    if (el.closest('.visualmente-escondido')) continue;  // título só para leitor de tela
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


def _surge_ao_rolar(page):
    """Página que mostra os painéis quando eles entram na tela (movimento ou capítulos com JS)."""
    return _movimento_ligado(page) or page.evaluate(
        "!!document.querySelector('.capitulo') && document.documentElement.classList.contains('js')"
        " && !matchMedia('(prefers-reduced-motion: reduce)').matches")


def checar_sem_esconder(page, url):
    """Todo h2, toda tela do topo (com as suas camadas) e todo [data-entrada]
    terminam visíveis: opacidade 1, sem corte e linhas desenhadas.
    - Com --js off ou --movimento off: confere na hora (nada pode começar
      escondido).
    - Com o movimento ligado: desce a página inteira, espera e confere
      (nenhuma animação pode deixar algo escondido para trás).
    - Não confere as versões guardadas em prototipos/ (ficam como estavam).
    - Na página inicial, os painéis surgem quando entram na tela: desce tudo antes."""
    if urlparse(url).path.startswith("/prototipos/"):
        return []  # versões antigas guardadas como estavam: não se mexe nelas
    descer = _surge_ao_rolar(page)
    if descer:
        page.evaluate(_DESCER_TUDO)
    ruins = page.evaluate(_ESCONDIDOS)
    if descer:
        page.evaluate("window.scrollTo({ top: 0, behavior: 'instant' })")
        page.wait_for_timeout(300)
    return [f"escondido: {r}" for r in ruins]


_LINKS_DO_MENU = """() => [...document.querySelectorAll('#menu-principal ul a[href^="#"], nav#menu a[href^="#"]')]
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
  const topo = document.querySelector('.topo, body > header');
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
        link = page.locator(f'#menu-principal ul a[href="{alvo}"], nav#menu a[href="{alvo}"]')
        if not link.is_visible():
            botao = page.locator(".topo__menu-botao, .menubtn")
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

ESTADOS = ["rascunho", "conteudo", "pronto", "no-ar", "cuidado"]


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
    if not page.query_selector("#como-funciona"):
        return []  # o laboratório (desde 2026-12-19) não tem esta seção
    if page.query_selector("#como-funciona .mt"):
        return []  # desde 2026-12-23, uma cena por etapa (testes/test_navegador.py confere)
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


# ---------- Laboratório interativo: as 11 estações (2026-12-19) ----------

_LER_ESTACAO = """(k) => {
  const sec = document.querySelector('[data-k="' + k + '"]');
  const pn = sec && sec.querySelector('.panel');
  if (!pn) return null;
  let o = 1;
  for (let e = pn; e && e.nodeType === 1; e = e.parentElement) o *= parseFloat(getComputedStyle(e).opacity);
  const titulo = pn.querySelector('h1, h2');
  const P = (window.Estacoes && window.__faixas) ? Estacoes.progressoDe(scrollY, window.__faixas) : null;
  return {
    id: sec.id, ativo: pn.classList.contains('ativo'), fixa: getComputedStyle(pn).position === 'sticky',
    pelaBase: getComputedStyle(pn).bottom !== 'auto',
    topo: pn.getBoundingClientRect().top, fundo: pn.getBoundingClientRect().bottom, altura: innerHeight,
    rolaDentro: getComputedStyle(pn).overflowY === 'auto', opacidade: o,
    tituloVisivel: !!titulo && titulo.getClientRects().length > 0, P: P,
  };
}"""


# Passo interno aceso ([data-passo].ativo) de uma estação: onde está na tela,
# no painel e abaixo do cabeçalho. E quem rola por dentro do painel.
_LER_PASSO = """(k) => {
  const sec = document.querySelector('[data-k="' + k + '"]');
  const pn = sec.querySelector('.panel');
  const p = pn.getBoundingClientRect();
  const cab = document.querySelector('body > header');
  const topoUtil = cab ? Math.max(0, cab.getBoundingClientRect().bottom) : 0;
  const a = pn.querySelector('[data-passo].ativo');
  const r = a && a.getBoundingClientRect();
  const rolam = [pn, ...pn.querySelectorAll('*')].filter((e) => {
    const o = getComputedStyle(e).overflowY;
    return (o === 'auto' || o === 'scroll') && e.scrollHeight > e.clientHeight + 1;
  }).map((e) => e.className || e.tagName);
  return { passo: a ? +a.dataset.passo : null, top: r && r.top, bottom: r && r.bottom,
           pTop: p.top, pBottom: p.bottom, topoUtil, altura: innerHeight, rolam,
           scrollTop: pn.scrollTop, total: pn.querySelectorAll('[data-passo]').length };
}"""


def _estacoes_no_celular(page):
    """Em 390x800 com movimento: (1) ao longo da faixa de cada estação presa
    (1 a 5), o passo aceso fica inteiro dentro do painel e da tela (abaixo do
    cabeçalho); (2) nada rola por dentro do painel, e um gesto de dedo e uma
    rodinha do mouse em cima do painel rolam a página."""
    falhas = []
    presas = [k for k in range(1, 6) if page.evaluate(
        "(k) => getComputedStyle(document.querySelector('[data-k=\"' + k + '\"] .panel')).position === 'sticky'", k)]
    for k in presas:
        f = page.evaluate("(k) => window.__faixas[k]", k)
        nome = f"estação {k} no celular"
        vistos = set()
        for i in range(13):
            y = f["ini"] + 1 + (f["fim"] - f["ini"] - 2) * i / 12
            page.evaluate("(y) => window.scrollTo({ top: y, behavior: 'instant' })", y)
            page.wait_for_timeout(120)
            m = page.evaluate(_LER_PASSO, k)
            if m["rolam"]:
                falhas.append(f"{nome}: rola por dentro ({', '.join(map(str, m['rolam']))})")
                break
            if m["passo"] is None:
                continue
            vistos.add(m["passo"])
            cima = max(m["topoUtil"], m["pTop"])
            baixo = min(m["altura"], m["pBottom"])
            if m["top"] < cima - 1 or m["bottom"] > baixo + 1:
                falhas.append(f"{nome}: passo {m['passo']} fora de vista ({m['top']:.0f}–"
                              f"{m['bottom']:.0f}px; à vista: {cima:.0f}–{baixo:.0f}px)")
                break
        total = page.evaluate(_LER_PASSO, k)["total"]
        if total and not falhas and vistos != set(range(total)):
            falhas.append(f"{nome}: passos vistos {sorted(vistos)} (esperado 0 a {total - 1})")
        meio = (f["ini"] + f["fim"]) / 2 if f["fim"] - f["ini"] > 400 else f["ini"] + 1
        falhas += _gestos_no_painel(page, k, meio, nome)
    # O dedo só funciona numa aba com toque: abre a mesma página assim.
    contexto = page.context.browser.new_context(
        viewport=page.viewport_size, has_touch=True, reduced_motion="no-preference")
    toque = contexto.new_page()
    toque.goto(page.url, wait_until="load")
    toque.wait_for_timeout(1500)
    for k in presas:
        f = toque.evaluate("(k) => window.__faixas[k]", k)
        meio = (f["ini"] + f["fim"]) / 2 if f["fim"] - f["ini"] > 400 else f["ini"] + 1
        falhas += _gestos_no_painel(toque, k, meio, f"estação {k} no celular", ("dedo",))
    contexto.close()
    page.evaluate("window.scrollTo({ top: 0, behavior: 'instant' })")
    page.wait_for_timeout(150)
    return falhas


def _gestos_no_painel(page, k, meio, nome, gestos=("rodinha",)):
    """Gesto em cima do painel da estação k, com a rolagem em `meio`: a
    página precisa rolar (e o painel, não)."""
    falhas = []
    for gesto in gestos:
        page.evaluate("(y) => window.scrollTo({ top: y, behavior: 'instant' })", meio)
        page.wait_for_timeout(150)
        caixa = page.evaluate("""(k) => { const r = document.querySelector('[data-k="' + k + '"] .panel')
          .getBoundingClientRect(); const cima = Math.max(r.top, 90), baixo = Math.min(r.bottom, innerHeight - 10);
          return { x: r.left + r.width / 2, y: (cima + baixo) / 2 }; }""", k)
        antes = page.evaluate("scrollY")
        if gesto == "dedo":
            # dedo encosta no painel e sobe 150 px (toque de verdade, pelo protocolo do Chrome)
            cdp = page.context.new_cdp_session(page)
            x, y0 = caixa["x"], caixa["y"] + 75
            cdp.send("Input.dispatchTouchEvent", {"type": "touchStart", "touchPoints": [{"x": x, "y": y0}]})
            for d in range(10, 151, 10):
                cdp.send("Input.dispatchTouchEvent", {"type": "touchMove", "touchPoints": [{"x": x, "y": y0 - d}]})
            cdp.send("Input.dispatchTouchEvent", {"type": "touchEnd", "touchPoints": []})
            cdp.detach()
        else:
            page.mouse.move(caixa["x"], caixa["y"])
            page.mouse.wheel(0, 150)
        page.wait_for_timeout(500)
        depois = page.evaluate("scrollY")
        dentro = page.evaluate(_LER_PASSO, k)["scrollTop"]
        if depois - antes < 60 or dentro:
            falhas.append(f"{nome}: {gesto} em cima do painel rolou {depois - antes:.0f}px da página "
                          f"(painel rolou {dentro:.0f}px por dentro)")
    return falhas


# Para cada link/botão dentro de uma seção escura: põe ele no alto da tela,
# dá o foco (como o Tab faria) e confere se o véu ficou escuro.
_FOCO_NO_VEU = """async () => {
  const quadro = () => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)));
  const veu = document.querySelector('.fundo .veu');
  const sel = 'a[href],button,input,select,textarea,summary,[tabindex]:not([tabindex="-1"])';
  const ruins = [];
  for (const sec of document.querySelectorAll('[data-veu="escuro"]')) {
    for (const el of sec.querySelectorAll(sel)) {
      const r = el.getBoundingClientRect();
      if (!r.width || !r.height) continue;
      scrollTo({top: r.top + scrollY - innerHeight * 0.05, behavior: 'instant'});
      el.focus({preventScroll: true});
      await quadro();
      if (document.activeElement === el && veu.getAttribute('data-veu') !== 'escuro')
        ruins.push(sec.id + ' › ' + (el.textContent || el.name || el.tagName).trim().slice(0, 30));
    }
  }
  document.activeElement && document.activeElement.blur();
  return ruins;
}"""


def _checar_fundo_rede(page, url):
    """Rede lenta: os quadros não chegam (bloqueados), mas os 4 pôsteres já
    vêm logo depois que a página carrega, para nunca ficar tela preta.
    No celular, só desce a cena do capítulo atual e a do próximo."""
    falhas = []
    v = page.viewport_size
    ctx = page.context.browser.new_context(viewport=v)
    pg = ctx.new_page()
    pedidos = []
    pg.on("request", lambda r: pedidos.append(r.url))
    pg.route(re.compile(r"/img/cenas/\w+/(pc|cel)/\d+\.webp$"), lambda r: r.abort())
    pg.goto(url.split("#")[0], wait_until="load")
    pg.wait_for_timeout(1000)
    faltam = [n for n in ("entrada", "sites", "whatsapp", "nucleo")
              if not any(f"/img/cenas/{n}/poster.webp" in u for u in pedidos)]
    if faltam:
        falhas.append(f"rede lenta: os pôsteres {faltam} não foram pedidos logo no começo (tela preta na troca)")
    ctx.close()
    if v["width"] < 820:
        ctx = page.context.browser.new_context(viewport=v)
        pg = ctx.new_page()
        pedidos = []
        pg.on("request", lambda r: pedidos.append(r.url))
        pg.goto(url.split("#")[0], wait_until="load")
        pg.wait_for_timeout(3000)
        cedo = [n for n in ("whatsapp", "nucleo") if any(f"/img/cenas/{n}/cel/" in u for u in pedidos)]
        if cedo:
            falhas.append(f"celular no topo: já baixou os quadros de {cedo} (só o capítulo atual e o próximo)")
        ctx.close()
    return falhas


def checar_fundo(page, url):
    """Na página inicial, o fundo em vídeo (plano de 2026-12-21):
    - sem JS: o .fundo não existe e cada capítulo mostra o pôster;
    - com "reduzir movimento": o <html> tem .fundo-parado;
    - com movimento: o pôster aparece antes dos quadros; entrar por #contato
      mostra a cena do Núcleo; só mudar a altura da janela (barra do celular)
      não troca a cena; quem tinha os efeitos salvos da versão 3D
      (ul-fx2 = off) começa com os efeitos completos."""
    if urlparse(url).path not in ("/index.html", "/"):
        return []
    falhas = []
    js = page.evaluate("document.documentElement.classList.contains('js')")
    tem_fundo = page.evaluate("!!document.querySelector('.fundo')")
    if not js:
        if tem_fundo:
            falhas.append("sem JS: o .fundo não devia existir")
        fundos = page.evaluate("[...document.querySelectorAll('.capitulo')].map(c=>getComputedStyle(c).backgroundImage)")
        if len(fundos) != 4 or not all("poster.webp" in f for f in fundos):
            falhas.append(f"sem JS: os capítulos não mostram o pôster ({fundos})")
        return falhas
    if page.evaluate("matchMedia('(prefers-reduced-motion: reduce)').matches"):
        if not page.evaluate("document.documentElement.classList.contains('fundo-parado')"):
            falhas.append("reduzir movimento: falta .fundo-parado no <html>")
        return falhas
    if not tem_fundo:
        return ["com JS: o .fundo não foi criado"]
    cena = "getComputedStyle(document.querySelector('.fundo .poster')).backgroundImage"
    page.evaluate("window.scrollTo({top:0,behavior:'instant'})")
    _esperar_parar(page)
    page.wait_for_timeout(300)
    if "entrada/poster.webp" not in page.evaluate(cena):
        falhas.append("no topo: o pôster da Entrada não está por baixo da cena")
    # entrar por #contato
    page.goto(url.split("#")[0] + "#contato", wait_until="load")
    page.wait_for_timeout(600)
    if "nucleo/poster.webp" not in page.evaluate(cena):
        falhas.append(f"#contato direto: a cena não é a do Núcleo ({page.evaluate(cena)})")
    # só a altura muda (barra de endereço do celular): a cena continua a mesma
    page.evaluate("window.scrollTo({top:document.getElementById('presenca').getBoundingClientRect().top+scrollY,behavior:'instant'})")
    _esperar_parar(page)
    page.wait_for_timeout(300)
    antes = page.evaluate(cena)
    v = page.viewport_size
    tela_antes = page.evaluate("document.getElementById('cena').height")
    page.set_viewport_size({"width": v["width"], "height": v["height"] - 80})
    page.wait_for_timeout(300)
    if page.evaluate(cena) != antes:
        falhas.append("só a altura mudou e a cena trocou")
    if page.evaluate("document.getElementById('cena').height") != tela_antes:
        falhas.append("só a altura mudou e a imagem do fundo mudou de tamanho (dá um pulo de zoom)")
    page.set_viewport_size(v)
    # teclado: o que está com foco numa seção escura fica sobre o véu escuro
    page.goto(url.split("#")[0], wait_until="load")
    page.wait_for_timeout(300)
    claros = page.evaluate(_FOCO_NO_VEU)
    if claros:
        falhas.append(f"foco pelo teclado sobre o véu claro (texto pode não ler bem): {claros[:3]}")
    if v["width"] in (390, 1366):
        falhas += _checar_fundo_rede(page, url)
    # efeitos salvos da versão 3D
    page.evaluate("localStorage.setItem('ul-fx2','off');localStorage.removeItem('ul-fundo')")
    page.goto(url.split("#")[0], wait_until="load")
    page.wait_for_timeout(300)
    nome = page.evaluate("document.getElementById('fxName').textContent")
    if nome != "completos":
        falhas.append(f"efeitos salvos da versão 3D: começou com '{nome}'")
    return falhas


CHECAGENS = [checar_rolagem_horizontal, checar_topo_cabe,
             checar_sem_esconder, checar_ancora_visivel, checar_como_funciona,
             checar_fundo]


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
