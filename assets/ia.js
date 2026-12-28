/* Herramientas con IA de Conversor AURZANE. Todo se ejecuta en tu dispositivo:
   - Transformers.js (Hugging Face, Apache 2.0) con ONNX Runtime: Whisper (OpenAI, MIT) para transcribir y subtitular,
     Opus-MT (Helsinki-NLP, CC BY 4.0) para traducir y Swin2SR (Apache 2.0) para ampliar fotos.
   - La IA integrada de Chrome (Translator y Summarizer), cuando el navegador la tiene: también en el dispositivo.
   Los modelos se descargan una vez desde Hugging Face y quedan guardados en el navegador. Tus archivos no se suben. */
(function () {
  var $ = function (id) { return document.getElementById(id); }, modo = document.body.dataset.modo, est = $('estado'), T = null;
  function barra(p) { if ($('barra')) $('barra').style.width = Math.round(p) + '%'; }
  async function motor() {
    if (T) return T;
    T = await import('https://cdn.jsdelivr.net/npm/@huggingface/transformers@4.4.0/dist/transformers.min.js');
    T.env.allowLocalModels = false;
    return T;
  }
  var gpu = null; async function hayGpu() { if (gpu !== null) return gpu; try { gpu = !!(navigator.gpu && await navigator.gpu.requestAdapter()); } catch (e) { gpu = false; } return gpu; }
  var cargas = {};
  function progreso(nombre) { return function (p) { if (p.status === 'progress' && p.total) { cargas[p.file] = [p.loaded, p.total]; var l = 0, t = 0; Object.keys(cargas).forEach(function (k) { l += cargas[k][0]; t += cargas[k][1]; }); barra(l / t * 100); CV.estado(est, 'Descargando ' + nombre + ' (solo la primera vez): ' + Math.round(l / 1048576) + ' de ' + Math.round(t / 1048576) + ' MB…'); } }; }
  function salida(t) { $('salida').value = t; $('salida').closest('.resultado-ia').hidden = false; }
  if ($('copiarSalida')) $('copiarSalida').onclick = function () { navigator.clipboard.writeText($('salida').value).then(function () { CV.estado(est, 'Copiado.'); }); };

  // ---------- leer texto de archivos (para traducir y resumir) ----------
  async function textoDe(f) {
    if (/\.pdf$/i.test(f.name) || f.type === 'application/pdf') { var lib = await CV.pdfjs(), pdf = await lib.getDocument({ data: await f.arrayBuffer() }).promise, out = []; for (var p = 1; p <= pdf.numPages; p++) { var tc = await (await pdf.getPage(p)).getTextContent(); out.push(tc.items.map(function (i) { return i.str + (i.hasEOL ? '\n' : ''); }).join('')); } return out.join('\n\n'); }
    if (/\.docx$/i.test(f.name)) { await CV.cargar(CV.raiz + 'vendor/jszip.min.js'); var z = await JSZip.loadAsync(await f.arrayBuffer()), x = await z.file('word/document.xml').async('string'); return x.replace(/<\/w:p>/g, '\n').replace(/<[^>]+>/g, '').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>'); }
    return f.text();
  }
  if ($('archivo') && (modo === 'traducir' || modo === 'resumir')) CV.zona($('soltar'), $('archivo'), async function (files) { CV.estado(est, 'Leyendo ' + files[0].name + '…'); try { $('texto').value = (await textoDe(files[0])).replace(/[ \t]+\n/g, '\n').replace(/\n{3,}/g, '\n\n').trim(); CV.estado(est, 'Texto cargado: ' + $('texto').value.split(/\s+/).length + ' palabras.'); } catch (e) { CV.estado(est, 'No se pudo leer el archivo: ' + e.message, true); } });

  // ---------- transcribir y subtitular (Whisper) ----------
  function tiempo(s, sep) { s = Math.max(0, s || 0); var h = Math.floor(s / 3600), m = Math.floor(s % 3600 / 60), x = Math.floor(s % 60), ms = Math.round((s % 1) * 1000); var p = function (n, k) { return String(n).padStart(k || 2, '0'); }; return p(h) + ':' + p(m) + ':' + p(x) + sep + p(ms, 3); }
  if (modo === 'transcribir' || modo === 'subtitulos') {
    var trozos = [], nombre = 'audio';
    CV.zona($('soltar'), $('archivo'), async function (files) {
      var f = files[0]; if (!f) return; nombre = CV.base(f.name); $('lista').innerHTML = '<li><span class="pdfi">AUDIO</span><span class="nom"></span><span class="peso"></span></li>'; $('lista').querySelector('.nom').textContent = f.name; $('lista').querySelector('.peso').textContent = CV.peso(f.size);
      try {
        CV.estado(est, 'Preparando el audio…');
        var ctx = new (window.AudioContext || window.webkitAudioContext)(), buf = await ctx.decodeAudioData(await f.arrayBuffer()); ctx.close();
        var off = new OfflineAudioContext(1, Math.ceil(buf.duration * 16000), 16000), src = off.createBufferSource(); src.buffer = buf; src.connect(off.destination); src.start(); var audio = (await off.startRendering()).getChannelData(0);
        var M = await motor(), g = await hayGpu(), id = 'onnx-community/whisper-' + $('calidad').value;
        var asr = await M.pipeline('automatic-speech-recognition', id, { device: g ? 'webgpu' : 'wasm', dtype: g ? { encoder_model: 'fp32', decoder_model_merged: 'q4' } : 'q8', progress_callback: progreso('el modelo de voz') });
        CV.estado(est, 'Escuchando y escribiendo (' + Math.round(buf.duration / 60) + ' min de audio). En un ordenador normal tarda menos que la duración del audio…'); barra(0);
        var idioma = $('idioma').value, t0 = Date.now(), r = await asr(audio, { language: idioma === 'auto' ? null : idioma, task: $('tarea') && $('tarea').value === 'traducir' ? 'translate' : 'transcribe', chunk_length_s: 30, stride_length_s: 5, return_timestamps: true });
        trozos = (r.chunks || [{ timestamp: [0, buf.duration], text: r.text }]).filter(function (c) { return c.text && c.text.trim(); });
        var texto = modo === 'subtitulos' ? srt() : trozos.map(function (c) { return c.text.trim(); }).join(' ').replace(/\s+([.,;:?!])/g, '$1');
        salida(texto); barra(100); CV.estado(est, 'Listo en ' + Math.round((Date.now() - t0) / 1000) + ' s: ' + trozos.length + ' fragmentos. Revisa el texto: la IA puede confundir nombres propios.');
      } catch (e) { CV.estado(est, 'No se pudo transcribir: ' + (e.message || e) + '. Prueba con el modelo «rápido» o con un audio más corto.', true); }
    });
    function srt() { return trozos.map(function (c, i) { return (i + 1) + '\n' + tiempo(c.timestamp[0], ',') + ' --> ' + tiempo(c.timestamp[1] == null ? c.timestamp[0] + 3 : c.timestamp[1], ',') + '\n' + c.text.trim() + '\n'; }).join('\n'); }
    function vtt() { return 'WEBVTT\n\n' + trozos.map(function (c) { return tiempo(c.timestamp[0], '.') + ' --> ' + tiempo(c.timestamp[1] == null ? c.timestamp[0] + 3 : c.timestamp[1], '.') + '\n' + c.text.trim() + '\n'; }).join('\n'); }
    $('bajarTxt').onclick = function () { if (!trozos.length) return; CV.bajar(new Blob([modo === 'subtitulos' ? trozos.map(function (c) { return c.text.trim(); }).join(' ') : $('salida').value], { type: 'text/plain;charset=utf-8' }), nombre + '.txt'); };
    $('bajarSrt').onclick = function () { if (trozos.length) CV.bajar(new Blob([srt()], { type: 'application/x-subrip;charset=utf-8' }), nombre + '.srt'); };
    $('bajarVtt').onclick = function () { if (trozos.length) CV.bajar(new Blob([vtt()], { type: 'text/vtt;charset=utf-8' }), nombre + '.vtt'); };
  }

  // ---------- traducir ----------
  if (modo === 'traducir') {
    var trozosDe = function (t, max) { var p = t.split(/\n+/), o = []; p.forEach(function (x) { if (!x.trim()) return; while (x.length > max) { var c = x.lastIndexOf('. ', max); if (c < max / 2) c = x.lastIndexOf(' ', max); o.push(x.slice(0, c + 1)); x = x.slice(c + 1); } o.push(x); }); return o; };
    async function conChrome(src, dst, partes) {
      if (!('Translator' in self)) return null;
      var a = await Translator.availability({ sourceLanguage: src, targetLanguage: dst }); if (a === 'unavailable') return null;
      var tr = await Translator.create({ sourceLanguage: src, targetLanguage: dst, monitor: function (m) { m.addEventListener('downloadprogress', function (e) { barra(e.loaded * 100); CV.estado(est, 'Descargando el traductor de Chrome (solo la primera vez)…'); }); } });
      var o = []; for (var i = 0; i < partes.length; i++) { o.push(await tr.translate(partes[i])); barra((i + 1) / partes.length * 100); CV.estado(est, 'Traduciendo ' + (i + 1) + ' de ' + partes.length + '…'); } return o;
    }
    async function conOpus(src, dst, partes) {
      var M = await motor(), tr = await M.pipeline('translation', 'Xenova/opus-mt-' + src + '-' + dst, { dtype: 'q8', progress_callback: progreso('el traductor') }), o = [];
      for (var i = 0; i < partes.length; i++) { var r = await tr(partes[i], { max_new_tokens: 512 }); o.push(r[0].translation_text); barra((i + 1) / partes.length * 100); CV.estado(est, 'Traduciendo ' + (i + 1) + ' de ' + partes.length + '…'); } return o;
    }
    $('traducir').onclick = async function () {
      var t = $('texto').value.trim(), src = $('origen').value, dst = $('destino').value; if (!t) return CV.estado(est, 'Escribe o carga un texto.', true);
      if (src === dst) return CV.estado(est, 'Elige dos idiomas distintos.', true); this.disabled = true; barra(0);
      try {
        if (src === 'auto') { if ('LanguageDetector' in self) { var d = await LanguageDetector.create(), r = await d.detect(t.slice(0, 2000)); src = (r[0] && r[0].detectedLanguage) || 'es'; } else src = /\b(the|and|is|of|to)\b/i.test(t) ? 'en' : 'es'; CV.estado(est, 'Idioma detectado: ' + src + '.'); }
        var partes = trozosDe(t, 900), out = null, via = 'la IA integrada de tu navegador';
        try { out = await conChrome(src, dst, partes); } catch (e) { out = null; }
        if (!out) { var par = src + '-' + dst; if (['es-en', 'en-es', 'fr-en', 'en-fr', 'de-en', 'en-de', 'it-en', 'fr-es', 'es-fr', 'de-es', 'es-de', 'it-es'].indexOf(par) < 0) throw new Error('para ' + par + ' hace falta Chrome con traducción integrada. Prueba con inglés como paso intermedio'); via = 'Opus-MT en tu dispositivo'; out = await conOpus(src, dst, partes); }
        salida(out.join('\n\n')); CV.estado(est, 'Traducido con ' + via + '. Revisa nombres y términos técnicos.');
      } catch (e) { CV.estado(est, 'No se pudo traducir: ' + (e.message || e) + '.', true); }
      this.disabled = false;
    };
  }

  // ---------- resumir ----------
  if (modo === 'resumir') {
    var VAC = 'a al algo algunas algunos ante antes como con contra cual cuando de del desde donde dos el ella ellas ellos en entre era es esa esas ese eso esos esta estas este esto estos fue fueron ha han hay la las le les lo los más mas me mi muy no nos o otra otro para pero por que qué se sea ser si sí sin sobre su sus también te tiene tu un una uno unos y ya the of and to in is that for it on as with was are be by this from or an at'.split(' ');
    function extractivo(t, n) {   // resumen por frases más representativas (TF-IDF y posición), en cualquier idioma
      var fr = t.replace(/\s+/g, ' ').match(/[^.!?…]+[.!?…]+|[^.!?…]+$/g) || [], df = {}, pal = fr.map(function (f) { return (f.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').match(/[a-zñ0-9]{3,}/g) || []).filter(function (w) { return VAC.indexOf(w) < 0; }); });
      pal.forEach(function (ws) { ws.filter(function (w, i) { return ws.indexOf(w) === i; }).forEach(function (w) { df[w] = (df[w] || 0) + 1; }); });
      var tf = {}; pal.forEach(function (ws) { ws.forEach(function (w) { tf[w] = (tf[w] || 0) + 1; }); });
      var p = fr.map(function (f, i) { var ws = pal[i]; if (ws.length < 4) return { i: i, s: 0 }; var s = ws.reduce(function (a, w) { return a + tf[w] * Math.log(fr.length / df[w]); }, 0) / Math.sqrt(ws.length); return { i: i, s: s * (i < 3 ? 1.25 : 1) }; });
      return p.sort(function (a, b) { return b.s - a.s; }).slice(0, n).sort(function (a, b) { return a.i - b.i; }).map(function (x) { return '• ' + fr[x.i].trim(); }).join('\n');
    }
    $('resumir').onclick = async function () {
      var t = $('texto').value.trim(); if (t.split(/\s+/).length < 60) return CV.estado(est, 'Pega un texto de al menos 60 palabras.', true);
      this.disabled = true; var largo = $('largo').value, n = { short: 3, medium: 6, long: 10 }[largo], hecho = false;
      if ('Summarizer' in self && $('motorRes').value !== 'local') {
        try {
          var a = await Summarizer.availability(); if (a !== 'unavailable') {
            CV.estado(est, 'Resumiendo con la IA integrada de tu navegador…'); var s = await Summarizer.create({ type: $('tipoRes').value, length: largo, format: 'plain-text', outputLanguage: 'es', sharedContext: 'Resumen en español para un lector general.', monitor: function (m) { m.addEventListener('downloadprogress', function (e) { barra(e.loaded * 100); CV.estado(est, 'Descargando la IA de Chrome (solo la primera vez)…'); }); } });
            salida(await s.summarize(t.slice(0, 24000))); hecho = true; CV.estado(est, 'Resumen hecho por la IA integrada de tu navegador, en tu dispositivo.');
          }
        } catch (e) { hecho = false; }
      }
      if (!hecho) { salida(extractivo(t, n)); CV.estado(est, 'Resumen con las ' + n + ' frases más importantes del texto. (Con Chrome actualizado en ordenador, el resumen lo escribe una IA.)'); }
      this.disabled = false;
    };
  }

  // ---------- ampliar imagen (Swin2SR) ----------
  if (modo === 'ampliar') {
    var img = null, nombreI = 'imagen';
    CV.zona($('soltar'), $('archivo'), async function (files) {
      var f = files[0]; if (!f) return; nombreI = CV.base(f.name); var bm = await createImageBitmap(f), max = +$('maxEntrada').value, k = Math.min(1, max / Math.max(bm.width, bm.height));
      img = document.createElement('canvas'); img.width = Math.round(bm.width * k); img.height = Math.round(bm.height * k); img.getContext('2d').drawImage(bm, 0, 0, img.width, img.height);
      $('antes').src = img.toDataURL('image/jpeg', .9); $('comparar').hidden = false; $('despues').removeAttribute('src');
      $('convertir').disabled = false; CV.estado(est, (k < 1 ? 'La foto se reduce primero a ' + img.width + ' × ' + img.height + ' px para que quepa en la memoria. ' : '') + 'Pulsa «Ampliar con IA».');
    });
    $('convertir').onclick = async function () {
      this.disabled = true;
      try {
        var M = await motor(), g = await hayGpu(), x = $('factor').value, id = x === '4' ? 'Xenova/swin2SR-realworld-sr-x4-64-bsrgan-psnr' : 'Xenova/swin2SR-classical-sr-x2-64';
        var up = await M.pipeline('image-to-image', id, { device: g ? 'webgpu' : 'wasm', dtype: 'fp32', progress_callback: progreso('el modelo de ampliación') });
        CV.estado(est, 'Ampliando ×' + x + ' con IA… (puede tardar un minuto)'); var t0 = Date.now();
        var raw = await M.RawImage.fromCanvas(img), r = await up(raw), c = r.toCanvas();
        $('despues').src = c.toDataURL('image/png'); var b = await CV.aBlob(c, 'image/png'); CV.bajar(b, nombreI + '-x' + x + '.png');
        CV.estado(est, 'Listo en ' + Math.round((Date.now() - t0) / 1000) + ' s: ' + c.width + ' × ' + c.height + ' px.'); barra(100);
      } catch (e) { CV.estado(est, 'No se pudo ampliar: ' + (e.message || e) + '. Prueba con una foto más pequeña.', true); }
      this.disabled = false;
    };
  }
  window.CVIA = { motor: motor, hayGpu: hayGpu, progreso: progreso };
})();
