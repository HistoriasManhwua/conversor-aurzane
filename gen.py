"""Genera Conversor AURZANE (conversoraurzane.com): portada, una página por herramienta, privacidad, 404 y sitemap.
Todo es estático y funciona en el navegador del visitante; GitHub Pages lo sirve gratis.
Uso: python3 gen.py"""
import os, json, datetime
R = os.path.dirname(os.path.abspath(__file__))
DOMINIO = os.environ.get('DOMINIO', 'conversoraurzane.com')
BASE = f'https://{DOMINIO}/' if DOMINIO else 'https://historiasmanhwua.github.io/conversor-aurzane/'
MARCA = 'Conversor AURZANE'
ANIO = datetime.date.today().year
V = '2'
U = 'https://images.unsplash.com/'

# categorías: clave, nombre, subtítulo, foto (Unsplash, real) y autor
CATS = [
 ('pdf', 'PDF', 'Unir, dividir, comprimir y más', 'photo-1612367980327-7454a7276aa7', 'Kelly Sikkema',
  'Todo lo que se hace con un PDF: juntarlo, separarlo, aligerarlo, girarlo o sacarle las imágenes.'),
 ('img', 'Imágenes', 'Fotos, HEIC, tamaño y formato', 'photo-1563693998336-93c10e5d8f91', 'Amel Majanovic',
  'Fotos del móvil listas para enviar o subir a cualquier web: otro formato, otro tamaño o menos peso.'),
 ('av', 'Audio y vídeo', 'Sonido de tus vídeos', 'photo-1628498092395-9949f40ce20d', 'Bluewater Sweden',
  'Saca el audio de tus vídeos en MP3, sin subirlos ni esperar a que se carguen.'),
 ('txt', 'Texto y números', 'Cantidades en letras', 'photo-1455390582262-044cdead277a', 'Aaron Burden',
  'Herramientas de escritura para cheques, facturas y documentos.'),
]
CAT = {c[0]: c for c in CATS}
HERO = ('photo-1496181133206-80ce9b88a853', 'Kari Shea')


def T(slug, cat, de, a, nav, js, titulo, h1, desc, corta, sub, **k):
    d = dict(slug=slug, cat=cat, de=de, a=a, nav=nav, js=js, titulo=titulo, h1=h1, desc=desc, corta=corta, sub=sub)
    d.update(k); return d


PDF_ACEPTA = 'application/pdf,.pdf'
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

FUENTES = ('<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>'
           '<link href="https://fonts.googleapis.com/css2?family=Instrument+Serif&family=Manrope:wght@400;500;600;700;800&display=swap" rel="stylesheet">')
ICONO = '<svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 16V4"/><path d="m6 10 6-6 6 6"/><path d="M4 20h16"/></svg>'


def esc(t): return t.replace('&', '&amp;').replace('<', '&lt;').replace('>', '&gt;').replace('"', '&quot;')
def foto(fid, w=1600): return f'{U}{fid}?auto=format&fit=crop&w={w}&q=70'


def cabeza(titulo, desc, ruta, raiz, extra='', clase=''):
    url = BASE + ruta
    return (f'<!DOCTYPE html><html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">'
            f'<title>{esc(titulo)}</title><meta name="description" content="{esc(desc)}"><link rel="canonical" href="{url}">'
            f'<meta property="og:type" content="website"><meta property="og:title" content="{esc(titulo)}"><meta property="og:description" content="{esc(desc)}"><meta property="og:url" content="{url}">'
            f'<meta property="og:site_name" content="{MARCA}"><meta name="theme-color" content="#0F241D"><link rel="icon" href="{raiz}assets/icono.svg" type="image/svg+xml">'
            f'{FUENTES}<link rel="stylesheet" href="{raiz}assets/estilo.css?v={V}">{extra}</head><body{clase}>'
            '<a class="salto" href="#contenido">Saltar al contenido</a>')


def menu(raiz, actual=None):
    s = f'<header class="cab"><div class="envoltura"><a class="marca" href="{raiz}">Conversor <b>AURZANE</b></a><nav class="nav" aria-label="Herramientas">'
    for c in CATS:
        hs = [h for h in HERR if h['cat'] == c[0]]
        cur = ' aria-current="true"' if actual and actual['cat'] == c[0] else ''
        s += (f'<div class="menu cat-{c[0]}"><button type="button" aria-expanded="false"{cur}>{c[1]}<small>{c[2]}</small></button><div class="caja">' +
              ''.join(f'<a href="{raiz}{h["slug"]}/"' + (' aria-current="page"' if actual is h else '') + f'>{h["nav"]}</a>' for h in hs) + '</div></div>')
    return s + '</nav></div></header>'


def pie(raiz):
    s = f'<footer class="pie"><div class="envoltura"><div><span class="marca">Conversor <b>AURZANE</b></span><p style="margin:10px 0 0">Conversores gratis que funcionan en tu navegador. Tus archivos no salen de tu dispositivo.</p><p style="margin:8px 0 0">Un proyecto de <a href="https://aurzane.com/" style="display:inline">AURZANE</a>, {ANIO}</p></div>'
    for c in CATS:
        s += f'<div><h4>{c[1]}</h4>' + ''.join(f'<a href="{raiz}{h["slug"]}/">{h["nav"]}</a>' for h in HERR if h['cat'] == c[0]) + ('<a href="' + raiz + 'privacidad/">Privacidad</a>' if c[0] == 'txt' else '') + '</div>'
    return s + '</div></footer>'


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
    modo = f' data-modo="{h["modo"]}"' if h.get('modo') else ''
    s = cabeza(h['titulo'], h['desc'], h['slug'] + '/', raiz, ld, f' class="cat-{h["cat"]}"{modo}') + menu(raiz, h)
    s += (f'<main id="contenido"><section class="hero" style="background-image:url(\'{foto(c[3])}\')"><div class="envoltura">'
          f'<p class="migas"><a href="{raiz}">Conversor AURZANE</a> / {c[1]}</p><h1>{h["h1"]}</h1><p class="sub">{h["sub"]}</p>'
          + ('<span class="priv">Al momento, sin enviar nada</span>' if h.get('campo') else '<span class="priv">Tus archivos no salen de tu dispositivo</span>'))
    if h.get('campo'):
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
              f'<div class="opciones">{h["opciones"]}</div><ul class="lista" id="lista"></ul>{gal}<div class="barra"><i id="barra"></i></div>'
              f'<p class="estado" id="estado" role="status"></p><div class="acciones">{h["botones"]}</div></div>')
    s += f'</div><span class="credito">Foto: {c[4]} / Unsplash</span></section>'
    s += '<section class="bloque blanco"><div class="envoltura"><h2>Cómo funciona</h2><div class="pasos">' + ''.join(f'<div class="paso"><h3>{a}</h3><p>{b}</p></div>' for a, b in h['pasos']) + '</div></div></section>'
    s += ('<section class="bloque"><div class="envoltura dos"><div><h2>Preguntas frecuentes</h2>' + ''.join(f'<details><summary>{q}</summary><div><p>{a}</p></div></details>' for q, a in h['faq']) +
          '</div><aside class="nota"><h3>Por qué es privado</h3><p>La mayoría de conversores suben tu archivo a sus servidores, lo procesan allí y te lo devuelven. Aquí no: el trabajo lo hace tu propio navegador.</p>'
          '<p>Así es más rápido, funciona con archivos grandes aunque tu conexión sea lenta y nadie más ve tus documentos.</p></aside></div></section>')
    mismas = [o for o in HERR if o['cat'] == h['cat'] and o is not h]
    otras = mismas + [o for o in HERR if o['cat'] != h['cat']][:max(0, 6 - len(mismas))]
    s += f'<section class="bloque blanco"><div class="envoltura"><h2>Otras herramientas</h2><div class="herr">{"".join(tarjeta(o, raiz) for o in otras[:6])}</div></div></section></main>'
    s += pie(raiz) + f'<script src="{raiz}assets/comun.js?v={V}"></script><script src="{raiz}assets/{h["js"]}?v={V}"></script></body></html>'
    return s


def portada():
    t = f'{MARCA}: unir, comprimir y convertir PDF, fotos y vídeo gratis sin subir archivos'
    d = f'{len(HERR)} herramientas gratis: unir, dividir y comprimir PDF, PDF a JPG, HEIC a JPG, comprimir imágenes, vídeo a MP3 y números a letras. Sin registro y sin subir tus archivos.'
    ld = {'@context': 'https://schema.org', '@type': 'WebSite', 'name': MARCA, 'url': BASE, 'inLanguage': 'es', 'publisher': {'@type': 'Organization', 'name': 'AURZANE', 'url': 'https://aurzane.com/'}}
    s = cabeza(t, d, '', './', f'<script type="application/ld+json">{json.dumps(ld, ensure_ascii=False)}</script>', ' class="cat-img"') + menu('./')
    s += (f'<main id="contenido"><section class="hero" style="background-image:url(\'{foto(HERO[0])}\')"><div class="envoltura">'
          '<h1>Convierte tus archivos sin subirlos a ningún sitio</h1>'
          '<p class="sub">PDF, fotos, vídeos y números. Suelta un archivo y te llevamos a la herramienta que toca: la conversión la hace tu propio navegador, así que es más rápida, no tiene límites y nadie más ve tus documentos.</p>'
          '<span class="priv">Tus archivos no salen de tu dispositivo</span>'
          f'<div class="zona"><div class="soltar" id="soltar" role="button" tabindex="0" aria-label="Suelta un archivo o pulsa para elegir"><span class="ico">{ICONO}</span><b>Suelta aquí cualquier archivo</b>'
          '<small>PDF, fotos, fotos HEIC del iPhone o vídeos: detectamos qué quieres hacer</small></div><input type="file" id="archivo" multiple hidden><p class="estado" id="estado" role="status"></p></div>'
          f'</div><span class="credito">Foto: {HERO[1]} / Unsplash</span></section>'
          '<section class="bloque"><div class="envoltura"><h2>Todas las herramientas</h2>')
    pequeñas = [c for c in CATS if sum(h['cat'] == c[0] for h in HERR) <= 2]
    for c in CATS:
        hs = [h for h in HERR if h['cat'] == c[0]]
        if c in pequeñas:   # las categorías con pocas herramientas van de dos en dos, para no dejar huecos
            if c is pequeñas[0]: s += '<div class="pareja">'
            s += (f'<div class="categoria corta cat-{c[0]}"><div class="cat-foto" style="background-image:url(\'{foto(c[3], 800)}\')"><small>Foto: {c[4]} / Unsplash</small><h2>{c[1]}</h2><p>{c[5]}</p></div>'
                  f'<div class="herr">{"".join(tarjeta(h, "./") for h in hs)}</div></div>')
            if c is pequeñas[-1]: s += '</div>'
            continue
        s += (f'<div class="categoria cat-{c[0]}"><div class="cat-foto" style="background-image:url(\'{foto(c[3], 800)}\')"><small>Foto: {c[4]} / Unsplash</small><h2>{c[1]}</h2><p>{c[5]}</p></div>'
              f'<div class="herr">{"".join(tarjeta(h, "./") for h in hs)}</div></div>')
    s += ('</div></section><section class="bloque verde"><div class="envoltura"><h2 style="color:var(--crema)">Por qué usar este conversor</h2><div class="ventajas">'
          '<div class="ventaja cat-av"><h3>Privado de verdad</h3><p>Tus archivos no se suben. Sirve para documentos personales, fotos familiares o contratos sin miedo a que acaben en un servidor ajeno.</p></div>'
          '<div class="ventaja cat-img"><h3>Sin límites ni esperas</h3><p>Ni número máximo de archivos, ni tamaño máximo, ni cola. Tampoco hay que esperar a que se suba un vídeo de 500 MB.</p></div>'
          '<div class="ventaja cat-txt"><h3>Gratis y sin registro</h3><p>Sin cuentas, sin marcas de agua y sin versiones de pago que desbloquear. Abre la herramienta y úsala.</p></div></div>'
          f'<div class="cifras"><div class="cifra"><b>{len(HERR)}</b><span>herramientas</span></div><div class="cifra"><b>0</b><span>archivos subidos</span></div><div class="cifra"><b>0 €</b><span>siempre</span></div></div>'
          '</div></section></main>')
    return s + pie('./') + f'<script src="assets/comun.js?v={V}"></script><script src="assets/portada.js?v={V}"></script></body></html>'


def privacidad():
    t = f'Privacidad | {MARCA}'; d = f'Cómo trata {MARCA} tus archivos y tus datos: no se suben archivos y no se piden cuentas.'
    s = cabeza(t, d, 'privacidad/', '../', '', ' class="cat-txt"') + menu('../')
    s += (f'<main id="contenido"><section class="hero" style="background-image:url(\'{foto(CAT["txt"][3])}\')"><div class="envoltura"><h1>Privacidad</h1><p class="sub">Qué pasa con tus archivos y tus datos cuando usas las herramientas.</p></div></section>'
          '<section class="bloque blanco"><div class="envoltura texto">'
          '<h2>Tus archivos</h2><p>Las conversiones se hacen en tu navegador, con tu propio dispositivo. Los archivos que eliges no se envían a ningún servidor: ni al nuestro ni al de terceros. Cuando cierras la página, desaparecen.</p>'
          '<p>Si sueltas un archivo en la portada, se guarda un momento en el almacenamiento de tu propio navegador para abrirlo en la herramienta adecuada, y se borra en cuanto esa herramienta lo recoge.</p>'
          '<h2>Lo que se carga desde fuera</h2><p>Las fuentes de letra se cargan desde Google Fonts y las fotos de cabecera desde Unsplash. Las bibliotecas que hacen las conversiones (pdf-lib, PDF.js, heic2any, lamejs y JSZip, todas de código abierto) se sirven desde esta misma web.</p>'
          '<h2>Cuentas, cookies y estadísticas</h2><p>No hay cuentas ni registro. Esta web no instala cookies propias ni herramientas de seguimiento. Si en el futuro se añaden estadísticas o publicidad, se indicará aquí antes.</p>'
          f'<h2>Quién está detrás</h2><p>{MARCA} es un proyecto de AURZANE. Contacto: <a href="https://aurzane.com/contacto.html">aurzane.com/contacto</a>.</p></div></section></main>')
    return s + pie('../') + f'<script src="../assets/comun.js?v={V}"></script></body></html>'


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
escribir('404.html', no_existe())
hoy = datetime.date.today().isoformat()
urls = [BASE] + [BASE + h['slug'] + '/' for h in HERR] + [BASE + 'privacidad/']
escribir('sitemap.xml', '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' + ''.join(f'<url><loc>{u}</loc><lastmod>{hoy}</lastmod></url>\n' for u in urls) + '</urlset>\n')
escribir('robots.txt', f'User-agent: *\nAllow: /\nSitemap: {BASE}sitemap.xml\n')
if DOMINIO: escribir('CNAME', DOMINIO + '\n')
escribir('.nojekyll', '')
print('páginas:', len(urls) + 1, '· herramientas:', len(HERR))
