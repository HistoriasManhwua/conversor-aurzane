"""Genera Conversor AURZANE (conversoraurzane.com): portada, una página por herramienta, privacidad, 404 y sitemap.
Todo es estático y funciona en el navegador del visitante; GitHub Pages lo sirve gratis.
Uso: python3 gen.py"""
import os, json, datetime
from guias import G as GUIAS
R = os.path.dirname(os.path.abspath(__file__))
DOMINIO = os.environ.get('DOMINIO', 'conversoraurzane.com')
BASE = f'https://{DOMINIO}/' if DOMINIO else 'https://historiasmanhwua.github.io/conversor-aurzane/'
MARCA = 'Conversor AURZANE'
ANIO = datetime.date.today().year
V = datetime.datetime.now(datetime.timezone.utc).strftime('%y%m%d%H%M')
U = 'https://images.unsplash.com/'

# categorías: clave, nombre, subtítulo, foto (Unsplash, real) y autor
CATS = [
 ('pdf', 'PDF', 'Unir, dividir, comprimir y más', 'photo-1612367980327-7454a7276aa7', 'Kelly Sikkema',
  'Todo lo que se hace con un PDF: ordenarlo, aligerarlo, pasarlo a Word, PowerPoint o fotos, editarlo, firmarlo y proteger tus datos.'),
 ('img', 'Imágenes', 'Editar, fondo, carnet y más', 'photo-1563693998336-93c10e5d8f91', 'Amel Majanovic',
  'Comprime, recorta, edita y quita el fondo de tus fotos, haz tu foto de carnet o crea un favicon, sin subirlas a ningún sitio.'),
 ('av', 'Audio y vídeo', 'Comprimir, recortar y grabar', 'photo-1628498092395-9949f40ce20d', 'Bluewater Sweden',
  'Comprime, recorta y convierte vídeos, pásalos a vertical para redes, saca el audio, une audios o graba tu pantalla y tu voz.'),
 ('med', 'Medidas y monedas', 'Unidades, divisas y más', 'photo-1534951009808-766178b47a4f', 'Ibrahim Rifath',
  'Conversiones instantáneas en los dos sentidos: longitud, peso, temperatura, datos, divisas y más.'),
 ('txt', 'Texto', 'Escribir, voz, QR y código', 'photo-1455390582262-044cdead277a', 'Aaron Burden',
  'Escribe y corrige, escucha y dicta, crea códigos QR y contraseñas, y herramientas para programar.'),
 ('ia', 'IA', 'Transcribir, traducir, resumir', 'photo-1788835363012-bcac6ca7a8f7', 'MARCO',
  'Inteligencia artificial que funciona en tu propio dispositivo: transcribe audios, crea subtítulos, traduce y resume documentos y amplía fotos.'),
]
CAT = {c[0]: c for c in CATS}
HERO = ('photo-1496181133206-80ce9b88a853', 'Kari Shea')


def T(slug, cat, de, a, nav, js, titulo, h1, desc, corta, sub, **k):
    d = dict(slug=slug, cat=cat, de=de, a=a, nav=nav, js=js, titulo=titulo, h1=h1, desc=desc, corta=corta, sub=sub)
    d.update(k); return d


PDF_ACEPTA = 'application/pdf,.pdf'
PDF_NUEVAS = [
 T('eliminar-paginas-pdf', 'pdf', 'PDF', 'Menos', 'Eliminar páginas', 'pdf-organizar.js', 'Eliminar páginas de un PDF gratis y sin subirlo', 'Elimina páginas de un PDF',
   'Quita las páginas que sobran de un PDF viéndolas en miniatura: hojas en blanco, anexos o portadas. Gratis y sin subir el archivo.',
   'Quita las páginas que sobran.', 'Borra hojas en blanco, anexos o páginas repetidas viendo cada una en miniatura antes de guardar.',
   acepta=PDF_ACEPTA, multiple=False, soltar='Suelta aquí tu PDF', tipos='Un archivo PDF', galeria=True, opciones='',
   botones='<button class="boton" id="convertir" type="button" disabled>Guardar PDF</button><button class="boton sec" id="todas" type="button" disabled hidden>Girar todas</button>',
   pasos=[('Abre el PDF', 'Verás todas las páginas en miniatura.'), ('Pulsa ✕', 'En cada página que quieras quitar.'), ('Guarda', 'Se crea un PDF nuevo sin esas páginas.')],
   faq=[('¿Se cambia mi archivo original?', 'No. Se descarga un PDF nuevo; el original queda igual.'), ('¿Puedo también reordenar?', 'Sí, con las flechas de cada miniatura, o con «Organizar PDF».')]),
 T('extraer-paginas-pdf', 'pdf', 'PDF', 'Páginas', 'Extraer páginas', 'pdf-dividir.js', 'Extraer páginas de un PDF gratis: guarda solo las que necesitas', 'Extrae páginas de un PDF',
   'Saca las páginas que necesitas de un PDF a un archivo nuevo, escribiendo cuáles (1-3, 7, 10-). Gratis y sin subir el archivo.',
   'Guarda solo las páginas que necesitas.', 'Envía solo el capítulo, la factura o la hoja firmada que hace falta, sin mandar el documento entero.',
   acepta=PDF_ACEPTA, multiple=False, soltar='Suelta aquí tu PDF', tipos='Un archivo PDF',
   opciones='<select id="modo" hidden><option value="juntas" selected>juntas</option></select><label id="rangosL" style="flex:1 1 240px">Páginas que quieres<input type="text" id="rangos" value="1-3" placeholder="Por ejemplo 1-3, 5, 8-"></label>',
   botones='<button class="boton" id="convertir" type="button" disabled>Extraer páginas</button>',
   pasos=[('Elige el PDF', 'Verás cuántas páginas tiene.'), ('Escribe las páginas', 'Por ejemplo «2, 5-7» o «10-» (de la 10 al final).'), ('Descarga', 'Un PDF nuevo solo con esas páginas.')],
   faq=[('¿Puedo sacar cada página en un archivo aparte?', 'Sí, con «Dividir PDF», que también lo guarda todo en un ZIP.'), ('¿Pierde calidad?', 'No. Las páginas se copian tal cual, con su texto y sus enlaces.')]),
 T('recortar-pdf', 'pdf', 'PDF', 'Recorte', 'Recortar PDF', 'pdf-recortar.js', 'Recortar PDF gratis: quita márgenes o deja solo una parte de la página', 'Recorta las páginas de un PDF',
   'Quita márgenes, bandas negras de un escaneo o deja solo una parte de la página, marcándola con el ratón. Gratis y sin subir el archivo.',
   'Quita márgenes o deja solo una zona.', 'Elimina los bordes negros de un escaneo, los márgenes enormes de un libro o deja solo el recibo dentro de la página.',
   acepta=PDF_ACEPTA, multiple=False, soltar='Suelta aquí tu PDF', tipos='Un archivo PDF',
   opciones='<label>Aplicar a<select id="alcance"><option value="todas">Todas las páginas</option><option value="esta">Solo esta página</option></select></label>',
   extra='<div id="editor" hidden><div class="pagnav"><button class="mini" id="ant" type="button" aria-label="Página anterior">←</button><span id="pagN"></span><button class="mini" id="sig" type="button" aria-label="Página siguiente">→</button><small style="color:var(--gris)">{}</small></div><div class="vista" id="vista"></div></div>'.format('Arrastra para marcar lo que se queda'), botones='<button class="boton" id="convertir" type="button" disabled>Recortar y guardar</button>',
   pasos=[('Abre el PDF', 'Se muestra la primera página.'), ('Marca la zona', 'Arrastra con el ratón o el dedo sobre lo que quieres conservar.'), ('Guarda', 'Se recortan todas las páginas o solo esa.')],
   faq=[('¿Se pierde lo recortado?', 'Queda oculto en el PDF. Si lo que quieres es que desaparezca de verdad, por privacidad, usa «Censurar PDF».'), ('¿Baja la calidad?', 'No. No se vuelve a comprimir nada.')]),
 T('editar-pdf', 'pdf', 'PDF', 'Editado', 'Editar PDF', 'pdf-editar.js', 'Editar PDF gratis: añade texto, imágenes y corrige sobre el documento', 'Edita un PDF',
   'Escribe texto en cualquier parte de un PDF, añade imágenes o logos y tapa con blanco lo que quieras corregir. Gratis y sin subir el archivo.',
   'Añade texto, imágenes y correcciones.', 'Rellena un documento que no tiene campos, pon tu logo, añade una fecha o corrige un dato tapándolo y escribiendo encima.',
   acepta=PDF_ACEPTA, multiple=False, soltar='Suelta aquí tu PDF', tipos='Un archivo PDF',
   opciones='<label>Añadir<select id="herramienta"><option value="texto">Texto</option><option value="blanco">Recuadro blanco (tapar)</option><option value="imagen">Imagen</option></select></label><label>Tamaño<select id="tamTexto"><option>9</option><option>11</option><option selected>12</option><option>14</option><option>18</option><option>24</option></select></label><label>Color<input type="color" id="colorTexto" value="#111111"></label><label>Imagen<input type="file" id="imagenEditar" accept="image/png,image/jpeg"></label>',
   extra='<div id="editor" hidden><div class="pagnav"><button class="mini" id="ant" type="button" aria-label="Página anterior">←</button><span id="pagN"></span><button class="mini" id="sig" type="button" aria-label="Página siguiente">→</button><small style="color:var(--gris)">{}</small></div><div class="vista" id="vista"></div></div>'.format('Haz clic en la página para añadir'), botones='<button class="boton" id="convertir" type="button" disabled>Guardar PDF</button>',
   pasos=[('Abre el PDF', 'Se muestra la página para editar.'), ('Añade', 'Elige texto, imagen o recuadro blanco y haz clic donde va. Arrastra para moverlo.'), ('Guarda', 'Los cambios quedan dentro del PDF.')],
   faq=[('¿Puedo cambiar el texto que ya tiene el PDF?', 'Se tapa con un recuadro blanco y se escribe el nuevo encima. Editar el texto original letra a letra llegará con la versión de alta fidelidad.'), ('¿Sirve para firmar?', 'Para firmar, usa «Firmar PDF»: puedes dibujar tu firma o subir una foto de ella en papel.')]),
 T('rellenar-formulario-pdf', 'pdf', 'Formulario', 'PDF', 'Formularios PDF', 'pdf-formulario.js', 'Rellenar formularios PDF gratis online, sin imprimir', 'Rellena un formulario PDF',
   'Rellena los campos de un formulario PDF (solicitudes, matrículas, impresos oficiales) desde el navegador y guárdalo, sin imprimir ni subir el archivo.',
   'Rellena los campos de un formulario.', 'Solicitudes, impresos de la administración o matrículas: escribe en cada campo, marca las casillas y guárdalo listo para enviar.',
   acepta=PDF_ACEPTA, multiple=False, soltar='Suelta aquí tu formulario PDF', tipos='Un PDF con campos',
   opciones='<label style="flex-direction:row;align-items:center;gap:8px"><input type="checkbox" id="fijar"> Fijar el formulario (que ya no se pueda cambiar)</label>',
   extra='<div class="campos" id="campos" hidden></div>', botones='<button class="boton" id="convertir" type="button" disabled>Guardar PDF</button>',
   pasos=[('Abre el formulario', 'Se listan todos sus campos.'), ('Rellena', 'Texto, casillas y listas, cada uno con su nombre.'), ('Guarda', 'Descarga el PDF relleno, editable o fijado.')],
   faq=[('¿Y si mi PDF no tiene campos?', 'Usa «Editar PDF» para escribir encima en cualquier sitio.'), ('¿Qué es fijar el formulario?', 'Convierte las respuestas en parte de la página, para que nadie las pueda cambiar después.')]),
 T('censurar-pdf', 'pdf', 'PDF', 'Censurado', 'Censurar PDF', 'pdf-censurar.js', 'Censurar PDF gratis: tapa datos personales de verdad', 'Censura datos de un PDF',
   'Tapa nombres, DNI, correos, teléfonos o cuentas en un PDF de forma que desaparezcan del archivo, no solo que se vean negros. Gratis y sin subir el archivo.',
   'Tapa datos personales de verdad.', 'Antes de enviar un contrato, una nómina o un informe, borra los datos que nadie más debe ver. Lo tapado deja de existir en el archivo.',
   acepta=PDF_ACEPTA, multiple=False, soltar='Suelta aquí tu PDF', tipos='Un archivo PDF',
   opciones='<label style="flex:1 1 260px">Buscar y tapar estas palabras<input type="text" id="palabras" placeholder="Por ejemplo: García, Calle Mayor"></label><label style="flex-direction:row;align-items:center;gap:8px"><input type="checkbox" id="auto" checked> También DNI, NIE, correos, teléfonos e IBAN</label><button class="boton sec" id="buscarTapar" type="button">Buscar y tapar</button>',
   extra='<div id="editor" hidden><div class="pagnav"><button class="mini" id="ant" type="button" aria-label="Página anterior">←</button><span id="pagN"></span><button class="mini" id="sig" type="button" aria-label="Página siguiente">→</button><small style="color:var(--gris)">{}</small></div><div class="vista" id="vista"></div></div>'.format('Arrastra para tapar a mano'), botones='<button class="boton" id="convertir" type="button" disabled>Censurar y guardar</button>',
   pasos=[('Abre el PDF', 'Se muestra la primera página.'), ('Marca lo que se tapa', 'Busca palabras y datos automáticos, o arrastra sobre la página.'), ('Guarda', 'Las páginas censuradas se rehacen para que el texto de debajo desaparezca.')],
   faq=[('¿Por qué no basta con un recuadro negro?', 'Porque el texto sigue debajo: se puede copiar o buscar. Aquí las páginas censuradas se vuelven imagen y el texto tapado deja de existir.'), ('¿Se pierde algo?', 'En las páginas censuradas el resto del texto ya no se puede seleccionar. Las páginas sin censura se quedan igual.')]),
 T('comparar-pdf', 'pdf', 'PDF', 'Cambios', 'Comparar PDF', 'pdf-parrafos.js,pdf-comparar.js', 'Comparar dos PDF gratis: ve qué cambió entre versiones', 'Compara dos PDF',
   'Compara dos versiones de un documento y ve, palabra a palabra, qué se añadió y qué se quitó. Gratis y sin subir los archivos.',
   'Ve qué cambió entre dos versiones.', 'Revisa un contrato que te devolvieron, compara dos versiones de un trabajo o comprueba qué cambió en unas bases.',
   acepta=PDF_ACEPTA, multiple=True, soltar='Suelta aquí los dos PDF', tipos='La versión anterior y la nueva', opciones='',
   extra='<div class="dif" id="resultadoDif" hidden></div>', botones='<button class="boton" id="convertir" type="button" disabled>Comparar</button>',
   pasos=[('Elige los dos PDF', 'Primero el anterior y después el nuevo.'), ('Compara', 'Se lee el texto de los dos.'), ('Revisa', 'En verde lo añadido y en rojo tachado lo que se quitó.')],
   faq=[('¿Compara también imágenes?', 'No, compara el texto, que es donde suelen estar los cambios importantes.'), ('¿Funciona con escaneos?', 'Primero pásalos por «OCR PDF» para que tengan texto.')]),
 T('ocr-pdf', 'pdf', 'Escaneo', 'Texto', 'OCR PDF', 'pdf-ocr.js', 'OCR PDF gratis: convierte un escaneo en texto que se puede buscar', 'Saca el texto de un escaneo (OCR)',
   'Reconoce el texto de un PDF escaneado o una foto y crea un PDF donde puedes buscar, seleccionar y copiar, o un .txt. En español e inglés, sin subir el archivo.',
   'Haz que un escaneo tenga texto.', 'Apuntes fotografiados, contratos escaneados o capturas: conviértelos en un PDF donde puedes buscar palabras y copiar el texto.',
   acepta='application/pdf,.pdf,image/*', multiple=False, soltar='Suelta aquí tu escaneo', tipos='PDF escaneado o foto',
   opciones='<label>Idioma del texto<select id="idioma"><option value="spa">Español</option><option value="eng">Inglés</option><option value="spa+eng">Español e inglés</option></select></label><label>Resultado<select id="salida"><option value="pdf">PDF con texto</option><option value="txt">Solo el texto (.txt)</option></select></label>',
   botones='', pasos=[('Elige el escaneo', 'Un PDF escaneado o una foto de un documento.'), ('Se lee el texto', 'Página a página, en tu navegador. Puede tardar unos segundos por página.'), ('Descarga', 'Un PDF igual que el original pero con texto, o un .txt.')],
   faq=[('¿Se sube mi documento?', 'No. El reconocimiento se hace en tu navegador. Solo se descarga una vez el programa de lectura, unos 5 MB.'), ('¿Qué tan bien lee?', 'Muy bien en texto impreso y fotos nítidas. La letra a mano se lee peor.')]),
 T('reparar-pdf', 'pdf', 'PDF', 'Reparado', 'Reparar PDF', 'pdf-reparar.js', 'Reparar PDF dañado gratis: abre un PDF que da error', 'Repara un PDF dañado',
   'Intenta recuperar un PDF que da error al abrirlo o está dañado: rehace su estructura y, si no se puede, rescata cada página. Gratis y sin subir el archivo.',
   'Recupera un PDF que da error.', 'Una descarga cortada, un correo que dañó el adjunto o un PDF que tu programa no quiere abrir: prueba a rescatarlo.',
   acepta='application/pdf,.pdf,*/*', multiple=False, soltar='Suelta aquí el PDF dañado', tipos='Un archivo PDF', opciones='', botones='',
   pasos=[('Elige el PDF', 'El que da error al abrirlo.'), ('Se repara', 'Primero se rehace su estructura; si no basta, se rescata cada página.'), ('Descarga', 'Un PDF nuevo que se puede abrir.')],
   faq=[('¿Siempre funciona?', 'No siempre: si al archivo le falta casi todo, no hay nada que rescatar. Pero arregla la mayoría de errores comunes.')]),
 T('escanear-a-pdf', 'pdf', 'Fotos', 'PDF', 'Escanear a PDF', 'pdf-escanear.js', 'Escanear documentos a PDF con el móvil, gratis', 'Escanea documentos a PDF',
   'Haz fotos de documentos con el móvil y conviértelas en un PDF limpio: papel blanco, letra nítida y sin sombras. Gratis y sin subir las fotos.',
   'Fotos de documentos a un PDF limpio.', 'DNI, facturas, apuntes o recibos: hazles una foto y sale un PDF que parece escaneado, listo para enviar.',
   acepta='image/*', multiple=True, soltar='Suelta aquí las fotos', tipos='Fotos JPG, PNG o HEIC',
   opciones='<label>Acabado<select id="filtro"><option value="doc">Documento (papel blanco)</option><option value="bn">Blanco y negro</option><option value="color">Color original</option></select></label><label class="boton sec" style="cursor:pointer;flex-direction:row;align-items:center">📷 Hacer foto<input type="file" id="camara" accept="image/*" capture="environment" hidden></label>',
   botones='<button class="boton" id="convertir" type="button" disabled>Crear PDF</button>',
   pasos=[('Haz las fotos', 'Con la cámara o eligiendo fotos que ya tienes, una por hoja.'), ('Elige el acabado', 'Documento quita las sombras y deja el papel blanco.'), ('Descarga', 'Un solo PDF con todas las hojas en tamaño A4.')],
   faq=[('¿Cómo salen mejor?', 'Con buena luz, el papel entero en la foto y el móvil paralelo a la hoja.'), ('¿Puedo buscar el texto después?', 'Pásalo después por «OCR PDF» y tendrá texto que se puede buscar y copiar.')]),
 T('pdf-a-powerpoint', 'pdf', 'PDF', 'PowerPoint', 'PDF a PowerPoint', 'pdf-ppt.js', 'Convertir PDF a PowerPoint gratis: cada página una diapositiva', 'Convierte PDF a PowerPoint',
   'Pasa un PDF a una presentación de PowerPoint (.pptx): cada página se convierte en una diapositiva en alta resolución. Gratis y sin subir el archivo.',
   'Cada página, una diapositiva.', 'Presenta un PDF en clase o en una reunión, o añádele diapositivas tuyas, sin rehacerlo desde cero.',
   acepta=PDF_ACEPTA, multiple=False, soltar='Suelta aquí tu PDF', tipos='Un archivo PDF',
   opciones='<label>Calidad<select id="calidad"><option value="1">Normal</option><option value="1.5" selected>Alta</option><option value="2">Máxima</option></select></label>', botones='',
   pasos=[('Elige el PDF', 'Una presentación exportada, apuntes o un informe.'), ('Se crean las diapositivas', 'Una por página, del mismo tamaño que el PDF.'), ('Abre el .pptx', 'En PowerPoint, Google Slides o Keynote.')],
   faq=[('¿Puedo editar el texto?', 'Cada diapositiva es la página como imagen, para que se vea exacta. Puedes añadir textos y diapositivas nuevas encima. La versión con texto editable llegará con la alta fidelidad.')]),
 T('pdf-a-markdown', 'pdf', 'PDF', 'Markdown', 'PDF a Markdown', 'pdf-parrafos.js,pdf-md.js', 'Convertir PDF a Markdown gratis: texto limpio para Notion, Obsidian o IA', 'Convierte PDF a Markdown',
   'Pasa el texto de un PDF a Markdown, con sus títulos, negritas y listas, para Notion, Obsidian, GitHub o para dárselo a una IA. Gratis y sin subir el archivo.',
   'Texto limpio con títulos y listas.', 'Llévate el contenido de un PDF a tus notas, a una wiki o a un asistente de IA sin copiar y pegar página a página.',
   acepta=PDF_ACEPTA, multiple=False, soltar='Suelta aquí tu PDF', tipos='Un PDF con texto', opciones='',
   extra='<textarea class="vistamd" id="vistaMd" rows="14" hidden aria-label="Resultado en Markdown"></textarea>',
   botones='<button class="boton" id="convertir" type="button" disabled>Descargar .md</button><button class="boton sec" id="copiar" type="button" disabled>Copiar</button>',
   pasos=[('Elige el PDF', 'Uno con texto, no un escaneo.'), ('Revisa', 'Verás el resultado y lo puedes retocar.'), ('Llévatelo', 'Cópialo o descarga el archivo .md.')],
   faq=[('¿Qué es Markdown?', 'Texto normal con marcas sencillas: # para títulos, ** para negritas y - para listas. Lo entienden Notion, Obsidian, GitHub y las IA.')]),
 T('html-a-pdf', 'pdf', 'HTML', 'PDF', 'HTML a PDF', 'html-pdf.js', 'Convertir HTML a PDF gratis: pega el código o sube el archivo', 'Convierte HTML a PDF',
   'Convierte código HTML o un archivo .html en un PDF con el motor de tu navegador: texto seleccionable y enlaces que funcionan. Gratis y sin subir nada.',
   'Código o archivo HTML a PDF.', 'Para guardar un correo en HTML, una plantilla, un informe generado por un programa o una página que hiciste tú.',
   acepta='.html,.htm,text/html', multiple=False, soltar='Suelta aquí un .html', tipos='Archivo .html o pega el código abajo',
   opciones='<label>Tamaño<select id="tam"><option value="A4">A4</option><option value="letter">Carta</option><option value="A4 landscape">A4 horizontal</option></select></label><label>Márgenes<select id="margen"><option value="15mm">Normales</option><option value="8mm">Estrechos</option><option value="0">Sin márgenes</option></select></label>',
   extra='<label class="area">Código HTML<textarea id="html" rows="8" placeholder="&lt;h1&gt;Hola&lt;/h1&gt;"></textarea></label>', botones='<button class="boton" id="convertir" type="button" disabled>Crear PDF</button>',
   pasos=[('Pega el código', 'O suelta un archivo .html.'), ('Elige el tamaño', 'A4, carta u horizontal.'), ('Guarda como PDF', 'En la ventana de impresión, elige «Guardar como PDF».')],
   faq=[('¿Puedo poner la dirección de una web?', 'Por ahora no: las webs no dejan que otra página las lea. Abre esa web y usa Imprimir y «Guardar como PDF» de tu navegador.')]),
]

IMG_NUEVAS = [
 T('recortar-imagen', 'img', 'Foto', 'Recorte', 'Recortar imagen', 'imagen-editor.js', 'Recortar imagen online gratis: libre, cuadrada, 16:9 o 9:16', 'Recorta una imagen',
   'Recorta fotos a mano o con proporciones fijas (cuadrada para Instagram, 16:9, 9:16 para historias) viendo el resultado. Gratis y sin subir tus fotos.',
   'Quédate con la parte que importa.', 'Quita lo que sobra de una foto, déjala cuadrada para el perfil o vertical para una historia.',
   modo='recortar', acepta='image/*,.heic,.heif', multiple=False, soltar='Suelta aquí tu imagen', tipos='JPG, PNG, WEBP o HEIC', opciones='<label>Proporción<select id="proporcion"><option value="libre">Libre</option><option value="1:1">Cuadrada 1:1</option><option value="4:5">Instagram 4:5</option><option value="16:9">Horizontal 16:9</option><option value="9:16">Historia 9:16</option><option value="4:3">4:3</option></select></label><label>Formato<select id="formatoSalida"><option value="auto">Igual que el original</option><option value="image/jpeg">JPG</option><option value="image/png">PNG</option><option value="image/webp">WEBP</option></select></label>',
   extra='<div id="editorImg" class="editorimg" hidden><div class="lienzo-img"><canvas id="vistaImg" aria-label="Vista previa"></canvas><div id="marcoSel" class="marcosel" hidden></div></div><p class="medida" id="medida"></p></div>', botones='<button class="boton" id="convertir" type="button" disabled>Descargar recorte</button><button class="boton sec" id="deshacer" type="button">Quitar selección</button>',
   pasos=[('Abre la foto', 'JPG, PNG, WEBP o HEIC del iPhone.'), ('Marca la zona', 'Arrastra sobre la foto; elige una proporción si la necesitas.'), ('Descarga', 'Solo la parte elegida, a resolución completa.')],
   faq=[('¿Pierde calidad?', 'No: se recorta a la resolución original de la foto.')]),
 T('rotar-imagen', 'img', 'Foto', 'Girada', 'Girar y voltear', 'imagen-editor.js', 'Girar y voltear imágenes online gratis', 'Gira o voltea una imagen',
   'Gira una foto 90° a la izquierda o a la derecha, o voltéala como en un espejo, en horizontal o en vertical. Gratis y sin subir tus fotos.',
   'Gírala o voltéala como un espejo.', 'Endereza una foto que salió de lado o corrige un selfi que se ve al revés.',
   modo='rotar', acepta='image/*,.heic,.heif', multiple=False, soltar='Suelta aquí tu imagen', tipos='JPG, PNG, WEBP o HEIC', opciones='<div class="giros"><button class="boton sec" type="button" data-giro="izq">↺ Izquierda</button><button class="boton sec" type="button" data-giro="der">↻ Derecha</button><button class="boton sec" type="button" data-giro="h">⇋ Voltear</button><button class="boton sec" type="button" data-giro="v">⇵ Voltear vertical</button></div>' + '<label>Formato<select id="formatoSalida"><option value="auto">Igual que el original</option><option value="image/jpeg">JPG</option><option value="image/png">PNG</option></select></label>',
   extra='<div id="editorImg" class="editorimg" hidden><div class="lienzo-img"><canvas id="vistaImg" aria-label="Vista previa"></canvas><div id="marcoSel" class="marcosel" hidden></div></div><p class="medida" id="medida"></p></div>', botones='<button class="boton" id="convertir" type="button" disabled>Descargar</button>',
   pasos=[('Abre la foto', 'Se muestra al momento.'), ('Gira o voltea', 'Pulsa los botones las veces que haga falta.'), ('Descarga', 'Con la orientación nueva.')],
   faq=[('¿Por qué un selfi sale al revés?', 'Muchas cámaras frontales guardan la foto como un espejo. Con «Voltear» queda como la ven los demás.')]),
 T('editar-foto', 'img', 'Foto', 'Ajustada', 'Editar foto', 'imagen-editor.js', 'Editar fotos online gratis: brillo, contraste, color y filtros', 'Edita una foto',
   'Ajusta brillo, contraste, saturación y temperatura de una foto, o pásala a blanco y negro o sepia, viendo el cambio al momento. Gratis y sin subir tus fotos.',
   'Brillo, contraste, color y filtros.', 'Aclara una foto oscura, dale más color a un paisaje o pásala a blanco y negro, sin instalar nada.',
   modo='ajustes', acepta='image/*,.heic,.heif', multiple=False, soltar='Suelta aquí tu imagen', tipos='JPG, PNG, WEBP o HEIC', opciones='<label>Brillo<input type="range" id="brillo" min="-100" max="100" value="0"></label><label>Contraste<input type="range" id="contraste" min="-100" max="100" value="0"></label><label>Saturación<input type="range" id="saturacion" min="0" max="200" value="100"></label><label>Temperatura<input type="range" id="temperatura" min="-50" max="50" value="0"></label><label>Filtro<select id="filtro"><option value="ninguno">Ninguno</option><option value="bn">Blanco y negro</option><option value="sepia">Sepia</option><option value="invertir">Negativo</option></select></label>',
   extra='<div id="editorImg" class="editorimg" hidden><div class="lienzo-img"><canvas id="vistaImg" aria-label="Vista previa"></canvas><div id="marcoSel" class="marcosel" hidden></div></div><p class="medida" id="medida"></p></div>', botones='<button class="boton" id="convertir" type="button" disabled>Descargar foto</button><button class="boton sec" id="reiniciar" type="button">Volver al original</button>',
   pasos=[('Abre la foto', 'Del móvil o del ordenador.'), ('Ajusta', 'Mueve los controles y mira el cambio al instante.'), ('Descarga', 'A resolución completa.')],
   faq=[('¿Se cambia mi foto original?', 'No. Se descarga una copia editada.')]),
 T('marca-de-agua-imagen', 'img', 'Foto', 'Marca', 'Marca de agua en fotos', 'imagen-editor.js', 'Poner marca de agua a una foto gratis', 'Pon una marca de agua a tus fotos',
   'Añade tu nombre, tu marca o «©» a una foto, en una esquina, en el centro o repetida por toda la imagen, con la transparencia que quieras. Gratis y sin subir tus fotos.',
   'Tu nombre o marca sobre la foto.', 'Protege tus fotos antes de publicarlas, o marca las imágenes de un producto que vendes.',
   modo='marca', acepta='image/*,.heic,.heif', multiple=False, soltar='Suelta aquí tu imagen', tipos='JPG, PNG, WEBP o HEIC', opciones='<label style="flex:1 1 200px">Texto<input type="text" id="textoMarca" value="© Tu nombre"></label><label>Posición<select id="posMarca"><option value="aba-der">Abajo a la derecha</option><option value="aba-izq">Abajo a la izquierda</option><option value="arr-der">Arriba a la derecha</option><option value="arr-izq">Arriba a la izquierda</option><option value="centro">En el centro</option><option value="mosaico">Repetida por toda la foto</option></select></label><label>Tamaño<input type="range" id="tamMarca" min="2" max="15" value="5"></label><label>Transparencia<input type="range" id="opMarca" min="10" max="100" value="60"></label><label>Color<input type="color" id="colorMarca" value="#ffffff"></label>',
   extra='<div id="editorImg" class="editorimg" hidden><div class="lienzo-img"><canvas id="vistaImg" aria-label="Vista previa"></canvas><div id="marcoSel" class="marcosel" hidden></div></div><p class="medida" id="medida"></p></div>', botones='<button class="boton" id="convertir" type="button" disabled>Descargar con marca</button>',
   pasos=[('Abre la foto', 'Se muestra con la marca al momento.'), ('Escribe y coloca', 'Texto, posición, tamaño y transparencia.'), ('Descarga', 'La foto con tu marca.')],
   faq=[('¿Y en un PDF?', 'Para documentos usa «Marca de agua» en la sección de PDF.')]),
 T('pixelar-imagen', 'img', 'Foto', 'Tapada', 'Pixelar o tapar', 'imagen-editor.js', 'Pixelar caras y datos en una foto gratis', 'Pixela caras, matrículas o datos',
   'Tapa caras, matrículas, direcciones o datos personales de una foto pixelando, desenfocando o con un recuadro negro, antes de compartirla. Gratis y sin subir tus fotos.',
   'Tapa caras, matrículas o datos.', 'Antes de publicar una foto con niños, una matrícula o un documento, tapa lo que nadie más debe ver.',
   modo='pixelar', acepta='image/*,.heic,.heif', multiple=False, soltar='Suelta aquí tu imagen', tipos='JPG, PNG, WEBP o HEIC', opciones='<label>Efecto<select id="efecto"><option value="pixel">Pixelar</option><option value="desenfocar">Desenfocar</option><option value="negro">Recuadro negro</option></select></label><label>Intensidad<input type="range" id="intensidad" min="4" max="30" value="12"></label>',
   extra='<div id="editorImg" class="editorimg" hidden><div class="lienzo-img"><canvas id="vistaImg" aria-label="Vista previa"></canvas><div id="marcoSel" class="marcosel" hidden></div></div><p class="medida" id="medida"></p></div>', botones='<button class="boton" id="convertir" type="button" disabled>Descargar foto</button><button class="boton sec" id="deshacer" type="button">Deshacer la última</button>',
   pasos=[('Abre la foto', 'Se muestra a buen tamaño.'), ('Arrastra sobre lo que se tapa', 'Puedes marcar tantas zonas como quieras.'), ('Descarga', 'La foto con esas zonas tapadas para siempre.')],
   faq=[('¿Se puede deshacer el pixelado?', 'No. Lo tapado se borra de la imagen descargada; con la intensidad alta no se puede reconstruir.')]),
 T('quitar-fondo', 'img', 'Foto', 'Sin fondo', 'Quitar fondo', 'imagen-editor.js,ia.js', 'Quitar el fondo de una imagen gratis: fondo transparente o blanco', 'Quita el fondo de una imagen',
   'Quita el fondo de una foto: de personas con inteligencia artificial, o de productos, logos y firmas sobre fondo liso. Déjalo transparente, blanco o del color que quieras. Gratis y sin subir tus fotos.',
   'Fondo transparente o de otro color.', 'Recorta a una persona con IA para un perfil, un CV o un montaje, o deja un producto o un logo sobre fondo transparente.',
   modo='fondo', acepta='image/*,.heic,.heif', multiple=False, soltar='Suelta aquí tu imagen', tipos='JPG, PNG, WEBP o HEIC', opciones='<label>Método<select id="metodo"><option value="ia2">IA avanzada: personas con pelo y detalles finos</option><option value="ia">IA rápida (personas)</option><option value="color">Color liso (productos, logos, firmas)</option></select></label><label>Tolerancia<input type="range" id="tolerancia" min="2" max="40" value="14"></label><label>Color del fondo<input type="color" id="colorFondo" value="#ffffff"></label><label>Fondo nuevo<select id="nuevoFondo"><option value="transparente">Transparente (PNG)</option><option value="#ffffff">Blanco</option><option value="#000000">Negro</option><option value="#0F241D">Verde AURZANE</option></select></label>',
   extra='<div id="editorImg" class="editorimg" hidden><div class="lienzo-img"><canvas id="vistaImg" aria-label="Vista previa"></canvas><div id="marcoSel" class="marcosel" hidden></div></div><p class="medida" id="medida"></p></div>', botones='<button class="boton" id="convertir" type="button" disabled>Descargar PNG</button>',
   pasos=[('Abre la imagen', 'Con personas, la IA las detecta sola.'), ('Ajusta', 'Para productos o logos elige «Color liso» y toca el fondo si queda algo.'), ('Descarga', 'Un PNG con fondo transparente o del color elegido.')],
   faq=[('¿Qué método elijo?', 'Para fotos de personas, «Automático con IA», que funciona con cualquier fondo. Para productos, logos, firmas o dibujos sobre un fondo liso, «Color liso», que deja bordes más finos.'), ('¿Se sube mi foto para la IA?', 'No. El modelo de inteligencia artificial (de Google, de código abierto) se descarga una vez y trabaja dentro de tu navegador.')]),
 T('foto-carnet', 'img', 'Foto', 'Carnet', 'Foto de carnet', 'imagen-editor.js', 'Hacer foto de carnet gratis: DNI, NIE, pasaporte y visado, lista para imprimir', 'Haz tu foto de carnet',
   'Recorta tu foto al tamaño exacto del DNI, NIE y carné de conducir de España (26 × 32 mm), de pasaportes y visados europeos (35 × 45 mm) o de EE. UU., y crea una hoja de 10 × 15 cm para imprimir. Gratis y sin subir tu foto.',
   'Tamaño exacto y hoja para imprimir.', 'Hazte la foto con el móvil frente a una pared clara y ahórrate el fotomatón: imprime la hoja en cualquier tienda de fotos por unos céntimos.',
   modo='carnet', acepta='image/*,.heic,.heif', multiple=False, soltar='Suelta aquí tu imagen', tipos='JPG, PNG, WEBP o HEIC', opciones='<label>Tamaño<select id="tipoCarnet"><option value="dni">España: DNI, NIE y carné de conducir (26 × 32 mm)</option><option value="ue">Pasaporte y visados europeos (35 × 45 mm)</option><option value="eeuu">EE. UU. (2 × 2 pulgadas)</option></select></label>',
   extra='<div id="editorImg" class="editorimg" hidden><div class="lienzo-img"><canvas id="vistaImg" aria-label="Vista previa"></canvas><div id="marcoSel" class="marcosel" hidden></div></div><p class="medida" id="medida"></p></div>', botones='<button class="boton" id="convertir" type="button" disabled>Descargar foto</button><button class="boton sec" id="hoja" type="button" disabled>Hoja para imprimir 10 × 15</button>',
   pasos=[('Hazte la foto', 'De frente, con luz de día y fondo claro y liso.'), ('Encuadra', 'Arrastra para que la cara quede centrada, con algo de espacio sobre la cabeza.'), ('Descarga o imprime', 'La foto suelta o una hoja de 10 × 15 cm con varias copias.')],
   faq=[('¿Me la aceptarán?', 'El tamaño será exacto. Comprueba también las normas de cada trámite: fondo blanco o claro, mirada al frente, sin gafas de sol ni gorra.'), ('¿Dónde imprimo la hoja?', 'En cualquier tienda o máquina de revelado, como una foto normal de 10 × 15 cm. Recorta por las líneas grises.')]),
 T('unir-imagenes', 'img', 'Fotos', 'Una', 'Unir imágenes', 'img-extra.js', 'Unir fotos en una sola imagen gratis: en fila, en columna o en cuadrícula', 'Une varias fotos en una',
   'Junta varias fotos en una sola imagen, una al lado de otra, una encima de otra o en cuadrícula tipo collage, con separación y fondo a tu gusto. Gratis y sin subir tus fotos.',
   'Varias fotos en una sola imagen.', 'Un antes y después, varias capturas de una conversación o un collage para enviar por WhatsApp.',
   modo='unir', acepta='image/*,.heic,.heif', multiple=True, soltar='Suelta aquí tus fotos', tipos='Dos o más imágenes',
   opciones='<label>Cómo<select id="direccion"><option value="h">En fila (al lado)</option><option value="v">En columna (debajo)</option><option value="c">Cuadrícula (collage)</option></select></label><label>Separación<select id="separacion"><option value="0">Sin separación</option><option value="12" selected>Fina</option><option value="40">Ancha</option></select></label><label>Fondo<input type="color" id="fondo" value="#ffffff"></label>',
   botones='<button class="boton" id="convertir" type="button" disabled>Unir fotos</button>',
   pasos=[('Añade las fotos', 'Dos o más, en el orden que quieras (puedes subirlas en la lista).'), ('Elige cómo', 'En fila, en columna o en cuadrícula.'), ('Descarga', 'Una sola imagen JPG.')],
   faq=[('¿Cambia el tamaño de las fotos?', 'Se igualan en alto (en fila) o en ancho (en columna) para que encajen sin huecos.')]),
 T('quitar-datos-foto', 'img', 'Foto', 'Sin datos', 'Quitar ubicación y datos', 'img-extra.js', 'Quitar la ubicación GPS y los datos EXIF de una foto gratis', 'Quita la ubicación y los datos ocultos de tus fotos',
   'Comprueba si tus fotos llevan escondido el sitio exacto donde se hicieron (GPS), la fecha o el modelo del móvil, y guarda copias limpias para compartirlas. Gratis y sin subir tus fotos.',
   'Borra el GPS y los datos ocultos.', 'Una foto de tu casa puede llevar las coordenadas exactas de dónde vives. Límpiala antes de venderla en internet o publicarla.',
   modo='exif', acepta='image/*', multiple=True, soltar='Suelta aquí tus fotos', tipos='JPG, PNG o WEBP', opciones='',
   botones='<button class="boton" id="convertir" type="button" disabled>Quitar datos</button>',
   pasos=[('Añade las fotos', 'Verás cuáles llevan tu ubicación.'), ('Quita los datos', 'Se guardan copias sin GPS, sin fecha y sin datos de la cámara.'), ('Comparte tranquilo', 'La foto se ve exactamente igual.')],
   faq=[('¿WhatsApp ya los quita?', 'Al enviar como foto, sí. Pero al enviar como documento, por correo o al subirla a muchas webs de anuncios, los datos van con la foto.')]),
 T('crear-favicon', 'img', 'Imagen', 'Favicon', 'Crear favicon', 'img-extra.js', 'Crear favicon gratis: favicon.ico e iconos para tu web', 'Crea el favicon de tu web',
   'Convierte tu logo en favicon.ico y en todos los iconos que necesita una web (16 a 512 px, iPhone y Android), con las instrucciones para ponerlo. Gratis y sin subir tu logo.',
   'Tu logo en favicon.ico y todos los iconos.', 'El icono pequeño que aparece en la pestaña del navegador y al guardar tu web en el móvil.',
   modo='favicon', acepta='image/*', multiple=False, soltar='Suelta aquí tu logo', tipos='PNG o JPG, mejor cuadrado', opciones='',
   botones='<button class="boton" id="convertir" type="button" disabled>Crear favicon</button>',
   pasos=[('Elige tu logo', 'Mejor cuadrado y de al menos 512 px.'), ('Se crean los iconos', 'favicon.ico y PNG de 16 a 512 px.'), ('Descarga el ZIP', 'Con las líneas que hay que pegar en tu web.')],
   faq=[('¿Y si mi logo no es cuadrado?', 'Se toma la parte central cuadrada. Para elegir otra parte, recórtalo antes con «Recortar imagen».')]),
 T('svg-a-png', 'img', 'SVG', 'PNG', 'SVG a PNG', 'img-extra.js', 'Convertir SVG a PNG gratis, en alta resolución', 'Convierte SVG a PNG',
   'Pasa logos e iconos SVG a PNG con fondo transparente, al tamaño que quieras (hasta 8 veces más grande, sin pixelarse). Gratis y sin subir tus archivos.',
   'Logos SVG a PNG a cualquier tamaño.', 'Para usar un logo vectorial en Word, PowerPoint, redes sociales o donde no aceptan SVG.',
   modo='svg', acepta='.svg,image/svg+xml', multiple=True, soltar='Suelta aquí tus SVG', tipos='Archivos .svg',
   opciones='<label>Tamaño<select id="escala"><option value="1">Original</option><option value="2" selected>× 2</option><option value="4">× 4</option><option value="8">× 8</option></select></label><label>Fondo<select id="fondoSvg"><option value="transparente">Transparente</option><option value="#ffffff">Blanco</option></select></label>',
   botones='<button class="boton" id="convertir" type="button" disabled>Convertir a PNG</button>',
   pasos=[('Elige los SVG', 'Uno o varios.'), ('Elige el tamaño', 'Al ser vectorial, se amplía sin perder nitidez.'), ('Descarga', 'PNG con fondo transparente.')], faq=[]),
 T('paleta-de-colores', 'img', 'Foto', 'Colores', 'Paleta de colores', 'img-extra.js', 'Sacar la paleta de colores de una imagen gratis (códigos HEX)', 'Saca los colores de una imagen',
   'Descubre los colores principales de una foto o un logo con su código HEX, para copiarlos a tu diseño, tu web o tu presentación. Gratis y sin subir la imagen.',
   'Los colores principales con su código.', 'Para combinar una presentación con tu logo, o copiar los colores de una foto que te gusta.',
   modo='paleta', acepta='image/*', multiple=False, soltar='Suelta aquí tu imagen', tipos='Foto o logo',
   opciones='<label>Colores<select id="cuantos"><option>4</option><option selected>6</option><option>8</option><option>10</option></select></label>',
   extra='<div class="paleta" id="paletaRes" hidden></div>', botones='<button class="boton" id="convertir" type="button" disabled>Copiar como CSS</button>',
   pasos=[('Elige la imagen', 'Una foto, un logo o una captura.'), ('Mira los colores', 'Ordenados de más a menos presentes.'), ('Cópialos', 'Pulsa un color para copiar su código.')], faq=[]),
 T('imagen-a-texto', 'img', 'Foto', 'Texto', 'Imagen a texto', 'pdf-ocr.js', 'Pasar una imagen a texto gratis (OCR): copia el texto de una foto', 'Saca el texto de una imagen',
   'Copia el texto de una foto, una captura o un documento fotografiado con reconocimiento de texto (OCR), en español e inglés. Gratis y sin subir la imagen.',
   'Copia el texto de una foto o captura.', 'Apuntes de la pizarra, una captura de pantalla o un cartel: consigue el texto para copiarlo y editarlo.',
   acepta='image/*', multiple=False, soltar='Suelta aquí la imagen', tipos='Foto o captura con texto',
   opciones='<label>Idioma del texto<select id="idioma"><option value="spa">Español</option><option value="eng">Inglés</option><option value="spa+eng">Español e inglés</option></select></label><label>Resultado<select id="salida"><option value="txt" selected>Texto (.txt)</option><option value="pdf">PDF con texto</option></select></label>',
   botones='', pasos=[('Elige la imagen', 'Cuanto más nítida, mejor.'), ('Se lee el texto', 'En tu navegador, en unos segundos.'), ('Descarga', 'Un .txt o un PDF con el texto que se puede copiar.')],
   faq=[('¿Lee letra a mano?', 'La letra impresa la lee muy bien; la manuscrita, solo si es clara.')]),
]

AV_NUEVAS = [
 T('comprimir-video', 'av', 'Vídeo', 'Menos MB', 'Comprimir vídeo', 'video.js', 'Comprimir vídeo gratis: MP4 más ligero sin subirlo', 'Comprime un vídeo',
   'Reduce el peso de un vídeo para enviarlo por WhatsApp, correo o subirlo a una web, eligiendo calidad y resolución. Gratis, sin límite de tamaño y sin subir el vídeo.',
   'Vídeos más ligeros para enviarlos.', 'Un vídeo del móvil de un minuto puede pesar 150 MB. Comprimido en 1080p o 720p queda en una fracción, y se ve casi igual.',
   modo='comprimir', acepta='video/*,.mp4,.mov,.webm,.mkv,.m4v', multiple=False, soltar='Suelta aquí tu vídeo', tipos='MP4, MOV, WEBM o MKV', opciones='<label>Calidad<select id="calidad"><option value="muy">Mínimo peso</option><option value="baja" selected>Equilibrada</option><option value="media">Buena</option><option value="alta">Alta</option></select></label><label>Resolución máxima<select id="maximo"><option value="0">Sin cambiar</option><option value="1920">1080p</option><option value="1280" selected>720p</option><option value="854">480p</option></select></label>',
   extra='<div id="reproductor" class="reproductor" hidden><video id="vid" controls playsinline preload="metadata"></video><p class="medida" id="info"></p></div>', botones='<button class="boton" id="convertir" type="button" disabled>Comprimir vídeo</button>',
   pasos=[('Elige el vídeo', 'Del móvil o del ordenador, de cualquier tamaño.'), ('Elige calidad y tamaño', '720p y calidad equilibrada sirve para casi todo.'), ('Descarga', 'Verás cuánto pesaba antes y después.')],
   faq=[('¿Tarda mucho?', 'Depende de tu dispositivo: en un ordenador actual, menos que la duración del vídeo. El vídeo no se sube, así que no hay esperas de subida.'), ('¿En qué navegadores funciona?', 'En Chrome, Edge y Safari actualizados, también en el móvil.')]),
 T('recortar-video', 'av', 'Vídeo', 'Recorte', 'Recortar vídeo', 'video.js', 'Recortar vídeo online gratis: corta el principio o el final', 'Recorta un vídeo',
   'Corta un trozo de un vídeo eligiendo el principio y el final mientras lo ves, sin perder calidad y sin subirlo. Gratis.',
   'Quédate con el trozo que quieres.', 'Quita el principio y el final que sobran, o saca el momento exacto para compartirlo.',
   modo='recortar', acepta='video/*,.mp4,.mov,.webm,.mkv,.m4v', multiple=False, soltar='Suelta aquí tu vídeo', tipos='MP4, MOV, WEBM o MKV', opciones='<label>Desde<input type="text" id="ini" value="0:00.0" inputmode="decimal"></label><button class="boton sec" id="marcarIni" type="button">Usar momento actual</button><label>Hasta<input type="text" id="fin" value="0:10.0" inputmode="decimal"></label><button class="boton sec" id="marcarFin" type="button">Usar momento actual</button>',
   extra='<div id="reproductor" class="reproductor" hidden><video id="vid" controls playsinline preload="metadata"></video><p class="medida" id="info"></p></div>', botones='<button class="boton" id="convertir" type="button" disabled>Recortar vídeo</button>',
   pasos=[('Elige el vídeo', 'Se abre para que lo veas.'), ('Marca principio y final', 'Para el vídeo donde quieras y pulsa «Usar momento actual».'), ('Descarga', 'Solo ese trozo.')],
   faq=[('¿Pierde calidad?', 'Siempre que se puede, el vídeo se corta sin volver a comprimirlo, así que queda igual que el original.')]),
 T('convertir-video', 'av', 'MOV', 'MP4', 'Convertir vídeo', 'video.js', 'Convertir vídeo gratis: MOV a MP4, WEBM a MP4, MKV a MP4', 'Convierte un vídeo a MP4, WEBM o MOV',
   'Cambia el formato de un vídeo: MOV del iPhone a MP4, WEBM a MP4, MKV a MP4 y al revés. Gratis y sin subir el vídeo.',
   'MOV, WEBM o MKV a MP4 y al revés.', 'Si un vídeo no se abre en Windows, en tu móvil o en una web, pasarlo a MP4 lo arregla casi siempre.',
   modo='convertir', acepta='video/*,.mp4,.mov,.webm,.mkv,.m4v', multiple=False, soltar='Suelta aquí tu vídeo', tipos='MP4, MOV, WEBM o MKV', opciones='<label>Formato<select id="formato"><option value="mp4">MP4 (el que vale para todo)</option><option value="webm">WEBM</option><option value="mov">MOV</option></select></label>', extra='<div id="reproductor" class="reproductor" hidden><video id="vid" controls playsinline preload="metadata"></video><p class="medida" id="info"></p></div>', botones='<button class="boton" id="convertir" type="button" disabled>Convertir</button>',
   pasos=[('Elige el vídeo', 'MOV, WEBM, MKV o MP4.'), ('Elige el formato', 'MP4 es el que funciona en todas partes.'), ('Descarga', 'El mismo vídeo en el formato nuevo.')], faq=[]),
 T('quitar-audio-video', 'av', 'Vídeo', 'Mudo', 'Quitar sonido', 'video.js', 'Quitar el sonido de un vídeo gratis', 'Quita el sonido de un vídeo',
   'Elimina el audio de un vídeo y quédate solo con la imagen, sin perder calidad y sin subirlo. Gratis.',
   'El vídeo sin audio.', 'Para quitar ruido, conversaciones o una música con derechos antes de publicar un vídeo.',
   modo='silenciar', acepta='video/*,.mp4,.mov,.webm,.mkv,.m4v', multiple=False, soltar='Suelta aquí tu vídeo', tipos='MP4, MOV, WEBM o MKV', opciones='', extra='<div id="reproductor" class="reproductor" hidden><video id="vid" controls playsinline preload="metadata"></video><p class="medida" id="info"></p></div>', botones='<button class="boton" id="convertir" type="button" disabled>Quitar sonido</button>',
   pasos=[('Elige el vídeo', 'De cualquier duración.'), ('Quita el sonido', 'Se copia la imagen tal cual.'), ('Descarga', 'El vídeo en silencio.')], faq=[]),
 T('rotar-video', 'av', 'Vídeo', 'Girado', 'Girar vídeo', 'video.js', 'Girar un vídeo gratis: 90°, 180° o en espejo', 'Gira un vídeo',
   'Gira un vídeo grabado de lado o al revés 90°, 180° o 270°, o voltéalo como un espejo. Gratis y sin subir el vídeo.',
   'Endereza un vídeo grabado de lado.', 'El típico vídeo del móvil que se ve tumbado en el ordenador: gíralo y guárdalo bien.',
   modo='rotar', acepta='video/*,.mp4,.mov,.webm,.mkv,.m4v', multiple=False, soltar='Suelta aquí tu vídeo', tipos='MP4, MOV, WEBM o MKV', opciones='<label>Girar<select id="giro"><option value="90">90° a la derecha</option><option value="270">90° a la izquierda</option><option value="180">180°</option><option value="0">No girar</option></select></label><label style="flex-direction:row;align-items:center;gap:8px"><input type="checkbox" id="espejo"> Voltear como un espejo</label>',
   extra='<div id="reproductor" class="reproductor" hidden><video id="vid" controls playsinline preload="metadata"></video><p class="medida" id="info"></p></div>', botones='<button class="boton" id="convertir" type="button" disabled>Girar vídeo</button>',
   pasos=[('Elige el vídeo', 'Se abre para que lo veas.'), ('Elige el giro', 'A la derecha, a la izquierda o del revés.'), ('Descarga', 'El vídeo bien orientado en cualquier reproductor.')], faq=[]),
 T('video-vertical', 'av', 'Vídeo', '9:16', 'Vídeo vertical', 'video.js', 'Pasar un vídeo a vertical 9:16 para TikTok, Reels y Shorts gratis', 'Pasa un vídeo a vertical o cuadrado',
   'Encuadra un vídeo horizontal en vertical 9:16 para TikTok, Reels y Shorts, en cuadrado 1:1 o en 4:5 para Instagram. Gratis y sin subir el vídeo.',
   'Para TikTok, Reels, Shorts o Instagram.', 'Convierte un vídeo horizontal al formato de cada red social sin franjas negras, eligiendo qué parte se ve.',
   modo='encuadrar', acepta='video/*,.mp4,.mov,.webm,.mkv,.m4v', multiple=False, soltar='Suelta aquí tu vídeo', tipos='MP4, MOV, WEBM o MKV', opciones='<label>Formato<select id="proporcion"><option value="9:16">Vertical 9:16 (TikTok, Reels, Shorts)</option><option value="1:1">Cuadrado 1:1</option><option value="4:5">Instagram 4:5</option><option value="16:9">Horizontal 16:9</option></select></label><label>Qué parte se ve<select id="posicion"><option value="centro">El centro</option><option value="izq">La izquierda</option><option value="der">La derecha</option></select></label>',
   extra='<div id="reproductor" class="reproductor" hidden><video id="vid" controls playsinline preload="metadata"></video><p class="medida" id="info"></p></div>', botones='<button class="boton" id="convertir" type="button" disabled>Crear vídeo</button>',
   pasos=[('Elige el vídeo', 'Normalmente uno horizontal.'), ('Elige formato y encuadre', 'Vertical para TikTok y Reels, cuadrado para el feed.'), ('Descarga', 'Listo para subir a la red social.')], faq=[]),
 T('extraer-fotogramas', 'av', 'Vídeo', 'JPG', 'Fotogramas de un vídeo', 'av-extra.js', 'Sacar fotogramas de un vídeo gratis: capturas en JPG o PNG', 'Saca fotos de un vídeo',
   'Captura el fotograma exacto que quieras de un vídeo, o saca uno cada pocos segundos, en JPG o PNG. Gratis y sin subir el vídeo.',
   'Capturas en JPG o PNG.', 'Para sacar una foto de un momento de un vídeo, una miniatura para YouTube o las diapositivas de una clase grabada.',
   modo='fotogramas', acepta='video/*,.mp4,.mov,.webm,.mkv,.m4v', multiple=False, soltar='Suelta aquí tu vídeo', tipos='MP4, MOV, WEBM o MKV', opciones='<label>Formato<select id="formatoF"><option value="image/jpeg">JPG</option><option value="image/png">PNG</option></select></label><label>Uno cada<select id="cada"><option value="1">1 segundo</option><option value="5" selected>5 segundos</option><option value="10">10 segundos</option><option value="30">30 segundos</option><option value="60">1 minuto</option></select></label>',
   extra='<div id="reproductor" class="reproductor" hidden><video id="vid" controls playsinline preload="metadata"></video><p class="medida" id="info"></p></div>', botones='<button class="boton" id="actual" type="button" disabled>Capturar fotograma actual</button><button class="boton sec" id="convertir" type="button" disabled>Sacar todos (ZIP)</button>',
   pasos=[('Elige el vídeo', 'Se abre para verlo.'), ('Para donde quieras', 'Y pulsa «Capturar», o saca uno cada pocos segundos.'), ('Descarga', 'Las fotos a la resolución del vídeo.')], faq=[]),
 T('convertir-audio', 'av', 'Audio', 'MP3', 'Convertir audio', 'av-extra.js', 'Convertir audio a MP3 gratis: WAV, M4A, OGG, FLAC, OPUS a MP3', 'Convierte audios a MP3 o WAV',
   'Pasa audios WAV, M4A, OGG, FLAC, OPUS o notas de voz a MP3 o a WAV, uno o muchos a la vez. Gratis y sin subir los archivos.',
   'WAV, M4A, OGG o FLAC a MP3.', 'Para que un audio se escuche en cualquier reproductor, o para pasar notas de voz a MP3.',
   modo='audio', acepta='audio/*,.m4a,.opus,.ogg,.flac,.wav,.webm', multiple=True, soltar='Suelta aquí tus audios', tipos='MP3, WAV, M4A, OGG, FLAC u OPUS', opciones='<label>Formato<select id="salida"><option value="mp3">MP3</option><option value="wav">WAV (sin pérdida)</option></select></label><label>Calidad MP3<select id="kbps"><option value="128">128 kbps</option><option value="192" selected>192 kbps</option><option value="320">320 kbps</option></select></label>',
   botones='<button class="boton" id="convertir" type="button" disabled>Convertir</button>',
   pasos=[('Añade los audios', 'Uno o muchos.'), ('Elige el formato', 'MP3 para todo; WAV si lo vas a editar.'), ('Descarga', 'Uno o un ZIP con todos.')], faq=[]),
 T('unir-audios', 'av', 'Audios', 'MP3', 'Unir audios', 'av-extra.js', 'Unir audios en uno gratis: junta MP3, WAV y notas de voz', 'Une varios audios en uno',
   'Junta varios audios (MP3, WAV, M4A, notas de voz) en un solo archivo, en el orden que elijas y con una pausa entre ellos si quieres. Gratis y sin subirlos.',
   'Varios audios en un solo archivo.', 'Para juntar varias notas de voz, las partes de una grabación o canciones para una presentación.',
   modo='unir', acepta='audio/*,.m4a,.opus,.ogg,.flac,.wav,.webm', multiple=True, soltar='Suelta aquí tus audios', tipos='Dos o más audios', opciones='<label>Formato<select id="salida"><option value="mp3">MP3</option><option value="wav">WAV (sin pérdida)</option></select></label><label>Calidad MP3<select id="kbps"><option value="128">128 kbps</option><option value="192" selected>192 kbps</option><option value="320">320 kbps</option></select></label>' + '<label>Pausa entre audios<select id="pausa"><option value="0">Sin pausa</option><option value="1">1 segundo</option><option value="2">2 segundos</option></select></label>',
   botones='<button class="boton" id="convertir" type="button" disabled>Unir audios</button>',
   pasos=[('Añade los audios', 'Dos o más; ordénalos con la flecha.'), ('Elige formato y pausa', 'MP3 o WAV.'), ('Descarga', 'Un solo archivo con todo.')], faq=[]),
 T('grabar-pantalla', 'av', 'Pantalla', 'Vídeo', 'Grabar pantalla', 'av-extra.js', 'Grabar la pantalla del ordenador gratis, con sonido y sin instalar nada', 'Graba tu pantalla',
   'Graba la pantalla, una ventana o una pestaña del navegador, con el sonido y tu micrófono si quieres, sin instalar programas ni marcas de agua. Gratis.',
   'Pantalla, ventana o pestaña, con sonido.', 'Para explicar algo a alguien, grabar una clase o una reunión, o hacer un tutorial, sin instalar nada.',
   modo='pantalla', tipo='grabar', grabar='pantalla',
   pasos=[('Pulsa «Empezar a grabar»', 'Elige la pantalla, la ventana o la pestaña.'), ('Graba', 'Con el sonido del ordenador y tu micrófono si lo marcas.'), ('Para y descarga', 'El vídeo se guarda al momento en tu dispositivo.')],
   faq=[('¿Funciona en el móvil?', 'Los móviles no dejan grabar la pantalla desde una web. Usa la grabación de pantalla del propio teléfono.'), ('¿Tiene límite de tiempo?', 'No. Solo el espacio libre de tu dispositivo.')]),
 T('grabadora-de-voz', 'av', 'Micrófono', 'MP3', 'Grabadora de voz', 'av-extra.js', 'Grabadora de voz online gratis: graba audio y descárgalo en MP3', 'Graba tu voz',
   'Graba tu voz con el micrófono del ordenador o del móvil y descárgala en MP3, sin instalar nada y sin límite de tiempo. Gratis.',
   'Graba con el micrófono y descarga en MP3.', 'Para una nota de voz larga, practicar una presentación o un examen oral, o grabar una idea rápida.',
   modo='voz', tipo='grabar', grabar='voz',
   pasos=[('Pulsa «Grabar»', 'Y acepta el permiso del micrófono.'), ('Habla', 'Verás el tiempo de grabación.'), ('Para y descarga', 'En MP3 o en el formato original.')],
   faq=[('¿Se envía mi voz a algún sitio?', 'No. La grabación se guarda en tu dispositivo y nadie más la escucha.')]),
]

def MED(slug, mag, de, a, nav, titulo, h1, desc, corta):
    return T(slug, 'med', de, a, nav, 'medidas.js', titulo, h1, desc, corta, 'Escribe en cualquiera de las dos casillas: el resultado sale al momento, en los dos sentidos.', tipo='medida', mag=mag,
             pasos=[('Escribe la cantidad', 'Con coma o punto para los decimales.'), ('Elige las unidades', 'Con ⇄ las intercambias de un toque.'), ('Copia o comparte', 'El enlace guarda la conversión: quien lo abra verá la misma.')],
             faq=[('¿Es exacto?', 'Sí. Se usan los factores oficiales y se muestran hasta 10 cifras significativas.'), ('¿Se guardan mis conversiones?', 'Las últimas y tus favoritas se guardan solo en este navegador. No se envían a ningún sitio.')])


MED_NUEVAS = [
 MED('convertir-angulos', 'angulo', '°', 'rad', 'Ángulos', 'Convertir ángulos: grados a radianes y al revés', 'Conversor de ángulos', 'Convierte grados, radianes, gradianes, vueltas y minutos y segundos de arco al instante.', 'Grados, radianes, gradianes…'),
 MED('convertir-frecuencia', 'frecuencia', 'MHz', 'Hz', 'Frecuencia', 'Convertir frecuencia: Hz, kHz, MHz, GHz y rpm', 'Conversor de frecuencia', 'Convierte hercios, kilohercios, megahercios, gigahercios y revoluciones por minuto.', 'Hz, MHz, GHz y rpm.'),
 MED('convertir-fuerza', 'fuerza', 'kgf', 'N', 'Fuerza', 'Convertir fuerza: newtons, kilogramos fuerza y libras fuerza', 'Conversor de fuerza', 'Convierte newtons, kilonewtons, kilogramos fuerza, libras fuerza y dinas.', 'Newtons, kgf, libras fuerza…'),
 MED('convertir-par', 'par', 'N·m', 'lb·ft', 'Par de apriete', 'Convertir par de apriete: N·m a lb·ft y kgf·m', 'Conversor de par de apriete', 'Convierte newton metro, kilogramo fuerza metro y libras pie o pulgada: el par de apriete de tornillos, ruedas y motores.', 'N·m, lb·ft, kgf·m.'),
 MED('convertir-caudal', 'caudal', 'L/min', 'm³/h', 'Caudal', 'Convertir caudal: litros por minuto, m³/h y galones por minuto', 'Conversor de caudal', 'Convierte litros por segundo, por minuto y por hora, metros cúbicos por hora y galones por minuto.', 'L/min, m³/h, galones…'),
 MED('convertir-velocidad-internet', 'transferencia', 'Mbps', 'MB/s', 'Velocidad de internet', 'Convertir Mbps a MB/s: velocidad de internet y descargas', 'Conversor de velocidad de internet', 'Convierte megabits por segundo (lo que contratas) en megabytes por segundo (lo que ves al descargar), y kbps, Gbps, KB/s y GB/s.', 'Mbps a MB/s y más.'),
 MED('convertir-consumo', 'consumo', 'L/100', 'mpg', 'Consumo de combustible', 'Convertir consumo: litros a los 100 km, km/l y millas por galón', 'Conversor de consumo de combustible', 'Convierte litros a los 100 km, kilómetros por litro y millas por galón de EE. UU. y del Reino Unido.', 'L/100 km, km/l y mpg.'),
 T('convertir-zona-horaria', 'med', 'Hora', 'Hora', 'Zonas horarias', 'dia.js', 'Convertir hora entre países: diferencia horaria con España, América y el mundo', 'Qué hora es en cada país',
   'Mira la hora en varias ciudades a la vez y convierte una hora concreta (una reunión, un partido, una clase) entre España, Latinoamérica, EE. UU. y el resto del mundo, con el cambio de horario incluido.',
   'La hora en cada país, con su diferencia.', 'Para quedar con alguien de otro país, saber a qué hora es un partido o una clase en directo, o llamar sin despertar a nadie.',
   modo='horas', tipo='libre', html='<div class="zona"><div class="opciones"><label>Fecha y hora<input type="datetime-local" id="cuando"></label><label>En<select id="origen"></select></label><button class="boton sec" id="ahora" type="button">Ahora</button></div><ul class="horas" id="zonas"></ul><div class="opciones"><label>Añadir ciudad<select id="nueva"></select></label><button class="boton sec" id="anadir" type="button">Añadir</button></div><p class="estado" id="estado" role="status"></p></div>',
   pasos=[('Elige fecha y hora', 'O deja «Ahora» para ver la hora actual.'), ('Mira cada ciudad', 'Con la diferencia en horas y si es de noche allí.'), ('Añade las tuyas', 'Se guardan en este navegador para la próxima vez.')],
   faq=[('¿Tiene en cuenta el cambio de hora?', 'Sí: usa las reglas oficiales de cada país, también el horario de verano en la fecha que elijas.')]),
 T('conversor-de-tallas', 'med', 'EU', 'US', 'Tallas de ropa y calzado', 'dia.js', 'Equivalencia de tallas: ropa y calzado de Europa, EE. UU., Reino Unido y México', 'Equivalencia de tallas',
   'Tablas de equivalencia de tallas de calzado, ropa de mujer, ropa de hombre y vaqueros entre España y Europa, EE. UU., Reino Unido, Italia y México. Escribe tu talla y se marca.',
   'Calzado, ropa y vaqueros entre países.', 'Para comprar en una tienda de otro país sin equivocarte de talla.',
   modo='tallas', tipo='libre', html='<div class="zona"><div class="opciones"><label>Qué buscas<select id="tipoTalla"><option value="calzado">Calzado</option><option value="mujer">Ropa de mujer</option><option value="hombre">Ropa de hombre (camisas y chaquetas)</option><option value="vaqueros">Vaqueros y pantalones</option></select></label><label>Tu talla<input type="text" id="buscarTalla" placeholder="Por ejemplo 38 o M" autocomplete="off"></label></div><div class="tabla-scroll"><table class="tabla tallas" id="tablaTallas"></table></div><p class="estado" id="estado" role="status"></p></div>',
   pasos=[('Elige qué buscas', 'Calzado, ropa de mujer, de hombre o vaqueros.'), ('Escribe tu talla', 'En el sistema que conozcas.'), ('Mira la equivalencia', 'Se marca la fila con todas las demás.')],
   faq=[('¿Es exacto?', 'Son las equivalencias habituales, pero cada marca puede variar media talla. Si la tienda tiene su propia tabla, mírala también; en calzado, lo más fiable es medir el pie en centímetros.')]),
 T('tazas-a-gramos', 'med', 'Taza', 'g', 'Cocina: tazas a gramos', 'dia.js', 'Convertir tazas a gramos: harina, azúcar, mantequilla y más', 'Tazas a gramos para recetas',
   'Convierte tazas, cucharadas y cucharaditas a gramos y mililitros según el ingrediente (harina, azúcar, mantequilla, arroz, leche…), para seguir recetas americanas o de internet.',
   'Tazas y cucharadas a gramos, por ingrediente.', 'Una taza de harina no pesa lo mismo que una de azúcar: aquí lo tienes según lo que vas a medir.',
   modo='cocina', tipo='libre', html='<div class="zona"><div class="conv"><label>Cantidad<input type="text" id="cantidad" value="1" inputmode="decimal"></label><label>Medida<select id="unidad"></select></label><label>Ingrediente<select id="ingrediente"></select></label></div><div class="contadores" id="resCocina"></div><p class="estado" id="estado" role="status"></p></div>',
   pasos=[('Escribe la cantidad', 'Admite fracciones como 3/4.'), ('Elige medida e ingrediente', 'Tazas, cucharadas, gramos u onzas.'), ('Mira el resultado', 'En gramos, mililitros, tazas y cucharadas.')],
   faq=[('¿Qué taza se usa?', 'La taza de cocina estadounidense (236,6 ml), la de casi todas las recetas de internet. Los pesos son aproximados: dependen de cuánto se apriete el ingrediente.')]),
 T('numeros-romanos', 'med', '2026', 'MMXXVI', 'Números romanos', 'dia.js', 'Convertir números romanos: de romano a número y al revés', 'Conversor de números romanos',
   'Pasa números a números romanos y números romanos a números, del 1 al 3999, al momento. Comprueba también si un número romano está bien escrito.',
   'De número a romano y al revés.', 'Para fechas en lápidas y monumentos, capítulos, siglos, tatuajes o deberes del colegio.',
   modo='romanos', tipo='libre', html='<div class="zona"><div class="conv"><label>Número<input type="text" id="arabigo" inputmode="numeric"></label><label>Romano<input type="text" id="romano" autocapitalize="characters"></label></div><p class="estado salida" id="estado" role="status"></p></div>',
   pasos=[('Escribe un número', 'O un número romano en la otra casilla.'), ('Mira el resultado', 'Al momento.'), ('Cópialo', 'Del 1 al 3999.')], faq=[]),
 T('binario-decimal-hexadecimal', 'med', 'Bin', 'Hex', 'Binario y hexadecimal', 'dia.js', 'Convertir binario, decimal, hexadecimal y octal', 'Conversor de bases numéricas',
   'Convierte números entre binario, octal, decimal y hexadecimal al momento, también números muy grandes.', 'Binario, decimal, hex y octal.', 'Para clases de informática, programación, redes o electrónica.',
   modo='bases', tipo='libre', html='<div class="zona"><div class="conv bases"><label>Decimal<input type="text" id="dec" inputmode="numeric" autocomplete="off"></label><label>Binario<input type="text" id="bin" inputmode="numeric" autocomplete="off"></label><label>Hexadecimal<input type="text" id="hex" autocomplete="off"></label><label>Octal<input type="text" id="oct" inputmode="numeric" autocomplete="off"></label></div><p class="estado" id="estado" role="status"></p></div>',
   pasos=[('Escribe en cualquier casilla', 'Decimal, binario, hexadecimal u octal.'), ('Se convierten las demás', 'Al momento, sin límite de tamaño.'), ('Copia el que necesites', '')], faq=[]),
]

TXT_NUEVAS = [
 T('comparar-textos', 'txt', 'Texto', 'Cambios', 'Comparar textos', 'texto2.js', 'Comparar dos textos online: ve las diferencias palabra a palabra', 'Compara dos textos', 'Pega dos versiones de un texto y ve al momento qué palabras se añadieron y cuáles se quitaron.', 'Diferencias palabra a palabra.', 'Para revisar las correcciones de un trabajo, un contrato o un correo antes de enviarlo.', modo='comparar', tipo='libre', html='<div class="zona"><div class="dos-textos"><label class="area">Texto original<textarea id="textoA" rows="8"></textarea></label><label class="area">Texto nuevo<textarea id="textoB" rows="8"></textarea></label></div><div class="dif" id="difTexto"></div><p class="estado" id="estado" role="status"></p></div>', pasos=[('Pega el original', 'A la izquierda.'), ('Pega el nuevo', 'A la derecha.'), ('Mira los cambios', 'En verde lo añadido y en rojo tachado lo quitado.')], faq=[]),
 T('ordenar-lineas', 'txt', 'Líneas', 'A-Z', 'Ordenar y quitar duplicados', 'texto2.js', 'Ordenar líneas y quitar duplicados online', 'Ordena líneas y quita las repetidas', 'Ordena listas alfabéticamente o al azar, quita líneas repetidas y vacías, y numéralas.', 'Ordena listas y quita repetidos.', 'Listas de nombres, correos, productos o palabras: ordénalas y límpialas en un momento.', modo='lineas', tipo='libre', html='<div class="zona"><label class="area">Tu texto<textarea id="texto" rows="8" placeholder="Escribe o pega aquí tu texto"></textarea></label><div class="opciones"><label>Orden<select id="orden"><option value="no">Sin cambiar</option><option value="az" selected>A a Z</option><option value="za">Z a A</option><option value="largo">Por longitud</option><option value="invertir">Invertir</option><option value="azar">Al azar</option></select></label><label style="flex-direction:row;align-items:center;gap:8px"><input type="checkbox" id="duplicadas" checked> Quitar repetidas</label><label style="flex-direction:row;align-items:center;gap:8px"><input type="checkbox" id="mayus"> Distinguir mayúsculas</label><label style="flex-direction:row;align-items:center;gap:8px"><input type="checkbox" id="vacias" checked> Quitar vacías</label><label style="flex-direction:row;align-items:center;gap:8px"><input type="checkbox" id="recortar" checked> Quitar espacios</label><label style="flex-direction:row;align-items:center;gap:8px"><input type="checkbox" id="numerar"> Numerar</label></div><label class="area">Resultado<textarea id="salida" rows="8" readonly></textarea></label><div class="acciones"><button class="boton" id="copiarSalida" type="button">Copiar resultado</button><button class="boton sec" id="bajarSalida" type="button">Descargar</button></div><p class="estado" id="estado" role="status"></p></div>', pasos=[('Pega la lista', 'Una cosa por línea.'), ('Elige qué hacer', 'Ordenar, quitar repetidas o numerar.'), ('Copia', 'O descárgala.')], faq=[]),
 T('buscar-y-reemplazar', 'txt', 'Texto', 'Texto', 'Buscar y reemplazar', 'texto2.js', 'Buscar y reemplazar texto online', 'Busca y reemplaza en un texto', 'Cambia una palabra o una frase por otra en todo un texto de una vez, con opción de palabra completa, mayúsculas y expresiones regulares.', 'Cambia una palabra en todo el texto.', 'Para cambiar un nombre en todo un documento, corregir un error repetido o preparar datos.', modo='reemplazar', tipo='libre', html='<div class="zona"><label class="area">Tu texto<textarea id="texto" rows="8" placeholder="Escribe o pega aquí tu texto"></textarea></label><div class="opciones"><label>Buscar<input type="text" id="buscar2"></label><label>Cambiar por<input type="text" id="reemplazo"></label><label style="flex-direction:row;align-items:center;gap:8px"><input type="checkbox" id="palabra"> Solo palabras completas</label><label style="flex-direction:row;align-items:center;gap:8px"><input type="checkbox" id="mayus"> Distinguir mayúsculas</label><label style="flex-direction:row;align-items:center;gap:8px"><input type="checkbox" id="regex"> Expresión regular</label></div><label class="area">Resultado<textarea id="salida" rows="8" readonly></textarea></label><div class="acciones"><button class="boton" id="copiarSalida" type="button">Copiar resultado</button><button class="boton sec" id="bajarSalida" type="button">Descargar</button></div><p class="estado" id="estado" role="status"></p></div>', pasos=[('Pega el texto', ''), ('Escribe qué cambiar', 'Y por qué.'), ('Copia el resultado', 'Verás cuántos cambios se hicieron.')], faq=[]),
 T('limpiar-texto', 'txt', 'Texto', 'Limpio', 'Limpiar texto', 'texto2.js', 'Limpiar texto: quitar saltos de línea, espacios dobles y formato', 'Limpia un texto copiado', 'Quita los saltos de línea de un texto copiado de un PDF, los espacios dobles, los emojis, las etiquetas HTML y los caracteres invisibles.', 'Saltos de línea, espacios y formato.', 'El texto copiado de un PDF llega cortado en líneas: aquí lo dejas como un párrafo normal.', modo='limpiar', tipo='libre', html='<div class="zona"><label class="area">Tu texto<textarea id="texto" rows="8" placeholder="Escribe o pega aquí tu texto"></textarea></label><div class="opciones"><label style="flex-direction:row;align-items:center;gap:8px"><input type="checkbox" id="saltos" checked> Unir líneas cortadas (texto de PDF)</label><label style="flex-direction:row;align-items:center;gap:8px"><input type="checkbox" id="parrafos" checked> Quitar párrafos vacíos de más</label><label style="flex-direction:row;align-items:center;gap:8px"><input type="checkbox" id="espacios" checked> Quitar espacios dobles</label><label style="flex-direction:row;align-items:center;gap:8px"><input type="checkbox" id="comillas"> Comillas y guiones normales</label><label style="flex-direction:row;align-items:center;gap:8px"><input type="checkbox" id="emojis"> Quitar emojis</label><label style="flex-direction:row;align-items:center;gap:8px"><input type="checkbox" id="html"> Quitar etiquetas HTML</label><label style="flex-direction:row;align-items:center;gap:8px"><input type="checkbox" id="invisibles" checked> Quitar caracteres invisibles</label></div><label class="area">Resultado<textarea id="salida" rows="8" readonly></textarea></label><div class="acciones"><button class="boton" id="copiarSalida" type="button">Copiar resultado</button><button class="boton sec" id="bajarSalida" type="button">Descargar</button></div><p class="estado" id="estado" role="status"></p></div>', pasos=[('Pega el texto', 'Copiado de un PDF, una web o un correo.'), ('Elige qué limpiar', ''), ('Copia', 'Listo para pegar donde quieras.')], faq=[]),
 T('letras-bonitas', 'txt', 'Abc', '𝓐𝓫𝓬', 'Letras bonitas', 'texto2.js', 'Letras bonitas para copiar y pegar en Instagram, TikTok y WhatsApp', 'Letras bonitas para copiar y pegar', 'Escribe tu texto y cópialo en negrita, cursiva, manuscrita, gótica, tachado y más estilos que funcionan en Instagram, TikTok, WhatsApp y X.', 'Negrita, cursiva, gótica y más.', 'Para tu biografía de Instagram o TikTok, tu nombre en un juego o un mensaje con estilo.', modo='bonitas', tipo='libre', html='<div class="zona"><label class="area">Tu texto<input type="text" id="texto" value="Conversor AURZANE" style="font-size:18px;padding:12px"></label><div class="estilos" id="estilos"></div><p class="estado" id="estado" role="status"></p></div>', pasos=[('Escribe', 'Tu nombre o tu frase.'), ('Elige un estilo', 'Pulsa para copiarlo.'), ('Pega', 'En tu red social.')], faq=[('¿Por qué no salen las tildes?', 'Estos estilos son símbolos matemáticos de Unicode y no existen con tilde; las letras acentuadas se quedan normales.')]),
 T('generador-lorem-ipsum', 'txt', 'Lorem', 'Texto', 'Lorem ipsum', 'texto2.js', 'Generador de lorem ipsum: texto de relleno', 'Genera texto de relleno (lorem ipsum)', 'Genera párrafos, frases o palabras de lorem ipsum para maquetas, diseños y pruebas.', 'Texto de relleno para diseños.', 'Para rellenar una maqueta, una plantilla o una web mientras llega el texto de verdad.', modo='lorem', tipo='libre', html='<div class="zona"><div class="opciones"><label>Cantidad<input type="number" id="cuantos" value="3" min="1" max="200"></label><label>De<select id="unidadLorem"><option value="parrafos">Párrafos</option><option value="frases">Frases</option><option value="palabras">Palabras</option></select></label><label style="flex-direction:row;align-items:center;gap:8px"><input type="checkbox" id="empezar" checked> Empezar por «Lorem ipsum…»</label><button class="boton sec" id="generar" type="button">Generar</button></div><label class="area">Resultado<textarea id="salida" rows="8" readonly></textarea></label><div class="acciones"><button class="boton" id="copiarSalida" type="button">Copiar resultado</button><button class="boton sec" id="bajarSalida" type="button">Descargar</button></div><p class="estado" id="estado" role="status"></p></div>', pasos=[('Elige cuánto', ''), ('Genera', ''), ('Copia', '')], faq=[]),
 T('texto-a-voz', 'txt', 'Texto', 'Voz', 'Texto a voz', 'texto2.js', 'Texto a voz online gratis: escucha cualquier texto en español', 'Escucha un texto en voz alta', 'Pega un texto y escúchalo leído en voz alta con las voces de tu dispositivo, en español y otros idiomas, eligiendo velocidad y tono.', 'Escucha cualquier texto.', 'Para repasar apuntes escuchando, revisar un escrito o descansar la vista.', modo='voz', tipo='libre', html='<div class="zona"><label class="area">Tu texto<textarea id="texto" rows="8" placeholder="Escribe o pega aquí tu texto"></textarea></label><div class="opciones"><label>Voz<select id="voz"></select></label><label>Velocidad<input type="range" id="velocidad" min="0.5" max="2" step="0.1" value="1"></label><label>Tono<input type="range" id="tono" min="0.5" max="1.5" step="0.1" value="1"></label></div><div class="acciones"><button class="boton" id="hablar" type="button">▶ Escuchar</button><button class="boton sec" id="pausa" type="button">Pausa</button><button class="boton sec" id="parar" type="button">Parar</button></div><p class="estado" id="estado" role="status"></p></div>', pasos=[('Pega el texto', ''), ('Elige la voz', 'Las de tu móvil u ordenador.'), ('Escucha', 'Pausa cuando quieras.')], faq=[('¿Puedo descargar el audio?', 'Los navegadores no permiten guardar estas voces como archivo. Si necesitas el audio, usa «Grabar pantalla» con sonido mientras se lee.')]),
 T('dictado-voz-a-texto', 'txt', 'Voz', 'Texto', 'Dictado (voz a texto)', 'texto2.js', 'Dictado por voz online: habla y se escribe solo', 'Dicta y se escribe solo', 'Habla con el micrófono y el texto se escribe solo, en español, inglés y otros idiomas, listo para copiar.', 'Habla y se escribe solo.', 'Para escribir un correo, un trabajo o unas notas sin teclear.', modo='dictado', tipo='libre', html='<div class="zona"><div class="opciones"><label>Idioma<select id="idiomaDictado"><option value="es-ES">Español (España)</option><option value="es-MX">Español (México)</option><option value="es-US">Español (Latinoamérica)</option><option value="en-US">Inglés</option><option value="pt-BR">Portugués</option><option value="fr-FR">Francés</option></select></label></div><div class="grabadora"><button class="boton grande" id="dictar" type="button">● Empezar a dictar</button></div><label class="area">Resultado<textarea id="salida" rows="8"></textarea></label><div class="acciones"><button class="boton" id="copiarSalida" type="button">Copiar resultado</button><button class="boton sec" id="bajarSalida" type="button">Descargar</button></div><p class="estado" id="estado" role="status"></p></div>', pasos=[('Elige el idioma', ''), ('Pulsa y habla', 'Di «punto» o «coma» para la puntuación.'), ('Corrige y copia', '')], faq=[('¿Mi voz sale de mi dispositivo?', 'Sí: el dictado lo hace el servicio de reconocimiento de voz de tu navegador (Google en Chrome, Apple en Safari), igual que el micrófono del teclado del móvil. Es la única herramienta de esta web que no funciona solo en tu dispositivo.')]),
 T('generador-codigo-qr', 'txt', 'Enlace', 'QR', 'Crear código QR', 'texto2.js', 'Generador de códigos QR gratis: enlace, wifi, WhatsApp, sin caducidad', 'Crea un código QR', 'Crea códigos QR gratis y para siempre: de un enlace, un texto, tu wifi, tu WhatsApp, un teléfono o un correo, con tus colores, en PNG o SVG para imprimir.', 'Enlace, wifi o WhatsApp, sin caducidad.', 'Para la carta de un bar, un cartel, tu tarjeta de visita o la wifi de casa. No caducan nunca porque no pasan por ningún servidor.', modo='qr', tipo='libre', html='<div class="zona qrzona"><div><div class="opciones"><label>Tipo<select id="tipoQr"><option value="texto">Enlace o texto</option><option value="wifi">Wifi</option><option value="whatsapp">WhatsApp</option><option value="tel">Teléfono</option><option value="email">Correo</option></select></label></div><label class="area" id="qrTextoL">Enlace o texto<input type="text" id="qrTexto" value="https://conversoraurzane.com/"></label><div class="opciones" id="qrWifi" hidden><label>Nombre de la red<input type="text" id="qrRed"></label><label>Contraseña<input type="text" id="qrClave" autocomplete="off"></label><label>Seguridad<select id="qrSeg"><option value="WPA">WPA/WPA2</option><option value="WEP">WEP</option><option value="nopass">Sin contraseña</option></select></label></div><div class="opciones"><label>Color<input type="color" id="colorQr" value="#0F241D"></label><label>Fondo<input type="color" id="fondoQr" value="#ffffff"></label><label>Tamaño<select id="tamQr"><option value="400">Pequeño</option><option value="800" selected>Mediano</option><option value="1600">Grande (imprenta)</option></select></label><label>Corrección<select id="nivel"><option value="M">Normal</option><option value="Q">Alta</option><option value="H">Máxima</option><option value="L">Baja</option></select></label></div><div class="acciones"><button class="boton" id="bajarPng" type="button">Descargar PNG</button><button class="boton sec" id="bajarSvg" type="button">Descargar SVG</button></div><p class="estado" id="estado" role="status"></p></div><canvas id="qrLienzo" class="qrlienzo" aria-label="Código QR"></canvas></div>', pasos=[('Elige el tipo', 'Enlace, wifi, WhatsApp…'), ('Escribe el contenido', 'Y elige colores.'), ('Descarga', 'PNG para pantalla, SVG para imprimir.')], faq=[('¿Caduca?', 'No. Muchas webs hacen códigos que pasan por sus servidores y dejan de funcionar si no pagas. Estos llevan el contenido dentro y funcionan para siempre.')]),
 T('leer-codigo-qr', 'txt', 'QR', 'Texto', 'Leer código QR', 'texto2.js', 'Leer código QR desde una imagen o con la cámara', 'Lee un código QR', 'Lee un código QR desde una foto o una captura de pantalla, o con la cámara, y ve qué contiene antes de abrirlo.', 'Desde una foto o con la cámara.', 'Para leer un QR que te enviaron en una captura, o comprobar a dónde lleva antes de abrirlo.', modo='leerqr', tipo='libre', html='<div class="zona"><div class="soltar" id="soltar" role="button" tabindex="0" aria-label="Suelta una imagen con un QR o pulsa para elegir"><b>Suelta aquí la imagen con el QR</b><small>o pulsa para elegir · también capturas de pantalla</small></div><input type="file" id="archivo" accept="image/*" hidden><div class="acciones"><button class="boton sec" id="camaraBtn" type="button">Usar la cámara</button></div><video id="camaraQr" class="camaraqr" playsinline muted hidden></video><div class="resultado" id="resultadoQr" hidden><p class="salida" id="textoQr"></p><div class="acciones"><button class="boton" id="copiarQr" type="button">Copiar</button><a class="boton sec" id="abrirQr" target="_blank" rel="noopener nofollow" hidden>Abrir enlace</a></div></div><p class="estado" id="estado" role="status"></p></div>', pasos=[('Sube la imagen', 'O usa la cámara.'), ('Mira el contenido', 'Antes de abrir nada.'), ('Copia o abre', '')], faq=[]),
 T('generador-de-contrasenas', 'txt', 'Clave', 'Segura', 'Generador de contraseñas', 'texto2.js', 'Generador de contraseñas seguras online', 'Crea una contraseña segura', 'Crea contraseñas seguras y aleatorias, o frases fáciles de recordar, en tu navegador: no se envían ni se guardan en ningún sitio.', 'Contraseñas seguras y frases.', 'Para una cuenta nueva o para cambiar una contraseña débil.', modo='contrasena', tipo='libre', html='<div class="zona"><div class="clave"><input type="text" id="clave" readonly aria-label="Contraseña"><span class="fuerza" id="fuerza"></span></div><div class="opciones"><label>Tipo<select id="tipoClave"><option value="azar">Aleatoria</option><option value="frase">Frase fácil de recordar</option></select></label><label>Longitud <b id="lonV">16</b><input type="range" id="longitud" min="8" max="64" value="16"></label><label style="flex-direction:row;align-items:center;gap:8px"><input type="checkbox" id="mayus" checked> Mayúsculas</label><label style="flex-direction:row;align-items:center;gap:8px"><input type="checkbox" id="nums" checked> Números</label><label style="flex-direction:row;align-items:center;gap:8px"><input type="checkbox" id="simb" checked> Símbolos</label></div><div class="acciones"><button class="boton" id="copiarClave" type="button">Copiar</button><button class="boton sec" id="otra" type="button">Otra</button></div><p class="estado" id="estado" role="status"></p></div>', pasos=[('Elige el tipo', 'Aleatoria o frase.'), ('Ajusta', 'Longitud y caracteres.'), ('Copia', 'Y guárdala en tu gestor de contraseñas.')], faq=[]),
 T('generador-hash', 'txt', 'Archivo', 'SHA-256', 'Hash y comprobar archivos', 'texto2.js', 'Calcular hash SHA-256, SHA-1 y MD5 de un archivo o texto', 'Calcula la huella (hash) de un archivo', 'Calcula el SHA-256, SHA-512, SHA-1 y MD5 de un archivo o de un texto, y compara con la huella oficial para saber si una descarga está entera y no se ha modificado.', 'SHA-256, MD5 y comprobar descargas.', 'Para comprobar que un programa o una ISO que has descargado es la original.', modo='hash', tipo='libre', html='<div class="zona"><div class="soltar" id="soltar" role="button" tabindex="0" aria-label="Suelta un archivo o pulsa para elegir"><b>Suelta aquí un archivo</b><small>o pulsa para elegir · de cualquier tipo</small></div><input type="file" id="archivo" hidden><label class="area">O escribe un texto<textarea id="texto" rows="3"></textarea></label><label class="area">Huella oficial para comparar (opcional)<input type="text" id="comparar" placeholder="Pega aquí el SHA-256 o MD5 que da la web oficial"></label><div class="hashes" id="hashes"></div><p class="estado" id="estado" role="status"></p></div>', pasos=[('Elige el archivo', 'O escribe un texto.'), ('Mira las huellas', 'SHA-256, SHA-512, SHA-1 y MD5.'), ('Compara', 'Pega la huella oficial y te dice si coincide.')], faq=[]),
 T('generador-uuid', 'txt', 'UUID', 'v4', 'Generador de UUID', 'texto2.js', 'Generador de UUID v4 online', 'Genera UUID', 'Genera identificadores únicos UUID versión 4, uno o hasta mil a la vez, con o sin guiones.', 'Identificadores únicos v4.', 'Para programación, bases de datos y pruebas.', modo='uuid', tipo='libre', html='<div class="zona"><div class="opciones"><label>Cuántos<input type="number" id="cuantos" value="5" min="1" max="1000"></label><label style="flex-direction:row;align-items:center;gap:8px"><input type="checkbox" id="guiones" checked> Con guiones</label><label style="flex-direction:row;align-items:center;gap:8px"><input type="checkbox" id="mayus"> En mayúsculas</label><button class="boton sec" id="generar" type="button">Generar</button></div><label class="area">Resultado<textarea id="salida" rows="8" readonly></textarea></label><div class="acciones"><button class="boton" id="copiarSalida" type="button">Copiar resultado</button><button class="boton sec" id="bajarSalida" type="button">Descargar</button></div><p class="estado" id="estado" role="status"></p></div>', pasos=[('Elige cuántos', ''), ('Genera', ''), ('Copia', '')], faq=[]),
 T('formatear-json', 'txt', 'JSON', 'JSON', 'Formatear JSON', 'texto2.js', 'Formatear y validar JSON online', 'Formatea y valida JSON', 'Ordena un JSON con sangría para leerlo, compáctalo en una línea, y comprueba si es válido y en qué línea está el error.', 'Ordenar, compactar y validar.', 'Para programación y para revisar respuestas de una API.', modo='json', tipo='libre', html='<div class="zona"><label class="area">Tu JSON<textarea id="texto" rows="8" placeholder="Escribe o pega aquí tu texto"></textarea></label><div class="opciones"><label>Sangría<select id="sangria"><option value="2">2 espacios</option><option value="4">4 espacios</option><option value="\t">Tabulador</option></select></label><button class="boton sec" id="formatear" type="button">Formatear</button><button class="boton sec" id="minificar" type="button">Compactar</button></div><label class="area">Resultado<textarea id="salida" rows="8" readonly></textarea></label><div class="acciones"><button class="boton" id="copiarSalida" type="button">Copiar resultado</button><button class="boton sec" id="bajarSalida" type="button">Descargar</button></div><p class="estado" id="estado" role="status"></p></div>', pasos=[('Pega el JSON', ''), ('Formatea o compacta', 'Y mira si es válido.'), ('Copia', '')], faq=[]),
 T('csv-a-json', 'txt', 'CSV', 'JSON', 'CSV y JSON', 'texto2.js', 'Convertir CSV a JSON y JSON a CSV online', 'Convierte CSV a JSON y al revés', 'Pasa tablas CSV (de Excel o Google Sheets) a JSON, y JSON a CSV listo para abrir en Excel.', 'Tablas CSV a JSON y al revés.', 'Para mover datos entre Excel y una web, una app o una base de datos.', modo='csvjson', tipo='libre', html='<div class="zona"><label class="area">Tu CSV o JSON<textarea id="texto" rows="8" placeholder="Escribe o pega aquí tu texto"></textarea></label><div class="opciones"><label>Separador<select id="sep"><option value="auto">Automático</option><option value=",">Coma</option><option value=";">Punto y coma</option><option value="\t">Tabulador</option></select></label><button class="boton sec" id="aJson" type="button">CSV a JSON</button><button class="boton sec" id="aCsv" type="button">JSON a CSV</button></div><label class="area">Resultado<textarea id="salida" rows="8" readonly></textarea></label><div class="acciones"><button class="boton" id="copiarSalida" type="button">Copiar resultado</button><button class="boton sec" id="bajarSalida" type="button">Descargar</button></div><p class="estado" id="estado" role="status"></p></div>', pasos=[('Pega los datos', 'CSV con títulos en la primera fila, o JSON.'), ('Convierte', ''), ('Descarga', '')], faq=[]),
 T('generador-slug', 'txt', 'Título', 'url', 'URL amigable (slug)', 'texto2.js', 'Crear URL amigable (slug) a partir de un título', 'Crea una URL amigable', 'Convierte títulos en direcciones web limpias, sin tildes, eñes ni espacios, para tu web o tu blog.', 'Títulos a direcciones web limpias.', 'Para las direcciones de las entradas de un blog o las páginas de una tienda.', modo='slug', tipo='libre', html='<div class="zona"><label class="area">Títulos (uno por línea)<textarea id="texto" rows="8" placeholder="Escribe o pega aquí tu texto"></textarea></label><div class="opciones"><label>Separador<select id="sepSlug"><option value="-">Guion (-)</option><option value="_">Guion bajo (_)</option></select></label><label style="flex-direction:row;align-items:center;gap:8px"><input type="checkbox" id="quitarCortas"> Quitar palabras cortas (de, la, el…)</label></div><label class="area">Resultado<textarea id="salida" rows="8" readonly></textarea></label><div class="acciones"><button class="boton" id="copiarSalida" type="button">Copiar resultado</button><button class="boton sec" id="bajarSalida" type="button">Descargar</button></div><p class="estado" id="estado" role="status"></p></div>', pasos=[('Escribe el título', ''), ('Elige opciones', ''), ('Copia', '')], faq=[]),
]

IA_NUEVAS = [
 T('transcribir-audio', 'ia', 'Audio', 'Texto', 'Transcribir audio y vídeo', 'ia.js', 'Transcribir audio a texto gratis con IA: notas de voz, clases y reuniones', 'Transcribe audio y vídeo a texto',
   'Pasa a texto notas de voz, clases, entrevistas, reuniones o vídeos con la IA Whisper, en español y casi 100 idiomas, sin subir el archivo y sin límite de minutos.',
   'Notas de voz, clases y reuniones a texto.', 'Whisper es uno de los mejores modelos de reconocimiento de voz que existen. Aquí funciona dentro de tu navegador: tu audio nunca sale de tu dispositivo.',
   modo='transcribir', acepta='audio/*,video/*,.mp3,.m4a,.wav,.ogg,.opus,.webm,.mp4,.mov', multiple=False, soltar='Suelta aquí tu audio o vídeo', tipos='MP3, M4A, WAV, OPUS, MP4, MOV…',
   opciones='<label>Idioma<select id="idioma"><option value="spanish">Español</option><option value="english">Inglés</option><option value="portuguese">Portugués</option><option value="french">Francés</option><option value="italian">Italiano</option><option value="german">Alemán</option><option value="auto">Detectar solo</option></select></label><label>Calidad<select id="calidad"><option value="tiny">Rápida (40 MB)</option><option value="base" selected>Equilibrada (80 MB)</option><option value="small">Máxima (250 MB)</option></select></label><label>Resultado<select id="tarea"><option value="transcribir">En su idioma</option><option value="traducir">Traducido al inglés</option></select></label>',
   extra='<div class="resultado-ia" hidden><label class="area">Texto<textarea id="salida" rows="10"></textarea></label></div>',
   botones='<button class="boton" id="copiarSalida" type="button">Copiar texto</button><button class="boton sec" id="bajarTxt" type="button">.txt</button><button class="boton sec" id="bajarSrt" type="button">Subtítulos .srt</button><button class="boton sec" id="bajarVtt" type="button">.vtt</button>',
   pasos=[('Elige el audio', 'Una nota de voz de WhatsApp, una clase grabada o un vídeo.'), ('Elige idioma y calidad', 'La primera vez se descarga el modelo y queda guardado.'), ('Copia o descarga', 'En texto o como subtítulos con tiempos.')],
   faq=[('¿Se sube mi audio?', 'No. El modelo de IA se descarga una vez a tu navegador y la transcripción se hace en tu dispositivo.'), ('¿Cuánto tarda?', 'Con un ordenador con tarjeta gráfica, mucho menos que la duración del audio. En móviles antiguos puede ir lento: usa la calidad «Rápida».'), ('¿Es exacta?', 'Muy buena con voz clara. Revisa nombres propios y palabras técnicas.')]),
 T('generar-subtitulos', 'ia', 'Vídeo', 'SRT', 'Crear subtítulos', 'ia.js', 'Generar subtítulos automáticos con IA gratis: SRT y VTT para tus vídeos', 'Crea subtítulos automáticos',
   'Crea subtítulos SRT o VTT con tiempos para tus vídeos de YouTube, TikTok, Reels o clases, con la IA Whisper, sin subir el vídeo.', 'Subtítulos SRT y VTT automáticos.', 'Los vídeos con subtítulos se ven más y se entienden sin sonido. Súbelos después a YouTube o a tu editor de vídeo.',
   modo='subtitulos', acepta='audio/*,video/*,.mp4,.mov,.webm,.mkv,.mp3,.m4a,.wav', multiple=False, soltar='Suelta aquí tu vídeo', tipos='MP4, MOV, WEBM o audio',
   opciones='<label>Idioma<select id="idioma"><option value="spanish">Español</option><option value="english">Inglés</option><option value="portuguese">Portugués</option><option value="french">Francés</option><option value="auto">Detectar solo</option></select></label><label>Calidad<select id="calidad"><option value="tiny">Rápida</option><option value="base" selected>Equilibrada</option><option value="small">Máxima</option></select></label>',
   extra='<div class="resultado-ia" hidden><label class="area">Subtítulos (puedes corregirlos aquí)<textarea id="salida" rows="12"></textarea></label></div>',
   botones='<button class="boton" id="bajarSrt" type="button">Descargar .srt</button><button class="boton sec" id="bajarVtt" type="button">.vtt</button><button class="boton sec" id="bajarTxt" type="button">Solo texto</button><button class="boton sec" id="copiarSalida" type="button">Copiar</button>',
   pasos=[('Elige el vídeo', 'De cualquier duración.'), ('La IA escucha', 'Y escribe cada frase con su tiempo.'), ('Descarga el .srt', 'Súbelo a YouTube, CapCut, Premiere o DaVinci.')], faq=[('¿Funciona en YouTube?', 'Sí: en YouTube Studio, Subtítulos, «Subir archivo» y elige el .srt.')]),
 T('traducir-documentos', 'ia', 'Texto', 'Idioma', 'Traducir texto y documentos', 'ia.js', 'Traducir documentos y textos con IA gratis: PDF, Word y texto', 'Traduce textos y documentos',
   'Traduce textos, PDF y documentos de Word entre español, inglés, francés, alemán, italiano y más, con IA que funciona en tu dispositivo.', 'PDF, Word o texto a otro idioma.', 'Para entender un documento en otro idioma, traducir un correo o preparar un texto para tu trabajo, sin enviar el documento a nadie.',
   modo='traducir', acepta='.pdf,.docx,.txt,application/pdf,text/plain', multiple=False, soltar='Suelta aquí un PDF, Word o .txt', tipos='o escribe el texto abajo',
   opciones='<label>De<select id="origen"><option value="auto">Detectar</option><option value="es">Español</option><option value="en">Inglés</option><option value="fr">Francés</option><option value="de">Alemán</option><option value="it">Italiano</option><option value="pt">Portugués</option></select></label><label>A<select id="destino"><option value="en">Inglés</option><option value="es" selected>Español</option><option value="fr">Francés</option><option value="de">Alemán</option><option value="it">Italiano</option><option value="pt">Portugués</option></select></label>',
   extra='<label class="area">Texto<textarea id="texto" rows="8" placeholder="Escribe, pega o suelta un documento arriba"></textarea></label><div class="resultado-ia" hidden><label class="area">Traducción<textarea id="salida" rows="10"></textarea></label></div>',
   botones='<button class="boton" id="traducir" type="button">Traducir</button><button class="boton sec" id="copiarSalida" type="button">Copiar traducción</button>',
   pasos=[('Escribe o carga', 'Texto, PDF o Word.'), ('Elige los idiomas', 'O deja que lo detecte.'), ('Copia la traducción', '')], faq=[('¿Qué IA usa?', 'Si tu navegador es Chrome actualizado, su traductor integrado, que funciona en tu dispositivo. Si no, el modelo abierto Opus-MT de la Universidad de Helsinki, también en tu dispositivo.')]),
 T('resumir-texto', 'ia', 'Texto', 'Resumen', 'Resumir texto y PDF', 'ia.js', 'Resumir textos y PDF con IA gratis: puntos clave en segundos', 'Resume un texto o un PDF',
   'Saca los puntos clave de un texto, un artículo, apuntes o un PDF en segundos, en el largo que quieras, sin subir el documento.', 'Los puntos clave en segundos.', 'Para estudiar, preparar una reunión o decidir si un documento largo merece la pena.',
   modo='resumir', acepta='.pdf,.docx,.txt,application/pdf,text/plain', multiple=False, soltar='Suelta aquí un PDF, Word o .txt', tipos='o pega el texto abajo',
   opciones='<label>Largo<select id="largo"><option value="short">Corto</option><option value="medium" selected>Medio</option><option value="long">Largo</option></select></label><label>Estilo<select id="tipoRes"><option value="key-points">Puntos clave</option><option value="tldr">En pocas líneas</option><option value="teaser">Introducción</option></select></label><label>Motor<select id="motorRes"><option value="auto">IA del navegador si la hay</option><option value="local">Frases clave del texto</option></select></label>',
   extra='<label class="area">Texto<textarea id="texto" rows="8" placeholder="Pega aquí el texto o suelta un documento arriba"></textarea></label><div class="resultado-ia" hidden><label class="area">Resumen<textarea id="salida" rows="8"></textarea></label></div>',
   botones='<button class="boton" id="resumir" type="button">Resumir</button><button class="boton sec" id="copiarSalida" type="button">Copiar resumen</button>',
   pasos=[('Pega o carga el texto', 'Al menos un par de párrafos.'), ('Elige largo y estilo', ''), ('Copia el resumen', '')], faq=[('¿Qué IA usa?', 'En Chrome actualizado para ordenador, la IA integrada de Google (Gemini Nano), que funciona en tu dispositivo. En otros navegadores, un sistema que elige las frases más importantes del propio texto.')]),
 T('ampliar-imagen', 'ia', 'Foto', '×4', 'Ampliar imagen con IA', 'ia.js', 'Ampliar y mejorar la resolución de una imagen con IA gratis', 'Amplía una imagen con IA',
   'Duplica o cuadruplica la resolución de una foto con IA (Swin2SR), recuperando detalle en vez de pixelarla. Gratis y sin subir la imagen.', 'Más resolución sin pixelar.', 'Para imprimir una foto pequeña, mejorar una imagen antigua o una captura de poca calidad.',
   modo='ampliar', acepta='image/*', multiple=False, soltar='Suelta aquí tu imagen', tipos='JPG, PNG o WEBP',
   opciones='<label>Aumento<select id="factor"><option value="2">× 2 (más fiel)</option><option value="4">× 4 (fotos reales)</option></select></label><label>Tamaño de entrada<select id="maxEntrada"><option value="512">Hasta 512 px (rápido)</option><option value="768" selected>Hasta 768 px</option><option value="1024">Hasta 1024 px (lento)</option></select></label>',
   extra='<div class="comparar-ia" id="comparar" hidden><figure><img id="antes" alt="Antes"><figcaption>Antes</figcaption></figure><figure><img id="despues" alt="Después"><figcaption>Con IA</figcaption></figure></div>',
   botones='<button class="boton" id="convertir" type="button" disabled>Ampliar con IA</button>',
   pasos=[('Elige la foto', 'Mejor pequeña: la IA trabaja en tu dispositivo.'), ('Elige el aumento', '× 2 o × 4.'), ('Descarga', 'En PNG, con el antes y el después.')], faq=[('¿Funciona en el móvil?', 'Sí, pero en móviles normales usa fotos de hasta 512 px. En un ordenador con tarjeta gráfica es mucho más rápido.')]),
]

HERR = [
 T('unir-pdf', 'pdf', 'PDF', 'PDF', 'Unir PDF', 'pdf-unir.js', 'Unir PDF gratis: junta varios PDF en uno sin subirlos', 'Une varios PDF en uno',
   'Junta dos o más archivos PDF en un solo documento, en el orden que elijas. Gratis, sin límite y sin subir tus archivos: todo pasa en tu navegador.',
   'Junta varios PDF en uno, en el orden que quieras.', 'Contratos, apuntes, facturas o escaneos sueltos: únelos en un único PDF y ordénalos antes de guardarlo.',
   acepta=PDF_ACEPTA, multiple=True, soltar='Suelta aquí tus PDF', tipos='Dos o más archivos PDF', opciones='',
   botones='<button class="boton" id="convertir" type="button" disabled>Unir PDF</button><button class="boton sec" id="limpiar" type="button">Empezar de nuevo</button>',
   pasos=[('Añade los PDF', 'Arrástralos o elígelos. Puedes añadir más en cualquier momento.'), ('Ordénalos', 'Con las flechas decides cuál va primero. Cada uno muestra cuántas páginas tiene.'), ('Descarga el PDF unido', 'Se guarda al momento como «unido.pdf», sin marcas de agua.')],
   faq=[('¿Hay límite de archivos o páginas?', 'No. El único límite es la memoria de tu dispositivo; en un ordenador normal se pueden unir cientos de páginas.'),
        ('¿Se suben mis PDF?', 'No. Se unen dentro de tu navegador, así que sirve también para documentos privados como contratos o nóminas.'),
        ('¿Se pierde calidad?', 'No. Las páginas se copian tal cual, con su texto, imágenes y enlaces.'),
        ('¿Puedo unir un PDF con contraseña?', 'Si el PDF pide contraseña para abrirse, primero hay que quitársela con el programa que lo creó.')]),
 T('dividir-pdf', 'pdf', 'PDF', 'Páginas', 'Dividir PDF', 'pdf-dividir.js', 'Dividir PDF gratis: separa páginas o extrae las que quieras', 'Divide un PDF',
   'Separa un PDF en páginas sueltas o extrae solo las páginas que necesitas (por ejemplo 1-3, 7). Gratis y sin subir el archivo.',
   'Separa páginas o extrae solo las que necesitas.', 'Saca una página de un documento largo, separa un escaneo en varios archivos o quédate solo con el capítulo que te interesa.',
   acepta=PDF_ACEPTA, multiple=False, soltar='Suelta aquí tu PDF', tipos='Un archivo PDF',
   opciones='<label>Cómo dividirlo<select id="modo"><option value="todas">Cada página en un PDF</option><option value="rangos">Un PDF por cada rango</option><option value="juntas" selected>Extraer páginas en un solo PDF</option></select></label>'
            '<label id="rangosL" style="flex:1 1 240px">Páginas<input type="text" id="rangos" value="1-3" placeholder="Por ejemplo 1-3, 5, 8-"></label>',
   botones='<button class="boton" id="convertir" type="button" disabled>Dividir PDF</button>',
   pasos=[('Elige el PDF', 'Al soltarlo verás cuántas páginas tiene.'), ('Di qué páginas', 'Escribe rangos como 1-3, 5 o 8- (de la 8 al final), o sepáralo entero página a página.'), ('Descarga', 'Un solo PDF, o varios juntos en un ZIP.')],
   faq=[('¿Cómo escribo las páginas?', 'Separa con comas: «1-3, 5, 9-12». Un guion sin número final, como «8-», significa de la 8 hasta la última.'),
        ('¿Qué diferencia hay entre los modos?', '«Extraer» junta las páginas elegidas en un único PDF. «Un PDF por cada rango» crea un archivo por cada grupo. «Cada página» separa el documento entero.'),
        ('¿Se modifica el original?', 'No. Tu archivo se queda como estaba; se crean copias nuevas.')]),
 T('comprimir-pdf', 'pdf', 'PDF', 'Menos MB', 'Comprimir PDF', 'pdf-comprimir.js', 'Comprimir PDF gratis: reduce el tamaño sin subir el archivo', 'Comprime un PDF',
   'Reduce el peso de un PDF para enviarlo por correo o subirlo a un formulario. Tres niveles, gratis y sin subir el archivo.',
   'Reduce el peso para enviarlo o subirlo a un formulario.', 'Muchos formularios y correos no aceptan archivos de más de 2, 5 o 10 MB. Aquí lo aligeras en segundos y ves cuánto has ahorrado.',
   acepta=PDF_ACEPTA, multiple=False, soltar='Suelta aquí tu PDF', tipos='Un archivo PDF',
   opciones='<label>Nivel<select id="nivel"><option value="ligera">Ligera (sin perder calidad)</option><option value="media" selected>Media (recomendada para escaneos)</option><option value="fuerte">Fuerte (el menor tamaño)</option></select></label>',
   botones='<button class="boton" id="convertir" type="button" disabled>Comprimir PDF</button>',
   pasos=[('Elige el PDF', 'Funciona mejor con escaneos y documentos con muchas fotos.'), ('Elige el nivel', 'Ligera no toca el contenido; media y fuerte rehacen cada página como imagen más ligera.'), ('Compara y descarga', 'Verás el tamaño antes y después. Si no se puede reducir, te lo diremos.')],
   faq=[('¿Qué nivel elijo?', 'Para escaneos y documentos con fotos, la media suele reducir mucho sin que se note. La fuerte deja el menor tamaño posible, con algo menos de nitidez.'),
        ('¿Se puede seguir copiando el texto?', 'Con el nivel ligero, sí. Con media y fuerte cada página pasa a ser una imagen, así que el texto ya no se puede seleccionar ni buscar.'),
        ('¿Por qué a veces no se reduce?', 'Si el PDF ya era solo texto y está bien hecho, apenas tiene de dónde quitar. En ese caso te avisamos y no descargamos un archivo más grande.')]),
 T('pdf-a-jpg', 'pdf', 'PDF', 'JPG', 'PDF a JPG', 'pdf-a-jpg.js', 'Convertir PDF a JPG gratis: cada página como imagen', 'Convierte PDF a JPG',
   'Convierte cada página de un PDF en una imagen JPG o PNG, con la resolución que elijas. Gratis y sin subir el archivo.',
   'Cada página de un PDF como imagen JPG o PNG.', 'Para publicar una página en redes, meterla en una presentación o enviarla por WhatsApp como foto.',
   acepta=PDF_ACEPTA, multiple=False, soltar='Suelta aquí tu PDF', tipos='Un archivo PDF', galeria=True,
   opciones='<label>Formato<select id="formato"><option value="image/jpeg">JPG</option><option value="image/png">PNG</option></select></label>'
            '<label>Resolución<select id="ppp"><option value="96">Pantalla (96 ppp)</option><option value="150" selected>Buena (150 ppp)</option><option value="300">Impresión (300 ppp)</option></select></label>',
   botones='<button class="boton" id="convertir" type="button" disabled>Convertir a imágenes</button>',
   pasos=[('Elige el PDF', 'De una página o de cien.'), ('Elige formato y resolución', '150 ppp vale para la pantalla; 300 ppp si vas a imprimir.'), ('Descarga', 'Todas las páginas en un ZIP, o pulsa una sola para bajarla.')],
   faq=[('¿JPG o PNG?', 'JPG ocupa menos y sirve para casi todo. PNG conserva mejor el texto fino y los gráficos, pero pesa más.'),
        ('¿Qué resolución necesito?', 'Para verla en pantalla o en el móvil, 96 o 150 ppp. Para imprimir con buena calidad, 300 ppp.')]),
 T('jpg-a-pdf', 'pdf', 'JPG', 'PDF', 'Imagen a PDF', 'pdf.js', 'Convertir JPG a PDF gratis y sin subir tus fotos', 'Convierte imágenes a PDF',
   'Une fotos JPG, PNG, WEBP o HEIC en un solo PDF, en el orden que quieras. Gratis, sin registro y sin subir tus archivos: todo pasa en tu navegador.',
   'Une fotos JPG, PNG, WEBP o HEIC en un solo PDF.', 'Junta una o muchas fotos en un PDF, ordénalas y elige el tamaño de página. Funciona con JPG, PNG, WEBP y fotos HEIC del iPhone.',
   acepta='image/*,.heic,.heif', multiple=True, soltar='Suelta aquí tus imágenes', tipos='JPG, PNG, WEBP o HEIC · tantas como quieras',
   opciones='<label>Tamaño de página<select id="tam"><option value="a4">A4</option><option value="carta">Carta</option><option value="ajustar">Igual que la imagen</option></select></label>'
            '<label>Margen<select id="margen"><option value="0">Sin margen</option><option value="20" selected>Pequeño</option><option value="48">Grande</option></select></label>',
   botones='<button class="boton" id="convertir" type="button" disabled>Crear PDF</button><button class="boton sec" id="limpiar" type="button">Empezar de nuevo</button>',
   pasos=[('Añade las imágenes', 'Arrástralas, pégalas o elígelas desde tu móvil u ordenador.'), ('Ordénalas', 'Con las flechas decides qué página va primero. Las fotos horizontales van en página horizontal.'), ('Descarga el PDF', 'Se guarda al momento. Sin marcas de agua y sin límite de páginas.')],
   faq=[('¿Mis fotos se suben a algún servidor?', 'No. El PDF se crea dentro de tu navegador. Por eso sirve también para documentos personales como el DNI, recibos o contratos.'),
        ('¿Puedo convertir fotos HEIC del iPhone a PDF?', 'Sí. Se abren primero en el navegador y luego se añaden al PDF como cualquier otra imagen.'),
        ('¿Pierden calidad las fotos?', 'Las JPG y PNG se meten en el PDF tal cual, sin volver a comprimirlas.')]),
 T('rotar-pdf', 'pdf', 'PDF', 'Girado', 'Rotar PDF', 'pdf-organizar.js', 'Rotar PDF gratis: gira una página o todas y guárdalo', 'Gira las páginas de un PDF',
   'Gira páginas de un PDF que se escaneó de lado o al revés, una a una o todas a la vez, y guarda el resultado. Gratis y sin subir el archivo.',
   'Gira las páginas que salieron de lado o al revés.', 'Los escaneos del móvil a veces salen torcidos. Gira solo las páginas que lo necesitan, viendo cada una en miniatura.',
   acepta=PDF_ACEPTA, multiple=False, soltar='Suelta aquí tu PDF', tipos='Un archivo PDF', galeria=True, opciones='',
   botones='<button class="boton" id="convertir" type="button" disabled>Guardar PDF</button><button class="boton sec" id="todas" type="button" disabled>Girar todas</button>',
   pasos=[('Abre el PDF', 'Verás todas las páginas en miniatura.'), ('Gira las que hagan falta', 'Con ↺ y ↻ en cada página, o «Girar todas» de golpe.'), ('Guarda', 'El giro queda guardado en el PDF y se verá igual en cualquier programa.')],
   faq=[('¿Se pierde calidad al girar?', 'No. Solo se cambia la orientación de la página; el contenido no se vuelve a comprimir.'),
        ('¿Puedo también quitar o reordenar páginas?', 'Sí, con los mismos botones de cada miniatura. También tienes la herramienta «Organizar PDF».')]),
 T('organizar-pdf', 'pdf', 'PDF', 'Orden', 'Organizar PDF', 'pdf-organizar.js', 'Ordenar y eliminar páginas de un PDF gratis', 'Ordena y elimina páginas de un PDF',
   'Cambia el orden de las páginas de un PDF, elimina las que sobran y gíralas, viendo cada una en miniatura. Gratis y sin subir el archivo.',
   'Cambia el orden de las páginas y elimina las que sobran.', 'Quita una página en blanco, pon la portada al principio o reordena un escaneo que salió desordenado.',
   acepta=PDF_ACEPTA, multiple=False, soltar='Suelta aquí tu PDF', tipos='Un archivo PDF', galeria=True, opciones='',
   botones='<button class="boton" id="convertir" type="button" disabled>Guardar PDF</button><button class="boton sec" id="todas" type="button" disabled>Girar todas</button>',
   pasos=[('Abre el PDF', 'Cada página aparece en miniatura con su número original.'), ('Organiza', '← y → para moverla, ✕ para eliminarla, ↺ ↻ para girarla.'), ('Guarda', 'Se crea un PDF nuevo con el orden que hayas dejado.')],
   faq=[('¿Puedo deshacer un cambio?', 'Mientras no guardes, tu PDF original no cambia. Si te equivocas, vuelve a soltar el archivo y empieza de nuevo.'),
        ('¿Mantiene los enlaces y el texto?', 'Sí. Las páginas se copian tal cual; solo cambia su orden.')]),
 T('heic-a-jpg', 'img', 'HEIC', 'JPG', 'HEIC a JPG', 'heic.js', 'Convertir HEIC a JPG gratis: fotos de iPhone sin subirlas', 'Convierte fotos HEIC a JPG',
   'Pasa las fotos HEIC del iPhone a JPG o PNG, una o cientos a la vez, y descárgalas en un ZIP. Gratis, sin registro y sin subir tus fotos.',
   'Pasa las fotos del iPhone a JPG o PNG, muchas a la vez.', 'Las fotos del iPhone se guardan en HEIC, un formato que muchos ordenadores y webs no abren. Aquí las pasas a JPG o PNG en segundos.',
   acepta='.heic,.heif,image/heic,image/heif', multiple=True, soltar='Suelta aquí tus fotos HEIC', tipos='Archivos .heic o .heif · tantas como quieras',
   opciones='<label>Formato<select id="formato"><option value="image/jpeg">JPG</option><option value="image/png">PNG</option></select></label>'
            '<label>Calidad <span id="calv">92 %</span><input type="range" id="calidad" min="50" max="100" value="92"></label>',
   botones='<button class="boton" id="todo" type="button" disabled>Descargar todas (ZIP)</button>',
   pasos=[('Elige tus fotos HEIC', 'Arrástralas o elígelas. Desde el iPhone, directamente desde Archivos.'), ('Se convierten solas', 'Cada foto se pasa a JPG o PNG nada más soltarla.'), ('Descárgalas', 'Una a una o todas juntas en un ZIP, con su mismo nombre.')],
   faq=[('¿Qué es un archivo HEIC?', 'Es el formato del iPhone y el iPad desde 2017. Ocupa la mitad que un JPG, pero Windows y muchas webs no lo abren.'),
        ('¿Cómo evito que el iPhone guarde en HEIC?', 'En Ajustes > Cámara > Formatos, elige «Más compatible».'),
        ('¿JPG o PNG?', 'JPG para fotos normales; PNG si necesitas la máxima calidad, aunque pesa mucho más.')]),
 T('comprimir-imagen', 'img', 'JPG', 'Menos KB', 'Comprimir imagen', 'img.js', 'Comprimir imágenes gratis: JPG, PNG y WEBP más ligeras', 'Comprime imágenes',
   'Reduce el peso de fotos JPG, PNG o WEBP para enviarlas o subirlas a una web, eligiendo calidad y tamaño máximo. Gratis y sin subir tus fotos.',
   'Fotos más ligeras para enviarlas o subirlas a una web.', 'Una foto del móvil puede pesar 5 MB. Con un poco menos de calidad, imperceptible, baja a unos cientos de KB.',
   modo='comprimir', acepta='image/*,.heic,.heif', multiple=True, soltar='Suelta aquí tus imágenes', tipos='JPG, PNG, WEBP o HEIC',
   opciones='<label>Formato<select id="formato"><option value="image/jpeg">JPG</option><option value="image/webp">WEBP (más ligero)</option><option value="igual">Igual que el original</option></select></label>'
            '<label>Calidad <span id="calv">75 %</span><input type="range" id="calidad" min="30" max="95" value="75"></label>'
            '<label>Lado máximo<select id="max"><option value="0">Sin cambiar</option><option value="2560">2560 px</option><option value="1920" selected>1920 px</option><option value="1280">1280 px</option></select></label>',
   botones='<button class="boton" id="convertir" type="button" disabled>Comprimir</button><button class="boton sec" id="limpiar" type="button">Empezar de nuevo</button>',
   pasos=[('Añade las fotos', 'Una o muchas, del móvil o del ordenador.'), ('Ajusta calidad y tamaño', 'Un 75 % y 1920 px es un buen equilibrio para web y correo.'), ('Descarga', 'Verás cuánto pesaban antes y después.')],
   faq=[('¿Se nota la pérdida de calidad?', 'Con calidad del 70 al 80 % y fotos normales, casi nunca a simple vista, y el archivo pesa entre 4 y 10 veces menos.'),
        ('¿Qué es WEBP?', 'Un formato moderno que pesa todavía menos que JPG con la misma calidad. Lo abren todos los navegadores actuales.')]),
 T('redimensionar-imagen', 'img', 'Foto', 'Tamaño', 'Cambiar tamaño', 'img.js', 'Cambiar el tamaño de una imagen gratis: píxeles o porcentaje', 'Cambia el tamaño de una imagen',
   'Redimensiona fotos a los píxeles exactos que pide una web o un formulario, o a un porcentaje, manteniendo la proporción. Gratis y sin subir tus fotos.',
   'A los píxeles exactos que pide una web o un formulario.', 'Para la foto de un currículum, un perfil o un formulario que pide, por ejemplo, 600 × 800 píxeles.',
   modo='redimensionar', acepta='image/*,.heic,.heif', multiple=True, soltar='Suelta aquí tus imágenes', tipos='JPG, PNG, WEBP o HEIC',
   opciones='<label>Cómo<select id="como"><option value="px">En píxeles</option><option value="porc">En porcentaje</option></select></label>'
            '<label id="pxL">Ancho (px)<input type="number" id="ancho" min="1" value="1200"></label><label id="altoL">Alto (px)<input type="number" id="alto" min="1" placeholder="automático"></label>'
            '<label id="porcL" hidden>Porcentaje<input type="number" id="porc" min="1" max="400" value="50"></label>'
            '<label>Formato<select id="formato"><option value="igual">Igual que el original</option><option value="image/jpeg">JPG</option><option value="image/png">PNG</option><option value="image/webp">WEBP</option></select></label>',
   botones='<button class="boton" id="convertir" type="button" disabled>Cambiar tamaño</button><button class="boton sec" id="limpiar" type="button">Empezar de nuevo</button>',
   pasos=[('Añade las fotos', 'Verás su tamaño actual en píxeles.'), ('Pon el tamaño', 'Solo el ancho para mantener la proporción, o ancho y alto exactos.'), ('Descarga', 'Cada foto lleva su nuevo tamaño en el nombre.')],
   faq=[('¿Cómo mantengo la proporción?', 'Rellena solo el ancho o solo el alto y deja el otro vacío: se calcula solo.'),
        ('¿Puedo agrandar una foto?', 'Sí, pero no gana detalle: se verá más grande y algo más borrosa.')]),
 T('convertir-imagen', 'img', 'PNG', 'JPG', 'Cambiar formato', 'img.js', 'Convertir imágenes PNG, JPG y WEBP gratis', 'Cambia el formato de una imagen',
   'Convierte imágenes entre JPG, PNG y WEBP (y fotos HEIC), una o muchas a la vez. Gratis y sin subir tus fotos.',
   'PNG a JPG, JPG a PNG, WEBP a JPG y más.', 'Cuando una web no acepta WEBP, un formulario pide JPG o necesitas un PNG con fondo transparente.',
   modo='convertir', acepta='image/*,.heic,.heif', multiple=True, soltar='Suelta aquí tus imágenes', tipos='JPG, PNG, WEBP o HEIC',
   opciones='<label>Convertir a<select id="formato"><option value="image/jpeg">JPG</option><option value="image/png">PNG</option><option value="image/webp">WEBP</option></select></label>'
            '<label>Calidad <span id="calv">92 %</span><input type="range" id="calidad" min="50" max="100" value="92"></label>',
   botones='<button class="boton" id="convertir" type="button" disabled>Convertir</button><button class="boton sec" id="limpiar" type="button">Empezar de nuevo</button>',
   pasos=[('Añade las imágenes', 'De cualquier formato que tu navegador abra.'), ('Elige el formato', 'JPG para fotos, PNG para gráficos y transparencias, WEBP para la web.'), ('Descarga', 'Una sola o todas en un ZIP.')],
   faq=[('¿Se mantiene la transparencia?', 'En PNG y WEBP, sí. JPG no admite transparencia, así que el fondo se pone blanco.'),
        ('¿Qué formato pesa menos?', 'WEBP, seguido de JPG. PNG es el que más pesa con fotos.')]),
 T('mp4-a-mp3', 'av', 'MP4', 'MP3', 'Vídeo a MP3', 'mp3.js', 'Convertir MP4 a MP3 gratis: saca el audio de un vídeo sin subirlo', 'Convierte vídeo a MP3',
   'Extrae el audio de un vídeo MP4, MOV o WEBM y guárdalo en MP3, en la calidad que elijas. Gratis, sin registro y sin subir el vídeo.',
   'Saca el audio de un vídeo MP4, MOV o WEBM.', 'Saca la música o la voz de cualquier vídeo de tu móvil u ordenador. Como no se sube, da igual lo que pese.',
   acepta='video/*,audio/*,.mp4,.mov,.m4a,.webm,.mkv', multiple=False, soltar='Suelta aquí tu vídeo', tipos='MP4, MOV, WEBM, M4A, WAV…',
   opciones='<label>Calidad<select id="calidad"><option value="128">128 kbps (voz)</option><option value="192" selected>192 kbps (recomendada)</option><option value="320">320 kbps (máxima)</option></select></label>'
            '<label>Canales<select id="canales"><option value="2">Estéreo</option><option value="1">Mono</option></select></label>', botones='',
   pasos=[('Elige el vídeo', 'Grabado con el móvil, una clase, una reunión o un videoclip propio.'), ('Se extrae el sonido', 'Tu navegador separa el audio y lo convierte a MP3.'), ('Escucha y descarga', 'Puedes oírlo antes de guardarlo.')],
   faq=[('¿Qué calidad elijo?', '192 kbps para música. Para una clase o una voz, 128 kbps suena bien y ocupa menos.'),
        ('¿Hay límite de duración?', 'Depende de la memoria: un ordenador convierte vídeos de una hora; en el móvil, mejor por debajo de 20 o 30 minutos.'),
        ('¿Puedo descargar el audio de YouTube?', 'No. Esta herramienta convierte vídeos que ya tienes. Descargar de YouTube va contra sus condiciones y, muchas veces, contra los derechos de autor.')]),
 T('numeros-a-letras', 'txt', '123', 'Letras', 'Números a letras', 'numeros.js', 'Convertir números a letras: cheques, facturas y pesos o euros', 'Convierte números a letras',
   'Escribe cualquier cantidad y obtén el número en letras en español, con euros, pesos o dólares y formato de cheque (00/100 M.N.). Gratis y al instante.',
   'Cantidades en letras con euros, pesos o dólares.', 'Para cheques, facturas, contratos o pagarés. Escribe la cantidad y la tienes en letras al momento.', campo=True,
   pasos=[('Escribe la cantidad', 'Con coma o punto para los decimales: 1250,75 o 1,250.75 dan lo mismo.'), ('Elige la moneda', 'Euros, pesos, dólares o soles. O sin moneda.'), ('Copia el resultado', 'En minúsculas, con mayúscula inicial o en mayúsculas, como piden muchos cheques.')],
   faq=[('¿Cómo se escribe una cantidad en un cheque en México?', 'El entero en letras, la moneda y los centavos sobre cien: «MIL DOSCIENTOS CINCUENTA PESOS 75/100 M.N.». Marca «Formato de cheque» y elige pesos mexicanos.'),
        ('¿Se dice «veintiún» o «veintiuno»?', 'Delante de un sustantivo masculino se acorta: «veintiún euros», «veintiún mil». Sola, es «veintiuno».'),
        ('¿Por qué «un millón de euros» lleva «de»?', 'Porque «millón» es un sustantivo: «un millón de euros». Si hay más cifras detrás, no: «un millón doscientos mil euros».'),
        ('¿Hasta qué número funciona?', 'Hasta 999 billones, con la escala del español: un billón es un millón de millones.')]),
]

PDF_EXTRA = [
 T('word-a-pdf', 'pdf', 'Word', 'PDF', 'Word a PDF', 'word-pdf.js', 'Convertir Word a PDF gratis y sin subir el documento', 'Convierte Word a PDF',
   'Convierte documentos de Word (.docx) a PDF en tu navegador, con títulos, negritas, listas, tablas e imágenes. Gratis, sin registro y sin subir el archivo.',
   'Tus .docx a PDF sin subirlos.', 'Para entregar un trabajo, enviar un currículum o un contrato en PDF. El documento no sale de tu dispositivo.',
   acepta='.docx,application/vnd.openxmlformats-officedocument.wordprocessingml.document', multiple=False, soltar='Suelta aquí tu documento de Word', tipos='Archivo .docx', opciones='', botones='',
   pasos=[('Elige el .docx', 'El documento de Word que quieres pasar a PDF.'), ('Se convierte solo', 'Nuestro motor lee el documento y dibuja cada página en tu navegador.'), ('Revisa y descarga', 'El PDF se descarga al momento, con el texto seleccionable.')],
   faq=[('¿Queda igual que en Word?', 'En documentos normales (títulos, párrafos, negritas, listas, tablas e imágenes), sí. Los diseños muy complejos, con cuadros flotantes, gráficos de Word o columnas, pueden salir simplificados.'),
        ('¿Y los archivos .doc antiguos?', 'Por ahora solo .docx. Abre el .doc en Word o en LibreOffice y guárdalo como .docx.'),
        ('¿Se sube mi documento?', 'No. Se convierte dentro de tu navegador, así que sirve para documentos privados.'),
        ('¿Por qué cambia un poco la letra?', 'Usamos fuentes estándar del PDF parecidas a las de tu documento (de palo seco, con serifa o monoespaciada), para que el archivo sea ligero y se vea igual en cualquier ordenador.')]),
 T('excel-a-pdf', 'pdf', 'Excel', 'PDF', 'Excel a PDF', 'excel-pdf.js', 'Convertir Excel a PDF gratis: XLSX y CSV sin subirlos', 'Convierte Excel a PDF',
   'Convierte hojas de Excel (.xlsx) o CSV en un PDF ordenado, con todas las hojas, cabecera repetida y la tabla ajustada al ancho. Gratis y sin subir el archivo.',
   'Hojas .xlsx o CSV a un PDF ordenado.', 'Para enviar una tabla, un presupuesto o un listado a alguien que no tiene Excel, o para imprimirlo bien.',
   acepta='.xlsx,.csv,text/csv,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet', multiple=False, soltar='Suelta aquí tu Excel', tipos='Archivo .xlsx o .csv',
   opciones='<label>Orientación<select id="orientacion"><option value="h" selected>Horizontal</option><option value="v">Vertical</option></select></label>'
            '<label style="flex-direction:row;align-items:center;gap:8px"><input type="checkbox" id="cabecera" checked> Primera fila como cabecera</label><label style="flex-direction:row;align-items:center;gap:8px"><input type="checkbox" id="malla" checked> Líneas de la tabla</label>',
   botones='<button class="boton" id="convertir" type="button" disabled>Crear PDF</button>',
   pasos=[('Elige el archivo', 'Un .xlsx de Excel, Google Sheets o LibreOffice, o un CSV.'), ('Elige cómo se ve', 'Horizontal para tablas anchas; la cabecera se repite en cada página.'), ('Descarga', 'Un PDF con todas las hojas visibles, una detrás de otra.')],
   faq=[('¿Se ven las fórmulas?', 'Se ve el resultado de cada fórmula, tal como lo guardó Excel la última vez.'),
        ('¿Y los colores y gráficos?', 'Por ahora se pasan los datos en una tabla limpia, sin los colores de las celdas ni los gráficos.'),
        ('¿Qué pasa si la tabla es muy ancha?', 'Se reduce para que quepa en el ancho de la página. Para tablas muy anchas, usa la orientación horizontal.')]),
 T('pdf-a-word', 'pdf', 'PDF', 'Word', 'PDF a Word', 'pdf-parrafos.js,pdf-word.js', 'Convertir PDF a Word gratis: pasa un PDF a .docx editable', 'Convierte PDF a Word',
   'Pasa un PDF a un documento de Word (.docx) editable, con sus párrafos, títulos y negritas. Gratis y sin subir el archivo.',
   'Un PDF a .docx para editar el texto.', 'Para corregir o reutilizar el texto de un PDF sin tener que copiarlo a mano.',
   acepta=PDF_ACEPTA, multiple=False, soltar='Suelta aquí tu PDF', tipos='Un archivo PDF con texto', opciones='', botones='',
   pasos=[('Elige el PDF', 'Uno que tenga texto (no un escaneo).'), ('Se reconstruye el texto', 'Se recuperan líneas, párrafos, títulos y negritas de cada página.'), ('Abre el .docx', 'En Word, Google Docs o LibreOffice, listo para editar.')],
   faq=[('¿Mantiene el diseño exacto?', 'No del todo: recupera el texto con sus párrafos, títulos y negritas, pero no las imágenes, columnas ni la posición exacta de cada cosa.'),
        ('¿Funciona con un escaneo?', 'No. Un escaneo es una foto y no tiene texto. Para eso hace falta reconocimiento de texto (OCR), que llegará más adelante.')]),
 T('marca-de-agua-pdf', 'pdf', 'PDF', 'Marca', 'Marca de agua', 'pdf-marcar.js', 'Poner marca de agua a un PDF gratis y sin subirlo', 'Pon una marca de agua en un PDF',
   'Añade un texto como CONFIDENCIAL, BORRADOR o tu nombre en todas las páginas de un PDF, en diagonal o en mosaico. Gratis y sin subir el archivo.',
   'CONFIDENCIAL, BORRADOR o tu nombre en todas las páginas.', 'Protege un documento antes de enviarlo: si alguien lo reenvía, se sabrá de dónde salió y para qué era.',
   modo='marca', acepta=PDF_ACEPTA, multiple=False, soltar='Suelta aquí tu PDF', tipos='Un archivo PDF',
   opciones='<label style="flex:1 1 220px">Texto<input type="text" id="texto" value="CONFIDENCIAL" maxlength="60"></label><label>Tamaño<select id="tam"><option value="36">Pequeño</option><option value="60" selected>Mediano</option><option value="90">Grande</option></select></label>'
            '<label>Color<input type="color" id="color" value="#B4361E" style="min-height:44px;width:60px;padding:4px"></label><label>Transparencia <span id="opv">25 %</span><input type="range" id="opacidad" min="8" max="80" value="25"></label>'
            '<label>Ángulo<select id="angulo"><option value="45" selected>Diagonal</option><option value="0">Horizontal</option><option value="-45">Diagonal inversa</option></select></label>'
            '<label style="flex-direction:row;align-items:center;gap:8px"><input type="checkbox" id="mosaico"> Repetir en mosaico</label><label style="flex-direction:row;align-items:center;gap:8px"><input type="checkbox" id="negrita" checked> Negrita</label>',
   botones='<button class="boton" id="convertir" type="button" disabled>Poner marca de agua</button>',
   pasos=[('Elige el PDF', 'Cualquier documento, de una página o de cien.'), ('Escribe la marca', 'Elige texto, color, tamaño y transparencia, en diagonal o repetida.'), ('Descarga', 'La marca aparece en todas las páginas.')],
   faq=[('¿Se puede quitar la marca después?', 'Con programas de edición de PDF, sí: es una capa de texto. Sirve para avisar y para saber de dónde salió una copia, no como protección absoluta.'),
        ('¿Admite tildes y la ñ?', 'Sí: CONFIDENCIAL, BORRADOR, COPIA PARA JOSÉ MUÑOZ… se escriben sin problema.')]),
 T('numerar-paginas-pdf', 'pdf', 'PDF', '1, 2, 3', 'Numerar páginas', 'pdf-marcar.js', 'Numerar páginas de un PDF gratis', 'Numera las páginas de un PDF',
   'Añade números de página a un PDF («1», «1 de 10» o «Página 1 de 10») abajo o arriba, a la izquierda, al centro o a la derecha. Gratis y sin subir el archivo.',
   'Añade «Página 1 de 10» abajo o arriba.', 'Para un trabajo de clase, un informe o un documento unido de varias partes que necesita numeración.',
   modo='numeros', acepta=PDF_ACEPTA, multiple=False, soltar='Suelta aquí tu PDF', tipos='Un archivo PDF',
   opciones='<label>Formato<select id="formato"><option value="n">1</option><option value="n-de">1 de 10</option><option value="pagina" selected>Página 1 de 10</option></select></label>'
            '<label>Posición<select id="posicion"><option value="abajo-centro" selected>Abajo, al centro</option><option value="abajo-der">Abajo, a la derecha</option><option value="abajo-izq">Abajo, a la izquierda</option><option value="arriba-centro">Arriba, al centro</option><option value="arriba-der">Arriba, a la derecha</option></select></label>'
            '<label>Empezar en el número<input type="number" id="inicio" min="0" value="1" style="width:110px"></label><label>Numerar desde la página<input type="number" id="desde" min="1" value="1" style="width:110px"></label>'
            '<label>Tamaño<select id="tam"><option value="9">Pequeño</option><option value="11" selected>Normal</option><option value="14">Grande</option></select></label><label>Color<input type="color" id="color" value="#16201C" style="min-height:44px;width:60px;padding:4px"></label>',
   botones='<button class="boton" id="convertir" type="button" disabled>Numerar páginas</button>',
   pasos=[('Elige el PDF', 'El documento que quieres numerar.'), ('Elige formato y posición', 'Puedes saltarte la portada: numera desde la página 2 y empieza en el 1.'), ('Descarga', 'El PDF numerado, listo para entregar o imprimir.')],
   faq=[('¿Cómo hago que la portada no lleve número?', 'Pon «Numerar desde la página» en 2. Si quieres que esa segunda página sea la «1», pon también «Empezar en el número» en 0.'),
        ('¿Tapa el número algo del documento?', 'Se coloca en el margen, a 1 cm del borde. Si tu documento usa ese espacio, prueba arriba en lugar de abajo.')]),
 T('firmar-pdf', 'pdf', 'PDF', 'Firma', 'Firmar PDF', 'pdf-firmar.js', 'Firmar un PDF gratis: dibuja tu firma y colócala sin subir nada', 'Firma un PDF',
   'Dibuja tu firma con el dedo o el ratón, o sube una imagen de ella, y colócala en la página que quieras de un PDF. Gratis y sin subir ni el PDF ni tu firma.',
   'Dibuja tu firma y colócala donde quieras.', 'Para contratos, autorizaciones o formularios que piden firma. Ni el documento ni tu firma salen de tu dispositivo.',
   tipo='firma', acepta=PDF_ACEPTA, multiple=False, soltar='Suelta aquí el PDF que vas a firmar', tipos='Un archivo PDF',
   pasos=[('Dibuja tu firma', 'Con el dedo en el móvil o con el ratón. También puedes subir una foto de tu firma.'), ('Colócala', 'Elige la página y haz clic donde quieres que vaya. Ajusta el tamaño.'), ('Descarga', 'El PDF firmado. Tu firma no se guarda en ningún sitio.')],
   faq=[('¿Tiene validez legal?', 'Es una firma manuscrita escaneada, como firmar un papel y escanearlo. Para trámites que exigen firma electrónica certificada (con certificado digital) no sirve.'),
        ('¿Se guarda mi firma?', 'No. Se queda en la página mientras la tienes abierta y desaparece al cerrarla.'),
        ('¿Puedo subir una foto de mi firma?', 'Sí. Mejor si es sobre papel blanco y con buena luz; si es un PNG con fondo transparente, queda perfecta.')]),
]
AV_EXTRA = [
 T('video-a-gif', 'av', 'Vídeo', 'GIF', 'Vídeo a GIF', 'gif.js', 'Convertir vídeo a GIF gratis: MP4 a GIF sin subirlo', 'Convierte un vídeo en GIF',
   'Elige un tramo de hasta 20 segundos de un vídeo MP4, MOV o WEBM y conviértelo en un GIF animado, con el tamaño y la fluidez que quieras. Gratis y sin subir el vídeo.',
   'Un tramo de tu vídeo como GIF animado.', 'Para reacciones, tutoriales cortos o enseñar algo en un correo o una presentación sin necesidad de reproductor.',
   tipo='gif', acepta='video/*,.mp4,.mov,.webm', multiple=False, soltar='Suelta aquí tu vídeo', tipos='MP4, MOV o WEBM',
   pasos=[('Elige el vídeo', 'Aparecerá en la página para que lo veas.'), ('Elige el tramo', 'Inicio y final en segundos, hasta 20 s. Ajusta el ancho y los fotogramas por segundo.'), ('Descarga el GIF', 'Lo verás animado antes de guardarlo.')],
   faq=[('¿Por qué el GIF pesa tanto?', 'El GIF es un formato antiguo que guarda cada fotograma casi entero. Para que pese menos, baja el ancho a 320 px o los fotogramas a 8 por segundo.'),
        ('¿Tiene sonido?', 'No: el formato GIF no admite sonido.')]),
 T('recortar-audio', 'av', 'MP3', 'Recorte', 'Recortar audio', 'recortar.js', 'Recortar audio gratis: corta un MP3 o el sonido de un vídeo', 'Recorta un audio',
   'Corta un trozo de un MP3, WAV, M4A o del sonido de un vídeo viendo la onda, escúchalo y guárdalo en MP3, con fundido si quieres. Gratis y sin subir el archivo.',
   'Corta un trozo de un MP3 o de un vídeo viendo la onda.', 'Para hacer un tono de llamada, quedarte con la parte buena de una nota de voz o recortar una entrevista.',
   tipo='recortar', acepta='audio/*,video/*,.mp3,.wav,.m4a,.ogg,.flac,.mp4,.mov', multiple=False, soltar='Suelta aquí tu audio', tipos='MP3, WAV, M4A, OGG, FLAC o un vídeo',
   pasos=[('Elige el audio', 'Verás su onda: las partes altas son las que más suenan.'), ('Marca el tramo', 'Mueve el inicio y el final y pulsa «Escuchar el tramo» para comprobarlo.'), ('Guarda', 'En MP3 a 192 kbps, con fundido de entrada y salida si lo marcas.')],
   faq=[('¿Sirve para hacer un tono de llamada?', 'Sí. Recorta unos 30 segundos y marca el fundido para que no empiece ni termine de golpe.'),
        ('¿Qué formatos abre?', 'Los que tu navegador sabe reproducir: MP3, WAV, M4A y AAC en casi todos; OGG y FLAC en Chrome, Edge y Firefox.')]),
]
MED_EXTRA = [
 T('convertir-longitud', 'med', 'cm', 'in', 'Longitud', 'medidas.js', 'Convertir longitud: cm, metros, pulgadas, pies y millas', 'Conversor de longitud', 'Convierte centímetros, metros, kilómetros, pulgadas, pies, yardas y millas al instante y en los dos sentidos, con tabla de equivalencias.', 'Centímetros, pulgadas, pies, millas…',
   'Escribe en cualquiera de las dos casillas: el resultado sale al momento, en los dos sentidos.', tipo='medida', mag='longitud',
   pasos=[('Escribe la cantidad', 'Con coma o punto para los decimales.'), ('Elige las unidades', 'Con ⇄ las intercambias de un toque.'), ('Copia o comparte', 'El enlace guarda la conversión: quien lo abra verá la misma.')],
   faq=[('¿Es exacto?', 'Sí. Se usan los factores oficiales del Sistema Internacional y se muestran hasta 10 cifras significativas.'),
        ('¿Se guardan mis conversiones?', 'Las últimas y tus favoritas se guardan solo en este navegador, para que las tengas a mano. No se envían a ningún sitio.')]),
 T('convertir-peso', 'med', 'kg', 'lb', 'Peso', 'medidas.js', 'Convertir peso: kilos a libras, gramos y onzas', 'Conversor de peso', 'Convierte kilos, gramos, libras, onzas, toneladas y stones al instante y en los dos sentidos.', 'Kilos, libras, onzas, gramos…',
   'Escribe en cualquiera de las dos casillas: el resultado sale al momento, en los dos sentidos.', tipo='medida', mag='peso',
   pasos=[('Escribe la cantidad', 'Con coma o punto para los decimales.'), ('Elige las unidades', 'Con ⇄ las intercambias de un toque.'), ('Copia o comparte', 'El enlace guarda la conversión: quien lo abra verá la misma.')],
   faq=[('¿Es exacto?', 'Sí. Se usan los factores oficiales del Sistema Internacional y se muestran hasta 10 cifras significativas.'),
        ('¿Se guardan mis conversiones?', 'Las últimas y tus favoritas se guardan solo en este navegador, para que las tengas a mano. No se envían a ningún sitio.')]),
 T('convertir-temperatura', 'med', '°C', '°F', 'Temperatura', 'medidas.js', 'Convertir temperatura: Celsius, Fahrenheit y Kelvin', 'Conversor de temperatura', 'Convierte grados Celsius, Fahrenheit y Kelvin al instante, con la fórmula y una tabla de temperaturas habituales.', 'Celsius, Fahrenheit y Kelvin.',
   'Escribe en cualquiera de las dos casillas: el resultado sale al momento, en los dos sentidos.', tipo='medida', mag='temperatura',
   pasos=[('Escribe la cantidad', 'Con coma o punto para los decimales.'), ('Elige las unidades', 'Con ⇄ las intercambias de un toque.'), ('Copia o comparte', 'El enlace guarda la conversión: quien lo abra verá la misma.')],
   faq=[('¿Es exacto?', 'Sí. Se usan los factores oficiales del Sistema Internacional y se muestran hasta 10 cifras significativas.'),
        ('¿Se guardan mis conversiones?', 'Las últimas y tus favoritas se guardan solo en este navegador, para que las tengas a mano. No se envían a ningún sitio.')]),
 T('convertir-volumen', 'med', 'L', 'gal', 'Volumen', 'medidas.js', 'Convertir volumen: litros, mililitros, galones y tazas', 'Conversor de volumen', 'Convierte litros, mililitros, galones, onzas líquidas, tazas y cucharadas al instante. Ideal para recetas.', 'Litros, galones, tazas, cucharadas…',
   'Escribe en cualquiera de las dos casillas: el resultado sale al momento, en los dos sentidos.', tipo='medida', mag='volumen',
   pasos=[('Escribe la cantidad', 'Con coma o punto para los decimales.'), ('Elige las unidades', 'Con ⇄ las intercambias de un toque.'), ('Copia o comparte', 'El enlace guarda la conversión: quien lo abra verá la misma.')],
   faq=[('¿Es exacto?', 'Sí. Se usan los factores oficiales del Sistema Internacional y se muestran hasta 10 cifras significativas.'),
        ('¿Se guardan mis conversiones?', 'Las últimas y tus favoritas se guardan solo en este navegador, para que las tengas a mano. No se envían a ningún sitio.')]),
 T('convertir-area', 'med', 'm²', 'ft²', 'Área', 'medidas.js', 'Convertir área: metros cuadrados, hectáreas, pies y acres', 'Conversor de área', 'Convierte metros cuadrados, hectáreas, kilómetros cuadrados, pies cuadrados y acres al instante.', 'Metros cuadrados, hectáreas, acres…',
   'Escribe en cualquiera de las dos casillas: el resultado sale al momento, en los dos sentidos.', tipo='medida', mag='area',
   pasos=[('Escribe la cantidad', 'Con coma o punto para los decimales.'), ('Elige las unidades', 'Con ⇄ las intercambias de un toque.'), ('Copia o comparte', 'El enlace guarda la conversión: quien lo abra verá la misma.')],
   faq=[('¿Es exacto?', 'Sí. Se usan los factores oficiales del Sistema Internacional y se muestran hasta 10 cifras significativas.'),
        ('¿Se guardan mis conversiones?', 'Las últimas y tus favoritas se guardan solo en este navegador, para que las tengas a mano. No se envían a ningún sitio.')]),
 T('convertir-velocidad', 'med', 'km/h', 'mph', 'Velocidad', 'medidas.js', 'Convertir velocidad: km/h, mph, m/s y nudos', 'Conversor de velocidad', 'Convierte kilómetros por hora, millas por hora, metros por segundo y nudos al instante.', 'km/h, mph, m/s y nudos.',
   'Escribe en cualquiera de las dos casillas: el resultado sale al momento, en los dos sentidos.', tipo='medida', mag='velocidad',
   pasos=[('Escribe la cantidad', 'Con coma o punto para los decimales.'), ('Elige las unidades', 'Con ⇄ las intercambias de un toque.'), ('Copia o comparte', 'El enlace guarda la conversión: quien lo abra verá la misma.')],
   faq=[('¿Es exacto?', 'Sí. Se usan los factores oficiales del Sistema Internacional y se muestran hasta 10 cifras significativas.'),
        ('¿Se guardan mis conversiones?', 'Las últimas y tus favoritas se guardan solo en este navegador, para que las tengas a mano. No se envían a ningún sitio.')]),
 T('convertir-tiempo', 'med', 'h', 'min', 'Tiempo', 'medidas.js', 'Convertir tiempo: segundos, minutos, horas, días y años', 'Conversor de tiempo', 'Convierte segundos, minutos, horas, días, semanas, meses y años al instante.', 'Segundos, minutos, horas, días…',
   'Escribe en cualquiera de las dos casillas: el resultado sale al momento, en los dos sentidos.', tipo='medida', mag='tiempo',
   pasos=[('Escribe la cantidad', 'Con coma o punto para los decimales.'), ('Elige las unidades', 'Con ⇄ las intercambias de un toque.'), ('Copia o comparte', 'El enlace guarda la conversión: quien lo abra verá la misma.')],
   faq=[('¿Es exacto?', 'Sí. Se usan los factores oficiales del Sistema Internacional y se muestran hasta 10 cifras significativas.'),
        ('¿Se guardan mis conversiones?', 'Las últimas y tus favoritas se guardan solo en este navegador, para que las tengas a mano. No se envían a ningún sitio.')]),
 T('convertir-bytes', 'med', 'GB', 'MB', 'Datos', 'medidas.js', 'Convertir bytes: KB, MB, GB y TB (y KiB, MiB, GiB)', 'Conversor de bytes y datos', 'Convierte bits, bytes, KB, MB, GB y TB, y también KiB, MiB y GiB, para entender cuánto ocupa de verdad un archivo o un disco.', 'KB, MB, GB, TB y bits.',
   'Escribe en cualquiera de las dos casillas: el resultado sale al momento, en los dos sentidos.', tipo='medida', mag='datos',
   pasos=[('Escribe la cantidad', 'Con coma o punto para los decimales.'), ('Elige las unidades', 'Con ⇄ las intercambias de un toque.'), ('Copia o comparte', 'El enlace guarda la conversión: quien lo abra verá la misma.')],
   faq=[('¿Es exacto?', 'Sí. Se usan los factores oficiales del Sistema Internacional y se muestran hasta 10 cifras significativas.'),
        ('¿Se guardan mis conversiones?', 'Las últimas y tus favoritas se guardan solo en este navegador, para que las tengas a mano. No se envían a ningún sitio.')]),
 T('convertir-presion', 'med', 'bar', 'psi', 'Presión', 'medidas.js', 'Convertir presión: bar, psi, atmósferas y pascales', 'Conversor de presión', 'Convierte bares, psi, atmósferas, pascales y milímetros de mercurio al instante. Útil para neumáticos y meteorología.', 'Bar, psi, atmósferas…',
   'Escribe en cualquiera de las dos casillas: el resultado sale al momento, en los dos sentidos.', tipo='medida', mag='presion',
   pasos=[('Escribe la cantidad', 'Con coma o punto para los decimales.'), ('Elige las unidades', 'Con ⇄ las intercambias de un toque.'), ('Copia o comparte', 'El enlace guarda la conversión: quien lo abra verá la misma.')],
   faq=[('¿Es exacto?', 'Sí. Se usan los factores oficiales del Sistema Internacional y se muestran hasta 10 cifras significativas.'),
        ('¿Se guardan mis conversiones?', 'Las últimas y tus favoritas se guardan solo en este navegador, para que las tengas a mano. No se envían a ningún sitio.')]),
 T('convertir-energia', 'med', 'kcal', 'kJ', 'Energía', 'medidas.js', 'Convertir energía: calorías, kcal, julios y kWh', 'Conversor de energía', 'Convierte kilocalorías, calorías, julios, kilojulios, vatios hora, kilovatios hora y BTU al instante.', 'Calorías, julios, kWh…',
   'Escribe en cualquiera de las dos casillas: el resultado sale al momento, en los dos sentidos.', tipo='medida', mag='energia',
   pasos=[('Escribe la cantidad', 'Con coma o punto para los decimales.'), ('Elige las unidades', 'Con ⇄ las intercambias de un toque.'), ('Copia o comparte', 'El enlace guarda la conversión: quien lo abra verá la misma.')],
   faq=[('¿Es exacto?', 'Sí. Se usan los factores oficiales del Sistema Internacional y se muestran hasta 10 cifras significativas.'),
        ('¿Se guardan mis conversiones?', 'Las últimas y tus favoritas se guardan solo en este navegador, para que las tengas a mano. No se envían a ningún sitio.')]),
 T('convertir-potencia', 'med', 'CV', 'kW', 'Potencia', 'medidas.js', 'Convertir potencia: CV a kW, caballos y vatios', 'Conversor de potencia', 'Convierte caballos de vapor (CV), caballos de potencia (hp), kilovatios, vatios y BTU/h al instante.', 'CV, hp, kW y vatios.',
   'Escribe en cualquiera de las dos casillas: el resultado sale al momento, en los dos sentidos.', tipo='medida', mag='potencia',
   pasos=[('Escribe la cantidad', 'Con coma o punto para los decimales.'), ('Elige las unidades', 'Con ⇄ las intercambias de un toque.'), ('Copia o comparte', 'El enlace guarda la conversión: quien lo abra verá la misma.')],
   faq=[('¿Es exacto?', 'Sí. Se usan los factores oficiales del Sistema Internacional y se muestran hasta 10 cifras significativas.'),
        ('¿Se guardan mis conversiones?', 'Las últimas y tus favoritas se guardan solo en este navegador, para que las tengas a mano. No se envían a ningún sitio.')]),
 T('conversor-de-monedas', 'med', 'EUR', 'USD', 'Monedas', 'medidas.js', 'Conversor de monedas: euro, dólar, libra, peso mexicano y más', 'Conversor de monedas',
   'Convierte euros, dólares, libras, yenes, pesos mexicanos, reales y más de 30 divisas con los tipos de referencia del Banco Central Europeo, actualizados cada día.',
   'Euro, dólar, libra, peso mexicano y 30 divisas más.', 'Con los tipos de cambio de referencia del Banco Central Europeo, que se actualizan solos cada día laborable.', tipo='medida', mag='monedas',
   pasos=[('Escribe la cantidad', 'En cualquiera de las dos casillas.'), ('Elige las monedas', 'Más de 30 divisas. Con ⇄ las intercambias.'), ('Mira la tabla', 'Equivalencias habituales para hacerte una idea rápida.')],
   faq=[('¿De dónde salen los tipos de cambio?', 'Son los tipos de referencia que publica el Banco Central Europeo cada día laborable hacia las 16:00 (hora de Fráncfort). La fecha aparece bajo el conversor.'),
        ('¿Es lo que me cobrará el banco?', 'No exactamente. Bancos y casas de cambio aplican su propio margen y comisiones, así que el cambio real suele ser algo peor.'),
        ('¿Por qué no está el peso colombiano, argentino o chileno?', 'El Banco Central Europeo no publica esas divisas. Estamos buscando una fuente oficial gratuita para añadirlas.')]),
]
TXT_EXTRA = [
 T('mayusculas-minusculas', 'txt', 'Abc', 'ABC', 'Mayúsculas y minúsculas', 'texto.js', 'Convertir texto a mayúsculas, minúsculas o tipo título', 'Cambia mayúsculas y minúsculas',
   'Pasa un texto a MAYÚSCULAS, minúsculas, Tipo Título o Tipo oración, quita tildes o espacios de más, al instante. Gratis y sin enviar el texto a ningún sitio.',
   'MAYÚSCULAS, minúsculas, Tipo título y más.', 'Para arreglar un texto escrito con el bloqueo de mayúsculas, poner títulos bien o limpiar un texto copiado.', tipo='texto', modo='mayusculas',
   pasos=[('Pega el texto', 'O escríbelo directamente.'), ('Elige el cambio', 'Mayúsculas, minúsculas, título, oración, sin tildes o sin espacios de más.'), ('Cópialo', 'Con un toque, o descárgalo en un .txt.')],
   faq=[('¿Qué es «Tipo título»?', 'Pone en mayúscula la primera letra de cada palabra, salvo artículos y preposiciones cortas (de, la, y, en…), como en «El Señor de los Anillos».'),
        ('¿Y «Tipo oración»?', 'Todo en minúsculas salvo la primera letra de cada frase, como se escribe normalmente.')]),
 T('contador-de-palabras', 'txt', 'Texto', '123', 'Contar palabras', 'texto.js', 'Contador de palabras y caracteres online gratis', 'Cuenta palabras y caracteres',
   'Cuenta palabras, caracteres con y sin espacios, frases y párrafos de un texto al instante, con el tiempo de lectura y las palabras que más repites.',
   'Palabras, caracteres, frases y tiempo de lectura.', 'Para trabajos con límite de palabras, publicaciones con límite de caracteres o para ver qué palabras repites demasiado.', tipo='texto', modo='contar',
   pasos=[('Pega el texto', 'El recuento se actualiza mientras escribes.'), ('Mira los datos', 'Palabras, caracteres, frases, párrafos y tiempo de lectura.'), ('Revisa repeticiones', 'Las palabras que más usas, para variar el vocabulario.')],
   faq=[('¿Cuenta igual que Word?', 'Prácticamente igual: cuenta como palabra cada grupo de letras o números separado por espacios o signos.'),
        ('¿Cómo se calcula el tiempo de lectura?', 'Con una velocidad media de 200 palabras por minuto.')]),
 T('codificar-base64', 'txt', 'Texto', 'Base64', 'Base64 y URL', 'texto.js', 'Codificar y decodificar Base64 y URL online', 'Codifica y decodifica Base64 y URL',
   'Codifica un texto en Base64 o para usarlo en una URL, y descodifícalo, con soporte para tildes y emojis. Al instante y sin enviar el texto a ningún sitio.',
   'Codifica y descodifica Base64 y texto para URL.', 'Para desarrolladores y para entender enlaces o datos codificados que aparecen en correos y webs.', tipo='texto', modo='codificar',
   pasos=[('Pega el texto', 'Normal o ya codificado.'), ('Elige la operación', 'Codificar o descodificar, en Base64 o para URL.'), ('Cópialo', 'El resultado sustituye al texto.')],
   faq=[('¿Base64 es una forma de cifrar?', 'No. Cualquiera puede descodificarlo: sirve para transportar datos, no para protegerlos.'),
        ('¿Funciona con tildes y emojis?', 'Sí, el texto se codifica en UTF-8 antes de pasar a Base64.')]),
]

HERR = HERR[:7] + PDF_EXTRA + HERR[7:11] + HERR[11:12] + AV_EXTRA + MED_EXTRA + HERR[12:] + TXT_EXTRA

GTM = ('<script>window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}'
       "gtag('consent','default',{analytics_storage:'denied',ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied',wait_for_update:500});"
       "gtag('js',new Date());</script><script async src=\"https://www.googletagmanager.com/gtm.js?id=GTM-K3SBHZMZ\"></script>")
FUENTES = ('<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>'
           '<link href="https://fonts.googleapis.com/css2?family=Instrument+Serif&family=Manrope:wght@400;500;600;700;800&display=swap" rel="stylesheet">')
ICONO = '<svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 16V4"/><path d="m6 10 6-6 6 6"/><path d="M4 20h16"/></svg>'


_i = [h['slug'] for h in HERR].index('firmar-pdf') + 1
HERR[_i:_i] = PDF_NUEVAS
_j = [h['slug'] for h in HERR].index('convertir-imagen') + 1
HERR[_j:_j] = IMG_NUEVAS
_k = [h['slug'] for h in HERR].index('recortar-audio') + 1
HERR[_k:_k] = AV_NUEVAS
_m = [h['slug'] for h in HERR].index('conversor-de-monedas')
HERR[_m:_m] = MED_NUEVAS
HERR += TXT_NUEVAS
HERR += IA_NUEVAS

GRUPOS = {'pdf': [('Organizar', 'Juntar, separar y ordenar páginas', ['unir-pdf', 'dividir-pdf', 'eliminar-paginas-pdf', 'extraer-paginas-pdf', 'organizar-pdf', 'escanear-a-pdf']),
                  ('Optimizar', 'Menos peso, reparar y leer escaneos', ['comprimir-pdf', 'reparar-pdf', 'ocr-pdf']),
                  ('Convertir a PDF', 'De Word, Excel, fotos o HTML a PDF', ['word-a-pdf', 'excel-a-pdf', 'jpg-a-pdf', 'html-a-pdf']),
                  ('Convertir desde PDF', 'De PDF a Word, PowerPoint, fotos o texto', ['pdf-a-word', 'pdf-a-powerpoint', 'pdf-a-jpg', 'pdf-a-markdown']),
                  ('Editar', 'Escribir, girar, recortar y numerar', ['editar-pdf', 'rellenar-formulario-pdf', 'rotar-pdf', 'recortar-pdf', 'numerar-paginas-pdf', 'marca-de-agua-pdf']),
                  ('Firmar y proteger', 'Firmas, datos personales y versiones', ['firmar-pdf', 'censurar-pdf', 'comparar-pdf'])],
          'img': [('Optimizar', 'Peso, tamaño y formato', ['comprimir-imagen', 'redimensionar-imagen', 'convertir-imagen', 'heic-a-jpg', 'svg-a-png']),
                  ('Editar', 'Recortar, girar, ajustar y unir', ['recortar-imagen', 'rotar-imagen', 'editar-foto', 'unir-imagenes', 'marca-de-agua-imagen']),
                  ('Fondo y privacidad', 'Quitar fondo, tapar y limpiar datos', ['quitar-fondo', 'pixelar-imagen', 'quitar-datos-foto']),
                  ('Crear', 'Carnet, favicon, colores y texto', ['foto-carnet', 'crear-favicon', 'paleta-de-colores', 'imagen-a-texto'])],
          'av': [('Vídeo', 'Comprimir, recortar, convertir y más', ['comprimir-video', 'recortar-video', 'convertir-video', 'video-vertical', 'rotar-video', 'quitar-audio-video', 'video-a-gif', 'extraer-fotogramas']),
                 ('Audio', 'MP3, convertir, recortar y unir', ['mp4-a-mp3', 'convertir-audio', 'recortar-audio', 'unir-audios']),
                 ('Grabar', 'Pantalla y voz', ['grabar-pantalla', 'grabadora-de-voz'])],
          'med': [('Medidas', 'Longitud, peso, volumen y más', ['convertir-longitud', 'convertir-peso', 'convertir-temperatura', 'convertir-volumen', 'convertir-area', 'convertir-velocidad', 'convertir-tiempo']),
                  ('Ciencia y técnica', 'Energía, presión, datos y más', ['convertir-energia', 'convertir-potencia', 'convertir-presion', 'convertir-fuerza', 'convertir-par', 'convertir-caudal', 'convertir-frecuencia', 'convertir-angulos']),
                  ('Día a día', 'Dinero, horas, tallas y cocina', ['conversor-de-monedas', 'convertir-zona-horaria', 'conversor-de-tallas', 'tazas-a-gramos', 'convertir-consumo', 'convertir-velocidad-internet']),
                  ('Números e informática', 'Romanos, binario y datos', ['numeros-romanos', 'binario-decimal-hexadecimal', 'convertir-bytes'])],
          'txt': [('Escribir y corregir', 'Mayúsculas, contar, comparar y limpiar', ['mayusculas-minusculas', 'contador-de-palabras', 'comparar-textos', 'buscar-y-reemplazar', 'limpiar-texto', 'ordenar-lineas', 'numeros-a-letras']),
                  ('Voz y estilo', 'Escuchar, dictar y letras bonitas', ['texto-a-voz', 'dictado-voz-a-texto', 'letras-bonitas', 'generador-lorem-ipsum']),
                  ('Códigos y seguridad', 'QR, contraseñas y huellas', ['generador-codigo-qr', 'leer-codigo-qr', 'generador-de-contrasenas', 'generador-hash']),
                  ('Programación', 'JSON, CSV, Base64 y más', ['formatear-json', 'csv-a-json', 'codificar-base64', 'generador-uuid', 'generador-slug'])],
          'ia': [('Voz y vídeo', 'Transcribir y subtitular', ['transcribir-audio', 'generar-subtitulos']),
                 ('Textos', 'Traducir y resumir', ['traducir-documentos', 'resumir-texto']),
                 ('Imagen', 'Ampliar, recortar y leer', ['ampliar-imagen', 'quitar-fondo', 'imagen-a-texto'])]}


HS = {h['slug']: h for h in HERR}


def grupos_de(cat):
    if cat in GRUPOS: return [(n, d, [HS[x] for x in l]) for n, d, l in GRUPOS[cat]]
    c = CAT[cat]; return [(c[1], c[2], [h for h in HERR if h['cat'] == cat])]


def grupo_de(h):
    for n, d, l in grupos_de(h['cat']):
        if h in l: return n, l


REDES = [('whatsapp', 'WhatsApp', '#1FA855'), ('telegram', 'Telegram', '#229ED9'), ('facebook', 'Facebook', '#1877F2'), ('x', 'X', '#111111'), ('linkedin', 'LinkedIn', '#0A66C2'), ('reddit', 'Reddit', '#FF4500'), ('pinterest', 'Pinterest', '#CB1F27'), ('correo', 'Correo', '#5B6B64')]


def compartir(url, texto, titulo='Compartir esta herramienta'):
    return (f'<details class="compartir" data-compartir data-url="{url}" data-texto="{esc(texto)}"><summary><span class="ico-c" aria-hidden="true">↗</span>{titulo}</summary><div class="redes">'
            + ''.join(f'<a data-red="{k}" style="--red:{c}"><i></i>{n}</a>' for k, n, c in REDES)
            + '<button type="button" data-copiar>Copiar enlace</button><button type="button" data-nativo hidden>Más opciones…</button></div></details>')


def redondo(n): return f'{n // 10 * 10}+' if n >= 20 else str(n)


def esc(t): return t.replace('&', '&amp;').replace('<', '&lt;').replace('>', '&gt;').replace('"', '&quot;')
def foto(fid, w=1600): return f'{U}{fid}?auto=format&fit=crop&w={w}&q=70'


def cabeza(titulo, desc, ruta, raiz, extra='', clase=''):
    url = BASE + ruta
    return (f'<!DOCTYPE html><html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">'
            f'<title>{esc(titulo)}</title><meta name="description" content="{esc(desc)}"><link rel="canonical" href="{url}">'
            f'<meta property="og:type" content="website"><meta property="og:title" content="{esc(titulo)}"><meta property="og:description" content="{esc(desc)}"><meta property="og:url" content="{url}">'
            f'<meta property="og:site_name" content="{MARCA}"><meta name="theme-color" content="#0F241D"><link rel="icon" href="{raiz}assets/icono.svg" type="image/svg+xml"><link rel="manifest" href="{raiz}manifest.webmanifest"><link rel="apple-touch-icon" href="{raiz}assets/icono-192.png">'
            f'{GTM}<script async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-8763758728010451" crossorigin="anonymous"></script>{FUENTES}<link rel="stylesheet" href="{raiz}assets/estilo.css?v={V}">{extra}<script src="{raiz}assets/cookies.js?v={V}" defer></script><script src="{raiz}assets/instalar.js?v={V}" defer></script><script src="{raiz}assets/compartir.js?v={V}" defer></script><script src="{raiz}assets/cuenta.js?v={V}" defer></script></head><body{clase}>'
            '<a class="salto" href="#contenido">Saltar al contenido</a>')


def menu(raiz, actual=None):
    s = f'<header class="cab"><div class="envoltura"><a class="marca" href="{raiz}"><img src="{raiz}assets/icono.svg" alt="" width="34" height="34">Conversor <b>AURZANE</b></a><nav class="nav" id="nav" aria-label="Herramientas">'
    for c in CATS:
        cur = ' aria-current="true"' if actual and actual['cat'] == c[0] else ''
        gs = grupos_de(c[0]); mega = len(gs) > 1
        enl = lambda h: f'<a href="{raiz}{h["slug"]}/"' + (' aria-current="page"' if actual is h else '') + f'>{h["nav"]}</a>'
        cuerpo = (''.join(f'<div class="col"><h5>{n}</h5>' + ''.join(enl(h) for h in l) + '</div>' for n, d, l in gs) if mega else ''.join(enl(h) for h in gs[0][2]))
        s += f'<div class="menu cat-{c[0]}{" mega" if mega else ""}"><button type="button" aria-expanded="false"{cur}>{c[1]}<small>{c[2]}</small></button><div class="caja"' + (f' style="--cols:{len(gs)}"' if mega else '') + f'>{cuerpo}</div></div>'
    s += f'<a class="nav-registro" href="{raiz}cuenta/#crear">Crear cuenta gratis</a>'
    return s + f'</nav><div class="auth" id="auth"><a class="btn-sesion" id="entrar" href="{raiz}cuenta/">Iniciar sesión</a><a class="btn-registro" id="registro" href="{raiz}cuenta/#crear">Registrarse</a></div><button class="hamb" id="hamb" type="button" aria-expanded="false" aria-controls="nav" aria-label="Abrir el menú"><span></span><span></span><span></span></button></div></header>'


REDES_SOCIALES = [   # Rellena el enlace de cada perfil: los que estén vacíos no se muestran
    ('Instagram', '', '#C13584'), ('TikTok', '', '#111111'), ('YouTube', 'https://www.youtube.com/channel/UCVt-98jePhAj4QreHyuumBQ', '#E62117'),
    ('Facebook', '', '#1877F2'), ('X', '', '#111111'), ('LinkedIn', '', '#0A66C2')]


def bloque_app():
    ic = lambda d: f'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="{d}"/></svg>'
    pc, mv = ic('M3 4h18v12H3zM8 20h8M12 16v4'), ic('M7 2h10v20H7zM11 18h2')
    plataformas = [('windows', pc, 'Windows', 'Ordenador', 'Abre esta web con Chrome o Edge y pulsa «Instalar». Queda en el menú Inicio y en el escritorio, y funciona sin conexión.'),
                   ('mac', pc, 'Mac', 'Ordenador', 'Con Chrome o Edge: pulsa «Instalar». Con Safari: menú Archivo, «Añadir al Dock».'),
                   ('android', mv, 'Android', 'Móvil y tablet', 'Con Chrome: pulsa «Instalar», o menú ⋮ y «Añadir a pantalla de inicio».'),
                   ('iphone', mv, 'iPhone y iPad', 'Móvil y tablet', 'Con Safari: botón Compartir y «Añadir a pantalla de inicio».')]
    return ('<div class="app-bloque"><div class="app-txt"><h4>Llévatelo como app</h4><p>Gratis, sin tiendas y sin anuncios. Funciona también sin conexión.</p></div><div class="app-botones">'
            + ''.join(f'<details class="app-plat" data-plat="{k}"><summary>{i}<span><small>{sub}</small><b>{n}</b></span></summary><div><p>{t}</p><button class="boton" type="button" data-instalar hidden>Instalar ahora</button></div></details>' for k, i, n, sub, t in plataformas)
            + '</div></div>')


def bloque_redes():
    activas = [r for r in REDES_SOCIALES if r[1]]
    if not activas: return ''
    return ('<div class="redes-pie"><span>Síguenos</span>' + ''.join(f'<a href="{u}" target="_blank" rel="noopener" style="--red:{c}" aria-label="{n} de AURZANE"><i></i>{n}</a>' for n, u, c in activas) + '</div>')


def pie(raiz):
    pop = ['unir-pdf', 'comprimir-pdf', 'word-a-pdf', 'pdf-a-word', 'jpg-a-pdf', 'heic-a-jpg', 'mp4-a-mp3', 'conversor-de-monedas']
    s = (f'<footer class="pie"><div class="envoltura"><div class="pie-marca"><span class="marca"><img src="{raiz}assets/icono.svg" alt="" width="30" height="30">Conversor <b>AURZANE</b></span>'
         '<p>Conversores gratis que funcionan en tu navegador. Tus archivos no salen de tu dispositivo.</p>'
         '</div>'
         '<div><h4>Más usadas</h4>' + ''.join(f'<a href="{raiz}{x}/">{HS[x]["nav"]}</a>' for x in pop) + '</div>'
         '<div><h4>Categorías</h4>' + ''.join(f'<a href="{raiz}#{c[0]}">{c[1]}</a>' for c in CATS) + f'<a href="{raiz}#herramientas">Todas las herramientas</a></div>'
         '<div><h4>Legal</h4>' + f'<a href="{raiz}privacidad/">Privacidad</a><a href="{raiz}privacidad/#cookies">Cookies</a><a href="{raiz}terminos/">Términos de uso</a><a href="{raiz}aviso-legal/">Aviso legal</a><a href="{raiz}cuenta/">Mi espacio</a></div>'
         '<div><h4>AURZANE</h4>' + f'<a href="{raiz}sobre/">Sobre el Conversor</a>' + '<a href="https://aurzane.com/">Inicio de AURZANE</a><a href="https://live.aurzane.com/">Calculadoras</a><a href="https://mind.aurzane.com/">MIND</a><a href="mailto:hola@aurzane.com">Contacto</a></div>'
         f'</div><div class="envoltura pie-app">{bloque_app()}</div><div class="envoltura pie-bajo">{bloque_redes()}<span>© {ANIO} Conversor AURZANE · Un proyecto de AURZANE</span><span>{redondo(len(HERR))} herramientas gratis, sin registro</span></div></footer>')
    return s


def tarjeta(h, raiz):
    return (f'<a class="tarjeta cat-{h["cat"]}" href="{raiz}{h["slug"]}/"><span class="fmt"><span>{h["de"]}</span>a<span>{h["a"]}</span></span>'
            f'<b>{h["nav"]}</b><p>{h["corta"]}</p><i>Abrir</i></a>')


def herramienta(h):
    raiz, c = '../', CAT[h['cat']]
    faq_ld = {'@context': 'https://schema.org', '@type': 'FAQPage', 'mainEntity': [{'@type': 'Question', 'name': q, 'acceptedAnswer': {'@type': 'Answer', 'text': a}} for q, a in h['faq']]}
    app_ld = {'@context': 'https://schema.org', '@type': 'WebApplication', 'name': h['h1'], 'url': BASE + h['slug'] + '/', 'applicationCategory': 'UtilitiesApplication',
              'operatingSystem': 'Cualquiera (navegador)', 'offers': {'@type': 'Offer', 'price': '0', 'priceCurrency': 'EUR'}, 'inLanguage': 'es',
              'publisher': {'@type': 'Organization', 'name': 'AURZANE', 'url': 'https://aurzane.com/'}}
    ld = f'<script type="application/ld+json">{json.dumps(app_ld, ensure_ascii=False)}</script><script type="application/ld+json">{json.dumps(faq_ld, ensure_ascii=False)}</script>'
    modo = (f' data-modo="{h["modo"]}"' if h.get('modo') else '') + (f' data-mag="{h["mag"]}"' if h.get('mag') else '')
    s = cabeza(h['titulo'], h['desc'], h['slug'] + '/', raiz, ld, f' class="cat-{h["cat"]}"{modo}') + menu(raiz, h)
    priv = 'Sin enviar nada' if h.get('campo') or h.get('tipo') in ('medida', 'texto', 'libre') else 'Tus archivos no salen de tu dispositivo'
    s += (f'<main id="contenido"><section class="hero compacto" style="background-image:url(\'{foto(c[3])}\')"><div class="envoltura"><div>'
          f'<p class="migas"><a href="{raiz}">Conversor AURZANE</a> / <a href="{raiz}#{h["cat"]}">{c[1]}</a>' + (f' / {grupo_de(h)[0]}' if len(grupos_de(h['cat'])) > 1 else '') + f'</p><h1>{h["h1"]}</h1><p class="sub">{h["sub"]}</p>'
          f'<div class="chips"><span class="chip ok">{priv}</span><span class="chip">Gratis</span><span class="chip">Sin registro</span><button class="chip fav-h" id="favHerr" type="button" aria-pressed="false">☆ Guardar en favoritas</button></div></div>'
          '<ol class="pasos-mini" aria-label="Cómo funciona">' + ''.join(f'<li><div><b>{p}</b><span>{q}</span></div></li>' for p, q in h['pasos']) + '</ol>'
          f'</div><span class="credito">Foto: {c[4]} / Unsplash</span></section><section class="trabajo"><div class="envoltura">')
    tipo = h.get('tipo')
    zona_archivo = (f'<div class="soltar" id="soltar" role="button" tabindex="0" aria-label="{h.get("soltar","")} o pulsa para elegir"><span class="ico">{ICONO}</span>'
                    f'<b>{h.get("soltar","")}</b><small>o pulsa para elegir · {h.get("tipos","")}</small></div><input type="file" id="archivo" accept="{h.get("acepta","")}" hidden>')
    if tipo == 'medida':
        mon = h['mag'] == 'monedas'
        s += ('<div class="zona"><div class="conv"><label>Cantidad<input type="text" id="va" inputmode="decimal" autocomplete="off"></label><label>De<select id="ua"></select></label>'
              '<button class="cambiar" id="cambiar" type="button" aria-label="Intercambiar unidades">⇄</button>'
              '<label>Resultado<input type="text" id="vb" inputmode="decimal" autocomplete="off"></label><label>A<select id="ub"></select></label></div>'
              '<div class="resultado"><p class="salida" id="frase" aria-live="polite"></p><p class="formula" id="formula"></p>' + ('<p class="formula" id="fecha"></p>' if mon else '') + '</div>'
              '<div class="acciones"><button class="boton" id="copiar" type="button">Copiar resultado</button><button class="boton sec" id="compartir" type="button">Compartir enlace</button><button class="boton sec" id="fav" type="button" aria-pressed="false">☆ Añadir a favoritos</button></div>'
              '<p class="estado" id="estado" role="status"></p>'
              '<div class="tres"><div><h3>Equivalencias</h3><table class="tabla" id="tabla"></table></div><div><h3>Tus favoritos</h3><ul class="mis" id="favs"></ul></div><div><h3>Últimas conversiones</h3><ul class="mis" id="hist"></ul></div></div></div>')
    elif tipo == 'texto':
        m = h['modo']
        bot = {'mayusculas': [('may', 'MAYÚSCULAS'), ('min', 'minúsculas'), ('tit', 'Tipo Título'), ('ora', 'Tipo oración'), ('acentos', 'Quitar tildes'), ('espacios', 'Quitar espacios de más'), ('alt', 'aLtErNaR')],
               'contar': [], 'codificar': [('b64e', 'Codificar Base64'), ('b64d', 'Descodificar Base64'), ('urle', 'Codificar URL'), ('urld', 'Descodificar URL')]}[m]
        s += ('<div class="zona"><label class="area">Tu texto<textarea id="texto" rows="9" placeholder="Escribe o pega aquí tu texto">' + ('' if m != 'mayusculas' else 'escribe o pega aquí tu texto y elige un cambio') + '</textarea></label>'
              + ('<div class="acciones">' + ''.join(f'<button class="boton sec" type="button" data-op="{k}">{t}</button>' for k, t in bot) + '</div>' if bot else '')
              + '<div class="contadores">' + ''.join(f'<div><b id="c-{k}">0</b><span>{t}</span></div>' for k, t in [('pal', 'palabras'), ('car', 'caracteres'), ('sin', 'sin espacios'), ('fra', 'frases'), ('par', 'párrafos'), ('lec', 'min de lectura')]) + '</div>'
              + ('<div style="padding:6px 10px"><h3>Palabras que más repites</h3><ul class="mis dens" id="densidad"></ul></div>' if m == 'contar' else '')
              + '<div class="acciones"><button class="boton" id="copiar" type="button">Copiar texto</button><button class="boton sec" id="bajarTxt" type="button">Descargar .txt</button><button class="boton sec" id="vaciar" type="button">Vaciar</button></div><p class="estado" id="estado" role="status"></p></div>')
    elif tipo == 'firma':
        s += (f'<div class="zona">{zona_archivo}<div class="firma"><div class="panel"><h3>Tu firma</h3><canvas id="lienzo" aria-label="Dibuja aquí tu firma"></canvas>'
              '<div class="opciones" style="padding:0"><label>Color<select id="tinta"><option value="#10204a">Azul tinta</option><option value="#111111">Negro</option></select></label>'
              '<label>O sube una foto de tu firma en papel<input type="file" id="imagenFirma" accept="image/*" capture="environment"></label></div><button class="boton sec" id="borrarFirma" type="button">Borrar firma</button>'
              '<p class="nota-firma" style="margin:0;font-size:.82rem;color:var(--gris)">Firma en un papel blanco, hazle una foto y súbela: se quita el fondo y queda solo el trazo.</p><label style="font-weight:700;font-size:.84rem">Tamaño de la firma<input type="range" id="tamFirma" min="8" max="50" value="22"></label></div>'
              '<div id="editor" hidden><div class="pagnav"><button class="mini" id="ant" type="button" aria-label="Página anterior">←</button><span id="pagN"></span><button class="mini" id="sig" type="button" aria-label="Página siguiente">→</button><small style="color:var(--gris)">Haz clic donde va la firma</small></div><div class="vista" id="vista"></div></div></div>'
              '<p class="estado" id="estado" role="status"></p><div class="acciones"><button class="boton" id="convertir" type="button" disabled>Firmar y descargar</button></div></div>')
    elif tipo == 'libre':
        s += h['html']
    elif tipo == 'grabar':
        voz = h['grabar'] == 'voz'
        s += ('<div class="zona grabar"><div class="grabadora"><button class="boton grande" id="grabar" type="button">' + ('● Grabar' if voz else '● Empezar a grabar') + '</button><b class="tiempo" id="tiempo">0:00</b></div>'
              + ('<div class="opciones"><label>Guardar como<select id="salidaVoz"><option value="mp3">MP3</option><option value="original">Formato original (más rápido)</option></select></label></div>' if voz else
                 '<div class="opciones"><label style="flex-direction:row;align-items:center;gap:8px"><input type="checkbox" id="micro"> Grabar también mi micrófono</label></div><div id="reproductor" class="reproductor" hidden><video id="vivo" autoplay muted playsinline></video></div>')
              + ('<audio id="resultado" controls hidden></audio>' if voz else '<video id="resultado" controls playsinline hidden></video>')
              + '<p class="estado" id="estado" role="status"></p><div class="barra"><i id="barra"></i></div></div>')
    elif tipo == 'gif':
        s += (f'<div class="zona">{zona_archivo}<video id="video" controls muted playsinline hidden style="width:100%;max-height:360px;border-radius:14px;margin-top:10px;background:#000"></video>'
              '<div class="opciones"><label>Inicio (s)<input type="number" id="ini" min="0" step="0.1" value="0" style="width:110px"></label><label>Final (s)<input type="number" id="fin" min="0" step="0.1" value="5" style="width:110px"></label>'
              '<label>Ancho<select id="ancho"><option value="320">320 px (ligero)</option><option value="480" selected>480 px</option><option value="640">640 px</option></select></label>'
              '<label>Fluidez<select id="fps"><option value="8">8 fotogramas/s</option><option value="12" selected>12 fotogramas/s</option><option value="15">15 fotogramas/s</option></select></label></div>'
              '<ul class="lista" id="lista"></ul><div class="barra"><i id="barra"></i></div><p class="estado" id="estado" role="status"></p><div class="acciones"><button class="boton" id="convertir" type="button" disabled>Crear GIF</button></div></div>')
    elif tipo == 'recortar':
        s += (f'<div class="zona">{zona_archivo}<div id="editor" hidden style="padding:10px"><canvas class="onda" id="onda"></canvas><p id="dur" style="font-weight:700;margin:8px 0 0"></p>'
              '<div class="rango"><label style="font-weight:700;font-size:.84rem">Inicio<input type="range" id="ini" min="0" value="0" style="width:100%"></label><label style="font-weight:700;font-size:.84rem">Final<input type="range" id="fin" min="0" value="0" style="width:100%"></label></div>'
              '<div class="acciones" style="padding:0"><button class="boton sec" id="escuchar" type="button">Escuchar el tramo</button><label style="display:flex;align-items:center;gap:8px;font-weight:700"><input type="checkbox" id="fundido" checked> Fundido de entrada y salida</label></div></div>'
              '<div class="barra"><i id="barra"></i></div><p class="estado" id="estado" role="status"></p><div class="acciones"><button class="boton" id="convertir" type="button" disabled>Recortar y guardar</button></div></div>')
    elif h.get('campo'):
        s += ('<div class="zona"><div class="opciones"><label style="flex:1 1 260px">Número o cantidad<input type="text" id="numero" inputmode="decimal" value="1250,75" autocomplete="off"></label>'
              '<label>Moneda<select id="moneda"><option value="">Sin moneda</option><option value="eur" selected>Euros</option><option value="mxn">Pesos mexicanos</option><option value="cop">Pesos colombianos</option>'
              '<option value="ars">Pesos argentinos</option><option value="clp">Pesos chilenos</option><option value="usd">Dólares</option><option value="pen">Soles</option></select></label>'
              '<label>Mayúsculas<select id="may"><option value="primera">Primera letra</option><option value="no">Todo en minúsculas</option><option value="todo">TODO EN MAYÚSCULAS</option></select></label>'
              '<label style="flex-direction:row;align-items:center;gap:8px"><input type="checkbox" id="cheque"> Formato de cheque (00/100)</label>'
              '<label style="flex-direction:row;align-items:center;gap:8px"><input type="checkbox" id="fem"> En femenino</label></div>'
              '<div class="resultado"><p class="salida" id="salida" aria-live="polite"></p></div><div class="acciones"><button class="boton" id="copiar" type="button">Copiar</button></div>'
              '<p class="estado" id="estado" role="status"></p></div>')
    else:
        mult = ' multiple' if h['multiple'] else ''
        gal = '<div class="galeria" id="galeria"></div>' if h.get('galeria') else ''
        s += (f'<div class="zona"><div class="soltar" id="soltar" role="button" tabindex="0" aria-label="{h["soltar"]} o pulsa para elegir"><span class="ico">{ICONO}</span>'
              f'<b>{h["soltar"]}</b><small>o pulsa para elegir · {h["tipos"]}</small></div><input type="file" id="archivo" accept="{h["acepta"]}"{mult} hidden>'
              f'<div class="opciones">{h["opciones"]}</div><ul class="lista" id="lista"></ul>{gal}{h.get("extra","")}<div class="barra"><i id="barra"></i></div>'
              f'<p class="estado" id="estado" role="status"></p><div class="acciones">{h["botones"]}</div></div>')
    s += compartir(BASE + h['slug'] + '/', h['h1'] + ' gratis y sin subir tus archivos: ') + '</div></section>'
    gn, gl = grupo_de(h); mismas = [o for o in gl if o is not h] + [o for o in HERR if o['cat'] == h['cat'] and o not in gl]
    rel = '<div class="relacionadas"><h3>Más herramientas de ' + (gn if gn != c[1] else c[1]) + '</h3>' + ''.join(f'<a href="{raiz}{o["slug"]}/"><span>{o["de"]}</span>{o["nav"]}</a>' for o in mismas[:8]) + '</div>'
    g = GUIAS.get(h['slug'])
    guia = (f'<div class="guia"><h2>Para qué sirve</h2><p>{g[0]}</p><h3>Consejos</h3><ul>' + ''.join(f'<li>{x}</li>' for x in g[1]) + '</ul></div>') if g else ''
    s += ('<section class="bloque"><div class="envoltura info"><div>' + guia + '<h2>Preguntas frecuentes</h2>' + ''.join(f'<details><summary>{q}</summary><div><p>{a}</p></div></details>' for q, a in h['faq']) +
          '</div><div class="lateral">' + rel + ('<aside class="nota"><h3>Todo pasa en tu navegador</h3><p>Lo que escribes no se envía a ningún servidor: el cálculo se hace al momento en tu dispositivo, también sin conexión una vez abierta la página.</p>'
          '<p>Tus favoritos y tus últimas conversiones se guardan solo en este navegador. Puedes borrarlos cuando quieras desde los ajustes del navegador.</p></aside>' if h.get('tipo') in ('medida', 'texto', 'libre') or h.get('campo') else
          '<aside class="nota"><h3>Por qué es privado</h3><p>La mayoría de conversores suben tu archivo a sus servidores, lo procesan allí y te lo devuelven. Aquí no: el trabajo lo hace tu propio navegador.</p>'
          '<p>Así es más rápido, funciona con archivos grandes aunque tu conexión sea lenta y nadie más ve tus documentos.</p></aside>') + '</div></div></section></main>')
    s += pie(raiz) + f'<script src="{raiz}assets/comun.js?v={V}"></script>' + ''.join(f'<script src="{raiz}assets/{j}?v={V}"></script>' for j in h["js"].split(',')) + f'<script src="{raiz}assets/idiomas.js?v={V}" defer></script></body></html>'
    return s


EXTERNAS = [('https://live.aurzane.com/calculadora-porcentajes/', 'Calculadora de porcentajes', 'Descuentos, subidas y qué porcentaje es'),
            ('https://live.aurzane.com/calculadora-dias-entre-fechas/', 'Días entre fechas', 'Cuántos días hay entre dos fechas'),
            ('https://live.aurzane.com/calculadora-edad/', 'Calculadora de edad', 'Tu edad exacta en años, meses y días'),
            ('https://live.aurzane.com/calculadora-interes-compuesto/', 'Interés compuesto', 'Cuánto crece tu dinero con el tiempo')]


def portada():
    t = f'{MARCA}: unir, comprimir y convertir PDF, fotos, vídeo, medidas y monedas gratis'
    d = f'Más de {redondo(len(HERR))[:-1]} herramientas gratis: unir, dividir, comprimir y firmar PDF, HEIC a JPG, comprimir imágenes, vídeo a MP3 y GIF, conversores de medidas y monedas. Sin registro y sin subir tus archivos.'
    ld = {'@context': 'https://schema.org', '@type': 'WebSite', 'name': MARCA, 'url': BASE, 'inLanguage': 'es', 'publisher': {'@type': 'Organization', 'name': 'AURZANE', 'url': 'https://aurzane.com/'}}
    s = cabeza(t, d, '', './', f'<script type="application/ld+json">{json.dumps(ld, ensure_ascii=False)}</script>', ' class="cat-img"') + menu('./')
    s += (f'<main id="contenido"><section class="hero portada" style="background-image:url(\'{foto(HERO[0])}\')"><div class="envoltura"><div>'
          '<h1>Convierte tus archivos sin subirlos a ningún sitio</h1>'
          f'<p class="sub">Más de {redondo(len(HERR))[:-1]} herramientas para PDF, fotos, vídeo, medidas, texto e IA. La conversión la hace tu propio navegador: más rápida, sin límites y sin que nadie más vea tus documentos.</p>'
          '<label class="buscar"><span class="salto">Buscar herramienta</span><input type="search" id="buscar" placeholder="¿Qué quieres hacer? Por ejemplo: unir PDF, kilos a libras…" autocomplete="off"></label>'
          '<div class="chips"><span class="chip ok">Tus archivos no salen de tu dispositivo</span><span class="chip">Gratis</span><span class="chip">Sin registro</span></div>'
          + compartir(BASE, f'Conversor AURZANE: más de {redondo(len(HERR))[:-1]} herramientas gratis para PDF, fotos, vídeo y más, sin subir tus archivos', 'Compartir Conversor AURZANE') + '</div>'
          f'<div class="zona"><div class="soltar" id="soltar" role="button" tabindex="0" aria-label="Suelta un archivo o pulsa para elegir"><span class="ico">{ICONO}</span><b>Suelta aquí cualquier archivo</b>'
          '<small>PDF, Word, Excel, fotos o vídeos: te proponemos qué hacer</small></div><input type="file" id="archivo" multiple hidden><p class="estado" id="estado" role="status"></p></div>'
          f'</div><span class="credito">Foto: {HERO[1]} / Unsplash</span></section>'
          '<section class="bloque" id="herramientas"><div class="envoltura"><p class="sinres" id="sinres" hidden>No hay ninguna herramienta con esas palabras. Prueba con «PDF», «foto» o «kilos».</p>')
    fila = lambda h: (f'<a class="pieza" href="{h["slug"]}/" data-q="{esc((h["nav"] + " " + h["h1"] + " " + h["corta"] + " " + h["de"] + " " + h["a"]).lower())}">'
                      f'<span class="fmt"><span>{h["de"]}</span><span>{h["a"]}</span></span><span class="txt"><b>{h["nav"]}</b><small>{h["corta"]}</small></span></a>')
    pop = ['unir-pdf', 'comprimir-pdf', 'word-a-pdf', 'pdf-a-word', 'jpg-a-pdf', 'heic-a-jpg', 'comprimir-imagen', 'quitar-fondo', 'foto-carnet', 'comprimir-video', 'mp4-a-mp3', 'generador-codigo-qr']
    s += ('<div class="populares" id="misFavs" hidden><h2>Tus favoritas</h2><div class="chips-pop"></div></div>'
          '<div class="populares"><h2>Lo más usado</h2><div class="chips-pop">' + ''.join(f'<a class="cat-{HS[x]["cat"]}" href="{x}/">{HS[x]["nav"]}</a>' for x in pop) + '</div></div>'
          '<div class="pestanas" role="tablist" aria-label="Categorías">' + ''.join(f'<button type="button" role="tab" class="cat-{c[0]}" id="tab-{c[0]}" aria-controls="{c[0]}" aria-selected="{"true" if i == 0 else "false"}"><b>{c[1]}</b><small>{sum(len(l) for _, _, l in grupos_de(c[0]))} herramientas</small></button>' for i, c in enumerate(CATS)) + '</div>')
    for i, c in enumerate(CATS):
        gs = grupos_de(c[0])
        cab = (f'<div class="grupo-cab"><span class="foto" style="background-image:url(\'{foto(c[3], 200)}\')" role="img" aria-label="Foto: {c[4]} / Unsplash"></span>'
               f'<div><h2>{c[1]}</h2><p>{c[5]}</p></div></div>')
        s += (f'<div class="grupo cat-{c[0]}" id="{c[0]}" role="tabpanel" aria-labelledby="tab-{c[0]}"' + ('' if i == 0 else ' hidden') + f'>{cab}<div class="paneles n{len(gs)}">'
              + ''.join(f'<div class="panel"><h3>{gn}</h3><p>{gd}</p>' + ''.join(fila(h) for h in l) + '</div>' for gn, gd, l in gs) + '</div></div>')
    s += ('</div></section><section class="bloque verde"><div class="envoltura"><h2 style="color:var(--crema);margin-top:0">Por qué usar este conversor</h2><div class="ventajas tres-v">'
          '<div class="ventaja cat-av"><h3>Privado de verdad</h3><p>Tus archivos no se suben: se convierten en tu propio dispositivo. Sirve para documentos personales y contratos sin miedo.</p></div>'
          '<div class="ventaja cat-img"><h3>Sin límites ni esperas</h3><p>Ni número máximo de archivos, ni tamaño máximo, ni colas, ni esperar a que se suba un vídeo enorme.</p></div>'
          '<div class="ventaja cat-txt"><h3>Gratis, sin registro y sin marcas de agua</h3><p>Abre la herramienta y úsala. Se instala como app y funciona también sin conexión.</p></div></div>'
          '<div class="desplegables">'
          '<details class="despl"><summary>Calculadoras de AURZANE</summary><div class="externas">' + ''.join(f'<a href="{u}"><b>{n}</b><small>{dd}</small></a>' for u, n, dd in EXTERNAS) + '</div></details>'
          '<details class="despl"><summary>Preguntas frecuentes</summary><div class="faq-home">'
          '<h3>¿De verdad no se suben mis archivos?</h3><p>No. Las herramientas funcionan con el motor de tu navegador: el archivo se abre, se convierte y se descarga sin salir de tu dispositivo. Solo el dictado por voz usa el servicio de tu navegador, y lo avisa.</p>'
          '<h3>¿Hay algún límite?</h3><p>El único límite es la memoria de tu dispositivo. En un ordenador normal se convierten sin problema PDF de cientos de páginas y vídeos de varios GB.</p>'
          '<h3>¿Cómo la instalo como app?</h3><p>En Chrome o Edge, pulsa «Instalar app» arriba a la derecha. En el móvil, «Añadir a pantalla de inicio» desde el menú del navegador.</p>'
          '<h3>¿Quién está detrás?</h3><p>Conversor AURZANE es un proyecto de <a href="https://aurzane.com/" style="display:inline">AURZANE</a>.</p></div></details>'
          '</div></div></section></main>')
    return s + pie('./') + f'<script src="assets/comun.js?v={V}"></script><script src="assets/herr.js?v={V}"></script><script src="assets/portada.js?v={V}"></script><script src="assets/idiomas.js?v={V}" defer></script></body></html>'



def pagina_texto(ruta, titulo, desc, h1, sub, cuerpo, cat='txt'):
    raiz = '../' * ruta.count('/')
    s = cabeza(f'{titulo} | {MARCA}', desc, ruta, raiz, '', f' class="cat-{cat}"') + menu(raiz)
    s += (f'<main id="contenido"><section class="hero" style="background-image:url(\'{foto(CAT[cat][3])}\')"><div class="envoltura"><h1>{h1}</h1><p class="sub">{sub}</p></div></section>'
          f'<section class="bloque blanco"><div class="envoltura texto">{cuerpo}</div></section></main>')
    return s + pie(raiz) + f'<script src="{raiz}assets/comun.js?v={V}"></script></body></html>'


TITULAR = ('<p>Titular: <b>Adrian Mauricio Sánchez Samaniego</b>, responsable de AURZANE, con domicilio en Salamanca (España). Correo: <a href="mailto:hola@aurzane.com" style="display:inline">hola@aurzane.com</a>. '
           'Los datos identificativos completos que exige la ley están en el <a href="https://aurzane.com/aviso-legal.html" style="display:inline">aviso legal de AURZANE</a>, que se aplica también a esta web.</p>')


def privacidad():
    c = ('<h2>Resumen</h2><p>Tus archivos no se suben nunca: se convierten en tu propio dispositivo. La cuenta es opcional y solo sirve para guardar tus favoritas, tu historial y tus preferencias.</p>'
         '<h2>Responsable</h2>' + TITULAR +
         '<h2>Tus archivos</h2><p>Las conversiones se hacen en tu navegador. Los archivos que eliges no se envían a ningún servidor: ni al nuestro ni al de terceros. Cuando cierras la página, desaparecen. Si sueltas un archivo en la portada, se guarda un momento en el almacenamiento de tu propio navegador para abrirlo en la herramienta adecuada, y se borra en cuanto esa herramienta lo recoge.</p>'
         '<p>Hay dos excepciones, que la propia herramienta avisa: el <b>dictado por voz</b> usa el reconocimiento de voz de tu navegador (Google en Chrome, Apple en Safari), y las funciones de «alta fidelidad» que lleguen más adelante subirán el archivo a nuestro servidor solo para convertirlo y lo borrarán al momento.</p>'
         '<h2>Si creas una cuenta</h2><p>La cuenta es opcional. Puedes crearla con tu correo o entrar con tu cuenta de Google. Guardamos:</p><ul><li>Tu correo, tu nombre si lo das y la fecha de alta, para que puedas entrar.</li><li>Tus herramientas favoritas y tus preferencias.</li><li>Tu historial de uso: qué herramienta usaste, cuándo, y el tipo y peso del resultado. <b>Nunca el archivo ni su nombre.</b> Se guardan como mucho las 300 últimas entradas y puedes desactivarlo o borrarlo cuando quieras.</li><li>Tu plan (gratis o, en el futuro, Pro).</li></ul>'
         '<p>Base legal: el contrato de uso del servicio que aceptas al crear la cuenta (art. 6.1.b del RGPD). Conservamos los datos mientras tengas la cuenta; desde «Mi espacio» puedes borrar en cualquier momento todos tus datos del Conversor.</p>'
         '<p>Las cuentas se gestionan con <b>Supabase</b> (Supabase Inc.), con los datos en servidores de la Unión Europea (Irlanda), como encargado del tratamiento con garantías del RGPD. Si entras con Google, Google nos facilita tu nombre y tu correo. Si algún día contratas un plan de pago, el pago lo procesa directamente la pasarela elegida (por ejemplo Stripe o PayPal): nosotros nunca vemos ni guardamos los datos de tu tarjeta. No vendemos ni cedemos tus datos a nadie.</p>'
         '<h2 id="cookies">Cookies y almacenamiento</h2><p>Para saber cuánta gente usa cada herramienta usamos Google Analytics a través de Google Tag Manager, <b>solo si lo aceptas</b> en el aviso de cookies. Si lo rechazas, no se guarda ninguna cookie de estadísticas. Analytics nunca recibe tus archivos ni lo que escribes.</p>'
         '<p>En el almacenamiento de tu navegador se guardan: tu elección sobre las cookies, tus favoritas, tus últimas conversiones de medidas y, si entras con tu cuenta, tu sesión. Son necesarios para que la web funcione como esperas. Para cambiar de opinión sobre las cookies, borra los datos de este sitio en tu navegador y volverá a salir el aviso.</p>'
         '<h2>Publicidad</h2><p>La web puede mostrar anuncios de Google AdSense. Google y sus socios pueden usar cookies para mostrar anuncios, personalizados solo si lo aceptas en el aviso de consentimiento. Puedes cambiar tu elección en cualquier momento desde el enlace de privacidad del aviso, y gestionar la publicidad personalizada en <a href="https://adssettings.google.com" style="display:inline">adssettings.google.com</a>. Los anuncios nunca tienen acceso a tus archivos.</p>'
         '<h2>Lo que se carga desde fuera</h2><p>Las letras se cargan desde Google Fonts y las fotos de cabecera desde Unsplash. Las bibliotecas que hacen las conversiones son de código abierto y se sirven desde esta misma web. Las herramientas de IA descargan, la primera vez que las usas, la biblioteca Transformers.js desde jsDelivr y el modelo de IA desde Hugging Face; después funcionan en tu dispositivo y tus archivos tampoco salen de él.</p>'
         '<h2>Tus derechos</h2><p>Puedes pedir acceso, rectificación, supresión, oposición, limitación y portabilidad de tus datos escribiendo a <a href="mailto:hola@aurzane.com" style="display:inline">hola@aurzane.com</a>. Si crees que no hemos atendido bien tu petición, puedes reclamar ante la Agencia Española de Protección de Datos (aepd.es).</p>'
         f'<p class="nota-fecha">Edición {ANIO}.</p>')
    return pagina_texto('privacidad/', 'Privacidad', f'Cómo trata {MARCA} tus archivos y tus datos: los archivos no se suben y la cuenta es opcional.', 'Privacidad', 'Qué pasa con tus archivos y tus datos cuando usas el Conversor.', c)


def sobre():
    c = ('<h2>Qué es Conversor AURZANE</h2><p>Conversor AURZANE es un conjunto de más de 100 herramientas gratuitas para trabajar con PDF, Word, Excel, imágenes, audio, vídeo, medidas, monedas y textos, con funciones de inteligencia artificial. Nació con una idea sencilla: convertir un archivo no debería obligarte a subirlo a un servidor desconocido.</p>'
         '<h2>Cómo funciona</h2><p>Casi todas las herramientas usan el propio motor de tu navegador. El archivo se abre, se convierte y se descarga sin salir de tu móvil u ordenador. Por eso no hay límites de tamaño ni colas, y funciona incluso sin conexión si instalas la app.</p>'
         '<p>Usamos bibliotecas de código abierto de gran calidad, como PDF.js de Mozilla, pdf-lib, Tesseract para leer texto, Mediabunny para vídeo y modelos de IA abiertos como Whisper, que se ejecutan en tu dispositivo.</p>'
         '<h2>Quién está detrás</h2><p>Es un proyecto de <a href="https://aurzane.com/" style="display:inline">AURZANE</a>, una plataforma de divulgación, aprendizaje y herramientas en español creada por Adrian Sánchez Samaniego, psicólogo clínico, desde Salamanca (España).</p>'
         '<h2>Cómo se mantiene</h2><p>Las herramientas son y seguirán siendo gratuitas. La web puede mostrar anuncios para cubrir sus costes y, más adelante, ofrecerá un plan Pro opcional con funciones extra. Nunca vendemos tus datos.</p>'
         '<h2>Contacto</h2><p>¿Un error, una idea o una herramienta que echas de menos? Escríbenos a <a href="mailto:hola@aurzane.com" style="display:inline">hola@aurzane.com</a>.</p>'
         f'<p class="nota-fecha">Edición {ANIO}.</p>')
    return pagina_texto('sobre/', 'Sobre el Conversor', f'Qué es {MARCA}, cómo funciona, quién está detrás y cómo contactar.', 'Sobre Conversor AURZANE', 'Herramientas gratis que respetan tus archivos.', c)


def terminos():
    c = ('<h2>Qué es el Conversor</h2><p>Conversor AURZANE es un conjunto de herramientas gratuitas para convertir y editar archivos, medidas y textos que funcionan en tu navegador. Al usarlo aceptas estas condiciones.</p>'
         '<h2>Uso permitido</h2><p>Puedes usar las herramientas para fines personales y profesionales. No puedes usarlas para actividades ilegales, para tratar contenidos de los que no tengas derechos cuando la ley lo exija, ni para intentar dañar, saturar o copiar el servicio de forma automatizada.</p>'
         '<p>Tú eres responsable de los archivos que conviertes y de tener derecho a usarlos. Como los archivos no salen de tu dispositivo, no los vemos ni los revisamos.</p>'
         '<h2>Cuenta</h2><p>La cuenta es opcional. Debes dar datos verdaderos y cuidar tu contraseña. Para crear una cuenta debes tener al menos 14 años, la edad mínima en España para dar tu consentimiento. Puedes borrar tus datos del Conversor desde «Mi espacio» cuando quieras.</p>'
         '<h2>Gratis hoy, Pro en el futuro</h2><p>Todas las herramientas actuales son gratuitas. En el futuro podrá existir un plan de pago (Pro) con ventajas adicionales, separado de los planes de AURZANE. Si llega, se anunciará con antelación, sus condiciones y precio se mostrarán antes de contratar y las herramientas gratuitas de hoy seguirán siéndolo.</p>'
         '<h2>Sin garantías</h2><p>Hacemos lo posible para que las conversiones sean correctas, pero las herramientas se ofrecen «tal cual». Guarda siempre tu archivo original. Los resultados de medidas, monedas, tallas y similares son orientativos: comprueba los datos importantes en la fuente oficial. Las tasas de cambio son las de referencia del Banco Central Europeo y no son las de tu banco.</p>'
         '<h2>Propiedad intelectual</h2><p>El diseño, los textos y el código propio de la web pertenecen a su titular. Las bibliotecas de código abierto que usamos mantienen sus licencias (MIT, Apache 2.0, MPL 2.0 y similares).</p>'
         '<h2>Responsable y ley aplicable</h2>' + TITULAR + '<p>Estas condiciones se rigen por la ley española. Podemos actualizarlas; si el cambio es importante, lo avisaremos en la web.</p>'
         f'<p class="nota-fecha">Edición {ANIO}.</p>')
    return pagina_texto('terminos/', 'Términos de uso', f'Condiciones de uso de {MARCA}.', 'Términos de uso', 'Las reglas del Conversor, en claro.', c)


def aviso_legal():
    c = ('<h2>Titular de la web</h2>' + TITULAR +
         '<p>Dominio: conversoraurzane.com. Conversor AURZANE forma parte del proyecto AURZANE (aurzane.com).</p>'
         '<h2>Condiciones</h2><p>El uso de la web se rige por los <a href="../terminos/" style="display:inline">términos de uso</a> y la <a href="../privacidad/" style="display:inline">política de privacidad</a>.</p>'
         '<h2>Contacto</h2><p>Para cualquier consulta, error o petición: <a href="mailto:hola@aurzane.com" style="display:inline">hola@aurzane.com</a>.</p>'
         f'<p class="nota-fecha">Edición {ANIO}.</p>')
    return pagina_texto('aviso-legal/', 'Aviso legal', f'Aviso legal de {MARCA}.', 'Aviso legal', 'Quién está detrás del Conversor.', c)


AYUDA_CUENTA = [
    ('¿Necesito una cuenta para usar el Conversor?', 'No. Todas las herramientas funcionan sin cuenta. La cuenta solo sirve para guardar tus favoritas y tu historial y llevarlos a otros dispositivos.'),
    ('¿Subís mis archivos a algún sitio?', 'No. Los archivos se procesan en tu propio navegador. En tu historial solo guardamos qué herramienta usaste, cuándo, y el tipo y peso del resultado.'),
    ('He olvidado mi contraseña', 'Cierra sesión, ve a «Iniciar sesión», escribe tu correo y pulsa «He olvidado mi contraseña». Te llegará un enlace para elegir una nueva.'),
    ('No me llega el correo de confirmación', 'Mira en la carpeta de spam o promociones. Si no está, en «Iniciar sesión» escribe tu correo y contraseña, pulsa «Entrar» y después «Reenviar el correo de confirmación».'),
    ('Entré con Google, ¿puedo tener contraseña?', 'Sí. En Ajustes, «Cambiar contraseña» te deja crear una. Después podrás entrar con Google o con tu correo y esa contraseña.'),
    ('¿Puedo usar mi cuenta en varios dispositivos?', 'Sí. Entra con la misma cuenta en el móvil, la tableta o el ordenador y verás las mismas favoritas e historial.'),
    ('¿Cómo borro mi cuenta?', 'En Ajustes, «Borrar mi cuenta». Se elimina todo y no se puede deshacer.'),
]

def cuenta():
    raiz = '../'
    ico = lambda d: f'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="{d}"/></svg>'
    I = {'inicio': 'M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6h-6v6H4a1 1 0 0 1-1-1z', 'fav': 'M12 3l2.8 5.7 6.2.9-4.5 4.4 1 6.2L12 17.3 6.5 20.2l1-6.2L3 9.6l6.2-.9z',
         'hist': 'M12 7v5l3 2M21 12a9 9 0 1 1-3-6.7M21 4v4h-4', 'plan': 'M3 7h18v10H3zM3 11h18M7 15h3', 'ayuda': 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM9.5 9a2.5 2.5 0 1 1 3.5 2.3c-.6.3-1 .9-1 1.6V14M12 17h.01', 'ajustes': 'M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM19 12l2-1-1-3-2 .2-1.5-1.5.2-2-3-1-1 2h-2l-1-2-3 1 .2 2L5 8.2 3 8 2 11l2 1v0l-2 1 1 3 2-.2 1.5 1.5-.2 2 3 1 1-2h2l1 2 3-1-.2-2 1.5-1.5 2 .2 1-3z'}
    c = ('<main id="contenido" class="cuenta-main">'
         # ---------- entrar ----------
         '<section class="acceso" id="vEntrar" hidden><div class="acceso-arte"><div class="brillo"></div><div class="arte-txt"><img src="../assets/icono.svg" alt="" width="64" height="64"><h1>Tu espacio en Conversor AURZANE</h1>'
         '<p>Guarda tus herramientas favoritas, recupera lo que convertiste y llévalo a todos tus dispositivos.</p>'
         '<ul class="ventajas-acceso"><li><b>Favoritas</b><span>Tus herramientas a un toque, en el móvil y en el ordenador.</span></li><li><b>Historial</b><span>Qué convertiste y cuándo. Nunca tus archivos.</span></li><li><b>Siempre gratis</b><span>La cuenta es opcional: todo sigue funcionando sin ella.</span></li></ul></div></div>'
         '<div class="acceso-form"><div class="tarjeta-acceso"><div class="pestanas-form" role="tablist"><button type="button" role="tab" data-form="entrar" aria-selected="true">Entrar</button><button type="button" role="tab" data-form="crear" aria-selected="false">Crear cuenta</button></div>'
         '<h2 id="tituloForm">Bienvenido de nuevo</h2><p class="sub-form" id="subForm">Entra con Google en un clic o con tu correo.</p>'
         '<button class="btn-google" id="google" type="button"><span class="g" aria-hidden="true">G</span>Continuar con Google</button><div class="separa"><span>o con tu correo</span></div>'
         '<form id="formCuenta" class="form-cuenta" novalidate><label id="campoNombre" hidden><span>Tu nombre</span><input type="text" id="nombre" autocomplete="name" placeholder="Cómo te llamas"></label>'
         '<label><span>Correo</span><input type="email" id="correo" required autocomplete="email" placeholder="tu@correo.com"></label>'
         '<label><span>Contraseña</span><div class="clave-wrap"><input type="password" id="clave" required minlength="8" autocomplete="current-password" placeholder="Mínimo 8 caracteres"><button type="button" class="ver" id="verClave" aria-label="Mostrar contraseña">Ver</button></div></label>'
         '<div class="medidor" id="medidor" hidden><i></i><small></small></div>'
         '<label id="legalCrear" class="acepto" hidden><input type="checkbox" id="acepto"> <span>Acepto los <a href="../terminos/" target="_blank">términos de uso</a> y la <a href="../privacidad/" target="_blank">privacidad</a></span></label>'
         '<button class="btn-principal" id="enviar" type="submit">Entrar</button></form>'
         '<div class="enlaces-cuenta"><button type="button" class="link" id="enlace">Entrar con un enlace al correo, sin contraseña</button><button type="button" class="link" id="olvide">He olvidado mi contraseña</button><button type="button" class="link" id="reenviar" hidden>Reenviar el correo de confirmación</button></div>'
         '<p class="estado" id="estadoCuenta" role="status" aria-live="polite"></p></div><p class="seguro">Conexión cifrada. Tu contraseña va directa al servicio de cuentas y nadie más la ve.</p></div></section>'
         # ---------- nueva contraseña ----------
         '<section class="acceso solo" id="vNueva" hidden><div class="acceso-form"><div class="tarjeta-acceso"><h2 id="tituloNueva">Elige tu nueva contraseña</h2><p class="sub-form">Al menos 8 caracteres. Mejor si mezcla letras, números y algún símbolo.</p><form id="formNueva" class="form-cuenta" novalidate><label><span>Contraseña nueva</span><div class="clave-wrap"><input type="password" id="nuevaClave" required minlength="8" autocomplete="new-password"><button type="button" class="ver" id="verNueva" aria-label="Mostrar contraseña">Ver</button></div></label><div class="medidor" id="medidorNueva"><i></i><small></small></div><label><span>Repite la contraseña</span><input type="password" id="nuevaClave2" required minlength="8" autocomplete="new-password"></label><button class="btn-principal" type="submit" id="guardarNueva">Guardar contraseña</button></form><div class="enlaces-cuenta"><button type="button" class="link" id="cancelarNueva">Volver</button></div><p class="estado" id="estadoNueva" role="status" aria-live="polite"></p></div></div></section>'
         # ---------- panel ----------
         '<section class="tablero" id="vPanel" hidden><aside class="lado"><div class="yo"><span class="avatar" id="avatar">·</span><div><b id="saludo">Tu espacio</b><small id="miCorreo"></small></div></div>'
         '<nav class="lado-nav" aria-label="Mi espacio">'
         + ''.join(f'<button type="button" data-sec="{k}"' + (' aria-current="page"' if k == 'resumen' else '') + f'>{ico(I[i])}<span>{t}</span></button>' for k, i, t in [('resumen', 'inicio', 'Resumen'), ('favoritas', 'fav', 'Favoritas'), ('historial', 'hist', 'Historial'), ('plan', 'plan', 'Plan y pagos'), ('ajustes', 'ajustes', 'Ajustes'), ('ayuda', 'ayuda', 'Ayuda')])
         + '</nav><span class="chip-plan" id="chipPlan">Plan Gratis</span><button class="link salir" id="salir" type="button">Cerrar sesión</button></aside>'
         '<div class="secciones">'
         '<div class="sec" data-sec="resumen"><div class="bienvenida"><div><h1 id="hola">Hola</h1><p>Esto es lo que has hecho con el Conversor.</p></div><a class="btn-principal corto" href="../">Abrir una herramienta</a></div>'
         '<div class="cifras"><div><b id="cMes">0</b><span>conversiones este mes</span></div><div><b id="cTotal">0</b><span>conversiones guardadas</span></div><div><b id="cHerr">0</b><span>herramientas distintas</span></div><div><b id="cFav">0</b><span>favoritas</span></div></div>'
         '<div class="dos-col"><div class="caja-t"><h3>Sigue donde lo dejaste</h3><div class="ultimas" id="ultimas"></div></div><div class="caja-t pro-caja"><small>Próximamente</small><h3>Conversor Pro</h3><p>Conversión de alta fidelidad en el servidor para Word, Excel y PowerPoint, OCR y vídeo más rápidos, funciones con IA y sin anuncios.</p><button class="btn-principal corto" type="button" data-ir="plan">Ver el plan</button></div></div></div>'
         '<div class="sec" data-sec="favoritas" hidden><h2>Tus favoritas</h2><p class="sub-sec">Pulsa «☆ Guardar en favoritas» en cualquier herramienta para tenerla aquí. Para quitar una, pulsa la ✕ de su tarjeta.</p><div class="mosaico" id="listaFavs"></div></div>'
         '<div class="sec" data-sec="historial" hidden><div class="cab-sec"><div><h2>Tu historial</h2><p class="sub-sec">Solo la herramienta, la fecha y el tipo y peso del resultado. Nunca tus archivos ni sus nombres.</p></div><button class="boton sec" id="borrarHist" type="button">Borrar historial</button></div><div class="filtros-hist"><input type="search" id="buscaHist" placeholder="Buscar una herramienta" aria-label="Buscar en el historial"><select id="periodoHist" aria-label="Periodo"><option value="0">Todo</option><option value="7">Últimos 7 días</option><option value="30">Últimos 30 días</option></select></div><ul class="historial" id="listaHist"></ul></div>'
         '<div class="sec" data-sec="plan" hidden><h2>Plan y pagos</h2><div class="planes" id="planes"></div>'
         '<div class="caja-t"><h3>Formas de pago</h3><p class="sub-sec">Cuando llegue Pro podrás pagar como prefieras. El pago lo procesa directamente la pasarela: nunca vemos ni guardamos los datos de tu tarjeta.</p><div class="metodos">'
         + ''.join(f'<span>{m}</span>' for m in ['Tarjeta de débito o crédito', 'Apple Pay', 'Google Pay', 'PayPal', 'Bizum', 'Domiciliación SEPA'])
         + '</div></div><div class="caja-t"><h3>Tus pagos y facturas</h3><ul class="historial" id="listaPagos"><li class="vacio">Aún no has hecho ningún pago.</li></ul></div></div>'
         '<div class="sec" data-sec="ajustes" hidden><h2>Ajustes</h2><div class="caja-t"><h3>Preferencias</h3><label class="interruptor"><input type="checkbox" id="prefHistorial" checked><span></span>Guardar mi historial de uso</label><label class="interruptor"><input type="checkbox" id="prefPortada" checked><span></span>Mostrar mis favoritas en la portada</label></div>'
         '<div class="caja-t"><h3>Tu perfil</h3><form class="form-cuenta fila-form" id="formPerfil"><label><span>Nombre</span><input type="text" id="perfilNombre" autocomplete="name" maxlength="60"></label><button class="boton" type="submit">Guardar nombre</button></form>'
         '<form class="form-cuenta fila-form" id="formCorreo"><label><span>Correo</span><input type="email" id="perfilCorreo" autocomplete="email"></label><button class="boton sec" type="submit">Cambiar correo</button></form><p class="sub-sec nota-mini">Si cambias el correo, te enviaremos un enlace al nuevo para confirmarlo.</p></div>'
         '<div class="caja-t"><h3>Seguridad</h3><p class="sub-sec" id="datosCuenta"></p><div class="botones-fila"><button class="boton sec" id="cambiarClave" type="button">Cambiar contraseña</button><button class="boton sec" id="salirTodos" type="button">Cerrar sesión en todos los dispositivos</button></div></div>'
         '<div class="caja-t"><h3>Tus datos</h3><p class="sub-sec">Descarga una copia de todo lo que guardamos de ti: perfil, favoritas, historial y pagos.</p><button class="boton sec" id="exportar" type="button">Descargar mis datos</button></div>'
         '<div class="caja-t peligro"><h3>Borrar datos o la cuenta</h3><p class="sub-sec">«Borrar mis datos» quita tus favoritas, tu historial y tus preferencias, y la cuenta sigue. «Borrar mi cuenta» lo elimina todo, también la cuenta, y no se puede deshacer.</p><div class="botones-fila"><button class="boton sec" id="borrarDatos" type="button">Borrar mis datos</button><button class="boton sec rojo" id="borrarCuenta" type="button">Borrar mi cuenta</button></div></div></div>'
         '<div class="sec" data-sec="ayuda" hidden><h2>Ayuda</h2><p class="sub-sec">Las dudas más habituales sobre tu cuenta. Si no encuentras la respuesta, escríbenos.</p><div class="faq-cuenta">'
         + ''.join(f'<details class="despl-claro"><summary>{q}</summary><p>{r}</p></details>' for q, r in AYUDA_CUENTA)
         + '</div><div class="dos-col"><div class="caja-t"><h3>Escríbenos</h3><p class="sub-sec">Respondemos en uno o dos días laborables.</p><a class="btn-principal corto" href="mailto:hola@aurzane.com?subject=Conversor%20AURZANE">hola@aurzane.com</a></div><div class="caja-t"><h3>Instala la app</h3><p class="sub-sec">Ten el Conversor como una aplicación en tu ordenador o tu móvil, sin tienda y gratis.</p><button class="btn-principal corto" type="button" data-instalar>Instalar el Conversor</button></div></div></div>'
         '<p class="estado" id="estadoPanel" role="status" aria-live="polite"></p></div></section></main>')
    s = cabeza(f'Mi espacio | {MARCA}', f'Entra en {MARCA} para guardar tus favoritas y tu historial.', 'cuenta/', raiz, '<meta name="robots" content="noindex">', ' class="cat-txt pag-cuenta"') + menu(raiz) + c
    return s + pie(raiz) + f'<script src="{raiz}assets/comun.js?v={V}"></script><script src="{raiz}assets/herr.js?v={V}"></script><script src="{raiz}assets/cuenta-pagina.js?v={V}"></script></body></html>'

def no_existe():
    s = cabeza(f'Página no encontrada | {MARCA}', 'La página que buscas no existe.', '404.html', BASE, '', ' class="cat-pdf"') + menu(BASE)
    s += (f'<main id="contenido"><section class="hero" style="background-image:url(\'{foto(CAT["pdf"][3])}\')"><div class="envoltura"><h1>Esta página no existe</h1><p class="sub">Puede que el enlace esté mal escrito. Elige una herramienta:</p></div></section>'
          f'<section class="bloque"><div class="envoltura"><div class="herr">{"".join(tarjeta(h, BASE) for h in HERR)}</div></div></section></main>')
    return s + pie(BASE) + f'<script src="{BASE}assets/comun.js?v={V}"></script></body></html>'


def escribir(ruta, txt):
    p = os.path.join(R, ruta); os.makedirs(os.path.dirname(p), exist_ok=True); open(p, 'w', encoding='utf-8').write(txt)


escribir('index.html', portada())
for h in HERR: escribir(h['slug'] + '/index.html', herramienta(h))
escribir('privacidad/index.html', privacidad())
escribir('terminos/index.html', terminos())
escribir('sobre/index.html', sobre())
escribir('ads.txt', 'google.com, pub-8763758728010451, DIRECT, f08c47fec0942fa0\n')
escribir('aviso-legal/index.html', aviso_legal())
escribir('cuenta/index.html', cuenta())
escribir('assets/herr.js', 'window.CV_HERR = ' + json.dumps({h['slug']: [h['nav'], h['cat'], h['corta']] for h in HERR}, ensure_ascii=False, separators=(',', ':')) + ';\n')
escribir('404.html', no_existe())
hoy = datetime.date.today().isoformat()
urls = [BASE] + [BASE + h['slug'] + '/' for h in HERR] + [BASE + 'sobre/', BASE + 'privacidad/', BASE + 'terminos/', BASE + 'aviso-legal/']
escribir('sitemap.xml', '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' + ''.join(f'<url><loc>{u}</loc><lastmod>{hoy}</lastmod></url>\n' for u in urls) + '</urlset>\n')
escribir('manifest.webmanifest', json.dumps({'name': 'Conversor AURZANE', 'short_name': 'Conversor', 'description': 'Convierte PDF, Word, Excel, imágenes, audio, vídeo, medidas y monedas gratis y sin subir tus archivos.',
    'lang': 'es', 'start_url': '/?app=1', 'scope': '/', 'display': 'standalone', 'background_color': '#0F241D', 'theme_color': '#0F241D',
    'icons': [{'src': '/assets/icono-192.png', 'sizes': '192x192', 'type': 'image/png'}, {'src': '/assets/icono-512.png', 'sizes': '512x512', 'type': 'image/png'},
              {'src': '/assets/icono-512-mask.png', 'sizes': '512x512', 'type': 'image/png', 'purpose': 'maskable'}, {'src': '/assets/icono.svg', 'sizes': 'any', 'type': 'image/svg+xml'}],
    'shortcuts': [{'name': h['nav'], 'url': '/' + h['slug'] + '/'} for h in HERR if h['slug'] in ('unir-pdf', 'comprimir-pdf', 'word-a-pdf', 'jpg-a-pdf')],
    'file_handlers': [{'action': '/', 'accept': {'application/pdf': ['.pdf'], 'image/*': ['.jpg', '.jpeg', '.png', '.heic', '.webp']}}]}, ensure_ascii=False, indent=1))
archivos = ['/', '/privacidad/', '/404.html', '/datos/monedas.json'] + ['/' + h['slug'] + '/' for h in HERR] + ['/assets/' + f for f in sorted(os.listdir(os.path.join(R, 'assets'))) if f != 'sw-base.js'] + ['/vendor/' + f for f in sorted(os.listdir(os.path.join(R, 'vendor'))) if os.path.isfile(os.path.join(R, 'vendor', f))]
escribir('sw.js', '/* Conversor AURZANE: guarda la web en el dispositivo para que funcione sin conexión y se pueda instalar como app */\n'
  f"const VERSION = 'cv-{V}-{hoy}', BASICOS = {json.dumps(archivos)};\n" + open(os.path.join(R, 'assets', 'sw-base.js')).read())
escribir('robots.txt', f'User-agent: *\nAllow: /\nSitemap: {BASE}sitemap.xml\n')
if DOMINIO: escribir('CNAME', DOMINIO + '\n')
escribir('.nojekyll', '')
print('páginas:', len(urls) + 1, '· herramientas:', len(HERR))
