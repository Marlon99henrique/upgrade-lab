"""Testes dos sites de exemplo (site/exemplos/<nome>/).

Rodar da raiz do projeto:
    python -m unittest discover -s testes -p "test_exemplos.py" -v

Os mesmos testes valem para cada exemplo da lista EXEMPLOS. Ao criar um
exemplo novo, acrescente uma linha em EXEMPLOS: o teste
test_todo_exemplo_esta_na_lista avisa se faltar.
"""
import re
import unittest
from urllib.parse import quote

from comum import RAIZ, SITE, Pagina, analisar, ler

BASE = "https://marlon99henrique.github.io/upgrade-lab/"

# pasta -> (chave da mensagem em CONFIG.mensagens, título da seção na direção de arte)
EXEMPLOS = {
    "arquitetura": ("exemploArquitetura", "## Exemplo: arquitetura"),
    "servicos": ("exemploServicos", "## Exemplo: serviços"),
    "catalogo": ("exemploCatalogo", "## Exemplo: catálogo"),
    "moveis": ("exemploMoveis", "## Exemplo: móveis"),
    "barbearia": ("exemploBarbearia", "## Exemplo: barbearia"),
    "moda": ("exemploModa", "## Exemplo: moda"),
    "cafe": ("exemploCafe", "## Exemplo: cafés"),
    "oficina": ("exemploOficina", "## Exemplo: oficina"),
}


def _config():
    """Número e mensagens de site/js/config.js (lidos como texto)."""
    js = ler("js/config.js")
    numero = re.search(r"whatsapp:\s*'(\d+)'", js).group(1)
    mensagens = dict(re.findall(r"^\s*(\w+):\s*'([^']*)',", js, re.M))
    return numero, mensagens


def _link_whatsapp(numero, mensagem):
    """Igual ao montarLinkWhatsApp do whatsapp.js (encodeURIComponent)."""
    return "https://wa.me/55" + numero + "?text=" + quote(mensagem, safe="-_.!~*'()")


def _nome_na_direcao(titulo):
    """Lê o 'Nome:' da seção do exemplo em docs/direcao-de-arte.md."""
    texto = (RAIZ / "docs" / "direcao-de-arte.md").read_text(encoding="utf-8")
    trecho = texto.split(titulo, 1)[1].split("\n## ", 1)[0]
    return re.search(r"Nome:\s*(.+)", trecho).group(1).strip()


def _abertura(html, padrao):
    """A tag de abertura que casa com o padrão (ou None)."""
    m = re.search(padrao, html)
    return m.group(0) if m else None


class TestExemplos(unittest.TestCase):
    """Regras que todo site de exemplo segue."""

    def exemplos(self):
        for nome, (chave, titulo) in EXEMPLOS.items():
            caminho = f"exemplos/{nome}/index.html"
            self.assertTrue((SITE / caminho).exists(), f"falta site/{caminho}")
            yield nome, chave, titulo, ler(caminho), analisar(caminho)

    def test_todo_exemplo_esta_na_lista(self):
        pasta = SITE / "exemplos"
        self.assertTrue(pasta.is_dir(), "falta a pasta site/exemplos/")
        existentes = {p.name for p in pasta.iterdir() if p.is_dir()}
        self.assertEqual(existentes - set(EXEMPLOS), set(),
                         "exemplo novo: acrescente-o em EXEMPLOS")

    def test_noindex(self):
        for nome, _, _, html, p in self.exemplos():
            with self.subTest(nome):
                robots = [a.get("content") for a in p.todas("meta") if a.get("name") == "robots"]
                self.assertEqual(robots, ["noindex, nofollow"])
                canonicos = [a.get("href") for a in p.todas("link") if a.get("rel") == "canonical"]
                self.assertEqual(canonicos, [BASE + f"exemplos/{nome}/"])
                self.assertEqual(p.todas("html")[0].get("lang"), "pt-BR")

    def test_faixa(self):
        numero, mensagens = _config()
        for nome, chave, _, html, _ in self.exemplos():
            with self.subTest(nome):
                # A faixa é a primeira coisa do <body>.
                self.assertRegex(html, r"<body[^>]*>\s*(<!--.*?-->\s*)*<aside\b[^>]*class=\"faixa-exemplo\"",
                                 "a aside.faixa-exemplo precisa ser o primeiro item do <body>")
                faixa = re.search(r"<aside\b[^>]*class=\"faixa-exemplo\".*?</aside>", html, re.S).group(0)
                self.assertIn('aria-label="Aviso: site de exemplo"', faixa)
                pf = Pagina()
                pf.feed(faixa)
                self.assertIn("Site de exemplo criado pela Upgrade Lab", pf.texto_limpo)
                self.assertRegex(faixa, r'<a\b[^>]*href="\.\./\.\./"[^>]*>\s*Voltar para a Upgrade Lab\s*</a>')
                botao = _abertura(faixa, r'<a\b[^>]*data-wa="%s"[^>]*>' % chave)
                self.assertIsNotNone(botao, f'a faixa precisa de a[data-wa="{chave}"]')
                self.assertRegex(faixa, r'data-wa="%s"[^>]*>\s*Quero um site assim\s*</a>' % chave)
                self.assertIn(f'href="{_link_whatsapp(numero, mensagens[chave])}"', botao)

    def test_links_whatsapp_completos(self):
        numero, mensagens = _config()
        for nome, chave, _, html, p in self.exemplos():
            with self.subTest(nome):
                links = [a for a in p.todas("a") if "data-wa" in a]
                # só a faixa abre o WhatsApp; os botões do negócio avisam que é exemplo
                self.assertEqual(len(links), 1)
                for a in links:
                    self.assertEqual(a["data-wa"], chave)
                    self.assertEqual(a.get("href"), _link_whatsapp(numero, mensagens[chave]))
                    self.assertEqual(a.get("target"), "_blank")
                    self.assertIn("noopener", a.get("rel", ""))

    def test_sem_contato_de_terceiro(self):
        numero, _ = _config()
        for nome, _, _, html, p in self.exemplos():
            with self.subTest(nome):
                for a in p.todas("a"):
                    href = a.get("href", "")
                    self.assertFalse(href.startswith(("tel:", "mailto:")), href)
                    if "wa.me/" in href or "whatsapp.com" in href:
                        self.assertTrue(href.startswith(f"https://wa.me/55{numero}?"), href)
                self.assertNotIn("tel:", html)
                self.assertNotIn("mailto:", html)

    def test_fora_do_sitemap(self):
        sitemap = ler("sitemap.xml")
        for nome, *_ in self.exemplos():
            with self.subTest(nome):
                self.assertNotIn("exemplos/", sitemap)

    def test_nome_inventado(self):
        for nome, _, titulo, _, p in self.exemplos():
            with self.subTest(nome):
                esperado = _nome_na_direcao(titulo)
                self.assertIn(f"<title>{esperado} · Site de exemplo</title>",
                              ler(f"exemplos/{nome}/index.html"))

    def test_um_h1(self):
        for nome, _, _, _, p in self.exemplos():
            with self.subTest(nome):
                self.assertEqual(len(p.todas("h1")), 1)

    def test_scripts(self):
        for nome, _, _, html, _ in self.exemplos():
            with self.subTest(nome):
                tags = re.findall(r"<script\b[^>]*\bsrc=[^>]*>", html)
                fontes = [re.search(r'src="([^"]+)"', t).group(1) for t in tags]
                self.assertEqual(fontes[:3], ["../../js/config.js", "../../js/whatsapp.js", "../exemplos.js"])
                for t in tags:
                    self.assertIn("defer", t)
                    self.assertNotIn("module", t)

    def test_estilos_e_fontes_locais(self):
        for nome, _, _, html, p in self.exemplos():
            with self.subTest(nome):
                folhas = [a["href"] for a in p.todas("link") if a.get("rel") == "stylesheet"]
                self.assertIn("../exemplos.css", folhas)
                self.assertIn("estilo.css", folhas)
                css = ler(f"exemplos/{nome}/estilo.css")
                for u in re.findall(r"url\(['\"]?([^)'\"]+\.woff2)", css):
                    self.assertTrue((SITE / "exemplos" / nome / u).exists(), u)
                    self.assertFalse(u.startswith("http"), u)

    def test_imagens_webp(self):
        for nome, _, _, _, p in self.exemplos():
            with self.subTest(nome):
                imagens = [a.get("src", "") for a in p.todas("img")]
                imagens += [s.strip().split(" ")[0] for t, a in p.tags if t in ("img", "source")
                            for s in a.get("srcset", "").split(",") if s.strip()]
                self.assertTrue(imagens)
                for src in imagens:
                    self.assertTrue(src.endswith(".webp"), src)
                    self.assertTrue((SITE / "exemplos" / nome / src).resolve().exists(), src)

    def test_um_botao_de_contato_no_proprio_site(self):
        for nome, chave, _, html, _ in self.exemplos():
            with self.subTest(nome):
                sem_faixa = re.sub(r"<aside\b[^>]*class=\"faixa-exemplo\".*?</aside>", "", html, flags=re.S)
                self.assertNotIn("wa.me", sem_faixa)
                self.assertIn('<script src="../aviso.js" defer></script>', html)
                self.assertIn("data-so-exemplo", sem_faixa,
                              "o exemplo precisa de um botão de contato além da faixa")


class TestCompartilhado(unittest.TestCase):
    """site/exemplos/exemplos.css e exemplos.js."""

    def test_exemplos_js_so_aplica_os_links(self):
        """exemplos.js faz só duas coisas: refaz os links do WhatsApp e
        (Task 11) tira da transição de página o topo que já saiu da vista."""
        js = ler("exemplos/exemplos.js")
        self.assertIn("aplicarLinksWhatsApp(", js)
        self.assertNotRegex(js, r"(?m)^\s*(import|export)\s")
        self.assertNotIn("innerHTML", js)
        sem_guarda = re.sub(r"if \('onpageswap' in window\) \{.*?\n\}\n", "", js, flags=re.S)
        self.assertNotRegex(sem_guarda, r"\bfunction\s*\w*\s*\(|=>|addEventListener",
                            "fora da guarda da transição, exemplos.js só chama aplicarLinksWhatsApp")

    def test_barra_de_rolagem_em_todos(self):
        """Todo site tem a barra de rolagem nas suas cores (pedido do Marlon)."""
        self.assertIn("::-webkit-scrollbar-thumb", ler("exemplos/exemplos.css"))
        cores = set()
        for nome in EXEMPLOS:
            css = ler(f"exemplos/{nome}/estilo.css")
            for parte in ("trilho", "alto", "baixo", "toque"):
                self.assertRegex(css, r"--barra-%s: #" % parte, nome)
            cores.add(re.search(r"--barra-alto: (#\w+)", css).group(1))
        self.assertEqual(len(cores), len(EXEMPLOS), "cada exemplo com a sua cor")
        self.assertRegex(ler("exemplos/exemplos.css"), r"pointer: coarse\)[^{]*\{[^{]*html \{ scrollbar-color", "a cor vale no celular")
        self.assertIn("scrollbar-color", ler("css/cores-atuais.css"))

    def test_surgimento_em_todos(self):
        """Todo site tem a animação de surgimento (pedido do Marlon)."""
        for nome in EXEMPLOS:
            html = ler(f"exemplos/{nome}/index.html")
            self.assertRegex(html, r"data-(surge|revelar|entrada)", nome)
            if "data-surge" in html:
                self.assertIn('<script src="../surgir.js" defer></script>', html, nome)
        self.assertRegex(ler("exemplos/exemplos.css"),
                         r"prefers-reduced-motion: no-preference\) \{\s*\[data-surge\]")

    def test_exemplos_js_guarda_da_transicao(self):
        js = ler("exemplos/exemplos.js")
        guarda = re.search(r"if \('onpageswap' in window\) \{.*?\n\}\n", js, re.S)
        self.assertTrue(guarda, "falta a guarda do pageswap (só onde o navegador tem o evento)")
        corpo = guarda.group(0)
        self.assertIn("addEventListener('pageswap'", corpo)
        self.assertIn("[data-transicao]", corpo)
        self.assertIn("viewTransitionName = 'none'", corpo)
        self.assertIn("getBoundingClientRect", corpo)

    def test_faixa_visivel_e_na_letra_da_upgrade_lab(self):
        css = ler("exemplos/exemplos.css")
        self.assertIn("url(../fonts/inter-variavel.woff2)", css)
        self.assertRegex(css, r"\.faixa-exemplo\s*{[^}]*background:\s*#0E1113")
        self.assertRegex(css, r"position:\s*sticky")
        sem_comentarios = re.sub(r"/\*.*?\*/", "", css, flags=re.S)
        for sel, corpo in re.findall(r"([^{}]*)\{([^{}]*)\}", sem_comentarios):
            if "faixa" in sel:
                self.assertNotRegex(corpo, r"display:\s*none|opacity:\s*0\s*(;|$)|visibility:\s*hidden",
                                    f"a faixa não pode começar escondida: {sel.strip()}")


class TestArquitetura(unittest.TestCase):
    """Talude Arquitetura: seções da direção de arte."""

    @classmethod
    def setUpClass(cls):
        cls.html = ler("exemplos/arquitetura/index.html")
        cls.p = analisar("exemplos/arquitetura/index.html")

    def test_secoes(self):
        ids = [a.get("id") for t, a in self.p.tags if t == "section"]
        self.assertEqual(ids, ["inicio", "manifesto", "projetos", "corte", "sobre",
                               "o-que-fazemos", "perguntas", "contato"])
        nav = re.search(r"<nav\b.*?</nav>", self.html, re.S).group(0)
        for alvo, texto in (("#projetos", "Projetos"), ("#sobre", "Sobre"), ("#contato", "Contato")):
            self.assertRegex(nav, r'<a\b[^>]*href="%s"[^>]*>\s*%s\s*</a>' % (alvo, texto))

    def test_topo(self):
        h1 = re.search(r"<h1\b[^>]*>(.*?)</h1>", self.html, re.S).group(1)
        self.assertEqual(" ".join(h1.split()), "Projetos que nascem do terreno.")
        self.assertRegex(self.html, r'<a\b[^>]*href="#projetos"[^>]*>\s*Ver projetos')

    def test_cinco_projetos_sem_numeros_inventados(self):
        sec = re.search(r'<section\b[^>]*id="projetos".*?</section>', self.html, re.S).group(0)
        self.assertEqual(len(re.findall(r'<article\b[^>]*class="projeto', sec)), 5)
        pf = Pagina()
        pf.feed(sec)
        texto = pf.texto_limpo.lower()
        for proibido in ("m²", "m2", "r$", "prêmio", "premiado"):
            self.assertNotIn(proibido, texto)

    def test_cada_projeto_tem_ficha(self):
        fichas = re.findall(r'<details class="ficha".*?</details>', self.html, re.S)
        self.assertEqual(len(fichas), 5)
        for ficha in fichas:
            self.assertIn("croqui", ficha)
            for item in ("O terreno", "O desafio", "A solução", "Materiais"):
                self.assertIn(item, ficha)

    def test_whatsapp_so_na_faixa(self):
        corpo = re.search(r"<main\b.*?</main>", self.html, re.S).group(0)
        self.assertNotIn("wa.me", corpo)
        self.assertRegex(self.html, r'<button\b[^>]*class="flutuante"[^>]*data-so-exemplo')

    def test_sobre_tres_passos(self):
        sec = re.search(r'<section\b[^>]*id="sobre".*?</section>', self.html, re.S).group(0)
        passos = re.findall(r"<h3\b[^>]*>(.*?)</h3>", sec, re.S)
        self.assertEqual([" ".join(x.split()) for x in passos],
                         ["Escuta", "Projeto", "Acompanhamento da obra"])

    def test_o_que_fazemos(self):
        sec = re.search(r'<section\b[^>]*id="o-que-fazemos".*?</section>', self.html, re.S).group(0)
        itens = re.findall(r"<h3\b[^>]*>(.*?)</h3>", sec, re.S)
        self.assertEqual([" ".join(x.split()) for x in itens], ["Residencial", "Interiores", "Reforma"])

    def test_contato_sem_endereco(self):
        sec = re.search(r'<section\b[^>]*id="contato".*?</section>', self.html, re.S).group(0)
        self.assertRegex(sec, r'<button\b[^>]*data-so-exemplo[^>]*>\s*Falar com o escritório\s*</button>')
        self.assertIn("Página de exemplo: o botão não envia mensagem.", " ".join(sec.split()))
        self.assertNotRegex(sec, r"@|\(\d{2}\)|\d{4,5}-\d{4}")


class TestServicos(unittest.TestCase):
    """Prumo Fisioterapia e Pilates: página única que leva ao WhatsApp."""

    @classmethod
    def setUpClass(cls):
        cls.html = ler("exemplos/servicos/index.html")
        cls.p = analisar("exemplos/servicos/index.html")

    def secao(self, ident):
        m = re.search(r'<section\b[^>]*id="%s".*?</section>' % ident, self.html, re.S)
        self.assertIsNotNone(m, f"falta a seção #{ident}")
        return m.group(0)

    def test_secoes(self):
        ids = [a.get("id") for t, a in self.p.tags if t == "section"]
        self.assertEqual(ids, ["inicio", "tratamentos", "avaliacao", "espaco",
                               "horarios", "perguntas", "agendar"])

    def test_cabecalho_com_botao(self):
        cab = re.search(r"<header\b.*?</header>", self.html, re.S).group(0)
        self.assertRegex(cab, r"<a\b[^>]*>\s*Agendar avaliação\s*</a>")

    def test_menu_do_celular_sem_js(self):
        """Abaixo de 1024 px: <details class="menu"> com <summary> e as cinco âncoras."""
        cab = re.search(r"<header\b.*?</header>", self.html, re.S).group(0)
        menu = re.search(r'<details\b[^>]*class="menu"[^>]*>.*?</details>', cab, re.S)
        self.assertIsNotNone(menu, 'o cabeçalho precisa de <details class="menu">')
        menu = menu.group(0)
        self.assertRegex(menu, r"<summary\b[^>]*>.*?Menu.*?</summary>", )
        alvos = re.findall(r'<a\b[^>]*href="(#[^"]+)"', menu)
        self.assertEqual(alvos, ["#tratamentos", "#avaliacao", "#espaco", "#horarios", "#perguntas"])
        # o botão de agendar continua na barra, fora do menu
        fora = cab.replace(menu, "")
        self.assertRegex(fora, r"<a\b[^>]*>\s*Agendar avaliação\s*</a>")
        css = ler("exemplos/servicos/estilo.css")
        self.assertRegex(css, r"\.menu summary\s*{[^}]*min-height:\s*44px")

    def test_topo(self):
        h1 = re.search(r"<h1\b[^>]*>(.*?)</h1>", self.html, re.S).group(1)
        self.assertEqual(" ".join(re.sub(r"<[^>]+>", "", h1).split()), "Seu corpo em prumo.")
        topo = self.secao("inicio")
        self.assertRegex(topo, r'<button\b[^>]*data-so-exemplo[^>]*>\s*Agendar avaliação\s*</button>')
        # ao lado do primeiro botão que abre o WhatsApp, o aviso
        self.assertIn("Página de exemplo: os botões não enviam mensagem.", " ".join(topo.split()))

    def test_botoes_da_clinica_nao_abrem_whatsapp(self):
        """É um exemplo: só a faixa da Upgrade Lab abre o WhatsApp."""
        sem_faixa = re.sub(r"<aside\b.*?</aside>", "", self.html, flags=re.S)
        self.assertNotIn("data-wa", sem_faixa)
        self.assertNotIn("wa.me", sem_faixa)
        self.assertEqual(len(re.findall(r"<button\b[^>]*data-so-exemplo", sem_faixa)), 5)
        self.assertRegex(sem_faixa, r'<button\b[^>]*class="flutuante"[^>]*data-so-exemplo[^>]*aria-label=')
        self.assertIn("'Página de exemplo'", ler("exemplos/aviso.js"))

    def test_tratamentos(self):
        itens = re.findall(r"<h3\b[^>]*>(.*?)</h3>", self.secao("tratamentos"), re.S)
        self.assertEqual([" ".join(x.split()) for x in itens],
                         ["Fisioterapia", "Pilates em aparelhos", "Pilates no solo"])

    def test_avaliacao_tres_passos(self):
        sec = self.secao("avaliacao")
        lista = re.search(r"<ol\b.*?</ol>", sec, re.S)
        self.assertIsNotNone(lista, "os passos são uma lista ordenada")
        self.assertEqual(len(re.findall(r"<li\b", lista.group(0))), 3)

    def test_espaco_duas_fotos(self):
        self.assertEqual(len(re.findall(r"<img\b", self.secao("espaco"))), 2)

    def test_horarios_marcados_como_exemplo(self):
        sec = self.secao("horarios")
        pf = Pagina()
        pf.feed(sec)
        self.assertIn("exemplo", pf.texto_limpo.lower())
        self.assertIn('data-so-exemplo', sec)

    def test_horario_igual_no_texto_e_no_script(self):
        """A tabela e o "aberto agora" do prumo.js precisam dizer a mesma coisa."""
        sec, js = self.secao("horarios"), ler("exemplos/servicos/prumo.js")
        self.assertIn("7h às 20h", sec)
        self.assertIn("8h às 13h", sec)
        for dia in "12345":
            self.assertRegex(js, r"\b%s: \[7, 20\]" % dia)
        self.assertIn("6: [8, 13]", js)
        self.assertIn("0: null", js)
        self.assertIn("Atendemos sábado, das 8h às 13h", ler("index.html"),
                      "o atendimento da página principal fala da mesma clínica")

    def test_montar_pedido(self):
        """Nasce escondido (só o prumo.js mostra) e a mensagem segue o padrão."""
        sec = self.secao("agendar")
        self.assertRegex(sec, r'<form class="montar"[^>]*\bhidden\b')
        self.assertEqual(len(re.findall(r"<fieldset>", sec)), 3)
        self.assertIn("Olá! Vi o site da Prumo", sec)
        valores = set(re.findall(r'name="interesse" value="(\w+)"', sec))
        pedidos = re.findall(r'data-escolher="(\w+)"', self.secao("tratamentos"))
        self.assertEqual(pedidos, ["fisioterapia", "aparelhos", "solo"])
        self.assertLessEqual(set(pedidos), valores)

    def test_sem_foto_repetida(self):
        """Cada foto aparece num lugar só (vitrine e celular mostram a mesma)."""
        fotos = [set(re.findall(r"prumo-[a-z-]+?(?=-\d+\.webp)", self.secao(s)))
                 for s in ("inicio", "tratamentos", "espaco")]
        self.assertEqual(len(set().union(*fotos)), sum(len(f) for f in fotos))

    def test_cinco_perguntas(self):
        sec = self.secao("perguntas")
        self.assertEqual(len(re.findall(r"<details\b", sec)), 5)
        self.assertEqual(len(re.findall(r"<summary\b", sec)), 5)

    def test_chamada_final(self):
        sec = self.secao("agendar")
        self.assertRegex(sec, r'<button\b[^>]*data-so-exemplo[^>]*>\s*Agendar avaliação\s*</button>')

    def test_nada_inventado(self):
        pf = Pagina()
        pf.feed(self.html)
        texto = pf.texto_limpo.lower()
        for proibido in ("r$", "crefito", "depoimento", "antes e depois", "garant",
                         "pacientes atendidos", "anos de experiência", "★", "%"):
            self.assertNotIn(proibido, texto)
        # sem prometer cura e sem nome de profissional
        self.assertNotRegex(texto, r"\bcura(r|mos)?\b|\bdra?\.\s")

    def test_rodape_diz_que_e_ficticio(self):
        rodape = re.search(r"<footer\b.*?</footer>", self.html, re.S).group(0)
        self.assertIn("fictícia", rodape)
        self.assertIn('href="../../"', rodape)


class TestCatalogo(unittest.TestCase):
    """Ondalta: loja virtual de exemplo, com preço, entrega, pagamento e acompanhamento (desde 2026-12-25)."""

    CATEGORIAS = [("todas", "Todas"), ("fones", "Fones"), ("caixas", "Caixas de som"),
                  ("relogios", "Relógios"), ("acessorios", "Acessórios")]

    @classmethod
    def setUpClass(cls):
        cls.html = ler("exemplos/catalogo/index.html")
        cls.p = analisar("exemplos/catalogo/index.html")
        cls.css = ler("exemplos/catalogo/estilo.css")
        cls.js = ler("exemplos/catalogo/catalogo.js")

    def secao(self, ident):
        m = re.search(r'<section\b[^>]*id="%s".*?</section>' % ident, self.html, re.S)
        self.assertIsNotNone(m, f"falta a seção #{ident}")
        return m.group(0)

    def produtos(self):
        """[(id, categoria, html do li)] de cada li.produto da grade."""
        grade = self.secao("catalogo")
        return [(re.search(r'href="#produto-([\w-]+)"', corpo).group(1), cat, corpo)
                for cat, corpo in re.findall(
                    r'<li\b[^>]*class="produto"[^>]*data-categoria="([\w-]+)"[^>]*>(.*?)</li>\s*(?=<li\b[^>]*class="produto"|</ul>)',
                    grade, re.S)]

    def test_secoes(self):
        ids = [a.get("id") for t, a in self.p.tags if t == "section"]
        self.assertEqual(ids, ["inicio", "catalogo", "detalhes", "ajuda", "destaque", "como-pedir", "perguntas"])

    def test_cabecalho(self):
        cab = re.search(r"<header\b.*?</header>", self.html, re.S).group(0)
        self.assertIn("Áudio e acessórios", cab)
        nav = re.search(r'<nav\b[^>]*class="cabecalho__nav".*?</nav>', cab, re.S).group(0)
        rotulos = [" ".join(x.split()) for x in re.findall(r"<a\b[^>]*>(.*?)</a>", nav, re.S)]
        self.assertEqual(rotulos, ["Fones", "Caixas de som", "Relógios", "Acessórios", "Como comprar"])
        # categorias levam ao catálogo (sem JS) e pedem o filtro (com JS)
        for cat in ("fones", "caixas", "relogios", "acessorios"):
            self.assertRegex(nav, r'<a\b[^>]*href="#catalogo"[^>]*data-filtro="%s"' % cat)

    def test_menu_do_celular_sem_js(self):
        cab = re.search(r"<header\b.*?</header>", self.html, re.S).group(0)
        menu = re.search(r'<details\b[^>]*class="menu"[^>]*>.*?</details>', cab, re.S)
        self.assertIsNotNone(menu, 'o cabeçalho precisa de <details class="menu">')
        self.assertRegex(menu.group(0), r"<summary\b[^>]*>.*?Menu.*?</summary>")
        self.assertEqual(len(re.findall(r"<a\b", menu.group(0))), 5)
        self.assertRegex(self.css, r"\.menu summary\s*{[^}]*min-height:\s*44px")

    def test_topo(self):
        h1 = re.search(r"<h1\b[^>]*>(.*?)</h1>", self.html, re.S).group(1)
        self.assertEqual(" ".join(re.sub(r"<[^>]+>", "", h1).split()), "Som sem fio, do jeito certo.")
        topo = self.secao("inicio")
        self.assertRegex(topo, r'<a\b[^>]*href="#catalogo"[^>]*>\s*Ver catálogo\s*</a>')

    def test_filtros(self):
        sec = self.secao("catalogo")
        grupo = _abertura(sec, r'<div\b[^>]*role="group"[^>]*>')
        self.assertIsNotNone(grupo, "os filtros ficam num grupo com role=group")
        self.assertIn('aria-label="Filtrar por categoria"', grupo)
        # sem JS os filtros não aparecem: o grupo nasce com hidden e o JS tira
        self.assertRegex(grupo, r"\bhidden\b")
        botoes = re.findall(r"(<button\b[^>]*>)\s*(.*?)\s*</button>", sec, re.S)
        filtros = [(b, r) for b, r in botoes if "data-categoria" in b]
        self.assertEqual([(re.search(r'data-categoria="([\w-]+)"', b).group(1), r) for b, r in filtros],
                         self.CATEGORIAS)
        for i, (b, _) in enumerate(filtros):
            self.assertIn('type="button"', b)
            self.assertIn('aria-pressed="%s"' % ("true" if i == 0 else "false"), b)
        # contagem anunciada para o leitor de tela
        self.assertRegex(sec, r'<p\b[^>]*aria-live="polite"[^>]*>\s*Mostrando todos os %d produtos\s*</p>'
                         % len(self.produtos()))

    def test_produtos(self):
        produtos = self.produtos()
        self.assertTrue(8 <= len(produtos) <= 12, len(produtos))
        validas = {c for c, _ in self.CATEGORIAS} - {"todas"}
        self.assertEqual({cat for _, cat, _ in produtos}, validas, "toda categoria tem produto")
        ids = [i for i, _, _ in produtos]
        self.assertEqual(len(ids), len(set(ids)))
        for ident, _, corpo in produtos:
            with self.subTest(ident):
                self.assertEqual(len(re.findall(r"<img\b", corpo)), 1)
                self.assertRegex(corpo, r"<h3\b")
                # o link do detalhe tem o nome do produto como texto
                link = re.search(r'<a\b[^>]*href="#produto-%s"[^>]*>(.*?)</a>' % ident, corpo, re.S)
                self.assertIsNotNone(link)
                self.assertIn('data-produto="%s"' % ident, link.group(0))
                self.assertRegex(link.group(1),
                                 r'<span class="visualmente-escondido">Ver detalhes de </span>\S')
                self.assertNotIn("data-wa", corpo)

    def test_detalhe_sem_js(self):
        """Cada produto tem o detalhe escrito na página, na âncora #produto-<id>."""
        sec = self.secao("detalhes")
        self.assertIn("Página de exemplo: nenhum botão faz uma compra de verdade.", " ".join(sec.split()))
        for ident, _, corpo in self.produtos():
            with self.subTest(ident):
                art = re.search(r'<article\b[^>]*id="produto-%s".*?</article>' % ident, sec, re.S)
                self.assertIsNotNone(art, f"falta #produto-{ident} em #detalhes")
                art = art.group(0)
                nome = " ".join(re.sub(r"<[^>]+>", "", re.search(r"<h3\b[^>]*>(.*?)</h3>", corpo, re.S).group(1)).split())
                nome = nome.replace("Ver detalhes de ", "")
                self.assertIn(nome, " ".join(re.sub(r"<[^>]+>", " ", art).split()))
                self.assertEqual(len(re.findall(r"<li\b", art)), 3, "três características")
                self.assertRegex(art, r'<button\b[^>]*data-so-exemplo[^>]*>\s*Comprar\s*</button>')
                self.assertRegex(art, r'<a\b[^>]*href="#catalogo"')

    def test_dialogo(self):
        dlg = re.search(r"<dialog\b[^>]*>.*?</dialog>", self.html, re.S)
        self.assertIsNotNone(dlg, "o detalhe usa <dialog>")
        dlg = dlg.group(0)
        self.assertRegex(dlg, r'<dialog\b[^>]*aria-labelledby="detalhe-titulo"')
        self.assertRegex(dlg, r'<h2\b[^>]*id="detalhe-titulo"[^>]*tabindex="-1"')
        self.assertRegex(dlg, r'<button\b[^>]*aria-label="Fechar"')
        self.assertIn("Combina com", dlg)
        self.assertEqual(len(re.findall(r"data-passo=", dlg)), 2)
        self.assertNotRegex(dlg, r"<dialog\b[^>]*\bopen\b", "o diálogo nasce fechado")

    def test_destaque(self):
        sec = self.secao("destaque")
        self.assertRegex(sec, r'<a\b[^>]*href="#produto-[\w-]+"[^>]*data-produto=')
        self.assertRegex(sec, r'<button\b[^>]*data-so-exemplo[^>]*>\s*Comprar\s*</button>')
        self.assertIn("Página de exemplo: nada é cobrado.", " ".join(sec.split()))

    def test_como_pedir(self):
        sec = self.secao("como-pedir")
        lista = re.search(r"<ol\b.*?</ol>", sec, re.S)
        self.assertIsNotNone(lista)
        passos = [" ".join(re.sub(r"<[^>]+>", "", x).split())
                  for x in re.findall(r"<h3\b[^>]*>(.*?)</h3>", lista.group(0), re.S)]
        self.assertEqual(passos, ["Encha o carrinho", "Escolha a entrega e pague", "Acompanhe até chegar"])

    def test_compra(self):
        """A compra é de mentira: não cobra, não guarda e não pede nenhum dado da pessoa."""
        dlg = re.search(r'<dialog\b[^>]*id="pedido".*?</dialog>', self.html, re.S).group(0)
        self.assertEqual(re.findall(r'data-tela="(\w+)"', dlg), ["carrinho", "entrega", "pagamento", "feito"])
        self.assertIn("Nada foi cobrado.", dlg)
        self.assertIn("Loja de exemplo: nada é cobrado.", dlg)
        self.assertEqual({re.search(r'type="(\w+)"', x).group(1) for x in re.findall(r"<input\b[^>]*>", dlg)}, {"radio"})
        self.assertNotIn("<textarea", dlg)
        self.assertRegex(self.html, r'<button\b[^>]*class="sacola"[^>]*\bhidden\b')
        self.assertRegex(self.html, r'<section\b[^>]*id="ajuda"[^>]*\bhidden\b')
        js = ler("exemplos/catalogo/loja.js")
        for proibido in ("innerHTML", "wa.me", "fetch("):
            self.assertNotIn(proibido, js)
        self.assertNotRegex(js, r"(local|session)Storage")

    def test_precos_iguais_em_todo_lugar(self):
        """O preço do cartão é o mesmo da ficha e do destaque, e as 6 parcelas fecham a conta."""
        par = r"R\$ (\d+)<span>ou 6x de R\$ (\d+)"
        for ident, _, corpo in self.produtos():
            with self.subTest(ident):
                preco, parcela = re.search(par, corpo).groups()
                self.assertEqual(int(parcela) * 6, int(preco))
                ficha = re.search(r'id="produto-%s".*?</article>' % ident, self.html, re.S).group(0)
                self.assertEqual(re.search(par, ficha).groups(), (preco, parcela))
                destaque = re.search(r'data-id="%s".*?%s' % (ident, par), self.secao("destaque"), re.S)
                if destaque:
                    self.assertEqual(destaque.groups(), (preco, parcela))

    def test_rodape_diz_que_e_ficticio(self):
        rodape = re.search(r"<footer\b.*?</footer>", self.html, re.S).group(0)
        self.assertIn("fictícia", rodape)
        self.assertIn('href="../../"', rodape)

    def test_script_proprio(self):
        tags = re.findall(r"<script\b[^>]*\bsrc=[^>]*>", self.html)
        fontes = [re.search(r'src="([^"]+)"', t).group(1) for t in tags]
        self.assertEqual(fontes, ["../../js/config.js", "../../js/whatsapp.js", "../exemplos.js",
                                  "catalogo.js", "loja.js", "../aviso.js"])
        self.assertNotIn("innerHTML", self.js)
        self.assertNotRegex(self.js, r"(?m)^\s*(import|export)\s")
        self.assertIn("typeof module !== 'undefined'", self.js)

    def test_escondido_esconde_mesmo(self):
        """Produto filtrado usa o atributo hidden: o CSS não pode desfazer isso."""
        self.assertRegex(self.css, r"\[hidden\]\s*{[^}]*display:\s*none\s*!important")


if __name__ == "__main__":
    unittest.main()
