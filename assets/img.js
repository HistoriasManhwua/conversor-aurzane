/* Imágenes: comprimir, cambiar el tamaño o cambiar el formato (JPG, PNG, WEBP) con un lienzo */
(function () {
  var $ = function (id) { return document.getElementById(id); }, est = $('estado'), modo = document.body.dataset.modo, imgs = [];
  var EXT = { 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp' };
  function abrirImg(blob) { return new Promise(function (ok, ko) { var im = new Image(); im.onload = function () { ok(im); }; im.onerror = function () { ko(new Error('imagen no válida')); }; im.src = URL.createObjectURL(blob); }); }
  async function añadir(files) {
    for (const f of files) {
      let b = f;
      if (/\.hei[cf]$/i.test(f.name) || /hei[cf]/.test(f.type)) { await CV.cargar(CV.raiz + 'vendor/heic2any.min.js'); const r = await heic2any({ blob: f, toType: 'image/jpeg', quality: .95 }); b = Array.isArray(r) ? r[0] : r; }
      else if (!/^image\//.test(f.type)) { CV.estado(est, '«' + f.name + '» no es una imagen.', true); continue; }
      try { const im = await abrirImg(b); imgs.push({ f: f, im: im }); } catch (e) { CV.estado(est, 'No se pudo abrir «' + f.name + '».', true); }
    }
    const l = $('lista'); l.innerHTML = '';
    imgs.forEach(function (x) { const li = document.createElement('li'); li.innerHTML = '<img alt=""><span class="nom"></span><span class="peso"></span>'; li.querySelector('img').src = x.im.src; li.querySelector('.nom').textContent = x.f.name; li.querySelector('.peso').textContent = x.im.naturalWidth + ' × ' + x.im.naturalHeight + ' px · ' + CV.peso(x.f.size); l.appendChild(li); });
    $('convertir').disabled = !imgs.length; if (imgs.length) CV.estado(est, imgs.length + (imgs.length === 1 ? ' imagen lista.' : ' imágenes listas.'));
  }
  function medidas(w, h) {
    if (modo === 'redimensionar') {
      const pc = +$('porc').value, aw = +$('ancho').value, ah = +$('alto').value;
      if ($('como').value === 'porc') return [Math.round(w * pc / 100), Math.round(h * pc / 100)];
      if (aw && ah) return [aw, ah]; if (aw) return [aw, Math.round(h * aw / w)]; if (ah) return [Math.round(w * ah / h), ah]; return [w, h];
    }
    if (modo === 'comprimir') { const m = +$('max').value; if (m && Math.max(w, h) > m) { const k = m / Math.max(w, h); return [Math.round(w * k), Math.round(h * k)]; } }
    return [w, h];
  }
  $('convertir').onclick = async function () {
    this.disabled = true; const sal = [];
    try {
      for (let i = 0; i < imgs.length; i++) {
        const x = imgs[i], w0 = x.im.naturalWidth, h0 = x.im.naturalHeight, [w, h] = medidas(w0, h0);
        let tipo = $('formato') ? $('formato').value : (x.f.type in EXT ? x.f.type : 'image/jpeg'); if (tipo === 'igual') tipo = x.f.type in EXT ? x.f.type : 'image/jpeg';
        const q = $('calidad') ? +$('calidad').value / 100 : .92, c = document.createElement('canvas'); c.width = w; c.height = h;
        const g = c.getContext('2d'); if (tipo === 'image/jpeg') { g.fillStyle = '#fff'; g.fillRect(0, 0, w, h); } g.imageSmoothingQuality = 'high'; g.drawImage(x.im, 0, 0, w, h);
        const b = await CV.aBlob(c, tipo, q); sal.push({ n: CV.base(x.f.name) + (modo === 'convertir' ? '' : '-' + (modo === 'comprimir' ? 'comprimida' : w + 'x' + h)) + '.' + EXT[tipo], b: b, antes: x.f.size });
        $('barra').style.width = ((i + 1) / imgs.length * 100) + '%';
      }
      if (sal.length === 1) CV.bajar(sal[0].b, sal[0].n); else await CV.zip(sal, modo === 'comprimir' ? 'imagenes-comprimidas.zip' : 'imagenes.zip');
      const a = sal.reduce(function (s, x) { return s + x.antes; }, 0), d = sal.reduce(function (s, x) { return s + x.b.size; }, 0);
      CV.estado(est, 'Listo: ' + sal.length + (sal.length === 1 ? ' imagen' : ' imágenes') + ', de ' + CV.peso(a) + ' a ' + CV.peso(d) + (d < a ? ' (' + Math.round((1 - d / a) * 100) + ' % menos).' : '.'));
    } catch (e) { CV.estado(est, 'No se pudo procesar: ' + e.message, true); }
    this.disabled = false;
  };
  if ($('calidad') && $('calv')) $('calidad').oninput = function () { $('calv').textContent = this.value + ' %'; };
  if ($('como')) $('como').onchange = function () { $('porcL').hidden = this.value !== 'porc'; $('pxL').hidden = $('altoL').hidden = this.value === 'porc'; };
  $('limpiar') && ($('limpiar').onclick = function () { imgs = []; $('lista').innerHTML = ''; $('barra').style.width = '0'; $('convertir').disabled = true; CV.estado(est, ''); });
  CV.zona($('soltar'), $('archivo'), añadir);
})();
