/* HTML a PDF: pega código HTML o sube un .html y se imprime con el motor del navegador (texto seleccionable, enlaces que funcionan) */
(function () {
  var $ = function (id) { return document.getElementById(id); }, est = $('estado');
  function listo() { $('convertir').disabled = !$('html').value.trim(); }
  $('html').oninput = listo;
  CV.zona($('soltar'), $('archivo'), async function (files) { const f = files[0]; if (!f) return; $('html').value = await f.text(); listo(); CV.estado(est, f.name + ' cargado. Pulsa «Crear PDF».'); });
  $('convertir').onclick = function () {
    const fr = document.createElement('iframe'); fr.setAttribute('sandbox', 'allow-same-origin allow-modals'); fr.style.cssText = 'position:fixed;right:0;bottom:0;width:0;height:0;border:0';
    const t = $('tam').value, mar = $('margen').value, css = '<style>@page{size:' + t + ';margin:' + mar + '}html{-webkit-print-color-adjust:exact;print-color-adjust:exact}</style>';
    let h = $('html').value; h = /<head[^>]*>/i.test(h) ? h.replace(/<head([^>]*)>/i, '<head$1>' + css) : css + h;
    fr.srcdoc = h; document.body.appendChild(fr);
    fr.onload = function () { setTimeout(function () { fr.contentWindow.focus(); fr.contentWindow.print(); CV.estado(est, 'En la ventana que se abre, elige «Guardar como PDF» como impresora.'); setTimeout(function () { fr.remove(); }, 60000); }, 300); };
  };
})();
