/* Recortar audio (o el sonido de un vídeo): se ve la onda, eliges inicio y final, lo escuchas y se guarda en MP3 */
(function () {
  var $ = function (id) { return document.getElementById(id); }, est = $('estado'), buf = null, f = null, ctx = null, sonando = null;
  function mmss(t) { var m = Math.floor(t / 60), s = (t - m * 60).toFixed(1); return m + ':' + (s < 10 ? '0' : '') + s; }
  function onda() {
    var c = $('onda'), w = c.width = c.clientWidth * 2, h = c.height = c.clientHeight * 2, g = c.getContext('2d'), d = buf.getChannelData(0), paso = Math.ceil(d.length / w);
    var a = +$('ini').value / buf.duration * w, b = +$('fin').value / buf.duration * w, col = getComputedStyle(document.body).getPropertyValue('--t').trim() || '#6A41C4';
    g.clearRect(0, 0, w, h); g.fillStyle = 'rgba(0,0,0,.05)'; g.fillRect(a, 0, b - a, h);
    for (var x = 0; x < w; x++) { var mx = 0; for (var i = x * paso, e = Math.min(d.length, i + paso); i < e; i += 8) mx = Math.max(mx, Math.abs(d[i])); g.fillStyle = x >= a && x <= b ? col : '#c5cdc9'; g.fillRect(x, h / 2 - mx * h / 2, 1, Math.max(1, mx * h)); }
    $('dur').textContent = mmss(+$('ini').value) + ' a ' + mmss(+$('fin').value) + ' · ' + (+$('fin').value - +$('ini').value).toFixed(1) + ' s';
  }
  async function abrir(files) {
    f = files[0]; if (!/^(audio|video)\//.test(f.type) && !/\.(mp3|wav|m4a|aac|ogg|flac|mp4|mov|webm)$/i.test(f.name)) return CV.estado(est, 'Elige un audio o un vídeo.', true);
    CV.estado(est, 'Abriendo ' + f.name + '…');
    try {
      ctx = ctx || new (window.AudioContext || window.webkitAudioContext)();
      buf = await new Promise(function (ok, ko) { f.arrayBuffer().then(function (ab) { ctx.decodeAudioData(ab, ok, function () { ko(new Error('el navegador no puede leer este archivo')); }); }); });
      ['ini', 'fin'].forEach(function (k) { $(k).max = buf.duration.toFixed(1); $(k).step = .1; });
      $('ini').value = 0; $('fin').value = buf.duration.toFixed(1); $('editor').hidden = false; onda();
      $('convertir').disabled = false; CV.estado(est, 'Mueve el inicio y el final, escucha el tramo y pulsa «Recortar y guardar».');
    } catch (e) { CV.estado(est, 'No se pudo abrir: ' + e.message, true); }
  }
  ['ini', 'fin'].forEach(function (k) { $(k).oninput = function () { if (+$('fin').value <= +$('ini').value) this.value = k === 'ini' ? +$('fin').value - .1 : +$('ini').value + .1; onda(); }; });
  $('escuchar').onclick = function () {
    if (!buf) return; if (sonando) { sonando.stop(); sonando = null; this.textContent = 'Escuchar el tramo'; return; }
    var s = ctx.createBufferSource(); s.buffer = buf; s.connect(ctx.destination); s.start(0, +$('ini').value, +$('fin').value - +$('ini').value);
    sonando = s; this.textContent = 'Parar'; var b = this; s.onended = function () { sonando = null; b.textContent = 'Escuchar el tramo'; };
  };
  $('convertir').onclick = async function () {
    if (!buf) return; this.disabled = true;
    try {
      const fr = buf.sampleRate, a = Math.floor(+$('ini').value * fr), b = Math.floor(+$('fin').value * fr), fundido = $('fundido').checked ? Math.min(fr, (b - a) / 4) : 0;
      function canal(k) { const o = buf.getChannelData(k).slice(a, b); for (let i = 0; i < fundido; i++) { const g = i / fundido; o[i] *= g; o[o.length - 1 - i] *= g; } return o; }
      const izq = canal(0), der = buf.numberOfChannels > 1 ? canal(1) : null, w = new Worker(CV.raiz + 'assets/mp3-trabajador.js');
      const blob = await new Promise(function (ok, ko) { w.onmessage = function (e) { if (e.data.fin) ok(e.data.fin); else $('barra').style.width = (e.data.avance * 100) + '%'; }; w.onerror = function (e) { ko(new Error(e.message)); }; w.postMessage({ raiz: CV.raiz, izq: izq, der: der, frec: fr, kbps: 192 }); });
      w.terminate(); $('barra').style.width = '100%'; const n = CV.base(f.name) + '-recorte.mp3'; CV.bajar(blob, n);
      CV.estado(est, 'Listo: ' + n + ' (' + ((b - a) / fr).toFixed(1) + ' s, ' + CV.peso(blob.size) + ').');
    } catch (e) { CV.estado(est, 'No se pudo recortar: ' + e.message, true); }
    this.disabled = false;
  };
  window.addEventListener('resize', function () { if (buf) onda(); });
  CV.zona($('soltar'), $('archivo'), abrir);
})();
