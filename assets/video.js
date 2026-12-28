/* Vídeo con el motor del navegador (WebCodecs) y Mediabunny (MPL 2.0): comprimir, recortar, convertir, quitar el sonido,
   girar y encuadrar en vertical. Nada se sube: el vídeo se procesa en tu dispositivo. El modo lo dice <body data-modo>. */
(function () {
  var $ = function (id) { return document.getElementById(id); }, est = $('estado'), modo = document.body.dataset.modo, archivo = null, dur = 0, dims = null, MB = null;
  function hms(s) { s = Math.max(0, s); var m = Math.floor(s / 60), r = s - m * 60; return m + ':' + (r < 10 ? '0' : '') + r.toFixed(1); }
  function leerT(t) { t = String(t).trim().replace(',', '.'); if (t.indexOf(':') >= 0) { var p = t.split(':').map(Number); return p.reduce(function (a, b) { return a * 60 + b; }, 0); } return +t || 0; }
  async function motor() { if (!MB) MB = await import(new URL(CV.raiz + 'vendor/mediabunny.min.mjs', location.href).href); if (typeof VideoEncoder === 'undefined') throw new Error('tu navegador no puede codificar vídeo. Usa Chrome, Edge o Safari actualizados'); return MB; }
  CV.zona($('soltar'), $('archivo'), async function (files) {
    var f = files.find(function (x) { return /^video\//.test(x.type) || /\.(mp4|mov|webm|mkv|m4v|avi|3gp)$/i.test(x.name); }); if (!f) return CV.estado(est, 'Elige un archivo de vídeo.', true);
    archivo = f; var v = $('vid'); v.src = URL.createObjectURL(f); $('reproductor').hidden = false; CV.estado(est, 'Leyendo el vídeo…');
    try {
      var M = await motor(), inp = new M.Input({ formats: M.ALL_FORMATS, source: new M.BlobSource(f) }), vt = await inp.getPrimaryVideoTrack();
      dur = await inp.computeDuration(); dims = vt ? { w: vt.displayWidth, h: vt.displayHeight } : null;
      $('info').textContent = (dims ? dims.w + ' × ' + dims.h + ' px · ' : '') + hms(dur) + ' · ' + CV.peso(f.size);
      if ($('fin')) { $('ini').value = '0:00.0'; $('fin').value = hms(dur); }
      $('convertir').disabled = false; CV.estado(est, 'Vídeo listo. Elige las opciones y pulsa el botón.');
    } catch (e) { CV.estado(est, 'No se pudo leer este vídeo: ' + e.message, true); }
  });
  if ($('marcarIni')) { $('marcarIni').onclick = function () { $('ini').value = hms($('vid').currentTime); }; $('marcarFin').onclick = function () { $('fin').value = hms($('vid').currentTime); }; }
  $('convertir').onclick = async function () {
    var b = this; b.disabled = true;
    try {
      var M = await motor(), inp = new M.Input({ formats: M.ALL_FORMATS, source: new M.BlobSource(archivo) }), fmt = $('formato') ? $('formato').value : 'mp4';
      var F = { mp4: M.Mp4OutputFormat, webm: M.WebMOutputFormat, mov: M.MovOutputFormat }[fmt] || M.Mp4OutputFormat, out = new M.Output({ format: new F(), target: new M.BufferTarget() });
      var Q = { muy: M.QUALITY_VERY_LOW, baja: M.QUALITY_LOW, media: M.QUALITY_MEDIUM, alta: M.QUALITY_HIGH }, vid = {}, aud = {}, op = { input: inp, output: out };
      if (modo === 'comprimir') { vid.bitrate = Q[$('calidad').value]; vid.forceTranscode = true; var lado = +$('maximo').value; if (lado && dims && Math.max(dims.w, dims.h) > lado) { if (dims.w >= dims.h) vid.width = lado; else vid.height = lado; } aud.bitrate = 96000; }
      if (modo === 'recortar') { var a = leerT($('ini').value), z = leerT($('fin').value); if (!(z > a)) throw new Error('el final tiene que ser después del principio'); op.trim = { start: a, end: Math.min(z, dur) }; }
      if (modo === 'silenciar') aud.discard = true;
      if (modo === 'rotar') { var g = +$('giro').value; if (g) vid.rotate = g; if ($('espejo').checked) vid.flip = true; vid.forceTranscode = true; vid.allowRotationMetadata = false; }
      if (modo === 'encuadrar' && dims) {
        var r = $('proporcion').value.split(':'), ratio = +r[0] / +r[1], w = dims.w, h = dims.h, cw = w, ch = h;
        if (w / h > ratio) cw = Math.round(h * ratio / 2) * 2; else ch = Math.round(w / ratio / 2) * 2;
        var pos = $('posicion').value, left = pos === 'izq' ? 0 : pos === 'der' ? w - cw : Math.round((w - cw) / 2);
        vid.crop = { left: left, top: Math.round((h - ch) / 2), width: cw, height: ch }; vid.forceTranscode = true;
        if (ch > 1920 || cw > 1920) { if (ch >= cw) vid.height = 1920; else vid.width = 1920; }
      }
      if (Object.keys(vid).length) op.video = vid; if (Object.keys(aud).length) op.audio = aud;
      var conv = await M.Conversion.init(op);
      if (!conv.isValid) throw new Error('este vídeo usa un formato que tu navegador no sabe convertir (' + conv.discardedTracks.map(function (t) { return t.reason; }).join(', ') + ')');
      conv.onProgress = function (p) { $('barra').style.width = Math.round(p * 100) + '%'; CV.estado(est, 'Procesando… ' + Math.round(p * 100) + ' %'); };
      await conv.execute();
      if (modo === 'comprimir' && out.target.buffer.byteLength >= archivo.size * .97) { $('barra').style.width = '0'; b.disabled = false; return CV.estado(est, 'Este vídeo ya estaba muy comprimido: con esa calidad pesaría lo mismo o más. Prueba «Mínimo peso» o una resolución menor.', true); }
      var blob = new Blob([out.target.buffer], { type: { mp4: 'video/mp4', webm: 'video/webm', mov: 'video/quicktime' }[fmt] }), suf = { comprimir: '-comprimido', recortar: '-recorte', silenciar: '-sin-sonido', rotar: '-girado', encuadrar: '-' + ($('proporcion') ? $('proporcion').value.replace(':', 'x') : ''), convertir: '' }[modo];
      CV.bajar(blob, CV.base(archivo.name) + suf + '.' + fmt); $('barra').style.width = '100%';
      CV.estado(est, 'Listo: ' + CV.peso(blob.size) + (modo === 'comprimir' ? ' (antes ' + CV.peso(archivo.size) + ', un ' + Math.max(0, Math.round(100 - blob.size / archivo.size * 100)) + ' % menos).' : '.'));
    } catch (e) { CV.estado(est, 'No se pudo: ' + (e.message || e) + '.', true); }
    b.disabled = false;
  };
})();
