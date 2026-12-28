/* Editor de imágenes de Conversor AURZANE: un mismo motor para recortar, girar, ajustar, marca de agua, pixelar,
   quitar fondo y foto de carnet. Todo se hace con un lienzo en tu navegador. El modo lo dice <body data-modo>. */
(function () {
  var $ = function (id) { return document.getElementById(id); }, est = $('estado'), modo = document.body.dataset.modo;
  var orig = null, nombre = 'imagen', tipo = 'image/jpeg', sel = null, zonas = [], giro = { r: 0, h: 1, v: 1 };
  var CARNET = { dni: [26, 32, 'España: DNI, NIE y carné de conducir (26 × 32 mm)'], ue: [35, 45, 'Pasaporte y visados europeos (35 × 45 mm)'], eeuu: [51, 51, 'EE. UU. (2 × 2 pulgadas)'] };
  function lienzo(w, h) { var c = document.createElement('canvas'); c.width = Math.max(1, Math.round(w)); c.height = Math.max(1, Math.round(h)); return c; }
  async function cargar(f) {
    var b = f; if (/\.hei[cf]$/i.test(f.name) || /hei[cf]/.test(f.type)) { await CV.cargar(CV.raiz + 'vendor/heic2any.min.js'); var r = await heic2any({ blob: f, toType: 'image/jpeg', quality: .95 }); b = Array.isArray(r) ? r[0] : r; }
    var im = await new Promise(function (ok, ko) { var i = new Image(); i.onload = function () { ok(i); }; i.onerror = function () { ko(new Error('no es una imagen que se pueda abrir')); }; i.src = URL.createObjectURL(b); });
    var k = Math.min(1, 6000 / Math.max(im.naturalWidth, im.naturalHeight)), c = lienzo(im.naturalWidth * k, im.naturalHeight * k); c.getContext('2d').drawImage(im, 0, 0, c.width, c.height); return c;
  }
  // ---------- operaciones ----------
  function girado() {
    var r = giro.r % 180 !== 0, c = lienzo(r ? orig.height : orig.width, r ? orig.width : orig.height), x = c.getContext('2d');
    x.translate(c.width / 2, c.height / 2); x.rotate(giro.r * Math.PI / 180); x.scale(giro.h, giro.v); x.drawImage(orig, -orig.width / 2, -orig.height / 2); return c;
  }
  function recorte(c, s) { var o = lienzo((s.x1 - s.x0) * c.width, (s.y1 - s.y0) * c.height); o.getContext('2d').drawImage(c, s.x0 * c.width, s.y0 * c.height, o.width, o.height, 0, 0, o.width, o.height); return o; }
  function ajustes(c) {
    var o = lienzo(c.width, c.height), x = o.getContext('2d'); x.drawImage(c, 0, 0); var im = x.getImageData(0, 0, o.width, o.height), d = im.data;
    var br = +$('brillo').value, co = +$('contraste').value, sa = +$('saturacion').value / 100, te = +$('temperatura').value, fi = $('filtro').value, f = (259 * (co + 255)) / (255 * (259 - co));
    for (var i = 0; i < d.length; i += 4) {
      var r = d[i], g = d[i + 1], b = d[i + 2];
      r = f * (r - 128) + 128 + br; g = f * (g - 128) + 128 + br; b = f * (b - 128) + 128 + br;
      var l = .299 * r + .587 * g + .114 * b; r = l + (r - l) * sa; g = l + (g - l) * sa; b = l + (b - l) * sa;
      r += te; b -= te;
      if (fi === 'bn') r = g = b = .299 * r + .587 * g + .114 * b;
      else if (fi === 'sepia') { var a = r, bb = g, cc = b; r = .393 * a + .769 * bb + .189 * cc; g = .349 * a + .686 * bb + .168 * cc; b = .272 * a + .534 * bb + .131 * cc; }
      else if (fi === 'invertir') { r = 255 - r; g = 255 - g; b = 255 - b; }
      d[i] = r; d[i + 1] = g; d[i + 2] = b;
    }
    x.putImageData(im, 0, 0); return o;
  }
  function marca(c) {
    var o = lienzo(c.width, c.height), x = o.getContext('2d'); x.drawImage(c, 0, 0); var t = $('textoMarca').value || 'AURZANE', tam = Math.round(o.width * +$('tamMarca').value / 100), pos = $('posMarca').value;
    x.globalAlpha = +$('opMarca').value / 100; x.fillStyle = $('colorMarca').value; x.font = '700 ' + tam + 'px Manrope, Arial, sans-serif'; x.textBaseline = 'middle';
    x.shadowColor = 'rgba(0,0,0,.35)'; x.shadowBlur = tam / 8;
    var w = x.measureText(t).width, m = tam * .8;
    if (pos === 'mosaico') { x.translate(o.width / 2, o.height / 2); x.rotate(-Math.PI / 6); for (var yy = -o.height; yy < o.height; yy += tam * 3) for (var xx = -o.width; xx < o.width; xx += w + tam * 2) x.fillText(t, xx, yy); return o; }
    var px = pos.indexOf('izq') >= 0 ? m : pos.indexOf('der') >= 0 ? o.width - w - m : (o.width - w) / 2, py = pos.indexOf('arr') >= 0 ? m : pos.indexOf('aba') >= 0 ? o.height - m : o.height / 2;
    if (pos === 'centro' ) { x.translate(o.width / 2, o.height / 2); x.rotate(-Math.PI / 8); x.fillText(t, -w / 2, 0); } else x.fillText(t, px, py); return o;
  }
  function pixelar(c) {
    var o = lienzo(c.width, c.height), x = o.getContext('2d'); x.drawImage(c, 0, 0); var tipoP = $('efecto').value, n = +$('intensidad').value;
    zonas.forEach(function (z) {
      var X = z[0] * o.width, Y = z[1] * o.height, W = (z[2] - z[0]) * o.width, H = (z[3] - z[1]) * o.height; if (W < 2 || H < 2) return;
      if (tipoP === 'negro') { x.fillStyle = '#000'; x.fillRect(X, Y, W, H); return; }
      var lado = Math.max(4, Math.round(Math.max(o.width, o.height) * n / 400)), p = lienzo(Math.max(1, W / lado), Math.max(1, H / lado)), px = p.getContext('2d');
      px.drawImage(o, X, Y, W, H, 0, 0, p.width, p.height); x.save(); x.imageSmoothingEnabled = tipoP !== 'pixel'; if (tipoP === 'desenfocar') { x.filter = 'blur(' + lado / 2 + 'px)'; } x.drawImage(p, 0, 0, p.width, p.height, X, Y, W, H); x.restore();
    });
    return o;
  }
  // quitar fondo: relleno desde los bordes con los colores que se parecen al fondo, y borde suave
  function sinFondo(c) {
    if ($('metodo') && ($('metodo').value === 'ia' || $('metodo').value === 'ia2')) {
      if (!mascara || mascara.width !== c.width || mascara.height !== c.height) return c;
      var o2 = lienzo(c.width, c.height), x2 = o2.getContext('2d'); x2.drawImage(c, 0, 0); x2.globalCompositeOperation = 'destination-in'; x2.drawImage(mascara, 0, 0); x2.globalCompositeOperation = 'source-over';
      var fondo2 = $('nuevoFondo').value; if (fondo2 === 'transparente') return o2;
      var f2 = lienzo(c.width, c.height), fx2 = f2.getContext('2d'); fx2.fillStyle = fondo2; fx2.fillRect(0, 0, c.width, c.height); fx2.drawImage(o2, 0, 0); return f2;
    }
    var w = c.width, h = c.height, o = lienzo(w, h), x = o.getContext('2d'); x.drawImage(c, 0, 0); var im = x.getImageData(0, 0, w, h), d = im.data, tol = +$('tolerancia').value * 4.4;
    var muestras = []; for (var i = 0; i < w; i += Math.max(1, w >> 6)) muestras.push((0 * w + i) * 4, ((h - 1) * w + i) * 4); for (var j = 0; j < h; j += Math.max(1, h >> 6)) muestras.push((j * w) * 4, (j * w + w - 1) * 4);
    var ref = $('colorFondo').dataset.elegido ? [parseInt($('colorFondo').value.slice(1, 3), 16), parseInt($('colorFondo').value.slice(3, 5), 16), parseInt($('colorFondo').value.slice(5, 7), 16)] : null;
    if (!ref) { var s = [0, 0, 0]; muestras.forEach(function (p) { s[0] += d[p]; s[1] += d[p + 1]; s[2] += d[p + 2]; }); ref = s.map(function (v) { return v / muestras.length; }); }
    var dist = function (p) { var a = d[p] - ref[0], b = d[p + 1] - ref[1], e = d[p + 2] - ref[2]; return Math.sqrt(a * a * .3 + b * b * .59 + e * e * .11) * 1.7; };
    var vis = new Uint8Array(w * h), pila = [];
    for (var a = 0; a < w; a++) pila.push(a, (h - 1) * w + a); for (var b2 = 0; b2 < h; b2++) pila.push(b2 * w, b2 * w + w - 1);
    while (pila.length) { var q = pila.pop(); if (vis[q]) continue; if (dist(q * 4) > tol) continue; vis[q] = 1; var qx = q % w; if (qx > 0) pila.push(q - 1); if (qx < w - 1) pila.push(q + 1); if (q >= w) pila.push(q - w); if (q < w * (h - 1)) pila.push(q + w); }
    for (var k = 0; k < w * h; k++) {
      if (vis[k]) { d[k * 4 + 3] = 0; continue; }
      var kx = k % w, borde = (kx > 0 && vis[k - 1]) || (kx < w - 1 && vis[k + 1]) || (k >= w && vis[k - w]) || (k < w * (h - 1) && vis[k + w]);
      if (borde) d[k * 4 + 3] = Math.min(255, Math.round(255 * Math.max(.25, (dist(k * 4) - tol * .6) / (tol * .8 + 1))));
    }
    x.putImageData(im, 0, 0);
    var fondo = $('nuevoFondo').value; if (fondo === 'transparente') return o;
    var f = lienzo(w, h), fx = f.getContext('2d'); fx.fillStyle = fondo; fx.fillRect(0, 0, w, h); fx.drawImage(o, 0, 0); return f;
  }
  // Quitar fondo con IA (MediaPipe Selfie Segmentation de Google, licencia Apache 2.0): detecta a las personas y crea una máscara
  var mascara = null, mascaraDe = null, seg = null;
  async function mascaraModnet(c) {   // MODNet (Apache 2.0): recorte de personas de alta calidad, pelo incluido
    var M = await window.CVIA.motor(), op = { progress_callback: window.CVIA.progreso('la IA avanzada') };
    if (!window._modnet) window._modnet = [await M.AutoModel.from_pretrained('Xenova/modnet', Object.assign({ dtype: 'fp32' }, op)), await M.AutoProcessor.from_pretrained('Xenova/modnet', op)];
    var raw = await M.RawImage.fromCanvas(c), pv = (await window._modnet[1](raw)).pixel_values, out = (await window._modnet[0]({ input: pv })).output;
    var mk = (await M.RawImage.fromTensor(out[0].mul(255).to('uint8')).resize(c.width, c.height)).toCanvas();
    var m = lienzo(c.width, c.height), mx = m.getContext('2d'); mx.drawImage(mk, 0, 0); var im = mx.getImageData(0, 0, m.width, m.height), d = im.data;
    for (var i = 0; i < d.length; i += 4) { d[i + 3] = d[i]; d[i] = d[i + 1] = d[i + 2] = 255; } mx.putImageData(im, 0, 0); return m;
  }
  async function hacerMascara(c) {
    if ($('metodo').value === 'ia2') return mascaraModnet(c);
    if (!seg) { await CV.cargar(CV.raiz + 'vendor/selfie/selfie_segmentation.js'); var base = new URL(CV.raiz + 'vendor/selfie/', location.href).href; seg = new SelfieSegmentation({ locateFile: function (f) { return base + f; } }); seg.setOptions({ modelSelection: 0, selfieMode: false }); await seg.initialize(); }
    var k = Math.min(1, 1024 / Math.max(c.width, c.height)), ent = lienzo(c.width * k, c.height * k); ent.getContext('2d').drawImage(c, 0, 0, ent.width, ent.height);
    var res = await new Promise(function (ok) { seg.onResults(ok); seg.send({ image: ent }); });
    var m = lienzo(c.width, c.height), mx = m.getContext('2d'); mx.imageSmoothingQuality = 'high'; mx.filter = 'blur(' + Math.max(1, Math.round(c.width / 900)) + 'px)'; mx.drawImage(res.segmentationMask, 0, 0, m.width, m.height); mx.filter = 'none';
    var im = mx.getImageData(0, 0, m.width, m.height), d = im.data;
    for (var i = 0; i < d.length; i += 4) { var a = Math.max(d[i], d[i + 3] < 255 ? d[i + 3] : d[i]) / 255, t = Math.min(1, Math.max(0, (a - .55) / .3)); d[i] = d[i + 1] = d[i + 2] = 255; d[i + 3] = Math.round(t * t * (3 - 2 * t) * 255); }
    mx.putImageData(im, 0, 0); return m;
  }
  async function prepararIA() {
    if (modo !== 'fondo' || !orig || ($('metodo').value !== 'ia' && $('metodo').value !== 'ia2')) return;
    var c = girado(), clave = $('metodo').value + orig.width + 'x' + orig.height + giro.r + giro.h + giro.v + ':' + (orig._id || 0); if (mascaraDe === clave) return;
    CV.estado(est, $('metodo').value === 'ia2' ? 'Recortando con la IA avanzada (la primera vez descarga unos 25 MB)…' : 'Buscando a la persona con inteligencia artificial (la primera vez descarga unos 6 MB)…');
    try { mascara = await hacerMascara(c); mascaraDe = clave; pintar(); CV.estado(est, 'Fondo quitado con IA. Funciona con personas; para productos o logos elige «Color liso».'); }
    catch (e) { $('metodo').value = 'color'; pintar(); CV.estado(est, 'La IA no está disponible en este navegador (' + (e.message || e) + '). Se usó el método de color liso.', true); }
  }
  function carnet(c) { var p = CARNET[$('tipoCarnet').value], s = sel || centrado(c, p[0] / p[1]), r = recorte(c, s), o = lienzo(p[0] / 25.4 * 600, p[1] / 25.4 * 600); o.getContext('2d').drawImage(r, 0, 0, o.width, o.height); return o; }
  function hojaCarnet(foto) {   // hoja de 10 × 15 cm a 300 ppp con todas las copias que caben, con líneas de corte
    var p = CARNET[$('tipoCarnet').value], ppmm = 300 / 25.4, W = 150 * ppmm, H = 100 * ppmm, fw = p[0] * ppmm, fh = p[1] * ppmm, sep = 3 * ppmm, cols = Math.floor((W - sep) / (fw + sep)), fil = Math.floor((H - sep) / (fh + sep));
    var o = lienzo(W, H), x = o.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, W, H); var ox = (W - cols * fw - (cols - 1) * sep) / 2, oy = (H - fil * fh - (fil - 1) * sep) / 2;
    x.strokeStyle = '#bbb'; x.lineWidth = 1; for (var i = 0; i < cols; i++) for (var j = 0; j < fil; j++) { var X = ox + i * (fw + sep), Y = oy + j * (fh + sep); x.drawImage(foto, X, Y, fw, fh); x.strokeRect(X - .5, Y - .5, fw + 1, fh + 1); }
    return { c: o, n: cols * fil };
  }
  function centrado(c, ratio) { var r = c.width / c.height, w = r > ratio ? ratio / r : 1, h = r > ratio ? 1 : r / ratio; return { x0: (1 - w) / 2, y0: (1 - h) / 2, x1: (1 + w) / 2, y1: (1 + h) / 2 }; }
  function resultado() {
    var c = girado();
    if (modo === 'recortar') return sel ? recorte(c, sel) : c;
    if (modo === 'ajustes') return ajustes(c);
    if (modo === 'marca') return marca(c);
    if (modo === 'pixelar') return pixelar(c);
    if (modo === 'fondo') return sinFondo(c);
    if (modo === 'carnet') return carnet(c);
    return c;
  }
  // ---------- vista previa ----------
  var vista = $('vistaImg'), marco = $('marcoSel'), tmp = null, base = null;
  function ratio() { if (modo === 'carnet') { var p = CARNET[$('tipoCarnet').value]; return p[0] / p[1]; } var r = $('proporcion') && $('proporcion').value; if (!r || r === 'libre') return 0; var q = r.split(':'); return +q[0] / +q[1]; }
  function pintar() {
    if (!orig) return;
    var mostrar = modo === 'recortar' || modo === 'carnet' || modo === 'pixelar' ? (base = girado()) : resultado();
    if (modo === 'pixelar') mostrar = pixelar(base);
    var k = Math.min(1, 1400 / Math.max(mostrar.width, mostrar.height)); vista.width = mostrar.width * k; vista.height = mostrar.height * k;
    var x = vista.getContext('2d'); x.clearRect(0, 0, vista.width, vista.height); x.drawImage(mostrar, 0, 0, vista.width, vista.height);
    var s = tmp || (modo === 'pixelar' ? null : sel); marco.hidden = !s;
    if (s) { marco.style.left = s.x0 * 100 + '%'; marco.style.top = s.y0 * 100 + '%'; marco.style.width = (s.x1 - s.x0) * 100 + '%'; marco.style.height = (s.y1 - s.y0) * 100 + '%'; }
    $('medida').textContent = (modo === 'recortar' && sel ? Math.round((sel.x1 - sel.x0) * base.width) + ' × ' + Math.round((sel.y1 - sel.y0) * base.height) : (modo === 'carnet' ? CARNET[$('tipoCarnet').value][2] : mostrar.width + ' × ' + mostrar.height)) + (modo === 'carnet' ? '' : ' px');
  }
  var ini = null;
  vista.addEventListener('pointerdown', function (e) {
    if (!orig) return; var b = vista.getBoundingClientRect(), x = (e.clientX - b.left) / b.width, y = (e.clientY - b.top) / b.height;
    if (modo === 'fondo') { var c = girado(), px = c.getContext('2d').getImageData(Math.floor(x * c.width), Math.floor(y * c.height), 1, 1).data, hex = '#' + [px[0], px[1], px[2]].map(function (v) { return v.toString(16).padStart(2, '0'); }).join(''); $('colorFondo').value = hex; $('colorFondo').dataset.elegido = 1; $('metodo').value = 'color'; pintar(); return CV.estado(est, 'Color de fondo elegido: ' + hex + '. Ajusta la tolerancia si queda algo.'); }
    if (['recortar', 'carnet', 'pixelar'].indexOf(modo) < 0) return; ini = [x, y]; vista.setPointerCapture(e.pointerId);
  });
  vista.addEventListener('pointermove', function (e) {
    if (!ini) return; var b = vista.getBoundingClientRect(), x = Math.min(1, Math.max(0, (e.clientX - b.left) / b.width)), y = Math.min(1, Math.max(0, (e.clientY - b.top) / b.height)), r = ratio();
    if (r) { var aw = Math.abs(x - ini[0]) * vista.width, ah = Math.abs(y - ini[1]) * vista.height; if (aw / ah > r) aw = ah * r; else ah = aw / r; x = ini[0] + Math.sign(x - ini[0] || 1) * aw / vista.width; y = ini[1] + Math.sign(y - ini[1] || 1) * ah / vista.height; }
    tmp = { x0: Math.max(0, Math.min(ini[0], x)), y0: Math.max(0, Math.min(ini[1], y)), x1: Math.min(1, Math.max(ini[0], x)), y1: Math.min(1, Math.max(ini[1], y)) }; pintar();
  });
  vista.addEventListener('pointerup', function () {
    if (!ini) return; ini = null; if (!tmp || tmp.x1 - tmp.x0 < .02 || tmp.y1 - tmp.y0 < .02) { tmp = null; return pintar(); }
    if (modo === 'pixelar') { zonas.push([tmp.x0, tmp.y0, tmp.x1, tmp.y1]); CV.estado(est, zonas.length + (zonas.length === 1 ? ' zona tapada.' : ' zonas tapadas.') + ' Sigue marcando o descarga.'); } else sel = tmp;
    tmp = null; pintar();
  });
  // ---------- controles ----------
  [].forEach.call(document.querySelectorAll('.zona input, .zona select'), function (e) { if (e.id !== 'archivo') e.addEventListener('input', function () { if (e.id === 'metodo') { pintar(); return prepararIA(); } if (e.id === 'proporcion' || e.id === 'tipoCarnet') { sel = null; if (modo === 'carnet' && orig) sel = centrado(girado(), ratio()); } pintar(); }); });
  [].forEach.call(document.querySelectorAll('[data-giro]'), function (b) { b.onclick = function () { var g = b.dataset.giro; if (g === 'izq') giro.r = (giro.r + 270) % 360; if (g === 'der') giro.r = (giro.r + 90) % 360; if (g === 'h') giro.h *= -1; if (g === 'v') giro.v *= -1; sel = null; zonas = []; pintar(); prepararIA(); }; });
  if ($('deshacer')) $('deshacer').onclick = function () { if (modo === 'pixelar') zonas.pop(); else sel = null; pintar(); };
  if ($('reiniciar')) $('reiniciar').onclick = function () { [].forEach.call(document.querySelectorAll('input[type=range]'), function (r) { r.value = r.defaultValue; }); $('filtro').value = 'ninguno'; pintar(); };
  CV.zona($('soltar'), $('archivo'), async function (files) {
    var f = files[0]; if (!f) return; CV.estado(est, 'Abriendo ' + f.name + '…');
    try { orig = await cargar(f); } catch (e) { return CV.estado(est, 'No se pudo abrir: ' + e.message, true); }
    nombre = CV.base(f.name); tipo = /png|webp|gif|svg/.test(f.type) ? 'image/png' : 'image/jpeg'; if (modo === 'fondo') tipo = 'image/png';
    sel = modo === 'carnet' ? centrado(orig, ratio()) : null; zonas = []; giro = { r: 0, h: 1, v: 1 }; if ($('colorFondo')) delete $('colorFondo').dataset.elegido;
    orig._id = Date.now(); mascaraDe = null; $('editorImg').hidden = false; $('convertir').disabled = false; if ($('hoja')) $('hoja').disabled = false; pintar();
    if (modo === 'fondo' && /^ia/.test($('metodo').value)) return prepararIA();
    CV.estado(est, { recortar: 'Arrastra sobre la foto para elegir la zona.', carnet: 'Mueve el recuadro arrastrando para encuadrar la cara: deja un poco de espacio sobre la cabeza.', pixelar: 'Arrastra sobre caras, matrículas o datos para taparlos.', fondo: 'Fondo quitado. Si queda algo, toca un trozo del fondo en la foto o sube la tolerancia.' }[modo] || 'Lista. Ajusta y descarga.');
  });
  $('convertir').onclick = async function () {
    if (modo === 'fondo' && /^ia/.test($('metodo').value) && !mascara) return CV.estado(est, 'Espera un momento: la IA todavía está buscando a la persona.', true);
    var c = resultado(), t = $('formatoSalida') ? $('formatoSalida').value : tipo; if (t === 'auto') t = tipo;
    var b = await CV.aBlob(c, t, .92), ext = { 'image/png': 'png', 'image/webp': 'webp' }[t] || 'jpg';
    CV.bajar(b, nombre + '-' + ({ recortar: 'recortada', rotar: 'girada', ajustes: 'editada', marca: 'marca', pixelar: 'tapada', fondo: 'sin-fondo', carnet: 'carnet' }[modo] || 'editada') + '.' + ext);
    CV.estado(est, 'Listo: ' + c.width + ' × ' + c.height + ' px, ' + CV.peso(b.size) + '.');
  };
  if ($('hoja')) $('hoja').onclick = async function () { var h = hojaCarnet(carnet(girado())), b = await CV.aBlob(h.c, 'image/jpeg', .95); CV.bajar(b, nombre + '-hoja-10x15.jpg'); CV.estado(est, 'Hoja de 10 × 15 cm con ' + h.n + ' fotos, lista para imprimir en cualquier tienda de fotos.'); };
})();
