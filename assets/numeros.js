/* Números a letras en español, con moneda (euros, pesos, dólares) y formato de cheque o factura */
(function () {
  var U = ['', 'uno', 'dos', 'tres', 'cuatro', 'cinco', 'seis', 'siete', 'ocho', 'nueve', 'diez', 'once', 'doce', 'trece', 'catorce', 'quince',
    'dieciséis', 'diecisiete', 'dieciocho', 'diecinueve', 'veinte', 'veintiuno', 'veintidós', 'veintitrés', 'veinticuatro', 'veinticinco',
    'veintiséis', 'veintisiete', 'veintiocho', 'veintinueve'];
  var D = ['', '', '', 'treinta', 'cuarenta', 'cincuenta', 'sesenta', 'setenta', 'ochenta', 'noventa'];
  var C = ['', 'ciento', 'doscientos', 'trescientos', 'cuatrocientos', 'quinientos', 'seiscientos', 'setecientos', 'ochocientos', 'novecientos'];

  // 0-999. fem: «doscientas», «una»; apoc: «un» / «veintiún» delante de un sustantivo (mil, millón, euros)
  function cien(n, fem, apoc) {
    if (n === 0) return '';
    if (n === 100) return 'cien';
    var c = Math.floor(n / 100), r = n % 100, s = [];
    if (c) s.push(fem && c > 1 ? C[c].replace(/os$/, 'as') : C[c]);
    if (r) {
      var t;
      if (r < 30) t = U[r]; else { t = D[Math.floor(r / 10)]; if (r % 10) t += ' y ' + U[r % 10]; }
      if (/uno$/.test(t)) t = fem ? t.replace(/uno$/, 'una') : apoc ? t.replace(/veintiuno$/, 'veintiún').replace(/uno$/, 'un') : t;
      s.push(t);
    }
    return s.join(' ');
  }
  // entero hasta 999 999 999 999 999 (escala larga: millón, mil millones, billón)
  function entero(n, fem, apoc) {
    if (n === 0) return 'cero';
    var partes = [], bill = Math.floor(n / 1e12), mill = Math.floor(n / 1e6) % 1e6, mil = Math.floor(n / 1e3) % 1e3, r = n % 1e3;
    function miles(k, femk) { var a = Math.floor(k / 1000), b = k % 1000, s = []; if (a) s.push(a === 1 ? 'mil' : cien(a, femk, true) + ' mil'); if (b) s.push(cien(b, femk, true)); return s.join(' '); }
    if (bill) partes.push(bill === 1 ? 'un billón' : miles(bill) + ' billones');
    if (mill) partes.push(mill === 1 ? 'un millón' : miles(mill) + ' millones');
    if (mil) partes.push(mil === 1 ? 'mil' : cien(mil, fem, true) + ' mil');
    if (r) partes.push(cien(r, fem, apoc));
    return partes.join(' ');
  }
  var MON = {
    eur: ['euro', 'euros', 'céntimo', 'céntimos', false], usd: ['dólar', 'dólares', 'centavo', 'centavos', false],
    mxn: ['peso', 'pesos', 'centavo', 'centavos', false], cop: ['peso', 'pesos', 'centavo', 'centavos', false],
    ars: ['peso', 'pesos', 'centavo', 'centavos', false], clp: ['peso', 'pesos', 'centavo', 'centavos', false],
    pen: ['sol', 'soles', 'céntimo', 'céntimos', false]
  };
  window.numLetras = function (txt, o) {
    o = o || {};
    var limpio = String(txt).trim().replace(/\s/g, '');
    if (!limpio) return '';
    // admite 1.234,56 (España) y 1,234.56 (México, EE. UU.)
    var hayC = limpio.indexOf(',') >= 0, hayP = limpio.indexOf('.') >= 0;
    if (hayC && hayP) limpio = limpio.lastIndexOf(',') > limpio.lastIndexOf('.') ? limpio.replace(/\./g, '').replace(',', '.') : limpio.replace(/,/g, '');
    else if (hayC) limpio = /^-?\d{1,3}(,\d{3}){2,}$/.test(limpio) ? limpio.replace(/,/g, '') : limpio.replace(',', '.');   // 3,1416 es decimal; 1,234,567 son miles
    else if (/^-?\d{1,3}(\.\d{3})+$/.test(limpio)) limpio = limpio.replace(/\./g, '');   // 1.234.567 son miles
    if (!/^-?\d+(\.\d+)?$/.test(limpio)) throw new Error('Escribe solo un número, por ejemplo 1250,75');
    var neg = limpio[0] === '-'; if (neg) limpio = limpio.slice(1);
    var p = limpio.split('.'), ent = p[0].replace(/^0+(?=\d)/, ''), dec = p[1] || '';
    if (ent.length > 15) throw new Error('El número es demasiado grande: el máximo es 999 billones');
    var n = parseInt(ent, 10), m = MON[o.moneda], res;
    if (m) {
      var cts = Math.round(parseFloat('0.' + (dec || '0')) * 100); if (cts === 100) { n += 1; cts = 0; }
      var exacto = n >= 1e6 && n % 1e6 === 0;
      res = (n === 0 ? 'cero' : entero(n, false, true)) + (exacto ? ' de ' : ' ') + (n === 1 ? m[0] : m[1]);
      if (o.cheque) res += ' ' + String(cts).padStart(2, '0') + '/100' + (o.moneda === 'mxn' ? ' M.N.' : '');
      else if (cts) res += ' con ' + entero(cts, false, true) + ' ' + (cts === 1 ? m[2] : m[3]);
    } else {
      res = entero(n, o.fem, false);
      if (dec) res += ' coma ' + (dec.length <= 2 && dec[0] !== '0' ? entero(parseInt(dec, 10), o.fem, false) : dec.split('').map(function (d) { return d === '0' ? 'cero' : U[+d]; }).join(' '));
    }
    if (neg) res = 'menos ' + res;
    res = res.replace(/\s+/g, ' ').trim();
    if (o.may === 'todo') res = res.toUpperCase(); else if (o.may === 'primera') res = res.charAt(0).toUpperCase() + res.slice(1);
    return res;
  };
  var $ = function (id) { return document.getElementById(id); };
  if (!$('numero')) return;
  function actualizar() {
    try {
      var r = numLetras($('numero').value, { moneda: $('moneda').value, cheque: $('cheque').checked, fem: $('fem').checked, may: $('may').value });
      $('salida').textContent = r || 'Escribe un número arriba.'; $('copiar').disabled = !r; CV.estado($('estado'), '');
    } catch (e) { $('salida').textContent = ''; $('copiar').disabled = true; CV.estado($('estado'), e.message, true); }
    $('cheque').closest('label').hidden = !$('moneda').value; $('fem').closest('label').hidden = !!$('moneda').value;
  }
  ['numero', 'moneda', 'cheque', 'fem', 'may'].forEach(function (id) { $(id).addEventListener('input', actualizar); $(id).addEventListener('change', actualizar); });
  $('copiar').onclick = function () {
    var t = $('salida').textContent;
    (navigator.clipboard ? navigator.clipboard.writeText(t) : Promise.reject()).then(function () { CV.estado($('estado'), 'Copiado.'); }, function () { CV.estado($('estado'), 'Selecciona el texto y cópialo a mano.', true); });
  };
  actualizar();
})();
