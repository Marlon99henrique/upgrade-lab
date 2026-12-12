"""Testes dos sites de exemplo (site/exemplos/<nome>/).

Rodar da raiz do projeto:
    python -m unittest discover -s testes -p "test_exemplos.py" -v

Os mesmos testes valem para cada exemplo da lista EXEMPLOS. Ao criar um
exemplo novo (Tasks 8 e 9), acrescente uma linha em EXEMPLOS: o teste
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
                self.assertGreaterEqual(len(links), 2, "faixa + pelo menos um botão de contato")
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
                self.assertIn(f'data-wa="{chave}"', sem_faixa,
                              "o exemplo precisa de um botão de contato além da faixa")


class TestCompartilhado(unittest.TestCase):
    """site/exemplos/exemplos.css e exemplos.js."""

    def test_exemplos_js_so_aplica_os_links(self):
        js = ler("exemplos/exemplos.js")
        self.assertIn("aplicarLinksWhatsApp(", js)
        self.assertNotRegex(js, r"(?m)^\s*(import|export)\s")
        self.assertNotIn("innerHTML", js)
        self.assertNotRegex(js, r"\bfunction\s+\w+\s*\(|=>", "exemplos.js só chama aplicarLinksWhatsApp")

    def test_faixa_visivel_e_com_manrope(self):
        css = ler("exemplos/exemplos.css")
        self.assertIn("url(../fonts/manrope-variavel.woff2)", css)
        self.assertRegex(css, r"\.faixa-exemplo\s*{[^}]*background:\s*#101828")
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
        self.assertEqual(ids, ["inicio", "projetos", "sobre", "o-que-fazemos", "contato"])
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
        self.assertRegex(sec, r'data-wa="exemploArquitetura"[^>]*>\s*Quero um site assim')
        self.assertIn("Neste exemplo, o botão fala com a Upgrade Lab.", " ".join(sec.split()))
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
        self.assertEqual(" ".join(h1.split()), "Seu corpo em prumo.")
        topo = self.secao("inicio")
        self.assertRegex(topo, r'data-wa="exemploServicos"[^>]*>\s*Agendar avaliação\s*</a>')
        # ao lado do primeiro botão que abre o WhatsApp, o aviso
        self.assertIn("Neste exemplo, o botão fala com a Upgrade Lab.", " ".join(topo.split()))

    def test_botoes_agendar_levam_ao_whatsapp_ou_a_ancora(self):
        abertos = re.findall(r"(<a\b[^>]*>)\s*Agendar avaliação\s*</a>", self.html)
        self.assertGreaterEqual(len(abertos), 3)
        for tag in abertos:
            self.assertTrue('data-wa="exemploServicos"' in tag or 'href="#agendar"' in tag, tag)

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
        self.assertIn('data-wa="exemploServicos"', sec)

    def test_tres_perguntas(self):
        sec = self.secao("perguntas")
        self.assertEqual(len(re.findall(r"<details\b", sec)), 3)
        self.assertEqual(len(re.findall(r"<summary\b", sec)), 3)

    def test_chamada_final(self):
        sec = self.secao("agendar")
        self.assertRegex(sec, r'data-wa="exemploServicos"[^>]*>\s*Agendar avaliação\s*</a>')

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


if __name__ == "__main__":
    unittest.main()
