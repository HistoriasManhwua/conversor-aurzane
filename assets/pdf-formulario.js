/* Rellenar formularios PDF: lee los campos (texto, casillas, listas, opciones) y los rellena; se puede dejar fijo (no editable) */
(function () {
  var $ = function (id) { return document.getElementById(id); }, est = $('estado'), doc = null, nombre = '';
  async function abrir(files) {
    const f = files.find(CV.esPdf); if (!f) return CV.estado(est, 'Elige un archivo PDF.', true); nombre = CV.base(f.name); await CV.pdflib();
    try { doc = await PDFLib.PDFDocument.load(await f.arrayBuffer(), { ignoreEncryption: true }); } catch (e) { return CV.estado(est, 'No se pudo abrir: ' + e.message, true); }
    const campos = doc.getForm().getFields(), caja = $('campos'); caja.innerHTML = '';
    if (!campos.length) { caja.hidden = true; $('convertir').disabled = true; return CV.estado(est, 'Este PDF no tiene campos de formulario. Para escribir encima de cualquier PDF, usa «Editar PDF».', true); }
    campos.forEach(function (c, i) {
      const tipo = c instanceof PDFLib.PDFCheckBox ? 'CheckBox' : c instanceof PDFLib.PDFRadioGroup ? 'RadioGroup' : c instanceof PDFLib.PDFDropdown ? 'Dropdown' : c instanceof PDFLib.PDFOptionList ? 'OptionList' : c instanceof PDFLib.PDFTextField ? 'TextField' : '', l = document.createElement('label'), n = c.getName().replace(/[_.]+/g, ' ').trim(); l.textContent = n; let e;
      if (/CheckBox/.test(tipo)) { e = document.createElement('input'); e.type = 'checkbox'; e.checked = c.isChecked(); l.style.flexDirection = 'row'; l.style.alignItems = 'center'; l.style.gap = '8px'; l.prepend(e); }
      else if (/Dropdown|OptionList|RadioGroup/.test(tipo)) { e = document.createElement('select'); e.innerHTML = '<option value=""></option>'; c.getOptions().forEach(function (o) { const op = document.createElement('option'); op.value = op.textContent = o; e.appendChild(op); }); try { const s = c.getSelected(); e.value = Array.isArray(s) ? s[0] || '' : s || ''; } catch (x) { } l.appendChild(e); }
      else if (/TextField/.test(tipo)) { e = document.createElement(c.isMultiline() ? 'textarea' : 'input'); e.value = c.getText() || ''; l.appendChild(e); }
      else return;
      e.dataset.i = i; caja.appendChild(l);
    });
    caja.hidden = false; $('convertir').disabled = false; CV.estado(est, campos.length + ' campos encontrados. Rellénalos y pulsa «Guardar PDF».');
  }
  $('convertir').onclick = async function () {
    const campos = doc.getForm().getFields(), fo = await doc.embedFont(PDFLib.StandardFonts.Helvetica);
    [].forEach.call($('campos').querySelectorAll('[data-i]'), function (e) {
      const c = campos[+e.dataset.i], t = c instanceof PDFLib.PDFCheckBox ? 'CheckBox' : c instanceof PDFLib.PDFTextField ? 'TextField' : 'Lista';
      try { if (/CheckBox/.test(t)) e.checked ? c.check() : c.uncheck(); else if (t === 'Lista') { if (e.value) c.select(e.value); } else c.setText(e.value); } catch (x) { }
    });
    try { doc.getForm().updateFieldAppearances(fo); } catch (x) { }
    if ($('fijar').checked) doc.getForm().flatten();
    CV.bajar(new Blob([await doc.save()], { type: 'application/pdf' }), nombre + '-relleno.pdf'); CV.estado(est, 'Listo: formulario guardado' + ($('fijar').checked ? ' y fijado (ya no se puede cambiar).' : '.'));
  };
  CV.zona($('soltar'), $('archivo'), abrir);
})();
