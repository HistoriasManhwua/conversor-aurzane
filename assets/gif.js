/* Vídeo a GIF: el navegador reproduce el vídeo, se capturan los fotogramas en un lienzo y gifenc crea el GIF */
(function () {
  var $ = function (id) { return document.getElementById(id); }, est = $('estado'), v = $('video'), f = null;
  function abrir(files) {
    f = files.find(function (x) { return /^video\//.test(x.type) || /\.(mp4|mov|webm|mkv)$/i.test(x.name); });
    if (!f) return CV.estado(est, 'Elige un vídeo (MP4, MOV o WEBM).', true);
    v.src = URL.createObjectURL(f); v.hidden = false;
    v.onloadedmetadata = function () { $('fin').max = $('ini').max = Math.floor(v.duration * 10) / 10; $('fin').value = Math.min(v.duration, 5).toFixed(1); $('convertir').disabled = false; CV.estado(est, 'Vídeo de ' + v.duration.toFixed(1) + ' s. Elige el tramo (hasta 20 s) y pulsa «Crear GIF».'); };
    v.onerror = function () { CV.estado(est, 'El navegador no puede leer este vídeo.', true); };
  }
  function ir(t) { return new Promise(function (ok) { v.onseeked = function () { v.onseeked = null; ok(); }; v.currentTime = t; }); }
  $('convertir').onclick = async function () {
    const a = +$('ini').value, b = +$('fin').value, fps = +$('fps').value, ancho = +$('ancho').value;
    if (!(b > a)) return CV.estado(est, 'El final tiene que ser mayor que el inicio.', true);
    if (b - a > 20) return CV.estado(est, 'Como mucho 20 segundos: un GIF más largo pesaría demasiado.', true);
    this.disabled = true;
    try {
      await CV.cargar(CV.raiz + 'vendor/gifenc.js'); const G = window.gifenc, w = Math.min(ancho, v.videoWidth), h = Math.round(v.videoHeight * w / v.videoWidth);
      const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d', { willReadFrequently: true }), enc = G.GIFEncoder(), n = Math.max(1, Math.round((b - a) * fps));
      v.pause(); let pal = null;
      for (let i = 0; i < n; i++) {
        await ir(a + i / fps); x.drawImage(v, 0, 0, w, h); const d = x.getImageData(0, 0, w, h).data;
        if (!pal || i % 15 === 0) pal = G.quantize(d, 256);
        enc.writeFrame(G.applyPalette(d, pal), w, h, { palette: pal, delay: Math.round(1000 / fps) });
        $('barra').style.width = ((i + 1) / n * 100) + '%'; CV.estado(est, 'Fotograma ' + (i + 1) + ' de ' + n + '…');
      }
      enc.finish(); const blob = new Blob([enc.bytes()], { type: 'image/gif' }), nombre = CV.base(f.name) + '.gif';
      $('lista').innerHTML = '<li><img alt="Vista previa del GIF" style="width:auto;max-width:180px;height:auto"><span class="nom"></span><span class="peso"></span><button class="boton" type="button">Descargar GIF</button></li>';
      $('lista').querySelector('img').src = URL.createObjectURL(blob); $('lista').querySelector('.nom').textContent = nombre; $('lista').querySelector('.peso').textContent = w + ' × ' + h + ' px · ' + CV.peso(blob.size);
      $('lista').querySelector('button').onclick = function () { CV.bajar(blob, nombre); }; CV.bajar(blob, nombre);
      CV.estado(est, 'Listo: ' + nombre + ' (' + CV.peso(blob.size) + '). Si pesa mucho, baja el ancho o los fotogramas por segundo.');
    } catch (e) { CV.estado(est, 'No se pudo crear el GIF: ' + e.message, true); }
    this.disabled = false;
  };
  CV.zona($('soltar'), $('archivo'), abrir);
})();
