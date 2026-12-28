/* Codifica el audio a MP3 con lamejs fuera del hilo principal, para que la página no se congele */
onmessage = function (e) {
  var d = e.data; importScripts(d.raiz + 'vendor/lame.min.js');
  var izq = d.izq, der = d.der, canales = der ? 2 : 1, enc = new lamejs.Mp3Encoder(canales, d.frec, d.kbps), trozos = [], N = 1152, total = izq.length;
  function i16(f) { var o = new Int16Array(f.length); for (var i = 0; i < f.length; i++) { var s = Math.max(-1, Math.min(1, f[i])); o[i] = s < 0 ? s * 32768 : s * 32767; } return o; }
  var L = i16(izq), R = der ? i16(der) : null;
  for (var i = 0; i < total; i += N) {
    var b = canales === 2 ? enc.encodeBuffer(L.subarray(i, i + N), R.subarray(i, i + N)) : enc.encodeBuffer(L.subarray(i, i + N));
    if (b.length) trozos.push(new Uint8Array(b));
    if (i % (N * 400) === 0) postMessage({ avance: i / total });
  }
  var f = enc.flush(); if (f.length) trozos.push(new Uint8Array(f));
  postMessage({ fin: new Blob(trozos, { type: 'audio/mpeg' }) });
};
