/* PDF a PowerPoint: cada página pasa a una diapositiva en alta resolución, del mismo tamaño que la página.
   Se parte de una presentación vacía (plantilla.pptx) y se le añaden las diapositivas con JSZip. */
(function () {
  var $ = function (id) { return document.getElementById(id); }, est = $('estado');
  async function abrir(files) {
    const f = files.find(CV.esPdf); if (!f) return CV.estado(est, 'Elige un archivo PDF.', true);
    try {
      await CV.cargar(CV.raiz + 'vendor/jszip.min.js');
      const lib = await CV.pdfjs(), pdf = await lib.getDocument({ data: await f.arrayBuffer() }).promise;
      const z = await JSZip.loadAsync(await (await fetch(CV.raiz + 'assets/plantilla.pptx')).arrayBuffer());
      const vp1 = (await pdf.getPage(1)).getViewport({ scale: 1 }), CX = 12192000, CY = Math.round(CX * vp1.height / vp1.width);
      let pres = await z.file('ppt/presentation.xml').async('string'), prels = await z.file('ppt/_rels/presentation.xml.rels').async('string'), tipos = await z.file('[Content_Types].xml').async('string');
      pres = pres.replace(/<p:sldSz[^>]*\/>/, '<p:sldSz cx="' + CX + '" cy="' + CY + '"/>');
      const capa = (prels.match(/Target="slideLayouts\/(slideLayout\d+\.xml)"/) || [])[1] || 'slideLayout7.xml';
      let ids = '', calidad = +$('calidad').value;
      for (let p = 1; p <= pdf.numPages; p++) {
        CV.estado(est, 'Página ' + p + ' de ' + pdf.numPages + '…'); $('barra').style.width = (p / pdf.numPages * 95) + '%';
        const pag = await pdf.getPage(p), vp = pag.getViewport({ scale: 1 }), c = await CV.dibujar(pag, calidad * 1600 / vp.width);
        z.file('ppt/media/pagina' + p + '.jpg', await CV.aBlob(c, 'image/jpeg', .9));
        const k = Math.min(CX / vp.width, CY / vp.height), w = Math.round(vp.width * k), h = Math.round(vp.height * k), x = Math.round((CX - w) / 2), y = Math.round((CY - h) / 2);
        z.file('ppt/slides/slide' + p + '.xml', '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><p:sld xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships" xmlns:p="http://schemas.openxmlformats.org/presentationml/2006/main"><p:cSld><p:spTree><p:nvGrpSpPr><p:cNvPr id="1" name=""/><p:cNvGrpSpPr/><p:nvPr/></p:nvGrpSpPr><p:grpSpPr/>' +
          '<p:pic><p:nvPicPr><p:cNvPr id="2" name="Página ' + p + '"/><p:cNvPicPr><a:picLocks noChangeAspect="1"/></p:cNvPicPr><p:nvPr/></p:nvPicPr><p:blipFill><a:blip r:embed="rId2"/><a:stretch><a:fillRect/></a:stretch></p:blipFill><p:spPr><a:xfrm><a:off x="' + x + '" y="' + y + '"/><a:ext cx="' + w + '" cy="' + h + '"/></a:xfrm><a:prstGeom prst="rect"><a:avLst/></a:prstGeom></p:spPr></p:pic></p:spTree></p:cSld><p:clrMapOvr><a:masterClrMapping/></p:clrMapOvr></p:sld>');
        z.file('ppt/slides/_rels/slide' + p + '.xml.rels', '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/slideLayout" Target="../slideLayouts/' + capa + '"/><Relationship Id="rId2" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/image" Target="../media/pagina' + p + '.jpg"/></Relationships>');
        prels = prels.replace('</Relationships>', '<Relationship Id="rIdS' + p + '" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/slide" Target="slides/slide' + p + '.xml"/></Relationships>');
        tipos = tipos.replace('</Types>', '<Override PartName="/ppt/slides/slide' + p + '.xml" ContentType="application/vnd.openxmlformats-officedocument.presentationml.slide+xml"/></Types>');
        ids += '<p:sldId id="' + (255 + p) + '" r:id="rIdS' + p + '"/>';
      }
      if (!/Extension="jpg"/i.test(tipos)) tipos = tipos.replace('</Types>', '<Default Extension="jpg" ContentType="image/jpeg"/></Types>');
      pres = /<p:sldIdLst\s*\/>/.test(pres) ? pres.replace(/<p:sldIdLst\s*\/>/, '<p:sldIdLst>' + ids + '</p:sldIdLst>') : /<p:sldIdLst>/.test(pres) ? pres.replace('</p:sldIdLst>', ids + '</p:sldIdLst>') : pres.replace(/(<p:sldMasterIdLst>.*?<\/p:sldMasterIdLst>)/, '$1<p:sldIdLst>' + ids + '</p:sldIdLst>');
      z.file('ppt/presentation.xml', pres); z.file('ppt/_rels/presentation.xml.rels', prels); z.file('[Content_Types].xml', tipos);
      const b = await z.generateAsync({ type: 'blob', mimeType: 'application/vnd.openxmlformats-officedocument.presentationml.presentation' });
      $('barra').style.width = '100%'; CV.bajar(b, CV.base(f.name) + '.pptx'); CV.estado(est, 'Listo: ' + pdf.numPages + ' diapositivas en ' + CV.peso(b.size) + '.');
    } catch (e) { CV.estado(est, 'No se pudo convertir: ' + e.message, true); }
  }
  CV.zona($('soltar'), $('archivo'), abrir);
})();
