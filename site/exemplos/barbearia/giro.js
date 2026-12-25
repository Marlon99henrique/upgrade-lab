/* =====================================================================
   LORD'S BARBER: a cadeira que gira, os vídeos dos serviços e o menu
   1. Menu e cabeçalho
   2. As fotos da cadeira (img/exemplos/lord/giro-*)
   3. O giro: a rolagem vira a cadeira e troca o texto
   4. Serviços: a rolagem passa de um para o outro, e o vídeo acompanha
   Sem JavaScript, a sala fica parada e todos os textos aparecem.
   ===================================================================== */
(function () {
  'use strict';
  function um(s, d) { return (d || document).querySelector(s); }
  function todos(s, d) { return Array.prototype.slice.call((d || document).querySelectorAll(s)); }
  var raiz = document.documentElement;
  var calmo = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var celular = window.matchMedia('(max-width: 760px)');
  raiz.classList.add('js');
  if (!calmo) raiz.classList.add('gira');

  /* ----- 1. Menu e cabeçalho ----- */
  var cab = um('.cab'), menu = um('.menu'), giro = um('.giro'), barra = um('.barra-agendar'), agenda = um('.agenda');
  menu.addEventListener('click', function (e) { if (e.target.closest('a')) menu.open = false; });
  document.addEventListener('click', function (e) { if (!menu.contains(e.target)) menu.open = false; });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') menu.open = false; });
  if ('IntersectionObserver' in window) {
    var links = todos('.cab nav a');
    var onde = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) links.forEach(function (l) { l.classList.toggle('aqui', l.hash === '#' + e.target.id); }); });
    }, { rootMargin: '-45% 0px -50% 0px' });
    todos('main > section').forEach(function (s) { onde.observe(s); });
  }

  /* ----- 2. As fotos da cadeira -----
     brutas: as fotos baixadas, ainda fechadas (pouca memória).
     prontas: as abertas, que podem ir para a tela na hora. Só umas dezenas ficam abertas;
     as que não são usadas há mais tempo são soltas. Abrir é feito fora da página, sem travar.
     AVIF tem o dobro de fotos com o mesmo peso; quem não conhece AVIF recebe as WebP. */
  var tipo = celular.matches ? { nome: 'cel', n: 144 } : { nome: 'pc', n: 192 };
  var LIMITE = celular.matches ? 36 : 52;
  var brutas = [], prontas = {}, uso = {}, vez = 0, pinta = [], pintando = false, meia = false;
  var simples = location.protocol === 'file:' || !window.fetch || !window.createImageBitmap;
  function volta(i) { return ((i % tipo.n) + tipo.n) % tipo.n; }
  function repinta() {
    if (pintando) return;
    pintando = true;
    requestAnimationFrame(function () { pintando = false; pinta.forEach(function (f) { f(true); }); });
  }
  function pede(i) {
    i = volta(i); uso[i] = ++vez;
    if (prontas[i] || !brutas[i]) return;
    if (simples) { prontas[i] = brutas[i]; return; }
    prontas[i] = 'abrindo';
    createImageBitmap(brutas[i]).then(function (b) {
      prontas[i] = b;
      var abertas = Object.keys(prontas).filter(function (k) { return prontas[k] !== 'abrindo'; });
      if (abertas.length > LIMITE) {
        abertas.sort(function (a, c) { return uso[a] - uso[c]; }).slice(0, abertas.length - LIMITE)
          .forEach(function (k) { prontas[k].close(); delete prontas[k]; });
      }
      repinta();
    }, function () { delete prontas[i]; });
  }
  function foto(i) { i = volta(i); pede(i); return prontas[i] && prontas[i] !== 'abrindo' ? prontas[i] : null; }
  function perto(i) { // a foto aberta mais próxima, enquanto a certa não chega
    for (var d = 0; d <= tipo.n / 10; d++) {
      var a = prontas[volta(i + d)], b = prontas[volta(i - d)];
      if (a && a !== 'abrindo') return a;
      if (b && b !== 'abrindo') return b;
    }
    return null;
  }
  function posicao(graus) { return (((graus % 360) + 360) % 360) / 360 * tipo.n; }
  function baixa(i, avif) {
    var nome = '../../img/exemplos/lord/giro-' + tipo.nome + '-' + String(i).padStart(avif ? 3 : 2, '0') + (avif ? '.avif' : '.webp');
    if (!simples) return fetch(nome).then(function (r) { if (!r.ok) throw r.status; return r.blob(); });
    return new Promise(function (ok, nao) { var im = new Image(); im.onload = function () { ok(im); }; im.onerror = nao; im.src = nome; });
  }
  function carregar() {
    function todas(avif) {
      // primeiro uma volta inteira com poucas fotos; depois as que estão logo à frente da cadeira
      var grossas = [], resto = [];
      for (var j = 0; j < tipo.n; j++) (j % 8 ? resto : grossas).push(j);
      function falta(i) { var d = volta(i - Math.round(posicao(angulo(agora)))); return d < tipo.n * .75 ? d : (tipo.n - d) * 3; }
      function proximo() {
        var i = grossas.shift();
        if (i === undefined) {
          if (!resto.length) return;
          var k = 0; resto.forEach(function (x, n) { if (falta(x) < falta(resto[k])) k = n; });
          i = resto.splice(k, 1)[0];
        }
        baixa(i, avif).then(function (b) { brutas[i] = b; repinta(); }).catch(function () {}).then(proximo);
      }
      for (var v = 0; v < 12; v++) proximo();
    }
    function semAvif() { meia = true; tipo.n /= 2; todas(false); }
    if (simples) { semAvif(); return; }
    baixa(0, true).then(function (b) { return createImageBitmap(b); }).then(function (b) { b.close(); }).then(function () { ligaPlaca(); todas(true); }, semAvif);
  }

  /* ----- 3. O giro ----- */
  var tela = um('.quadro__cadeira'), pincel = tela.getContext('2d'), sala = um('.quadro'), cenas = todos('.giro .cena'), dica = um('.giro__dica');
  /* A cadeira anda junto com a rolagem, do primeiro toque até a sala soltar,
     sempre na mesma velocidade. (Descansar em cada cena parecia travamento.) */
  var CHEGA = .97, DE = 330, ATE = 720, RAMPA = .04;
  var JANELAS = [[-1, 0, .08, .17], [.18, .24, .32, .38], [.41, .47, .58, .65], [.75, .85, 2, 3]];
  var alvo = 0, agora = 0, ultimo = null, andando = false, relogio = 0, ritmo = 0;
  function suave(t) { return t * t * (3 - 2 * t); }
  function angulo(p) {
    var q = Math.max(0, Math.min(1, p / CHEGA)), a = q;
    if (q > 1 - RAMPA) a = 1 - RAMPA / 2 - (1 - q) * (1 - q) / (2 * RAMPA); // freia só no fim
    return DE + (ATE - DE) * a / (1 - RAMPA / 2);
  }
  function acorda() { if (!andando) { andando = true; relogio = 0; requestAnimationFrame(passo); } }

  /* As posições entre uma foto e outra são desenhadas pela placa de vídeo.
     caminho-*.webp diz para onde cada pontinho da cadeira vai de uma foto para a seguinte
     (saiu do modelo 3D, em scripts/lord/sala.py). As duas fotos vizinhas são levadas até o
     mesmo lugar e somadas: a cadeira fica nítida em qualquer posição, sem pular de foto em foto.
     Sem placa de vídeo, ou sem AVIF, vale o jeito simples: desenhaFoto. */
  var MAPA = tipo.nome === 'cel' ? { colunas: 12, linhas: 12, celula: [160, 139], maximo: [.0241692, .0033785], tela: [800, 697] }
    : { colunas: 16, linhas: 12, celula: [160, 142], maximo: [.0185549, .0026906], tela: [748, 666] };
  var gl = null, onde3d = {}, texturas = {}, usoTextura = 0, finas = {}, usoFina = {}, acordam = [acorda];
  var principal = { par: -9, nitida: 0 }; // cada cadeira guarda qual par de fotos finas está usando
  var VERTICE = 'attribute vec2 a; varying vec2 v; void main() { v = vec2(a.x * .5 + .5, .5 - a.y * .5); gl_Position = vec4(a, 0., 1.); }';
  var PONTO = [
    'precision highp float; varying vec2 v;',
    'uniform sampler2D antes, depois, mapa; uniform vec2 grade, celula, maximo; uniform float qual, da, db, soma, forca;',
    'float le(vec2 c, float metade) {',
    '  vec2 dentro = clamp(v, .5 / celula, 1. - .5 / celula);',
    '  float x = texture2D(mapa, vec2((c.x + dentro.x) / grade.x, (c.y + dentro.y) / (grade.y * 2.) + metade)).r * 255. - 128.;',
    '  return abs(x) < 1.6 ? 0. : x / 127.;', // a parede não anda
    '}',
    'void main() {',
    '  vec2 c = vec2(mod(qual, grade.x), floor(qual / grade.x + .001));',
    '  vec2 anda = vec2(le(c, 0.), le(c, .5)) * maximo;',
    '  vec3 cor = mix(texture2D(antes, v - anda * da).rgb, texture2D(depois, v + anda * db).rgb, soma);',
    '  gl_FragColor = vec4(cor * forca, forca);',
    '}'].join('\n');
  function textura(fonte, formato) {
    var x = gl.createTexture(); gl.activeTexture(gl.TEXTURE3); gl.bindTexture(gl.TEXTURE_2D, x);
    gl.texImage2D(gl.TEXTURE_2D, 0, formato, formato, gl.UNSIGNED_BYTE, fonte);
    [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR]]
      .forEach(function (p) { gl.texParameteri(gl.TEXTURE_2D, p[0], p[1]); });
    return x;
  }
  function daFoto(chave, fonte) { // guarda na placa só as últimas fotos usadas
    if (!texturas[chave]) {
      texturas[chave] = { t: textura(fonte, gl.RGB) };
      var todas = Object.keys(texturas);
      if (todas.length > 20) {
        var velha = todas.filter(function (k) { return k !== String(chave); }).sort(function (a, b) { return texturas[a].uso - texturas[b].uso; })[0];
        gl.deleteTexture(texturas[velha].t); delete texturas[velha];
      }
    }
    texturas[chave].uso = ++usoTextura;
    return texturas[chave].t;
  }
  function ligaPlaca() {
    fetch('../../img/exemplos/lord/caminho-' + tipo.nome + '.webp').then(function (r) { if (!r.ok) throw r.status; return r.blob(); })
      .then(function (b) { return createImageBitmap(b); }).then(function (mapa) {
        var teste = document.createElement('canvas').getContext('webgl');
        if (!teste || teste.getParameter(teste.MAX_TEXTURE_SIZE) < 4096) return;
        // a tela que já desenhou no jeito simples não pode mudar: entra uma nova no lugar
        var nova = tela.cloneNode(false); nova.width = MAPA.tela[0]; nova.height = MAPA.tela[1];
        var g = nova.getContext('webgl', { antialias: false, depth: false }); if (!g) return;
        gl = g;
        var prog = gl.createProgram();
        [[gl.VERTEX_SHADER, VERTICE], [gl.FRAGMENT_SHADER, PONTO]].forEach(function (s) { var x = gl.createShader(s[0]); gl.shaderSource(x, s[1]); gl.compileShader(x); gl.attachShader(prog, x); });
        gl.linkProgram(prog);
        if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) { gl = null; return; }
        gl.useProgram(prog);
        ['antes', 'depois', 'mapa', 'grade', 'celula', 'maximo', 'qual', 'da', 'db', 'soma', 'forca'].forEach(function (n) { onde3d[n] = gl.getUniformLocation(prog, n); });
        gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
        gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
        var a = gl.getAttribLocation(prog, 'a'); gl.enableVertexAttribArray(a); gl.vertexAttribPointer(a, 2, gl.FLOAT, false, 0, 0);
        var m = textura(mapa, gl.LUMINANCE); mapa.close(); gl.activeTexture(gl.TEXTURE2); gl.bindTexture(gl.TEXTURE_2D, m);
        gl.uniform1i(onde3d.antes, 0); gl.uniform1i(onde3d.depois, 1); gl.uniform1i(onde3d.mapa, 2);
        gl.uniform2f(onde3d.grade, MAPA.colunas, MAPA.linhas); gl.uniform2f(onde3d.celula, MAPA.celula[0], MAPA.celula[1]); gl.uniform2f(onde3d.maximo, MAPA.maximo[0], MAPA.maximo[1]);
        gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
        // se o aparelho tomar a placa de volta, fica o jeito simples
        nova.addEventListener('webglcontextlost', function () { gl = null; texturas = {}; nova.parentNode.replaceChild(tela, nova); ultimo = null; desenha(true); });
        (function entra() { // só troca quando já tem foto para mostrar
          if (!gl) return;
          if (desenhaPlaca()) { tela.parentNode.replaceChild(nova, tela); acorda(); } else requestAnimationFrame(entra);
        })();
      }).catch(function () {});
  }
  function pinteCom(a, b, ta, tb, p, forca) {
    gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, ta); gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, tb);
    gl.uniform1f(onde3d.qual, volta(Math.floor(p))); gl.uniform1f(onde3d.da, p - a); gl.uniform1f(onde3d.db, b - p);
    gl.uniform1f(onde3d.soma, b > a ? Math.max(0, Math.min(1, (p - a) / (b - a))) : 0); gl.uniform1f(onde3d.forca, forca);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  }
  function aberta(i) { var f = prontas[volta(i)]; return f && f !== 'abrindo' ? f : null; }
  function desenhaPlaca() { return pintaPlaca(posicao(angulo(agora)), ritmo < 0 ? -1 : 1, 14, 4, principal); }
  function pintaPlaca(p, lado, frente, atras, est) {
    var i = Math.floor(p), a = null, b = null, d;
    for (d = frente; d >= -atras; d--) pede(i + d * lado);
    for (d = 0; d <= 8 && a === null; d++) if (aberta(i - d)) a = i - d;
    for (d = 1; d <= 8 && b === null; d++) if (aberta(i + d)) b = i + d;
    // logo ao abrir faltam vizinhas: abre as mais próximas que já chegaram
    for (d = 0; d <= 8 && a !== i - d; d++) if (brutas[volta(i - d)]) { pede(i - d); break; }
    for (d = 1; d <= 8 && b !== i + d; d++) if (brutas[volta(i + d)]) { pede(i + d); break; }
    if (a === null) a = b; if (b === null) b = a;
    if (a === null) return false;
    pinteCom(a, b, daFoto(volta(a), aberta(a)), daFoto(volta(b), aberta(b)), p, 1);
    if (est.nitida > 0) {
      var q = est.par, u = volta(q), w = volta(q + 1); usoFina[u] = usoFina[w] = ++usoTextura;
      pinteCom(q, q + 1, daFoto('f' + u, finas[u]), daFoto('f' + w, finas[w]), p, est.nitida);
    }
    return true;
  }
  /* Parou: entram as duas fotos finas daquele lugar, com todo o detalhe do couro.
     As do giro são leves, para baixar depressa. */
  function pedeFina(i) {
    i = volta(i);
    if (!gl || finas[i]) return;
    finas[i] = 'baixando';
    fetch('../../img/exemplos/lord/fina-' + tipo.nome + '-' + String(i).padStart(3, '0') + '.avif')
      .then(function (r) { if (!r.ok) throw r.status; return r.blob(); }).then(function (b) { return createImageBitmap(b); })
      .then(function (b) {
        finas[i] = b; usoFina[i] = ++usoTextura;
        var abertas = Object.keys(finas).filter(function (k) { return finas[k] !== 'baixando'; });
        abertas.sort(function (x, y) { return usoFina[x] - usoFina[y]; }).slice(0, Math.max(0, abertas.length - 12))
          .forEach(function (k) { finas[k].close(); delete finas[k]; });
        acordam.forEach(function (f) { f(); });
      }, function () { delete finas[i]; });
  }
  function temFina(i) { var f = finas[volta(i)]; return !!f && f !== 'baixando'; }
  function afina(est, p, parada) { // devolve true enquanto a troca ainda está acontecendo
    if (!gl) return false;
    var i = Math.floor(p), antes = est.nitida;
    if (parada) { pedeFina(i); pedeFina(i + 1); if (est.nitida === 0) est.par = i; }
    if (!temFina(est.par) || !temFina(est.par + 1) || Math.abs(p - est.par - .5) > 2) est.nitida = 0;
    else est.nitida = parada && est.par === i ? Math.min(1, est.nitida + .13) : Math.max(0, est.nitida - .2);
    return parada && (est.nitida !== antes || (est.par !== i && est.nitida > 0));
  }
  function desenha(forca) { if (gl && gl.canvas.parentNode) desenhaPlaca(); else desenhaFoto(forca); }
  /* O jeito simples. Rápido, mistura as duas fotos vizinhas; devagar ou parada, mostra uma só. */
  function desenhaFoto(forca) {
    var p = posicao(angulo(agora)), i = Math.floor(p), resto = p - i;
    var fotosPorSegundo = Math.abs(ritmo) * (ATE - DE) / CHEGA / 360 * tipo.n;
    if (fotosPorSegundo < 22) { i = Math.round(p); resto = 0; }
    var chave = volta(i) + ':' + resto.toFixed(2);
    if (chave === ultimo && !forca) return;
    var lado = ritmo < 0 ? -1 : 1; // abre antes as fotos do lado para onde a cadeira vai
    for (var d = 14; d >= -4; d--) pede(i + d * lado);
    var a = foto(i), b = resto > .03 ? foto(i + 1) : null;
    if (!a) { a = perto(i); b = null; }
    if (!a) return;
    var l = a.naturalWidth || a.width, h = a.naturalHeight || a.height;
    if (tela.width !== l) { tela.width = l; tela.height = h; }
    pincel.globalAlpha = 1; pincel.drawImage(a, 0, 0);
    if (b) { pincel.globalAlpha = resto; pincel.drawImage(b, 0, 0); }
    ultimo = chave;
  }
  function mostra() {
    cenas.forEach(function (c, i) {
      var j = JANELAS[i], v = agora < j[1] ? (agora - j[0]) / (j[1] - j[0]) : agora > j[2] ? 1 - (agora - j[2]) / (j[3] - j[2]) : 1;
      v = suave(Math.max(0, Math.min(1, v)));
      c.style.opacity = v.toFixed(3);
      c.style.visibility = v < .02 ? 'hidden' : 'visible';
      c.style.transform = 'translateY(' + ((1 - v) * (agora < j[1] ? 46 : -46)).toFixed(1) + 'px)';
    });
    sala.style.transform = 'scale(' + (1 + .07 * agora).toFixed(4) + ')';
    dica.style.opacity = Math.max(0, 1 - agora * 14).toFixed(2);
  }
  /* Uma mola curta leva a cadeira até onde a rolagem está: no celular ela segue o dedo,
     no computador tira só o tranco de cada clique da roda do mouse. */
  var MOLA = celular.matches ? 45 : 24;
  function passo(t) {
    var dt = Math.min(.05, relogio ? (t - relogio) / 1000 : .016); relogio = t;
    for (var k = 0; k < 8; k++) {
      ritmo += ((alvo - agora) * MOLA * MOLA - 2 * MOLA * ritmo) * dt / 8;
      agora += ritmo * dt / 8;
    }
    if (Math.abs(alvo - agora) < .00005 && Math.abs(ritmo) < .0008) { agora = alvo; ritmo = 0; }
    var trocando = afina(principal, posicao(angulo(agora)), agora === alvo);
    if (gl) gl.canvas.dataset.nitida = principal.nitida === 1 ? 'sim' : 'nao';
    mostra(); desenha();
    if (agora !== alvo || trocando) requestAnimationFrame(passo); else andando = false;
  }
  function rolar() {
    var y = window.scrollY, r = giro.getBoundingClientRect(), alto = window.innerHeight;
    cab.classList.toggle('rolou', r.bottom < 140);
    var a = agenda.getBoundingClientRect();
    barra.classList.toggle('dentro', r.bottom < alto * .9 && !(a.top < alto * .75 && a.bottom > alto * .3));
    if (calmo) return;
    var topo = parseFloat(getComputedStyle(um('.giro__palco')).top) || 0;
    // conta desde o alto da página: a cadeira já sai junto com o primeiro toque
    alvo = Math.max(0, Math.min(1, y / (y + r.bottom - topo - um('.giro__palco').offsetHeight)));
    acorda();
  }
  window.addEventListener('scroll', rolar, { passive: true });
  window.addEventListener('resize', rolar);
  if (!calmo) {
    pinta.push(desenha); mostra();
    // quem chega pelo teclado num botão de outra cena vai até ela
    giro.addEventListener('focusin', function (e) {
      var i = cenas.indexOf(e.target.closest('.cena'));
      if (i > 0 && e.target.matches(':focus-visible')) window.scrollTo({ top: window.scrollY + giro.getBoundingClientRect().bottom - window.innerHeight, behavior: 'instant' });
    });
    var economia = navigator.connection && navigator.connection.saveData;
    if (!economia) { carregar(); }

    /* As três cadeiras dos barbeiros giram um pouco conforme a página passa, e dão uma volta com o
       mouse em cima. Usam a mesma placa de vídeo: ela desenha na tela da capa (que nessa hora está
       fora da vista) e o resultado é copiado para o quadro do barbeiro. */
    todos('.cadeira').forEach(function (li) {
      var c = um('canvas', li), folha = c.getContext('2d'), base = +li.dataset.angulo, est = { par: -9, nitida: 0 };
      var DURA = 2100, extra = 0, inicio = 0, antes = null, ligada = false; // uma volta em 2,1 segundos
      function copia(q) {
        var w = q.naturalWidth || q.width, h = q.naturalHeight || q.height, l = Math.min(w, h);
        folha.drawImage(q, (w - l) / 2, 0, l, l, 0, 0, 600, 600);
      }
      function quadro(t) {
        var r = li.getBoundingClientRect(), anda = inicio ? Math.max(0, (t - inicio) / DURA) : 1;
        if (anda >= 1) inicio = 0;
        extra = inicio ? 360 * suave(anda) : 0; // acelera e freia macio
        if (r.bottom < -80 || r.top > window.innerHeight + 80) { ligada = false; inicio = 0; return; }
        var p = posicao(base + extra + (r.top + r.height / 2 - window.innerHeight / 2) / window.innerHeight * 130);
        var parada = antes !== null && Math.abs(p - antes) < .0005 && !inicio, trocando = afina(est, p, parada);
        if (gl && gl.canvas.parentNode) { if (pintaPlaca(p, 1, 7, 2, est)) copia(gl.canvas); }
        else {
          var i = Math.round(p); for (var d = 7; d >= -2; d--) pede(i + d);
          var q = foto(i) || perto(i); if (q) copia(q);
        }
        antes = p; c.dataset.nitida = est.nitida === 1 ? 'sim' : 'nao';
        if (!parada || trocando) requestAnimationFrame(quadro); else ligada = false;
      }
      function liga() { if (!ligada) { ligada = true; requestAnimationFrame(quadro); } }
      function girar() { if (!inicio) inicio = performance.now(); liga(); }
      li.addEventListener('pointerenter', function (e) { if (e.pointerType === 'mouse') girar(); });
      um('.cadeira__foto', li).addEventListener('click', girar);
      window.addEventListener('scroll', liga, { passive: true });
      pinta.push(liga); acordam.push(liga);
    });
  }
  rolar();

  /* ----- 4. Serviços ----- */
  var servicos = todos('.servico'), videos = todos('.servicos__tela video'), telaVista = false;
  function tocar() {
    videos.forEach(function (v) {
      if (v.classList.contains('no-ar') && telaVista && !calmo) { var p = v.play(); if (p) p.catch(function () {}); } else v.pause();
    });
  }
  var secao = um('.servicos'), palco = um('.servicos__palco'), aberto = null;
  var larga = window.matchMedia('(min-width: 761px) and (min-height: 560px)');
  function abrir(li) {
    if (li !== aberto) {
      aberto = li;
      videos.forEach(function (v) { v.classList.toggle('no-ar', v.dataset.id === li.dataset.id); });
      tocar();
    }
    servicos.forEach(function (s) {
      var a = s === li, todosAbertos = celular.matches;
      s.classList.toggle('servico--aberto', a);
      um('.servico__nome', s).setAttribute('aria-expanded', String(a || todosAbertos));
      um('.servico__mais', s).inert = !a && !todosAbertos;
    });
  }
  function folga() { return secao.offsetHeight - palco.offsetHeight; }
  function inicio() { return secao.getBoundingClientRect().top - (parseFloat(getComputedStyle(palco).top) || 0); }
  function passar() {
    if (raiz.classList.contains('passa')) { // computador: cada serviço tem o seu pedaço da rolagem
      var p = Math.max(0, Math.min(.9999, -inicio() / folga())) * servicos.length, i = Math.floor(p);
      servicos[i].style.setProperty('--anda', (p - i).toFixed(3));
      if (servicos[i] !== aberto) abrir(servicos[i]);
    } else if (celular.matches) { // celular: vale o serviço que está logo abaixo do vídeo
      var linha = window.innerHeight * .66, qual = servicos[0];
      servicos.forEach(function (s) { if (s.getBoundingClientRect().top < linha) qual = s; });
      if (qual !== aberto) abrir(qual);
    }
  }
  function modo() { raiz.classList.toggle('passa', larga.matches && !calmo); abrir(aberto || servicos[0]); passar(); }
  servicos.forEach(function (li, i) {
    um('.servico__nome', li).addEventListener('click', function () {
      if (raiz.classList.contains('passa')) window.scrollTo({ top: window.scrollY + inicio() + folga() * (i + .5) / servicos.length });
      else if (!celular.matches) abrir(li);
    });
  });
  window.addEventListener('scroll', passar, { passive: true });
  window.addEventListener('resize', modo);
  modo();
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(function (es) { telaVista = es[0].isIntersecting; tocar(); }, { rootMargin: '100px 0px' }).observe(um('.servicos__tela'));
  }
})();
