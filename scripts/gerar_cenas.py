"""Gera os quadros do fundo em vídeo a partir dos vídeos de banco.

Como usar (na raiz do projeto):
    python scripts/gerar_cenas.py            -> gera todas as cenas e a fumaça
    python scripts/gerar_cenas.py sites      -> gera só a cena "sites"

O que ele faz, para cada cena de scripts/cenas.json:
1. tira os quadros do vídeo (arquivos/cenas/<nome>.mp4) com o ffmpeg;
2. se a cena tem "tela", troca a tela verde por essa imagem, com perspectiva;
3. aplica a cor ("quente" ou "ambar") e salva em WebP:
   site/img/cenas/<nome>/pc/   (largura 1280, para o computador)
   site/img/cenas/<nome>/cel/  (540x960, recortado na vertical, para o celular)
   site/img/cenas/<nome>/poster.webp (o quadro do meio, para quando não há vídeo)
4. reescreve site/js/cenas-dados.js com quantos quadros cada cena tem.

Se uma cena passar do peso (2,5 MB no pc, 1 MB no cel), ele baixa a qualidade
e, se ainda não bastar, usa um quadro sim, outro não. Ele avisa o que fez.
"""
import json
from collections import deque
import shutil
import subprocess
import sys
import tempfile
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw, ImageFilter

RAIZ = Path(__file__).resolve().parent.parent
SAIDA = RAIZ / "site" / "img" / "cenas"
DADOS_JS = RAIZ / "site" / "js" / "cenas-dados.js"

CORES = {
    "quente": "eq=saturation=0.75:contrast=1.08:brightness=-0.03,"
              "colorbalance=rs=0.06:gs=0.01:bs=-0.08:rm=0.05:bm=-0.06",
    "ambar": "hue=s=0,eq=contrast=1.25:brightness=-0.06,colorchannelmixer=rr=1:gg=0.68:bb=0.32",
    "fumaca": "hue=s=0,eq=contrast=1.15,colorchannelmixer=rr=1:gg=0.9:bb=0.75",
}
LIMITE = {"pc": 2.5e6, "cel": 1.0e6}
QUALIDADE_INICIAL, QUALIDADE_MINIMA = 40, 25


# ------------------------------------------------------------ tela verde
def mascara_verde(quadro):
    """True onde o pixel é verde de tela verde."""
    q = quadro.astype(np.int16)
    r, g, b = q[..., 0], q[..., 1], q[..., 2]
    return (g > 90) & (g > 1.6 * r) & (g > 1.6 * b)


def maior_parte(mascara):
    """Fica só com a maior mancha verde (a tela). Pontinhos verdes soltos saem.

    Para ser rápido, procura as manchas numa versão reduzida (~320 px de largura)."""
    alt, larg = mascara.shape
    f = max(1, larg // 320)
    a2, l2 = alt // f, larg // f
    if a2 == 0 or l2 == 0:
        return mascara
    peq = mascara[:a2 * f, :l2 * f].reshape(a2, f, l2, f).any(axis=(1, 3))
    rotulo = np.zeros(peq.shape, dtype=np.int32)
    melhor, tam_melhor, atual = 0, 0, 0
    for y0, x0 in zip(*np.nonzero(peq)):
        if rotulo[y0, x0]:
            continue
        atual += 1
        rotulo[y0, x0] = atual
        fila, tam = deque([(y0, x0)]), 0
        while fila:
            y, x = fila.popleft()
            tam += 1
            for ny, nx in ((y - 1, x), (y + 1, x), (y, x - 1), (y, x + 1)):
                if 0 <= ny < a2 and 0 <= nx < l2 and peq[ny, nx] and not rotulo[ny, nx]:
                    rotulo[ny, nx] = atual
                    fila.append((ny, nx))
        if tam > tam_melhor:
            melhor, tam_melhor = atual, tam
    grande = np.zeros(mascara.shape, dtype=bool)
    grande[:a2 * f, :l2 * f] = np.repeat(np.repeat(rotulo == melhor, f, axis=0), f, axis=1)
    return mascara & grande


def caixa(mascara):
    """(x0, y0, x1, y1) do verde, ou None se houver menos de 0,5% de verde."""
    if mascara.sum() < 0.005 * mascara.size:
        return None
    ys, xs = np.nonzero(mascara)
    return int(xs.min()), int(ys.min()), int(xs.max()) + 1, int(ys.max()) + 1


def _fechar(mascara, px):
    """Fecha buracos de até ~px pixels (os marcadores dentro da tela verde)."""
    if px <= 0:
        return mascara
    k = px | 1
    im = Image.fromarray((mascara * 255).astype(np.uint8))
    im = im.filter(ImageFilter.MaxFilter(k)).filter(ImageFilter.MinFilter(k))
    return mascara | (np.asarray(im) > 127)


def _contorno(pontos):
    """Contorno convexo (cadeia monótona), em ordem."""
    pts = sorted(set(pontos))
    if len(pts) < 3:
        return pts

    def giro(o, a, b):
        return (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0])

    baixo, cima = [], []
    for p in pts:
        while len(baixo) >= 2 and giro(baixo[-2], baixo[-1], p) <= 0:
            baixo.pop()
        baixo.append(p)
    for p in reversed(pts):
        while len(cima) >= 2 and giro(cima[-2], cima[-1], p) <= 0:
            cima.pop()
        cima.append(p)
    return baixo[:-1] + cima[:-1]


def _cantos(mascara, retrato=False):
    """Os 4 cantos da tela verde, na ordem sup-esq, sup-dir, inf-dir, inf-esq da imagem que vai entrar.

    Funciona com a tela girada em qualquer ângulo e com quinas arredondadas: pega o contorno
    e tira, um a um, os pontos que menos mudam a área, até sobrarem 4. O lado "de cima" é o
    lado comprido mais alto (imagem deitada) ou o lado curto mais alto (imagem em pé)."""
    ys, xs = np.nonzero(mascara)
    pontos = []
    for y in np.unique(ys):
        linha = xs[ys == y]
        pontos += [(int(linha.min()), int(y)), (int(linha.max()) + 1, int(y))]
    poli = _contorno(pontos)
    while len(poli) > 4:
        n = len(poli)
        perdas = []
        for k in range(n):
            (ax, ay), (bx, by), (cx, cy) = poli[k - 1], poli[k], poli[(k + 1) % n]
            perdas.append(abs((bx - ax) * (cy - ay) - (by - ay) * (cx - ax)))
        poli.pop(int(np.argmin(perdas)))
    # em ordem horária na tela (y para baixo)
    cx, cy = sum(p[0] for p in poli) / 4, sum(p[1] for p in poli) / 4
    poli.sort(key=lambda p: np.arctan2(p[1] - cy, p[0] - cx))

    def lado(k):
        (ax, ay), (bx, by) = poli[k], poli[(k + 1) % 4]
        return np.hypot(bx - ax, by - ay), (ay + by) / 2

    comprimentos = [lado(k)[0] for k in range(4)]
    longos = [k for k in range(4) if comprimentos[k] >= comprimentos[(k + 1) % 4]]
    candidatos = [k for k in range(4) if (k in longos) != retrato] or list(range(4))
    topo = min(candidatos, key=lambda k: lado(k)[1])
    return [poli[(topo + k) % 4] for k in range(4)]


def _coeficientes(destino, origem):
    """Coeficientes de Image.transform(PERSPECTIVE): levam cada ponto de destino ao de origem."""
    linhas, valores = [], []
    for (x, y), (u, v) in zip(destino, origem):
        linhas.append([x, y, 1, 0, 0, 0, -u * x, -u * y]); valores.append(u)
        linhas.append([0, 0, 0, x, y, 1, -v * x, -v * y]); valores.append(v)
    return np.linalg.solve(np.array(linhas, float), np.array(valores, float)).tolist()


def compor(quadro, tela, fechar=0, preencher=False):
    """Põe `tela` (PIL) na tela verde do `quadro` (H x W x 3), com perspectiva.

    Só troca onde era verde (e os buracos até `fechar` px): o que passa na
    frente da tela, como uma mão, continua na frente. Com `preencher`, cobre
    toda a área entre os 4 cantos (para quando nada passa na frente)."""
    mascara = mascara_verde(quadro)
    if caixa(mascara) is None:
        return quadro
    mascara = _fechar(maior_parte(mascara), fechar)
    alt, larg = mascara.shape
    tw, th = tela.size
    cantos = _cantos(mascara, retrato=th > tw)
    if preencher:
        poligono = Image.new("L", (larg, alt), 0)
        ImageDraw.Draw(poligono).polygon([(float(x), float(y)) for x, y in cantos], fill=255)
        mascara = mascara | (np.asarray(poligono) > 0)
    coef = _coeficientes(cantos, [(0, 0), (tw, 0), (tw, th), (0, th)])
    torta = np.asarray(tela.convert("RGB").transform((larg, alt), Image.PERSPECTIVE, coef, Image.BICUBIC),
                       dtype=np.float32)
    alfa = Image.fromarray((mascara * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(0.8))
    a = (np.asarray(alfa, dtype=np.float32) / 255.0)[..., None]
    base = quadro.astype(np.float32)
    # tira o verde que vaza na borda
    borda = (a[..., 0] > 0.02) & (a[..., 0] < 0.98)
    base[borda, 1] = np.minimum(base[borda, 1], np.maximum(base[borda, 0], base[borda, 2]))
    return (base * (1 - a) + torta * a).round().clip(0, 255).astype(np.uint8)


def corte_vertical(largura, altura, foco_x):
    """O retângulo 9:16 de altura inteira, centrado em foco_x, sem sair do quadro."""
    w = round(altura * 9 / 16)
    x0 = int(foco_x * largura - w / 2)
    x0 = max(0, min(largura - w, x0))
    return x0, 0, x0 + w, altura


# ------------------------------------------------------------ ffmpeg
def _ffmpeg():
    import imageio_ffmpeg
    return imageio_ffmpeg.get_ffmpeg_exe()


def _rodar(args):
    subprocess.run([_ffmpeg(), "-loglevel", "error", "-y", *args], check=True)


def _peso(pasta):
    return sum(f.stat().st_size for f in pasta.glob("*.webp"))


def _codificar(entrada, pasta, filtro, limite, nome):
    """PNGs de `entrada` -> WebP em `pasta`, dentro do `limite` de peso."""
    qualidade, pular = QUALIDADE_INICIAL, 1
    while True:
        if pasta.exists():
            shutil.rmtree(pasta)
        pasta.mkdir(parents=True)
        sel = f"select='not(mod(n\\,{pular}))'," if pular > 1 else ""
        _rodar(["-i", str(entrada / "%03d.png"), "-vf", sel + filtro, "-fps_mode", "vfr",
                "-c:v", "libwebp", "-quality", str(qualidade), str(pasta / "%03d.webp")])
        peso = _peso(pasta)
        if peso <= limite:
            if qualidade != QUALIDADE_INICIAL or pular > 1:
                print(f"  aviso: {nome} ficou com qualidade {qualidade}"
                      + (f" e 1 quadro a cada {pular}" if pular > 1 else ""))
            return len(list(pasta.glob("*.webp")))
        if qualidade - 5 >= QUALIDADE_MINIMA:
            qualidade -= 5
        else:
            qualidade, pular = QUALIDADE_INICIAL, pular + 1


def gerar(cena, cor, tela=None, fechar=0, foco_x=0.5, largura_pc=1280, poster=True, preencher=False):
    nome = cena["nome"]
    print(f"cena {nome}...")
    with tempfile.TemporaryDirectory() as tmp:
        bruto = Path(tmp)
        _rodar(["-ss", str(cena["inicio"]), "-t", str(cena["duracao"]), "-i", str(RAIZ / cena["video"]),
                "-vf", f"fps={cena['fps']}", str(bruto / "%03d.png")])
        pngs = sorted(bruto.glob("*.png"))
        if tela:
            imagem = Image.open(RAIZ / tela)
            for f in pngs:
                Image.fromarray(compor(np.asarray(Image.open(f).convert("RGB")), imagem, fechar, preencher)).save(f)
        larg, alt = Image.open(pngs[0]).size
        x0, y0, x1, y1 = corte_vertical(larg, alt, foco_x)
        filtro_cor = CORES[cor]
        destino = SAIDA / nome
        n_pc = _codificar(bruto, destino / "pc", f"scale={largura_pc}:-2,{filtro_cor}", LIMITE["pc"], f"{nome}/pc")
        n_cel = _codificar(bruto, destino / "cel", f"crop={x1 - x0}:{y1 - y0}:{x0}:{y0},scale=540:960,{filtro_cor}",
                           LIMITE["cel"], f"{nome}/cel")
    if poster:
        meio = sorted((destino / "pc").glob("*.webp"))[n_pc // 2]
        shutil.copyfile(meio, destino / "poster.webp")
    return {"pc": n_pc, "cel": n_cel}


def escrever_dados(config):
    quadros = {}
    for nome in [c["nome"] for c in config["cenas"]] + ["fumaca"]:
        pasta = SAIDA / nome
        quadros[nome] = {t: len(list((pasta / t).glob("*.webp"))) for t in ("pc", "cel")}
    ordem = [c["nome"] for c in config["cenas"]]
    linhas = ",\n".join(f"    {n}: {{ pc: {q['pc']}, cel: {q['cel']} }}" for n, q in quadros.items())
    DADOS_JS.write_text(
        "/* Gerado por scripts/gerar_cenas.py. Não edite à mão: rode o script de novo. */\n"
        "window.CENAS = {\n"
        f"  ordem: {json.dumps(ordem)},\n"
        f"  trocas: {json.dumps(config['trocas'])},\n"
        "  quadros: {\n" + linhas + "\n  }\n};\n",
        encoding="utf-8")


def main(nomes):
    config = json.loads((RAIZ / "scripts" / "cenas.json").read_text(encoding="utf-8"))
    for cena in config["cenas"]:
        if nomes and cena["nome"] not in nomes:
            continue
        gerar(cena, cena["cor"], cena.get("tela"), cena.get("fechar", 0), cena.get("foco_x", 0.5),
              preencher=cena.get("preencher", False))
    if not nomes or "fumaca" in nomes:
        gerar(dict(config["fumaca"], nome="fumaca"), "fumaca", largura_pc=960, poster=False)
    escrever_dados(config)
    print("pronto.")


if __name__ == "__main__":
    main(sys.argv[1:])
