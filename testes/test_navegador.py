"""Testes que abrem o site num navegador de verdade (Playwright).
Sem o Playwright instalado (como no GitHub), eles são pulados."""
import threading
import unittest
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer

from comum import SITE

try:
    from playwright.sync_api import sync_playwright
except ImportError:
    sync_playwright = None

PC = dict(viewport={"width": 1366, "height": 680})
CELULAR = dict(viewport={"width": 390, "height": 780}, is_mobile=True, has_touch=True)
ESPERA = 2600  # ms: carga + a última arrumada das animações (1,5 s)


class Servidor(SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass


@unittest.skipUnless(sync_playwright, "Playwright não instalado")
class TestNavegador(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.srv = ThreadingHTTPServer(("127.0.0.1", 0), partial(Servidor, directory=str(SITE)))
        threading.Thread(target=cls.srv.serve_forever, daemon=True).start()
        cls.base = f"http://127.0.0.1:{cls.srv.server_port}/"
        cls.pw = sync_playwright().start()
        cls.nav = cls.pw.chromium.launch()

    @classmethod
    def tearDownClass(cls):
        cls.nav.close()
        cls.pw.stop()
        cls.srv.shutdown()
        cls.srv.server_close()

    def abrir(self, caminho, **opcoes):
        ctx = self.nav.new_context(**opcoes)
        self.addCleanup(ctx.close)
        pag = ctx.new_page()
        pag.erros = []
        pag.on("pageerror", lambda e: pag.erros.append(str(e)))
        pag.goto(self.base + caminho)
        return pag

    def conferir_chegada(self, pag, alvo):
        topo = pag.evaluate(f"document.getElementById('{alvo}').getBoundingClientRect().top")
        self.assertTrue(60 <= topo <= 200, f"#{alvo} ficou a {topo:.0f} px do topo")
        self.assertEqual(pag.erros, [])

    def test_link_direto_chega_ao_alvo(self):
        for nome, opcoes in (("pc", PC), ("celular", CELULAR), ("parado", dict(PC, reduced_motion="reduce"))):
            for alvo in ("projetos", "contato", "automacao"):
                with self.subTest(nome=nome, alvo=alvo):
                    pag = self.abrir("#" + alvo, **opcoes)
                    pag.wait_for_timeout(ESPERA)
                    self.conferir_chegada(pag, alvo)
                    if alvo == "automacao":
                        self.assertEqual(pag.get_attribute("#aba-automacao", "aria-selected"), "true")

    def test_link_direto_sem_ajuste_automatico(self):
        # O Safari não segura a posição sozinho quando a altura da página muda.
        ctx = self.nav.new_context(**CELULAR)
        self.addCleanup(ctx.close)
        pag = ctx.new_page()
        pag.erros = []
        css = (SITE / "css" / "estilo.css").read_text(encoding="utf-8") + "\n* { overflow-anchor: none !important; }"
        pag.route("**/css/estilo.css", lambda r: r.fulfill(body=css, content_type="text/css"))
        pag.goto(self.base + "#contato")
        pag.wait_for_timeout(ESPERA)
        self.conferir_chegada(pag, "contato")

    def test_vindo_da_privacidade(self):
        pag = self.abrir("privacidade.html", **PC)
        pag.click('#menu-principal ul a[href="index.html#contato"]')
        pag.wait_for_timeout(ESPERA)
        self.conferir_chegada(pag, "contato")

    def test_quem_ja_rolou_nao_e_puxado(self):
        pag = self.abrir("#contato", **PC)
        pag.mouse.move(600, 300)
        pag.mouse.wheel(0, -1500)
        pag.wait_for_timeout(ESPERA)
        topo = pag.evaluate("document.getElementById('contato').getBoundingClientRect().top")
        self.assertGreater(topo, 500)

    def test_ancora_que_nao_existe(self):
        pag = self.abrir("#nada-aqui%", **PC)
        pag.wait_for_timeout(ESPERA)
        self.assertEqual(pag.erros, [])
        self.assertEqual(pag.evaluate("scrollY"), 0)

    def test_letra_dos_baloes_da_para_ler(self):
        pag = self.abrir("", **dict(PC, reduced_motion="reduce"))
        cores = pag.evaluate("""() => [...document.querySelectorAll('.sv-msg')].map((m) => {
            const s = getComputedStyle(m); return [s.color, s.backgroundColor]; })""")
        self.assertTrue(cores)
        for letra, fundo in cores:
            self.assertGreaterEqual(contraste(letra, fundo), 4.5, (letra, fundo))

    def test_metodo_cenas_tocam_ao_aparecer(self):
        fim = """k => { const c = document.querySelectorAll('.cena')[k];
            return [...c.querySelectorAll('.cena__msgs p, .cena__ficha, .cena__fone, .cena__testes li, .cena__conversa p, .cena__meses li, .cena__barra em, .cena__janela')]
              .every(e => getComputedStyle(e).opacity === '1'); }"""
        for opcoes in (CELULAR,):  # no computador a pessoa escolhe a etapa (teste abaixo)
            pag = self.abrir("", **opcoes)
            pag.wait_for_timeout(ESPERA)
            self.assertEqual(pag.locator(".cena--ligada").count(), 0)
            for k in range(5):
                pag.evaluate("""k => { const r = document.querySelectorAll('.cena')[k].getBoundingClientRect();
                    scrollBy({top: r.top + r.height / 2 - innerHeight / 2, behavior: 'instant'}); }""", k)
                pag.wait_for_timeout(300)
                # uma por vez: com esta no meio da tela, a próxima ainda não tocou
                self.assertEqual(pag.locator(".cena--ligada").count(), k + 1)
                pag.wait_for_function(fim, arg=k, timeout=9000)
            self.assertEqual(pag.locator(".cena--ligada").count(), 5)
            self.assertEqual(pag.erros, [])
        # com "reduzir movimento", as cenas ficam prontas e a foto de antes não aparece
        pag = self.abrir("", **dict(PC, reduced_motion="reduce"))
        self.assertEqual(pag.locator(".mt--viva").count(), 0)
        for k in range(5):
            self.assertTrue(pag.evaluate(fim, k))
        self.assertFalse(pag.locator(".mg__antes").is_visible())

    def test_metodo_no_computador_uma_etapa_por_vez(self):
        pag = self.abrir("", **dict(PC, reduced_motion="reduce"))
        visiveis = lambda: pag.evaluate(
            "[...document.querySelectorAll('.mt__etapa')].filter(e => e.offsetHeight).map(e => e.dataset.etapa).join()")
        inteira = """() => { const b = document.querySelector('.mt__barra').getBoundingClientRect();
            const e = document.querySelector('.mt__etapa:not([hidden])').getBoundingClientRect();
            return b.top >= document.getElementById('topo').offsetHeight - 1 && e.bottom <= innerHeight; }"""
        self.assertEqual(visiveis(), "1")
        for proxima in "23451":  # "Próxima" percorre as cinco e o último botão volta ao começo
            pag.click(".mt__etapa:not([hidden]) .mt__proxima")
            self.assertEqual(visiveis(), proxima)
            pag.wait_for_function(inteira, timeout=3000)
        for tecla, etapa in (("ArrowLeft", "5"), ("Home", "1"), ("ArrowRight", "2"), ("End", "5")):
            pag.keyboard.press(tecla)
            self.assertEqual(visiveis(), etapa)
        pag.click("#mt-aba-3")
        self.assertEqual(visiveis(), "3")
        # ao estreitar a janela, as cinco voltam a aparecer em sequência
        pag.set_viewport_size({"width": 390, "height": 760})
        pag.wait_for_function("[...document.querySelectorAll('.mt__etapa')].every(e => e.offsetHeight)")
        self.assertFalse(pag.locator(".mt__barra").is_visible())
        self.assertEqual(pag.erros, [])

    def test_metodo_no_computador_cena_toca_ao_escolher(self):
        pag = self.abrir("", **PC)
        pag.wait_for_timeout(ESPERA)
        self.assertEqual(pag.locator(".cena--ligada").count(), 0)
        pronta = """k => { const c = document.querySelectorAll('.cena')[k];
            return c.classList.contains('cena--ligada') && [...c.querySelectorAll('.cena__msgs p, .cena__testes li, .cena__conversa p, .cena__meses li, .cena__barra em, .cena__estado b:last-child')]
              .every(e => getComputedStyle(e).opacity === '1'); }"""
        for k in range(5):
            pag.click(f"#mt-aba-{k + 1}")
            # a janela (ou a ficha) nunca aparece vazia
            self.assertEqual(pag.evaluate("k => getComputedStyle(document.querySelectorAll('.cena')[k].querySelector('.cena__janela, .cena__ficha')).opacity", k), "1")
            pag.wait_for_function(pronta, arg=k, timeout=9000)
            self.assertEqual(pag.locator(".cena--ligada").count(), k + 1)
        pag.click(".mt__etapa:not([hidden]) .mt__proxima")  # "Rever do começo"
        pag.wait_for_function(pronta, arg=0, timeout=9000)
        self.assertEqual(pag.locator(".cena--ligada").count(), 1)
        self.assertEqual(pag.erros, [])

    def test_ainda_nao_sei_desmarca_os_outros(self):
        pag = self.abrir("", **dict(PC, reduced_motion="reduce"))
        marcados = lambda: pag.evaluate(
            "[...document.querySelectorAll('[name=servico]:checked')].map((c) => c.parentElement.innerText.trim())")
        pag.click(".pilula:nth-child(1)")
        pag.click(".pilula:nth-child(3)")
        self.assertEqual(len(marcados()), 2)
        pag.click(".pilula:nth-child(4)")
        self.assertEqual(marcados(), ["Ainda não sei"])
        pag.click(".pilula:nth-child(2)")
        self.assertEqual(marcados(), ["Atendimento 24h"])

    def test_paginas_legais_dao_para_ler(self):
        for pagina in ("privacidade.html", "termos.html"):
            pag = self.abrir(pagina, **PC)
            cores = pag.evaluate("""() => [...document.querySelectorAll('main h1, main h2, main p, main a')].map((e) => {
                let f = e; while (/, 0\\)$/.test(getComputedStyle(f).backgroundColor)) f = f.parentElement;
                return [getComputedStyle(e).color, getComputedStyle(f).backgroundColor]; })""")
            self.assertGreater(len(cores), 10)
            for letra, fundo in set(map(tuple, cores)):
                self.assertGreaterEqual(contraste(letra, fundo), 4.5, (pagina, letra, fundo))

    def test_nada_passa_da_borda_em_320(self):
        for pagina in ("", "privacidade.html", "termos.html"):
            pag = self.abrir(pagina, viewport={"width": 320, "height": 640}, is_mobile=True, has_touch=True)
            pag.wait_for_timeout(700)
            self.assertLessEqual(pag.evaluate("document.documentElement.scrollWidth"), 320, pagina)

    # Um ponto de cada tela que aparece com as três paradas (fração da tela)
    PONTOS = {"computador": (0.5, 0.12), "navegador": (0.7, 0.5), "celular": (0.5, 0.5)}

    def ponto(self, pag, tela):
        q = pag.locator(".tela--" + tela).bounding_box()
        fx, fy = self.PONTOS[tela]
        return q["x"] + q["width"] * fx, q["y"] + q["height"] * fy

    def em_foco(self, pag):
        return pag.evaluate("[...document.querySelectorAll('.tela--foco')].map(t => t.dataset.exemplo + ' ' + getComputedStyle(t).scale)")

    def test_tela_do_topo_cresce_com_o_mouse(self):
        nomes = {"computador": "arquitetura", "navegador": "automacao", "celular": "atendimento"}
        for rotulo, opcoes, tamanho in (("normal", PC, "1.06"), ("parado", dict(PC, reduced_motion="reduce"), "none")):
            pag = self.abrir("", **opcoes)
            pag.wait_for_timeout(ESPERA)
            pontos = {t: self.ponto(pag, t) for t in nomes}
            # sem sair das telas entre uma e outra: a Talude na frente não prende o mouse
            for tela in ("computador", "celular", "navegador", "computador"):
                pag.mouse.move(*pontos[tela])
                pag.wait_for_timeout(600)
                self.assertEqual(self.em_foco(pag), [f"{nomes[tela]} {tamanho}"], (rotulo, tela))
                self.assertLessEqual(pag.evaluate("document.documentElement.scrollWidth"), 1366)
            pag.mouse.move(200, 300)
            pag.wait_for_timeout(300)
            self.assertEqual(self.em_foco(pag), [], rotulo)
            self.assertEqual(pag.erros, [])

    def test_automacao_do_topo(self):
        acesas = "document.querySelectorAll('.auto__etapa.auto--acesa').length"
        cor = "getComputedStyle(document.querySelector('.auto__etapa:last-child i')).color"
        ambar = "rgb(229, 169, 60)"
        for opcoes in (PC, CELULAR):
            pag = self.abrir("", **opcoes)
            # nada acende antes do "Pronto, marcado"; depois, as quatro
            pag.wait_for_function("document.querySelectorAll('.zap__msg--vista').length === 3", timeout=20000)
            self.assertEqual(pag.evaluate(acesas), 0)
            pag.wait_for_function(acesas + " === 4", timeout=20000)
            pag.wait_for_timeout(1000)
            self.assertEqual(pag.evaluate(cor), ambar)
            self.assertEqual(pag.erros, [])
        # com "reduzir movimento", tudo aceso desde o começo
        pag = self.abrir("", **dict(PC, reduced_motion="reduce"))
        pag.wait_for_timeout(500)
        self.assertEqual(pag.evaluate(cor), ambar)
        self.assertEqual(pag.evaluate("getComputedStyle(document.querySelector('.auto__registro li:last-child')).opacity"), "1")

    def test_atendimento_acende_com_a_conversa(self):
        acesas = "document.querySelectorAll('#at-agente .sv-acesa').length"
        for opcoes in (PC, CELULAR):
            pag = self.abrir("#atendimento", **opcoes)
            pag.click("#esc-agente")
            pag.locator("#at-agente .sv-zap").scroll_into_view_if_needed()
            if opcoes is PC:
                pag.wait_for_function(acesas + " === 1", timeout=8000)
                self.assertEqual(pag.locator("#at-agente .sv-msg:not([hidden]):not(.sv-msg--digitando)").count(), 1)
            else:
                pag.locator("#at-agente .sv-bastidor").scroll_into_view_if_needed()
            pag.wait_for_function(acesas + " === 4", timeout=15000)
            self.assertEqual(pag.erros, [])
        pag = self.abrir("#atendimento", **dict(PC, reduced_motion="reduce"))
        self.assertEqual(pag.locator(".sv-bastidor--viva").count(), 0)
        # o chatbot abre com a primeira resposta e continua pelas outras opções
        pag.click("#esc-chatbot")
        self.assertEqual(pag.locator("#at-chatbot .sv-msg").count(), 3)
        pag.click("[data-opcao='2']")
        self.assertEqual(pag.locator("#at-chatbot .sv-msg").count(), 5)
        # encomendar oferece os pães e anota; depois do atendente, o chatbot para
        pag.click("[data-opcao='3']")
        self.assertFalse(pag.locator("[data-opcao='4']").is_visible())
        pag.locator("[data-horario]").first.click()
        self.assertIn("Encomenda anotada: pão de campanha", pag.locator("#at-chatbot .sv-msg").last.inner_text())
        pag.click("[data-opcao='4']")
        self.assertEqual(pag.locator("[data-opcao]:not([disabled])").count(), 0)
        pag.click(".sv-zap__recomecar")
        self.assertEqual(pag.locator("#at-chatbot .sv-msg").count(), 1)

    def test_ver_o_proximo_no_celular(self):
        pag = self.abrir("", **CELULAR)
        # um caminho só: os 3 sites, os 2 atendentes e as automações
        caminho = [("ex-prumo", "ex-talude"), ("ex-talude", "ex-ondalta"), ("ex-ondalta", "atendimento"),
                   ("at-chatbot", "at-agente"), ("at-agente", "automacao")]
        pag.locator("#aba-sites").tap()
        for atual, novo in caminho:
            pag.locator(f"#{atual} .sv-proximo").tap()
            pag.wait_for_timeout(1500)
            self.assertFalse(pag.locator("#" + atual).is_visible())
            # o começo do novo aparece logo abaixo das abas presas
            folga = pag.evaluate("id => document.getElementById(id).getBoundingClientRect().top - document.querySelector('.sv-abas').getBoundingClientRect().bottom", novo)
            self.assertTrue(0 <= folga <= 90, (novo, folga))
        self.assertEqual(pag.erros, [])
        pag = self.abrir("", **PC)
        self.assertFalse(pag.locator("#ex-prumo .sv-proximo").is_visible())
        # no computador o atendimento abre no Agente de IA
        pag.click("#aba-atendimento")
        self.assertTrue(pag.locator("#at-agente").is_visible())

    def test_tela_do_topo_nao_muda_no_toque(self):
        pag = self.abrir("", **CELULAR)
        pag.wait_for_timeout(ESPERA)
        pag.touchscreen.tap(*self.ponto(pag, "celular"))
        pag.wait_for_timeout(500)
        self.assertEqual(self.em_foco(pag), [])

    def topo_do_cabecalho(self, pag):
        return round(pag.evaluate("document.getElementById('topo').getBoundingClientRect().bottom"))

    def rolar(self, pag, y):
        pag.evaluate("(y) => window.scrollTo({ top: y, behavior: 'instant' })", y)
        pag.wait_for_timeout(500)

    def test_cabecalho_some_so_no_celular(self):
        pag = self.abrir("", **CELULAR)
        pag.wait_for_timeout(ESPERA)
        self.assertGreater(self.topo_do_cabecalho(pag), 50)
        self.rolar(pag, 1500)
        self.assertLessEqual(self.topo_do_cabecalho(pag), 0)
        self.rolar(pag, 1400)
        self.assertGreater(self.topo_do_cabecalho(pag), 50)
        # com o menu aberto, não se esconde
        pag.tap(".topo__menu-botao")
        self.rolar(pag, 1700)
        self.assertGreater(self.topo_do_cabecalho(pag), 50)
        # escolher um item fecha o menu, e o cabeçalho volta a se esconder
        pag.tap("#menu-principal a[href='#contato']")
        pag.wait_for_timeout(1500)
        self.assertLessEqual(self.topo_do_cabecalho(pag), 0)
        self.assertEqual(pag.erros, [])

        pc = self.abrir("", **PC)
        pc.wait_for_timeout(ESPERA)
        self.rolar(pc, 1500)
        self.assertGreater(self.topo_do_cabecalho(pc), 50)

    def test_troca_de_aba_nao_cobre_o_comeco_no_celular(self):
        pag = self.abrir("", **CELULAR)
        pag.wait_for_timeout(ESPERA)
        y = pag.evaluate("document.getElementById('sites').getBoundingClientRect().top + scrollY")
        self.rolar(pag, y + 900)
        self.assertLessEqual(self.topo_do_cabecalho(pag), 0)
        pag.tap("#aba-automacao")
        pag.wait_for_timeout(1500)
        sobra = pag.evaluate("document.getElementById('automacao').getBoundingClientRect().top"
                             " - document.querySelector('.sv-abas').getBoundingClientRect().bottom")
        self.assertGreaterEqual(sobra, 0)
        self.assertLessEqual(sobra, 60)

    def test_duvidas_abrem_deslizando(self):
        altura = "document.querySelector('.perguntas__lista details').offsetHeight"
        aberta = "document.querySelector('.perguntas__lista details').open"
        for rotulo, opcoes in (("normal", PC), ("parado", dict(PC, reduced_motion="reduce"))):
            pag = self.abrir("#perguntas", **opcoes)
            pag.wait_for_timeout(ESPERA)
            fechada = pag.evaluate(altura)
            pag.click(".perguntas__lista summary >> nth=0")
            meio = pag.evaluate(altura)
            pag.wait_for_timeout(600)
            cheia = pag.evaluate(altura)
            self.assertGreater(cheia, fechada + 40, rotulo)
            if rotulo == "normal":
                self.assertLess(meio, cheia)
            else:
                self.assertEqual(meio, cheia)
            pag.keyboard.press("Enter")  # o teclado também fecha
            pag.wait_for_timeout(600)
            self.assertFalse(pag.evaluate(aberta), rotulo)
            self.assertEqual(pag.evaluate(altura), fechada, rotulo)
            # clicar de novo no meio do caminho volta atrás, sem travar
            for _ in range(3):
                pag.click(".perguntas__lista summary >> nth=0")
            pag.wait_for_timeout(600)
            self.assertTrue(pag.evaluate(aberta), rotulo)
            self.assertEqual(pag.evaluate(altura), cheia, rotulo)
            self.assertEqual(pag.erros, [])

    def test_menu_mostra_a_parte_atual(self):
        esperado = {"inicio": "Início", "por-que": "Início", "servicos": "Serviços", "projetos": "Projetos",
                    "como-funciona": "Como funciona", "assinatura": "Como funciona",
                    "sobre": None, "perguntas": None, "contato": "Contato"}
        for rotulo, opcoes in (("pc", PC), ("celular", CELULAR)):
            pag = self.abrir("", **opcoes)
            pag.wait_for_timeout(ESPERA)
            for secao, item in esperado.items():
                pag.evaluate("(id) => document.getElementById(id).scrollIntoView({ behavior: 'instant' })", secao)
                pag.wait_for_timeout(500)
                marcados = pag.evaluate("[...document.querySelectorAll('#menu-principal [aria-current]')]"
                                        ".map(a => a.textContent)")
                self.assertEqual(marcados, [item] if item else [], (rotulo, secao))
                if rotulo == "pc":
                    traco = pag.evaluate("""() => { const u = document.querySelector('#menu-principal ul');
                        const s = getComputedStyle(u, '::after'), a = u.querySelector('[aria-current]');
                        return [parseFloat(s.width), new DOMMatrix(s.transform).m41,
                                a ? a.offsetWidth : 0, a ? a.offsetLeft : null]; }""")
                    self.assertAlmostEqual(traco[0], traco[2], delta=1, msg=secao)
                    if item:
                        self.assertAlmostEqual(traco[1], traco[3], delta=1, msg=secao)
            self.assertEqual(pag.erros, [])

    def test_menu_nunca_quebra_em_duas_linhas(self):
        pag = self.abrir("", **PC)
        pag.wait_for_timeout(700)
        for largura in (320, 340, 359, 360, 390, 600, 768, 899, 900, 920, 960, 1000, 1023, 1024, 1100, 1366):
            pag.set_viewport_size({"width": largura, "height": 700})
            pag.wait_for_timeout(150)
            quebrados = pag.evaluate("""() => [...document.querySelectorAll('.topo .marca__nome, .topo__menu-botao, #menu-principal a')]
                .filter((e) => { if (!e.getClientRects().length) return false;
                    const f = document.createRange(); f.selectNodeContents(e);
                    const meios = [...f.getClientRects()].filter(r => r.width > 2).map(r => r.top + r.height / 2);
                    return Math.max(...meios) - Math.min(...meios) > 10; })
                .map((e) => e.textContent.trim())""")
            self.assertEqual(quebrados, [], largura)
            self.assertLessEqual(pag.evaluate("document.documentElement.scrollWidth"), largura)


def contraste(a, b):
    def brilho(cor):
        canais = [float(n) / 255 for n in cor[cor.index("(") + 1:-1].split(",")[:3]]
        r, g, b = [c / 12.92 if c <= 0.03928 else ((c + 0.055) / 1.055) ** 2.4 for c in canais]
        return 0.2126 * r + 0.7152 * g + 0.0722 * b
    claro, escuro = sorted((brilho(a), brilho(b)), reverse=True)
    return (claro + 0.05) / (escuro + 0.05)


if __name__ == "__main__":
    unittest.main()
