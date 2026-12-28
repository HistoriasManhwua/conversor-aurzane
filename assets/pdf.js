/* Imagen (JPG, PNG, WEBP, HEIC) a PDF, en el navegador con pdf-lib */
(function () {
  var $ = function (id) { return document.getElementById(id); };
  var imgs = [], lista = $('lista'), est = $('estado'), btn = $('convertir');
  var TAM = { a4: [595.28, 841.89], carta: [612, 792] };

  function pintar() {
    lista.innerHTML = '';
    imgs.forEach(function (it, i) {
      var li = document.createElement('li');
      li.innerHTML = '<img alt=""><span class="nom"></span><span class="peso"></span>' +
        '<button class="mini" type="button" aria-label="Subir">↑</button><button class="mini" type="button" aria-label="Bajar">↓</button><button class="mini" type="button" aria-label="Quitar">✕</button>';
      li.querySelector('img').src = it.url; li.querySelector('.nom').textContent = (i + 1) + '. ' + it.f.name; li.querySelector('.peso').textContent = CV.peso(it.f.size);
      var b = li.querySelectorAll('button');
      b[0].onclick = function () { if (i > 0) { imgs.splice(i - 1, 0, imgs.splice(i, 1)[0]); pintar(); } };
      b[1].onclick = function () { if (i < imgs.length - 1) { imgs.splice(i + 1, 0, imgs.splice(i, 1)[0]); pintar(); } };
      b[2].onclick = function () { URL.revokeObjectURL(it.url); imgs.splice(i, 1); pintar(); };
      lista.appendChild(li);
    });
    btn.disabled = !imgs.length;
    CV.estado(est, imgs.length ? imgs.length + (imgs.length === 1 ? ' imagen lista. ' : ' imágenes listas. ') + 'Ordénalas y pulsa «Crear PDF».' : '');
  }
  function esHeic(f) { return /hei[cf]$/i.test(f.name) || /hei[cf]/.test(f.type); }
  async function añadir(files) {
    for (const f of files) {
      if (!/^image\//.test(f.type) && !esHeic(f)) { CV.estado(est, '«' + f.name + '» no es una imagen. Usa JPG, PNG, WEBP o HEIC.', true); continue; }
      let blob = f;
      if (esHeic(f)) {
        CV.estado(est, 'Abriendo la foto HEIC ' + f.name + '…');
        await CV.cargar(CV.raiz + 'vendor/heic2any.min.js');
        const r = await heic2any({ blob: f, toType: 'image/jpeg', quality: .92 }); blob = Array.isArray(r) ? r[0] : r;
      }
      imgs.push({ f: f, blob: blob, url: URL.createObjectURL(blob) });
    }
    pintar();
  }
  function aJpg(blob) {   // cualquier imagen que pdf-lib no lee (WEBP, GIF…) pasa a JPG con un lienzo
    return new Promise(function (ok, ko) {
      var im = new Image(); im.onload = function () {
        var c = document.createElement('canvas'); c.width = im.naturalWidth; c.height = im.naturalHeight;
        var x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); x.drawImage(im, 0, 0);
        c.toBlob(function (b) { b ? b.arrayBuffer().then(ok) : ko(new Error('imagen')); }, 'image/jpeg', .92);
      }; im.onerror = function () { ko(new Error('No se pudo leer una imagen')); }; im.src = URL.createObjectURL(blob);
    });
  }
  btn.onclick = async function () {
    btn.disabled = true;
    try {
      await CV.cargar(CV.raiz + 'vendor/pdf-lib.min.js');
      const doc = await PDFLib.PDFDocument.create(), tam = $('tam').value, mar = +$('margen').value;
      doc.setTitle(imgs.length === 1 ? CV.base(imgs[0].f.name) : 'Imágenes'); doc.setProducer('Conviértelo'); doc.setCreator('Conviértelo');
      for (let i = 0; i < imgs.length; i++) {
        $('barra').style.width = (i / imgs.length * 100) + '%'; CV.estado(est, 'Añadiendo imagen ' + (i + 1) + ' de ' + imgs.length + '…');
        const it = imgs[i], t = it.blob.type;
        const img = t === 'image/png' ? await doc.embedPng(await it.blob.arrayBuffer()) : t === 'image/jpeg' ? await doc.embedJpg(await it.blob.arrayBuffer()) : await doc.embedJpg(await aJpg(it.blob));
        let pw, ph;
        if (tam === 'ajustar') { pw = img.width * .75 + 2 * mar; ph = img.height * .75 + 2 * mar; }
        else { [pw, ph] = TAM[tam]; if (img.width > img.height) [pw, ph] = [ph, pw]; }
        const p = doc.addPage([pw, ph]), k = Math.min((pw - 2 * mar) / img.width, (ph - 2 * mar) / img.height);
        const w = img.width * k, h = img.height * k; p.drawImage(img, { x: (pw - w) / 2, y: (ph - h) / 2, width: w, height: h });
      }
      const bytes = await doc.save(); $('barra').style.width = '100%';
      const nombre = (imgs.length === 1 ? CV.base(imgs[0].f.name) : 'imagenes') + '.pdf';
      CV.bajar(new Blob([bytes], { type: 'application/pdf' }), nombre);
      CV.estado(est, 'Listo: ' + nombre + ' (' + CV.peso(bytes.length) + '). Se ha descargado en tu dispositivo.');
    } catch (e) { CV.estado(est, 'No se pudo crear el PDF: ' + e.message, true); }
    btn.disabled = !imgs.length;
  };
  $('limpiar').onclick = function () { imgs.forEach(function (i) { URL.revokeObjectURL(i.url); }); imgs = []; $('barra').style.width = '0'; pintar(); };
  CV.zona($('soltar'), $('archivo'), añadir);
})();
