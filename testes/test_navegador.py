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

    def test_metodo_lab_a_linha_enche_com_a_rolagem(self):
        ler_p = "[...document.querySelectorAll('.ml__etapa')].map(e => +getComputedStyle(e).getPropertyValue('--p'))"
        for opcoes in (PC, CELULAR):
            pag = self.abrir("", **opcoes)
            pag.wait_for_timeout(ESPERA)
            self.assertEqual(pag.evaluate(ler_p), [0] * 5)
            topo = pag.evaluate("document.querySelector('.ml').getBoundingClientRect().top + scrollY")
            alto = pag.evaluate("innerHeight")
            self.rolar(pag, topo - alto * 0.6)
            pag.wait_for_function(ler_p + ".some(p => p > 0)")
            meio = pag.evaluate(ler_p)
            self.assertEqual(meio, sorted(meio, reverse=True))  # na ordem das etapas
            self.assertLess(meio[4], 1)
            self.assertEqual(pag.locator(".ml--acesa").count(), sum(p > 0 for p in meio))
            fim = pag.evaluate("document.querySelector('.ml').getBoundingClientRect().bottom + scrollY")
            self.rolar(pag, fim - alto * 0.4)
            pag.wait_for_function(ler_p + ".every(p => p === 1)")
            self.assertEqual(pag.evaluate("document.documentElement.scrollWidth <= innerWidth"), True)
            self.assertEqual(pag.erros, [])
        # com "reduzir movimento", tudo cheio e aceso desde o começo
        pag = self.abrir("", **dict(PC, reduced_motion="reduce"))
        self.assertEqual(pag.locator(".ml--viva").count(), 0)
        self.assertEqual(pag.evaluate(ler_p), [1] * 5)

    def test_como_contratar_meses_se_enchem(self):
        cheios = """() => [...document.querySelectorAll('.pg__painel:not([hidden]) .pg__mes')]
            .filter(e => getComputedStyle(e).backgroundColor === 'rgb(229, 169, 60)').length"""
        for opcoes in (PC, CELULAR):
            pag = self.abrir("", **opcoes)
            pag.wait_for_timeout(ESPERA)
            self.assertEqual(pag.evaluate(cheios), 0)
            y = pag.evaluate("""() => { const r = document.querySelector('.pg__linha').getBoundingClientRect();
                return r.top + scrollY + r.height / 2 - innerHeight / 2; }""")
            self.rolar(pag, y)
            pag.wait_for_function(f"({cheios})() === 12", timeout=9000)
            pag.click("#pg-aba-atendimento")
            self.assertLess(pag.evaluate(cheios), 12)  # recomeça ao trocar
            pag.wait_for_function(f"({cheios})() === 12", timeout=9000)
            pag.click("#pg-aba-automacao")
            self.assertEqual(pag.evaluate(cheios), 0)
            self.assertTrue(pag.locator("#pg-automacao").is_visible())
            self.assertFalse(pag.locator("#pg-site").is_visible())
            self.assertEqual(pag.erros, [])
        pag = self.abrir("", **dict(PC, reduced_motion="reduce"))
        self.assertEqual(pag.evaluate(cheios), 12)

    def test_como_contratar_menu_desce_no_celular(self):
        pag = self.abrir("", **CELULAR)
        pag.wait_for_timeout(ESPERA)
        sobra = lambda i: pag.evaluate("""i => document.getElementById(i).getBoundingClientRect().top
            - document.querySelector('.pg__escolha').getBoundingClientRect().bottom""", i)
        y = pag.evaluate("document.getElementById('pg-site').getBoundingClientRect().top + scrollY")
        self.rolar(pag, y + 500)
        topo = pag.evaluate("document.querySelector('.pg__escolha').getBoundingClientRect().top")
        self.assertTrue(0 <= topo <= 100, topo)  # o menu continua na tela
        for toque, painel in (("#pg-site .sv-proximo", "pg-atendimento"), ("#pg-atendimento .sv-proximo", "pg-automacao"),
                              ("#pg-aba-site", "pg-site")):
            pag.tap(toque)
            pag.wait_for_timeout(1500)
            self.assertTrue(pag.locator("#" + painel).is_visible())
            self.assertTrue(0 <= sobra(painel) <= 100, (painel, sobra(painel)))
            self.rolar(pag, pag.evaluate("scrollY") + 400)
        self.assertEqual(pag.erros, [])
        pc = self.abrir("", **PC)
        pc.wait_for_timeout(ESPERA)
        for atual, painel in (("pg-site", "pg-atendimento"), ("pg-atendimento", "pg-automacao")):
            pc.locator(f"#{atual} .sv-proximo").click()
            pc.wait_for_timeout(1500)
            self.assertTrue(pc.locator("#" + painel).is_visible())
            folga = pc.evaluate("""document.querySelector('.pg__escolha').getBoundingClientRect().top
                - document.getElementById('topo').getBoundingClientRect().bottom""")
            self.assertTrue(0 <= folga <= 120, folga)  # o menu e o começo da parte aparecem juntos
        self.assertEqual(pc.locator(".pg .sv-proximo:visible").count(), 0)  # a última não tem
        self.assertEqual(pc.erros, [])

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
        for opcoes in (PC, dict(CELULAR, viewport={"width": 768, "height": 1024})):
            pag = self.abrir("", **opcoes)
            # nada acende antes do "Pronto, marcado"; depois, as quatro
            pag.wait_for_function("document.querySelectorAll('.zap__msg--vista').length === 3", timeout=20000)
            self.assertEqual(pag.evaluate(acesas), 0)
            pag.wait_for_function(acesas + " === 4", timeout=20000)
            pag.wait_for_timeout(1000)
            self.assertEqual(pag.evaluate(cor), ambar)
            self.assertEqual(pag.erros, [])
        # no telefone a automação não aparece, e a conversa segue sem ela
        pag = self.abrir("", **CELULAR)
        self.assertFalse(pag.locator(".tela--navegador").is_visible())
        pag.wait_for_function("document.querySelectorAll('.zap__msg--vista').length === 4", timeout=20000)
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

    def test_menu_aberto_fecha_ao_girar(self):
        pag = self.abrir("", viewport={"width": 768, "height": 1024})
        pag.locator(".topo__menu-botao").click()
        pag.set_viewport_size({"width": 1024, "height": 768})
        pag.wait_for_timeout(400)
        self.assertFalse(pag.evaluate("document.getElementById('menu-principal').matches(':popover-open')"))

    def test_voltar_abre_a_mesma_aba(self):
        pag = self.abrir("", **PC)
        pag.wait_for_timeout(ESPERA)
        pag.click("#por-que a[href='#automacao']")
        pag.wait_for_timeout(1500)
        pag.click("#aba-sites")
        pag.click("#menu-principal a[href='#contato']")
        pag.wait_for_timeout(1500)
        pag.go_back()
        pag.wait_for_timeout(500)
        self.assertEqual(pag.get_attribute("#aba-sites", "aria-selected"), "true")

    def test_foco_nao_fica_atras_do_cabecalho(self):
        pag = self.abrir("", **dict(PC, reduced_motion="reduce"))
        pag.locator(".rodape a").first.focus()
        for _ in range(40):
            pag.keyboard.press("Shift+Tab")
            pag.wait_for_timeout(40)
            sobra = pag.evaluate("""() => { const e = document.activeElement;
                if (!e.closest('main') || e.matches('[role=tabpanel]')) return 99;
                if (e.closest('[aria-hidden=true]')) return -999;
                return e.getBoundingClientRect().top - document.getElementById('topo').getBoundingClientRect().bottom; }""")
            self.assertGreaterEqual(sobra, 0, pag.evaluate("document.activeElement.outerHTML.slice(0, 120)"))

    def test_celular_muito_estreito(self):
        pag = self.abrir("", **dict(CELULAR, viewport={"width": 320, "height": 640}))
        pag.locator("#aba-atendimento").click()
        pag.locator("#esc-chatbot").click()
        self.assertLessEqual(pag.evaluate("document.documentElement.scrollWidth"), 320)
        # em "Quem faz", o título vem antes da foto; no rodapé, o nome cabe inteiro
        self.assertTrue(pag.evaluate("document.querySelector('#sobre h2').getBoundingClientRect().bottom <= document.querySelector('.sobre__foto').getBoundingClientRect().top"))
        self.assertTrue(pag.evaluate("(e => e.scrollWidth <= e.clientWidth + 1)(document.querySelector('.rodape__marca'))"))

    def test_segurar_o_dedo_pausa_so_enquanto_segura(self):
        """O site da vitrine e o vídeo de Projetos voltam a andar ao soltar o dedo."""
        pag = self.abrir("", **CELULAR)
        pag.wait_for_timeout(1000)
        cdp = pag.context.new_cdp_session(pag)
        site = "document.querySelector('.nv-tela--3 video').paused"
        video = "document.querySelector('.projeto__palco').classList.contains('sv-segurando')"
        vitrine = "document.querySelector('#esc-vellora .sv-banner__tela').classList.contains('sv-segurando')"
        for passo in ("prumo", "moveis"):
            pag.locator(f"#ex-{passo} .sv-proximo").tap()
            pag.wait_for_timeout(1500)
        for alvo, pausado in (("#esc-vellora .sv-banner__tela", vitrine), (".projeto__palco", video)):
            pag.locator(alvo).first.scroll_into_view_if_needed()
            pag.wait_for_timeout(700)
            pag.wait_for_function("!(" + pausado + ")", timeout=10000)
            r = pag.locator(alvo).first.bounding_box()
            dedo = [{"x": r["x"] + r["width"] / 2, "y": r["y"] + r["height"] / 2}]
            self.assertFalse(pag.evaluate(pausado), alvo)
            for segura in (60, 900):  # toque rápido e dedo segurando
                cdp.send("Input.dispatchTouchEvent", {"type": "touchStart", "touchPoints": dedo})
                pag.wait_for_timeout(segura)
                self.assertTrue(pag.evaluate(pausado), (alvo, segura))
                cdp.send("Input.dispatchTouchEvent", {"type": "touchEnd", "touchPoints": []})
                pag.wait_for_timeout(500)
                self.assertFalse(pag.evaluate(pausado), (alvo, segura))
            pag.touchscreen.tap(dedo[0]["x"], dedo[0]["y"])
            pag.wait_for_timeout(500)
            self.assertFalse(pag.evaluate(pausado), (alvo, "toque"))
        self.assertEqual(pag.erros, [])
        # no computador, o mouse em cima continua pausando
        pc = self.abrir("", **PC)
        pc.wait_for_timeout(1000)
        pc.click(".nv-barra--3")
        pc.locator(".nv-tela--3").hover()
        pc.wait_for_timeout(300)
        self.assertTrue(pc.evaluate(site))
        pc.mouse.move(5, 300)
        pc.wait_for_function("!(" + site + ")", timeout=10000)

    def test_videos_dos_niveis(self):
        """Toca quando aparece, pausa com o mouse em cima e para ao trocar de nível."""
        pag = self.abrir("", **PC)
        pag.wait_for_timeout(1000)
        v = "document.querySelector('.nv-tela--1 video')"
        self.assertTrue(pag.evaluate(v + ".paused"))
        pag.evaluate("document.querySelector('.nv-palco').scrollIntoView({block: 'center', behavior: 'instant'})")
        pag.mouse.move(5, 300)
        pag.wait_for_function(v + ".currentTime > 0.5", timeout=15000)
        pag.hover(".nv-tela--1")
        pag.wait_for_timeout(200)
        self.assertTrue(pag.evaluate(v + ".paused"))
        parado = pag.evaluate(v + ".currentTime")
        pag.mouse.move(5, 300)
        pag.wait_for_function(f"{v}.currentTime > {parado} + 0.3", timeout=15000)
        pag.click(".nv-barra--3")
        pag.mouse.move(5, 300)
        pag.wait_for_function("document.querySelector('.nv-tela--3 video').currentTime > 0.5", timeout=15000)
        self.assertTrue(pag.evaluate(v + ".paused"))
        self.assertEqual(pag.erros, [])
        # com "reduzir movimento" fica parado na primeira tela
        calmo = self.abrir("#sites", **dict(PC, reduced_motion="reduce"))
        calmo.wait_for_timeout(1200)
        self.assertTrue(calmo.evaluate(v + ".paused"))

    def test_seis_niveis_trocam(self):
        """Cada barra troca a tela e o texto; vale pelo teclado, com "reduzir movimento" e sem JavaScript."""
        visivel = "s => [...document.querySelectorAll(s)].filter(e => getComputedStyle(e).visibility === 'visible').map(e => e.className.slice(-1)).join()"
        for tela in (PC, dict(PC, reduced_motion="reduce"), dict(PC, java_script_enabled=False)):
            pag = self.abrir("", **tela)
            pag.wait_for_timeout(800)
            for n in (1, 2, 3, 4, 5, 6):
                pag.locator(f".nv-barra--{n}").click()
                pag.wait_for_timeout(1000)
                self.assertEqual(pag.locator(f"#nv{n}").is_checked(), True)
                if tela.get("java_script_enabled", True):
                    self.assertEqual(pag.evaluate(visivel, ".nv-tela"), str(n))
                    self.assertEqual(pag.evaluate(visivel, ".nv-info"), str(n))
                self.assertTrue(pag.locator(f".nv-info--{n} .nv-ver").is_visible())
                self.assertFalse(pag.locator(f".nv-info--{n % 6 + 1}").is_visible())
        pag = self.abrir("", **PC)
        pag.locator("#nv1").focus()
        pag.keyboard.press("ArrowRight")
        self.assertTrue(pag.locator("#nv2").is_checked())

    def test_niveis_com_a_rolagem(self):
        """No computador, a seção fica parada e a rolagem passa do nível 1 ao 6."""
        pag = self.abrir("", **PC)
        pag.wait_for_timeout(1000)
        pag.evaluate("scrollTo({top: document.querySelector('.nv-trilho').getBoundingClientRect().top + scrollY - 300, behavior: 'instant'})")
        pag.mouse.move(683, 400)
        vistos = []
        for _ in range(30):
            pag.mouse.wheel(0, 100)
            pag.wait_for_timeout(200)
            nivel = pag.evaluate("document.querySelector('.nv-opcao:checked').id")
            if nivel not in vistos:
                vistos.append(nivel)
            if nivel != "nv1" and len(vistos) < 6:  # preso, inteiro na tela
                r = pag.evaluate("(r => [r.top, r.bottom, innerHeight])(document.querySelector('.nv-preso').getBoundingClientRect())")
                self.assertTrue(r[0] > 100 and r[1] <= r[2], r)
        self.assertEqual(vistos, ["nv1", "nv2", "nv3", "nv4", "nv5", "nv6"])
        self.assertEqual(pag.erros, [])

    def test_indicado_para_nao_pula(self):
        """Ao trocar de nível, o "Indicado para" fica no mesmo lugar desde o primeiro instante."""
        pag = self.abrir("", viewport={"width": 1366, "height": 650})
        pag.wait_for_timeout(1000)
        self.assertIn("nv--rola", pag.locator(".nv").get_attribute("class"))
        lugares = pag.evaluate("""() => [1, 2, 3, 4, 5, 6].map(n => {
            document.getElementById('nv' + n).checked = true;
            const r = document.querySelector('.nv-info--' + n + ' .nv-ind').getBoundingClientRect();
            const p = document.querySelector('.nv-preso').getBoundingClientRect();
            return [r.left - p.left, r.width].map(Math.round).join();
        })""")
        self.assertEqual(len(set(lugares)), 1, lugares)

    def test_niveis_no_celular(self):
        """No celular, o carrossel: "Próximo" passa pelos seis, o dedo e o toque na tela vizinha também trocam."""
        pag = self.abrir("", **CELULAR)
        pag.wait_for_timeout(800)
        self.assertFalse(pag.locator(".nv-trilho").is_visible())
        ordem = ["prumo", "moveis", "vellora", "barbearia", "ondalta", "oficina"]
        # o convite para arrastar aparece, e some no primeiro arraste
        convite = pag.locator(".sv-roda-aviso")
        self.assertEqual(convite.evaluate("e => getComputedStyle(e).opacity"), "1")
        pag.evaluate("(r => r.scrollTo({left: r.children[1].offsetLeft - r.children[0].offsetLeft, behavior: 'smooth'}))(document.querySelector('.sv-roda'))")
        pag.wait_for_timeout(1500)
        self.assertTrue(pag.locator("#ex-moveis").is_visible())
        self.assertEqual(convite.evaluate("e => getComputedStyle(e).opacity"), "0")
        pag.locator("#esc-prumo").evaluate("e => e.click()")
        pag.wait_for_timeout(1200)
        for atual, novo in zip(ordem, ordem[1:]):
            pag.locator(f"#ex-{atual} .sv-proximo").click()
            pag.wait_for_timeout(1200)
            self.assertEqual(pag.locator(".sv-banner:visible").count(), 1)
            folga = pag.evaluate("() => document.querySelector('.sv-roda').getBoundingClientRect().top - document.querySelector('.sv-abas').getBoundingClientRect().bottom")
            fora = pag.evaluate("id => (r => Math.abs(r.left + r.width / 2 - innerWidth / 2))(document.getElementById(id).getBoundingClientRect())", "esc-" + novo)
            self.assertLess(fora, 4, novo)  # a tela escolhida fica no centro
            self.assertTrue(-2 <= folga <= 90, (novo, folga))
        # o último leva ao Atendimento 24h, sem repetir o botão embaixo
        self.assertEqual(pag.locator("#sites .sv-proximo:visible").count(), 1)
        pag.locator("#ex-oficina .sv-proximo").click()
        pag.wait_for_timeout(1500)
        self.assertTrue(pag.locator("#at-chatbot").is_visible())
        pag.locator("#aba-sites").click()
        pag.wait_for_timeout(800)
        pag.evaluate("document.querySelector('.sv-roda').scrollTo({left: 0, behavior: 'smooth'})")
        pag.wait_for_timeout(1800)
        self.assertTrue(pag.locator("#ex-prumo").is_visible())
        pag.locator("#esc-moveis").evaluate("e => e.click()")
        pag.wait_for_timeout(1000)
        self.assertTrue(pag.locator("#ex-moveis").is_visible())
        self.assertLessEqual(pag.evaluate("document.documentElement.scrollWidth"), 390)
        self.assertEqual(pag.erros, [])
        # na tela mais estreita, as seis têm a mesma largura e a última para reta, no centro
        estreito = self.abrir("", **dict(CELULAR, viewport={"width": 320, "height": 640}))
        estreito.wait_for_timeout(800)
        medidas = estreito.evaluate("[...document.querySelectorAll('.sv-roda > button')].map(b => b.offsetWidth)")
        self.assertEqual(len(set(medidas)), 1, medidas)
        estreito.locator("#esc-oficina").evaluate("e => e.click()")
        estreito.wait_for_timeout(2000)
        self.assertLess(abs(float(estreito.evaluate("document.getElementById('esc-oficina').style.getPropertyValue('--d')"))), 0.02)
        # sem JavaScript, os seis aparecem um embaixo do outro
        parado = self.abrir("", **dict(CELULAR, java_script_enabled=False))
        self.assertEqual(parado.locator(".sv-banner:visible").count(), 6)

    def test_distancia_padrao_dos_lados(self):
        """Em tela larga, todo exemplo começa na mesma distância da borda (pedido do Marlon)."""
        logos = {"arquitetura": "header a", "servicos": "header a", "catalogo": "header a",
                 "moveis": ".marca", "barbearia": ".logo", "cafe": ".logo", "oficina": ".menu .logo",
                 "moda": ".cab a"}
        pastas = {p.parent.name for p in (SITE / "exemplos").glob("*/index.html")}
        self.assertEqual(pastas, set(logos), "exemplo novo entra nesta lista")
        for nome, logo in logos.items():
            pag = self.abrir(f"exemplos/{nome}/", viewport={"width": 1920, "height": 906})
            if nome == "oficina":
                pag.click(".entrada .azul")
            x = pag.locator(logo).first.evaluate("e => e.getBoundingClientRect().left + parseFloat(getComputedStyle(e).paddingLeft)")
            self.assertAlmostEqual(x, 336, delta=10, msg=nome)

    def test_surgimento_nao_deixa_nada_escondido(self):
        apagados = ("[...document.querySelectorAll('[data-surge], [data-surge-filhos] > *')]"
                    ".filter(e => e.offsetHeight && getComputedStyle(e).opacity < 1).length")
        for nome in ("moveis", "barbearia", "cafe", "oficina", "moda"):
            pag = self.abrir(f"exemplos/{nome}/", **CELULAR)
            if nome == "moveis":
                self.assertGreater(pag.evaluate(apagados), 20)  # esperam a pessoa chegar
            for y in range(0, pag.evaluate("document.documentElement.scrollHeight"), 500):
                pag.evaluate(f"scrollTo({{top: {y}, behavior: 'instant'}})")
                pag.wait_for_timeout(60)
            pag.wait_for_timeout(1300)
            self.assertEqual(pag.evaluate(apagados), 0, nome)
            self.assertEqual(pag.erros, [])
            calma = self.abrir(f"exemplos/{nome}/", reduced_motion="reduce", **CELULAR)
            self.assertEqual(calma.evaluate(apagados), 0, nome)

    def test_vitta_no_computador(self):
        pag = self.abrir("exemplos/moveis/", **PC)
        # a tinta muda a sala e o site
        pag.check("#t-manteiga", force=True)
        pag.wait_for_timeout(2500)
        self.assertTrue(pag.locator(".p-manteiga").is_visible())
        self.assertFalse(pag.locator(".p-azul").is_visible())
        self.assertEqual(pag.locator("#nome-tinta").inner_text(), "Manteiga")
        # a rolagem anda pela casa até o último ambiente
        self.assertIn("casa--anda", pag.locator(".casa").get_attribute("class"))
        pag.evaluate("(() => { const t = document.querySelector('.casa__trilho').getBoundingClientRect(); scrollTo({top: scrollY + t.bottom - innerHeight, behavior: 'instant'}); })()")
        pag.wait_for_timeout(500)
        pag.wait_for_timeout(1200)  # as etiquetas dos móveis já pularam
        self.assertEqual(pag.evaluate("[...document.querySelectorAll('.comodo:last-child .ponto span')].map(e => getComputedStyle(e).opacity).join()"), "1,1,1")
        direita = pag.evaluate("document.querySelector('.comodo:last-child').getBoundingClientRect().right")
        self.assertTrue(PC["viewport"]["width"] * 0.8 < direita <= PC["viewport"]["width"], direita)
        pag.locator(".comodo:last-child .ponto").first.click()
        self.assertEqual(pag.locator("#f-nome").inner_text(), "Gaveteiro Arquivo")
        pag.keyboard.press("Escape")
        # filtro, ficha e o teste na parede
        pag.click("[data-f=mesas]")
        self.assertEqual(pag.locator(".pecas > li:visible").count(), 4)
        pag.locator(".peca__foto:visible").first.click()
        self.assertEqual(pag.locator("#f-nome").inner_text(), "Mesa Quatro")
        self.assertEqual(pag.locator("#f-l").inner_text(), "1,13 m")
        pag.click("#f-testar")
        self.assertEqual(pag.locator(".movel").count(), 1)  # as peças de amostra saem
        self.assertIn("Sobra 2,27 m", pag.locator(".resposta").inner_text())
        pag.click(".escolhas [data-id=sofa-largo]")
        pag.click(".escolhas [data-id=rack-veneziana]")
        self.assertEqual(pag.locator(".movel").count(), 3)
        self.assertIn("Falta 2,38 m", pag.locator(".resposta").inner_text())
        pag.locator("#largura").fill("600")
        self.assertIn("Sobram 22 cm", pag.locator(".resposta").inner_text())
        self.assertIn("6,00 m", pag.locator(".recado").inner_text())
        # as setas movem a peça
        movel = pag.locator(".movel").first
        antes = movel.bounding_box()["x"]
        movel.press("ArrowRight")
        self.assertGreater(movel.bounding_box()["x"], antes)
        self.assertLessEqual(pag.evaluate("document.documentElement.scrollWidth"), PC["viewport"]["width"])
        self.assertEqual(pag.erros, [])

    def test_vitta_no_celular_e_sem_js(self):
        pag = self.abrir("exemplos/moveis/", **CELULAR)
        self.assertNotIn("casa--anda", pag.locator(".casa").get_attribute("class"))
        self.assertGreater(pag.evaluate("(e => e.scrollWidth - e.clientWidth)(document.querySelector('.casa__janela'))"), 500)
        # a casa: aviso de arrastar que some, e as setas vão até o último ambiente
        self.assertTrue(pag.locator(".casa__aviso").is_visible())
        self.assertEqual(pag.locator(".casa__guia b").inner_text(), "Sala de estar")
        self.assertTrue(pag.locator(".casa__guia button").first.is_disabled())
        for _ in range(8):
            if pag.locator(".casa__guia button").last.is_disabled():
                break
            pag.locator(".casa__guia button").last.tap()
            pag.wait_for_timeout(900)
        self.assertEqual(pag.locator(".casa__guia span").inner_text(), "4 de 4")
        pag.wait_for_timeout(1200)  # as etiquetas pulam e os botões pulsam
        self.assertEqual(pag.evaluate("[...document.querySelectorAll('.ponto span')].filter(e => { const r = e.getBoundingClientRect(); return r.left > 0 && r.right < innerWidth * .9 && getComputedStyle(e).opacity < 1; }).length"), 0)
        self.assertEqual(pag.evaluate("getComputedStyle(document.querySelector('.ponto'), '::after').animationName"), "anel")
        self.assertIn("casa--viu", pag.locator(".casa").get_attribute("class"))
        pag.tap(".menu summary")
        pag.tap(".menu a[href='#cabe']")
        self.assertIsNone(pag.locator(".menu").get_attribute("open"))
        self.assertLessEqual(pag.evaluate("document.documentElement.scrollWidth"), 390)
        pequenos = pag.evaluate("[...document.querySelectorAll('.cab button, .menu summary, .ponto, .filtros button, .escolhas button, .risco, .tintas label')].filter(e => e.offsetParent && (e.offsetHeight < 44 || e.offsetWidth < 44)).map(e => e.className || e.textContent)")
        self.assertEqual(pequenos, [])
        self.assertEqual(pag.erros, [])
        parado = self.abrir("exemplos/moveis/", **dict(PC, java_script_enabled=False))
        self.assertEqual(parado.locator(".pecas > li:visible").count(), 12)
        self.assertFalse(parado.locator(".medidor").is_visible())
        parado.check("#t-rosa", force=True)
        self.assertTrue(parado.locator(".p-rosa").is_visible())  # a tinta funciona só com CSS

    def test_vellora_veste_e_monta_o_pedido(self):
        no_corpo = ("[...document.querySelectorAll('.palco [data-camada]')].filter(c => !c.hidden && c.children.length)"
                    ".map(c => c.lastElementChild.getAttribute('src').split('/').pop())")
        pag = self.abrir("exemplos/moda/", **PC)
        pag.wait_for_timeout(1500)  # a cortina abre
        self.assertEqual(pag.evaluate(no_corpo), ["blusa-rubi.webp", "saia-ameixa.webp"])
        # troca de peça e de cor, com o casaco por cima
        for peca in ("regata", "pantalona", "casaco"):
            pag.check(f"#op-{peca}")
        pag.click(".look__pecas [data-cor=marinho]")
        pag.wait_for_timeout(900)
        self.assertEqual(set(pag.evaluate(no_corpo)), {"regata-champanhe.webp", "pantalona-ebano.webp", "casaco-marinho.webp"})
        self.assertIn("Casaco Laço", pag.locator(".palco .manequim").get_attribute("aria-label"))
        # o pedido vira a mensagem do WhatsApp
        pag.click("[for=tam-P]")
        pag.click("[data-pedir]")
        self.assertEqual(pag.locator("[data-conta]").inner_text(), "3")
        pag.click("[aria-label='Mais uma Regata Lume']")
        pag.click("[aria-label='Tirar Casaco Laço']")
        self.assertEqual(pag.locator(".recado").inner_text().split("\n"), [
            "Olá! Vi o site da Vellora e quero este pedido:", "2x Regata Lume, champanhe, tamanho P",
            "1x Pantalona Siena, ébano, tamanho P", "Tem na loja?"])
        pag.keyboard.press("Escape")
        self.assertFalse(pag.locator(".pedido").is_visible())
        # o vestido ocupa o corpo todo
        pag.check("#op-vestido")
        pag.wait_for_timeout(900)
        self.assertNotIn("pantalona-ebano.webp", pag.evaluate(no_corpo))
        # filtro da coleção e o medidor de tamanho
        pag.click("[data-filtro=baixo]")
        pag.wait_for_timeout(600)
        self.assertEqual(pag.locator(".carta:visible").count(), 3)
        pag.locator(".reguas input").first.fill("104")
        self.assertNotEqual(pag.locator("[data-res=cima]").inner_text(), "M")
        self.assertLessEqual(pag.evaluate("document.documentElement.scrollWidth"), PC["viewport"]["width"])
        self.assertEqual(pag.erros, [])

    def test_vellora_no_celular_e_sem_js(self):
        pag = self.abrir("exemplos/moda/", **CELULAR)
        pag.wait_for_timeout(1500)
        # o manequim continua à vista enquanto a pessoa escolhe as peças de baixo
        pag.evaluate("scrollTo({top: 420, behavior: 'instant'})")
        pag.wait_for_timeout(300)
        r = pag.evaluate("(r => [r.top, r.bottom])(document.querySelector('.palco').getBoundingClientRect())")
        self.assertTrue(0 < r[0] and r[1] < 560, r)
        pag.tap("#op-pantalona", position={"x": 20, "y": 100})
        self.assertTrue(pag.is_checked("#op-pantalona"))
        self.assertLessEqual(pag.evaluate("document.documentElement.scrollWidth"), 390)
        pequenos = pag.evaluate("[...document.querySelectorAll('.cab button, .menu summary, .tam label, .look__pecas button, .filtros button, .carta button')].filter(e => e.offsetParent && (e.offsetHeight < 24 || e.offsetWidth < 24)).map(e => e.className || e.textContent)")
        self.assertEqual(pequenos, [])
        self.assertEqual(pag.erros, [])
        parado = self.abrir("exemplos/moda/", **dict(PC, java_script_enabled=False))
        self.assertEqual(parado.locator(".carta:visible").count(), 9)
        self.assertFalse(parado.locator(".arara").is_visible())  # controle que não funcionaria não aparece
        self.assertTrue(parado.locator(".tabela").count())

    def test_exemplos_novos_funcionam(self):
        pag = self.abrir("exemplos/barbearia/", **PC)
        pag.wait_for_timeout(1500)
        cadeira = lambda: pag.locator('.quadro__cadeira').screenshot()
        inicio = cadeira()
        pag.evaluate("scrollTo({top: (document.querySelector('.giro').offsetHeight - innerHeight) * .55, behavior: 'instant'})")
        pag.wait_for_timeout(1500)
        self.assertNotEqual(cadeira(), inicio)  # a cadeira girou
        # a placa de vídeo desenha as posições do meio e, parada, entram as fotos finas
        if pag.evaluate("!!document.createElement('canvas').getContext('webgl')"):
            pag.wait_for_selector(".quadro__cadeira[data-nitida=sim]", timeout=8000)
        # a cadeira acompanha a rolagem: um toque pequeno já aparece, sem esperar a próxima foto
        parada = cadeira()
        pag.evaluate("scrollBy({top: 6, behavior: 'instant'})")
        pag.wait_for_timeout(700)
        self.assertNotEqual(cadeira(), parada)
        self.assertEqual(pag.evaluate("[...document.querySelectorAll('.giro .cena')].map(c => getComputedStyle(c).visibility[0]).join('')"), "hhvh")
        # as cadeiras dos barbeiros usam o mesmo giro e também param nítidas
        if pag.locator(".quadro__cadeira[data-nitida]").count():
            pag.evaluate("scrollTo({top: document.querySelector('.cadeira').getBoundingClientRect().top + scrollY - 150, behavior: 'instant'})")
            pag.locator(".cadeira").nth(1).hover()
            pag.wait_for_timeout(2600)
            pag.wait_for_function("[...document.querySelectorAll('.cadeira canvas')].every(c => c.dataset.nitida === 'sim')", timeout=8000)
        # o botão do serviço já chega na agenda com a escolha feita
        # a rolagem passa por um serviço de cada vez, e o vídeo acompanha
        vistos = []
        for parte in (.1, .4, .6, .95):
            pag.evaluate("p => { const s = document.querySelector('.servicos'), f = document.querySelector('.servicos__palco'); scrollTo({top: s.offsetTop - parseFloat(getComputedStyle(f).top) + (s.offsetHeight - f.offsetHeight) * p, behavior: 'instant'}); }", parte)
            pag.wait_for_timeout(500)
            vistos.append(pag.locator(".servico--aberto").get_attribute("data-id"))
            self.assertEqual(pag.locator("video.no-ar").get_attribute("data-id"), vistos[-1])
        self.assertEqual(vistos, ["corte", "desenho", "navalha", "completo"])
        pag.locator(".servico__nome").nth(2).click()
        pag.wait_for_timeout(1500)
        pag.click("[data-agendar=navalha]")
        self.assertTrue(pag.is_checked("[name=servico][value=navalha]"))
        pag.check("[name=barbeiro][value=Caio]")
        pag.locator("[name=dia]").nth(2).check()
        pag.locator("[name=hora]:enabled").last.check()
        hora = pag.locator("#c-hora").inner_text()
        recado = pag.locator("#c-recado").inner_text()
        for parte in ("Olá! Vi o site da Lord's Barber", "barba na navalha com Caio", "às " + hora):
            self.assertIn(parte, recado)
        self.assertEqual(pag.locator("#c-valor").inner_text(), "R$ 55")
        pag.click(".enviar")
        self.assertIn("Nada foi enviado", pag.locator(".aviso").inner_text())
        self.assertTrue(pag.locator(".carimbo").is_visible())
        self.assertEqual(pag.erros, [])
        parado = self.abrir("exemplos/barbearia/", **dict(PC, java_script_enabled=False))
        self.assertEqual(parado.locator(".giro .cena:visible").count(), 4)
        self.assertEqual(parado.locator(".servico__mais:visible").count(), 4)
        self.assertFalse(parado.locator(".agenda__grade").is_visible())
        self.assertTrue(parado.locator(".agenda__sem").is_visible())
        pag = self.abrir("exemplos/cafe/", **PC)
        pag.click(".cafes [data-add=noite]")
        self.assertEqual(pag.locator("#total").inner_text(), "R$ 182,00")
        pag.click(".pagar")
        self.assertIn("Nada foi cobrado", pag.locator(".carrinho .aviso").inner_text())
        pag = self.abrir("exemplos/oficina/", **PC)
        pag.click(".entrada .azul")
        pag.click("[data-tela=historico]")
        self.assertTrue(pag.locator("#historico").is_visible())

    def test_ver_o_proximo_com_a_roda_em_movimento(self):
        """Um resto de rolagem logo após o clique não pode deixar a pessoa no meio do conteúdo."""
        for tela in (PC, dict(viewport={"width": 390, "height": 780})):
            pag = self.abrir("", **tela)
            pag.wait_for_timeout(1200)
            pag.locator("#aba-atendimento").click()
            pag.locator("#esc-chatbot").click()
            for i, painel in enumerate(("at-agente", "automacao")):
                botao = pag.locator("#atendimento .sv-proximo").nth(i)
                for _ in range(10):  # a rolagem do passo anterior pode ainda estar terminando
                    botao.evaluate("e => scrollTo({top: e.getBoundingClientRect().top + scrollY - innerHeight / 2, behavior: 'instant'})")
                    pag.wait_for_timeout(150)
                    r = botao.bounding_box()
                    if abs(r["y"] - tela["viewport"]["height"] / 2) < 5:
                        break
                pag.mouse.move(r["x"] + 20, r["y"] + 10)
                pag.mouse.wheel(0, 9)
                pag.wait_for_timeout(30)
                pag.mouse.down()
                pag.mouse.up()
                pag.wait_for_timeout(30)
                pag.mouse.wheel(0, 3)
                pag.wait_for_timeout(2400)
                self.assertTrue(pag.locator("#" + painel).is_visible(), painel)
                falta = pag.evaluate("""(id) => document.getElementById(id).getBoundingClientRect().top
                    - document.querySelector('#servicos .sv-abas').getBoundingClientRect().bottom""", painel)
                self.assertTrue(0 <= falta <= 40, f"{painel} parou a {falta:.0f} px do menu ({tela['viewport']['width']})")

    def test_ver_o_proximo(self):
        # um caminho só: os sites, os 2 atendentes e as automações
        caminho = [("sites", "atendimento"), ("at-chatbot", "at-agente"), ("at-agente", "automacao")]
        for tela in (CELULAR, PC):
            pag = self.abrir("", **tela)
            for atual, novo in caminho:
                pag.locator(f"#{atual} .sv-proximo").last.click()
                pag.wait_for_timeout(1500)
                self.assertFalse(pag.locator("#" + atual).is_visible())
                # o começo do novo aparece logo abaixo das abas presas
                folga = pag.evaluate("id => document.getElementById(id).getBoundingClientRect().top - document.querySelector('.sv-abas').getBoundingClientRect().bottom", novo)
                self.assertTrue(0 <= folga <= 90, (novo, folga))
            self.assertEqual(pag.erros, [])
        pag = self.abrir("", **PC)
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
        # o menu das soluções some junto com o principal e volta ao subir um pouco
        fundo = "document.querySelector('.sv-abas').getBoundingClientRect().bottom"
        self.assertLessEqual(pag.evaluate(fundo), 0)
        self.rolar(pag, y + 800)
        pag.wait_for_timeout(500)
        self.assertGreater(pag.evaluate(fundo), 100)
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
                    "metodo": "Como funciona", "assinatura": "Como funciona",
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

    def test_talude_ficha_sol_e_contato(self):
        for nome, opcoes in (("pc", PC), ("celular", CELULAR), ("parado", dict(PC, reduced_motion="reduce"))):
            with self.subTest(nome=nome):
                pag = self.abrir("exemplos/arquitetura/", **opcoes)
                pag.wait_for_timeout(700)
                pag.click(".projeto--encosta .projeto__abrir")
                pag.wait_for_timeout(900)  # a janela termina de subir
                self.assertIn("Casa Encosta", pag.text_content(".prancheta"))
                setas = pag.evaluate("document.querySelector('.prancheta [data-passo=\"1\"]').getBoundingClientRect().bottom")
                self.assertLessEqual(setas, pag.viewport_size["height"])
                pag.click('.prancheta [data-passo="1"]')
                self.assertIn("Casa Mirante", pag.text_content(".prancheta"))
                pag.keyboard.press("Escape")
                self.assertFalse(pag.evaluate("document.querySelector('.prancheta').open"))
                luz = []
                for hora in ("7", "12"):
                    pag.evaluate("""(h) => { const b = document.querySelector('#hora-do-dia');
                        b.value = h; b.dispatchEvent(new Event('input')); }""", hora)
                    luz.append(pag.get_attribute(".corte__claridade", "d"))
                self.assertTrue(luz[0])
                self.assertFalse(luz[1])
                pag.check("input[name=terreno][value=sobe]", force=True)
                self.assertIn("sobe", pag.inner_text(".montar__balao"))
                self.assertLessEqual(pag.evaluate("document.documentElement.scrollWidth"), pag.viewport_size["width"])
                self.assertEqual(pag.erros, [])

    def test_ondalta_compra(self):
        for nome, opcoes in (("pc", PC), ("celular", CELULAR), ("parado", dict(PC, reduced_motion="reduce"))):
            with self.subTest(nome=nome):
                pag = self.abrir("exemplos/catalogo/", **opcoes)
                pag.wait_for_timeout(700)
                pag.click(".produto:nth-child(3) .quanto__por")
                pag.click(".produto:nth-child(3) .quanto__passo:last-child")
                self.assertEqual(pag.inner_text(".sacola__conta"), "2")
                # detalhe: próximo produto e adicionar
                pag.click(".produto:nth-child(3) .produto__link", position={"x": 5, "y": 5})
                self.assertEqual(pag.text_content(".detalhe .quanto__numero"), "2")
                pag.click('.detalhe [data-passo="1"]')
                self.assertEqual(pag.text_content("#detalhe-titulo"), "Fone Trilho")
                pag.click(".detalhe .quanto__por")
                pag.click(".detalhe__ver-pedido")
                conta = lambda qual: pag.inner_text(f"[data-conta-{qual}]")
                self.assertEqual(conta("total"), "R$ 942")  # 2 x 378 + 186
                pag.wait_for_timeout(700)
                caixa = pag.locator(".pedido__avancar").bounding_box()
                self.assertLessEqual(caixa["y"] + caixa["height"], pag.viewport_size["height"])
                pag.click(".pedido__item:nth-child(1) .quanto__passo:first-child")
                pag.click(".pedido__item:nth-child(2) .quanto__passo:first-child")
                self.assertEqual(pag.locator(".pedido__item").count(), 1)
                self.assertIn("Faltam R$ 122", pag.inner_text(".gratis"))
                # entrega, pagamento e acompanhamento
                pag.click(".pedido__avancar")
                self.assertEqual((conta("entrega"), conta("total")), ("R$ 18", "R$ 396"))
                pag.check("[name=entrega][value=rapida]")
                self.assertEqual(conta("total"), "R$ 414")
                pag.click(".pedido__avancar")
                pag.check("[name=pagar][value=cartao]")
                pag.select_option("#parcelas", "6")
                self.assertEqual(pag.locator("#parcelas option:checked").inner_text(), "6x de R$ 69")
                pag.click(".pedido__voltar")
                self.assertEqual(pag.inner_text(".pedido__titulo"), "Entrega")
                pag.click(".pedido__avancar")
                pag.click(".pedido__avancar")
                self.assertIn("Nada foi cobrado", pag.inner_text(".feito__frase"))
                self.assertEqual(pag.locator(".rastro .feita").count(), 2)
                pag.click(".rastro__passar")
                pag.click(".rastro__passar")
                self.assertEqual(pag.inner_text(".rastro [aria-current]"), "Entregue")
                self.assertFalse(pag.locator(".rastro__passar").is_visible())
                self.assertEqual(pag.inner_text(".sacola__conta"), "0")
                pag.keyboard.press("Escape")
                # ajuda para escolher e destaques
                pag.check("input[name=onde][value=casa]", force=True)
                pag.check("input[name=quem][value=todos]", force=True)
                self.assertEqual(pag.text_content(".guia__nome"), "Caixa Estante")
                pag.click(".destaque__troca button:nth-child(2)")
                self.assertEqual(pag.get_attribute(".destaque__grade.atual", "data-id"), "cubo")
                self.assertLessEqual(pag.evaluate("document.documentElement.scrollWidth"), pag.viewport_size["width"])
                self.assertEqual(pag.erros, [])


def contraste(a, b):
    def brilho(cor):
        canais = [float(n) / 255 for n in cor[cor.index("(") + 1:-1].split(",")[:3]]
        r, g, b = [c / 12.92 if c <= 0.03928 else ((c + 0.055) / 1.055) ** 2.4 for c in canais]
        return 0.2126 * r + 0.7152 * g + 0.0722 * b
    claro, escuro = sorted((brilho(a), brilho(b)), reverse=True)
    return (claro + 0.05) / (escuro + 0.05)


if __name__ == "__main__":
    unittest.main()
