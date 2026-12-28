"""Genera las páginas de Conversor AURZANE (conversoraurzane.com). Todo es estático: GitHub Pages lo sirve gratis.
Uso: python3 gen.py   (escribe index.html, una carpeta por herramienta, privacidad, 404, sitemap.xml y robots.txt)"""
import os, json, datetime
R = os.path.dirname(os.path.abspath(__file__))
# Cuando el dominio conversoraurzane.com esté comprado y apuntando a GitHub, poner DOMINIO = 'conversoraurzane.com'
DOMINIO = os.environ.get('DOMINIO', 'conversoraurzane.com')
BASE = f'https://{DOMINIO}/' if DOMINIO else 'https://historiasmanhwua.github.io/conversor-aurzane/'
MARCA = 'Conversor AURZANE'
ANIO = datetime.date.today().year
V = '1'

HERR = [
 {'slug': 'jpg-a-pdf', 'corta': 'Une fotos JPG, PNG, WEBP o HEIC en un solo PDF, en el orden que quieras.', 'color': 'var(--pdf)', 'de': 'JPG', 'a': 'PDF', 'nav': 'Imagen a PDF', 'js': 'pdf.js',
  'titulo': 'Convertir JPG a PDF gratis y sin subir tus fotos', 'h1': 'Convierte imágenes a PDF',
  'desc': 'Une fotos JPG, PNG, WEBP o HEIC en un solo PDF, en el orden que quieras. Gratis, sin registro y sin subir tus archivos: todo pasa en tu navegador.',
  'sub': 'Junta una o muchas fotos en un PDF, ordénalas y elige el tamaño de página. Funciona con JPG, PNG, WEBP y fotos HEIC del iPhone.',
  'acepta': 'image/*,.heic,.heif', 'multiple': True, 'soltar': 'Suelta aquí tus imágenes', 'tipos': 'JPG, PNG, WEBP o HEIC · tantas como quieras',
  'opciones': '<label>Tamaño de página<select id="tam"><option value="a4">A4</option><option value="carta">Carta</option><option value="ajustar">Igual que la imagen</option></select></label>'
              '<label>Margen<select id="margen"><option value="0">Sin margen</option><option value="20" selected>Pequeño</option><option value="48">Grande</option></select></label>',
  'botones': '<button class="boton" id="convertir" type="button" disabled>Crear PDF</button><button class="boton sec" id="limpiar" type="button">Empezar de nuevo</button>',
  'pasos': [('Añade las imágenes', 'Arrástralas, pégalas o elígelas desde tu móvil u ordenador. Puedes añadir más en cualquier momento.'),
            ('Ordénalas', 'Con las flechas decides qué página va primero. Las fotos horizontales se colocan en una página horizontal.'),
            ('Descarga el PDF', 'Pulsa «Crear PDF» y se guarda al momento. Sin marcas de agua y sin límite de páginas.')],
  'faq': [('¿Mis fotos se suben a algún servidor?', 'No. El PDF se crea dentro de tu navegador con tu propio dispositivo. Las fotos nunca salen de él, por eso sirve también para documentos personales como el DNI, recibos o contratos.'),
          ('¿Hay límite de imágenes o de tamaño?', 'No ponemos límite. El único límite es la memoria de tu dispositivo: en un móvil normal se pueden juntar sin problema decenas de fotos.'),
          ('¿Puedo convertir fotos HEIC del iPhone a PDF?', 'Sí. Las fotos HEIC se abren primero en el navegador y luego se añaden al PDF como cualquier otra imagen.'),
          ('¿Pierden calidad las fotos?', 'Las imágenes JPG y PNG se meten en el PDF tal cual, sin volver a comprimirlas. Solo los formatos que el PDF no admite, como WEBP, se pasan a JPG de alta calidad.'),
          ('¿Funciona sin internet?', 'Una vez abierta la página, sí: la conversión no necesita conexión.')]},
 {'slug': 'heic-a-jpg', 'corta': 'Pasa las fotos del iPhone a JPG o PNG, una o cientos a la vez.', 'color': 'var(--heic)', 'de': 'HEIC', 'a': 'JPG', 'nav': 'HEIC a JPG', 'js': 'heic.js',
  'titulo': 'Convertir HEIC a JPG gratis: fotos de iPhone sin subirlas', 'h1': 'Convierte fotos HEIC a JPG',
  'desc': 'Pasa las fotos HEIC del iPhone a JPG o PNG, una o cientos a la vez, y descárgalas en un ZIP. Gratis, sin registro y sin subir tus fotos.',
  'sub': 'Las fotos del iPhone se guardan en HEIC, un formato que muchos ordenadores y webs no abren. Aquí las pasas a JPG o PNG en segundos.',
  'acepta': '.heic,.heif,image/heic,image/heif', 'multiple': True, 'soltar': 'Suelta aquí tus fotos HEIC', 'tipos': 'Archivos .heic o .heif · tantas como quieras',
  'opciones': '<label>Formato<select id="formato"><option value="image/jpeg">JPG</option><option value="image/png">PNG</option></select></label>'
              '<label>Calidad <span id="calv">92 %</span><input type="range" id="calidad" min="50" max="100" value="92"></label>',
  'botones': '<button class="boton" id="todo" type="button" disabled>Descargar todas (ZIP)</button>',
  'pasos': [('Elige tus fotos HEIC', 'Arrástralas o elígelas. Desde el iPhone puedes hacerlo directamente desde Archivos.'),
            ('Se convierten solas', 'Cada foto se pasa a JPG o PNG nada más soltarla, en tu propio dispositivo.'),
            ('Descárgalas', 'Una a una o todas juntas en un ZIP, con el mismo nombre que tenían.')],
  'faq': [('¿Qué es un archivo HEIC?', 'Es el formato que usan el iPhone y el iPad para las fotos desde 2017. Ocupa la mitad que un JPG con la misma calidad, pero Windows, muchas webs y algunos programas no lo abren.'),
          ('¿Se suben mis fotos?', 'No. Se convierten dentro de tu navegador. Ninguna foto llega a ningún servidor, ni siquiera al nuestro.'),
          ('¿JPG o PNG?', 'JPG para fotos normales: ocupa menos y lo abre todo. PNG si necesitas la máxima calidad sin compresión, aunque el archivo pesará mucho más.'),
          ('¿Cómo evito que el iPhone guarde en HEIC?', 'En Ajustes > Cámara > Formatos, elige «Más compatible». Desde entonces las fotos nuevas se guardarán en JPG.'),
          ('¿Puedo convertir muchas a la vez?', 'Sí, sin límite. Al terminar, el botón «Descargar todas» las junta en un ZIP.')]},
 {'slug': 'mp4-a-mp3', 'corta': 'Saca el audio de un vídeo MP4, MOV o WEBM y guárdalo en MP3.', 'color': 'var(--mp3)', 'de': 'MP4', 'a': 'MP3', 'nav': 'Vídeo a MP3', 'js': 'mp3.js',
  'titulo': 'Convertir MP4 a MP3 gratis: saca el audio de un vídeo sin subirlo', 'h1': 'Convierte vídeo a MP3',
  'desc': 'Extrae el audio de un vídeo MP4, MOV o WEBM y guárdalo en MP3, en la calidad que elijas. Gratis, sin registro y sin subir el vídeo.',
  'sub': 'Saca la música o la voz de cualquier vídeo de tu móvil u ordenador. El vídeo no se sube a ningún sitio, así que da igual lo que pese tu conexión.',
  'acepta': 'video/*,audio/*,.mp4,.mov,.m4a,.webm,.mkv', 'multiple': False, 'soltar': 'Suelta aquí tu vídeo', 'tipos': 'MP4, MOV, WEBM, M4A, WAV… · un archivo',
  'opciones': '<label>Calidad<select id="calidad"><option value="128">128 kbps (voz, ocupa poco)</option><option value="192" selected>192 kbps (recomendada)</option><option value="320">320 kbps (máxima)</option></select></label>'
              '<label>Canales<select id="canales"><option value="2">Estéreo</option><option value="1">Mono</option></select></label>',
  'botones': '',
  'pasos': [('Elige el vídeo', 'Cualquier vídeo que tengas: grabado con el móvil, una clase, una reunión o un videoclip propio.'),
            ('Se extrae el sonido', 'Tu navegador separa el audio del vídeo y lo convierte a MP3 sin enviarlo a ningún servidor.'),
            ('Escucha y descarga', 'Puedes oírlo en la página antes de guardarlo. El MP3 lleva el mismo nombre que el vídeo.')],
  'faq': [('¿Se sube mi vídeo?', 'No. Todo el proceso ocurre en tu dispositivo. Por eso es más rápido que otras webs: no hay que esperar a que el vídeo se suba.'),
          ('¿Qué calidad elijo?', '192 kbps es la recomendada para música. Para una clase o un audio de voz, 128 kbps suena bien y ocupa menos.'),
          ('¿Hay límite de duración?', 'Depende de la memoria de tu dispositivo. Un ordenador convierte sin problema vídeos de una hora; en el móvil, mejor por debajo de 20 o 30 minutos.'),
          ('¿Puedo descargar el audio de YouTube?', 'No. Esta herramienta convierte vídeos que ya tienes en tu dispositivo. Descargar contenido de YouTube va contra sus condiciones y, muchas veces, contra los derechos de autor.'),
          ('¿Qué formatos acepta?', 'Los que tu navegador sabe reproducir: MP4, MOV y M4A en casi todos, y WEBM, OGG y MKV en Chrome, Edge y Firefox.')]},
 {'slug': 'numeros-a-letras', 'corta': 'Cantidades en letras con euros, pesos o dólares, y formato de cheque.', 'color': 'var(--num)', 'de': '123', 'a': 'Letras', 'nav': 'Números a letras', 'js': 'numeros.js',
  'titulo': 'Convertir números a letras: cheques, facturas y pesos o euros', 'h1': 'Convierte números a letras',
  'desc': 'Escribe cualquier cantidad y obtén el número en letras en español, con euros, pesos o dólares y formato de cheque (00/100 M.N.). Gratis y al instante.',
  'sub': 'Para cheques, facturas, contratos o pagarés. Escribe la cantidad y la tienes en letras al momento, lista para copiar.',
  'campo': True,
  'pasos': [('Escribe la cantidad', 'Con coma o punto para los decimales: 1250,75 o 1,250.75 dan lo mismo.'),
            ('Elige la moneda', 'Euros, pesos mexicanos, colombianos, argentinos o chilenos, dólares o soles. O sin moneda.'),
            ('Copia el resultado', 'En minúsculas, con mayúscula inicial o todo en mayúsculas, como se pide en muchos cheques.')],
  'faq': [('¿Cómo se escribe una cantidad en un cheque en México?', 'Se escribe el entero en letras, la moneda y los centavos en número sobre cien, por ejemplo «MIL DOSCIENTOS CINCUENTA PESOS 75/100 M.N.». Marca «Formato de cheque» y elige pesos mexicanos.'),
          ('¿Se dice «veintiún» o «veintiuno»?', 'Delante de un sustantivo masculino se acorta: «veintiún euros», «veintiún mil». Sola, la palabra es «veintiuno». La herramienta lo aplica sola.'),
          ('¿Por qué «un millón de euros» lleva «de»?', 'Porque «millón» es un sustantivo. Cuando la cantidad son millones exactos se dice «un millón de euros» o «dos millones de pesos»; si hay más cifras detrás, no: «un millón doscientos mil euros».'),
          ('¿Hasta qué número funciona?', 'Hasta 999 billones, con la escala del español: mil millones son un millardo y un billón es un millón de millones.'),
          ('¿Y las cantidades en femenino?', 'Sin moneda, marca «En femenino» para frases como «doscientas personas» o «veintiuna páginas».')]},
]

FUENTES = ('<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>'
           '<link href="https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,600;12..96,700&family=Figtree:wght@400;600;700&display=swap" rel="stylesheet">')


def esc(t): return t.replace('&', '&amp;').replace('<', '&lt;').replace('>', '&gt;').replace('"', '&quot;')


def cabeza(titulo, desc, ruta, raiz, extra=''):
    url = BASE + ruta
    return (f'<!DOCTYPE html><html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">'
            f'<title>{esc(titulo)}</title><meta name="description" content="{esc(desc)}"><link rel="canonical" href="{url}">'
            f'<meta property="og:type" content="website"><meta property="og:title" content="{esc(titulo)}"><meta property="og:description" content="{esc(desc)}"><meta property="og:url" content="{url}">'
            f'<meta property="og:site_name" content="{MARCA}"><meta name="theme-color" content="#14213D"><link rel="icon" href="{raiz}assets/icono.svg" type="image/svg+xml">'
            f'{FUENTES}<link rel="stylesheet" href="{raiz}assets/estilo.css?v={V}">{extra}</head><body>'
            '<a class="salto" href="#contenido">Saltar al contenido</a>')


def menu(raiz, actual=''):
    enl = ''.join(f'<a href="{raiz}{h["slug"]}/"' + (' aria-current="page"' if h['slug'] == actual else '') + f'>{h["nav"]}</a>' for h in HERR)
    return (f'<header class="cab"><div class="envoltura"><a class="marca" href="{raiz}"><i aria-hidden="true"></i>Conversor <span style="font-weight:600;opacity:.75">AURZANE</span></a>'
            f'<nav class="nav" aria-label="Herramientas">{enl}</nav></div></header>')


def pie(raiz):
    enl = ''.join(f'<a href="{raiz}{h["slug"]}/">{h["nav"]}</a>' for h in HERR)
    return (f'<footer class="pie"><div class="envoltura"><div><b style="color:#fff">{MARCA}</b><br>Conversores gratis que funcionan en tu navegador. Tus archivos no salen de tu dispositivo.<br>'
            f'Parte de <a href="https://aurzane.com/" style="margin:0">AURZANE</a>, {ANIO}</div><div>{enl}<br><a href="{raiz}privacidad/">Privacidad</a><a href="https://aurzane.com/contacto.html">Contacto</a></div></div></footer>')


ICONO = '<svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 16V4"/><path d="m6 10 6-6 6 6"/><path d="M4 20h16"/></svg>'


def herramienta(h):
    raiz = '../'
    faq_ld = {'@context': 'https://schema.org', '@type': 'FAQPage', 'mainEntity': [{'@type': 'Question', 'name': q, 'acceptedAnswer': {'@type': 'Answer', 'text': a}} for q, a in h['faq']]}
    app_ld = {'@context': 'https://schema.org', '@type': 'WebApplication', 'name': h['h1'], 'url': BASE + h['slug'] + '/', 'applicationCategory': 'UtilitiesApplication',
              'operatingSystem': 'Cualquiera (navegador)', 'offers': {'@type': 'Offer', 'price': '0', 'priceCurrency': 'EUR'}, 'inLanguage': 'es',
              'publisher': {'@type': 'Organization', 'name': 'AURZANE', 'url': 'https://aurzane.com/'}}
    ld = f'<script type="application/ld+json">{json.dumps(app_ld, ensure_ascii=False)}</script><script type="application/ld+json">{json.dumps(faq_ld, ensure_ascii=False)}</script>'
    s = cabeza(h['titulo'], h['desc'], h['slug'] + '/', raiz, ld) + menu(raiz, h['slug'])
    s += f'<main id="contenido" style="--c:{h["color"]}"><section class="hero"><div class="envoltura"><h1>{h["h1"]}</h1><p class="sub">{h["sub"]}</p><span class="priv">Tus archivos no salen de tu dispositivo</span>'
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
        s += (f'<div class="zona"><div class="soltar" id="soltar" role="button" tabindex="0" aria-label="{h["soltar"]} o pulsa para elegir"><span class="ico">{ICONO}</span>'
              f'<b>{h["soltar"]}</b><small>o pulsa para elegir · {h["tipos"]}</small></div><input type="file" id="archivo" accept="{h["acepta"]}"{mult} hidden>'
              f'<div class="opciones">{h["opciones"]}</div><ul class="lista" id="lista"></ul><div class="barra"><i id="barra"></i></div>'
              f'<p class="estado" id="estado" role="status"></p><div class="acciones">{h["botones"]}</div></div>')
    s += '</div></section>'
    s += '<section class="bloque blanco"><div class="envoltura"><h2>Cómo funciona</h2><div class="pasos">' + ''.join(f'<div class="paso"><h3>{a}</h3><p>{b}</p></div>' for a, b in h['pasos']) + '</div></div></section>'
    otras = ''.join(f'<a class="tarjeta" style="--t:{o["color"]}" href="../{o["slug"]}/"><span class="fmt"><span>{o["de"]}</span>a<span>{o["a"]}</span></span><b>{o["nav"]}</b><i>Abrir</i></a>' for o in HERR if o is not h)
    s += ('<section class="bloque"><div class="envoltura dos"><div><h2>Preguntas frecuentes</h2>' + ''.join(f'<details><summary>{q}</summary><div><p>{a}</p></div></details>' for q, a in h['faq']) +
          '</div><div class="nota"><h3>Por qué es privado</h3><p>La mayoría de conversores suben tu archivo a sus servidores, lo procesan allí y te lo devuelven. Aquí no: la conversión la hace tu propio navegador.</p>'
          '<p style="margin:0">Así es más rápido, funciona con archivos grandes aunque tu conexión sea lenta y nadie más ve tus documentos.</p></div></div></section>')
    s += f'<section class="bloque blanco"><div class="envoltura"><h2>Otras herramientas</h2><div class="herr herr3">{otras}</div></div></section></main>'
    s += pie(raiz) + f'<script src="{raiz}assets/comun.js?v={V}"></script><script src="{raiz}assets/{h["js"]}?v={V}"></script></body></html>'
    return s


def portada():
    t = f'{MARCA}: convierte PDF, fotos, vídeo y números gratis y sin subir archivos'
    d = 'Convierte imágenes a PDF, HEIC a JPG, vídeo a MP3 y números a letras. Gratis, sin registro y sin subir tus archivos: todo ocurre en tu navegador.'
    ld = {'@context': 'https://schema.org', '@type': 'WebSite', 'name': MARCA, 'url': BASE, 'inLanguage': 'es', 'publisher': {'@type': 'Organization', 'name': 'AURZANE', 'url': 'https://aurzane.com/'}}
    s = cabeza(t, d, '', './', f'<script type="application/ld+json">{json.dumps(ld, ensure_ascii=False)}</script>') + menu('./')
    tarjetas = ''.join(f'<a class="tarjeta" style="--t:{h["color"]}" href="{h["slug"]}/"><span class="fmt"><span>{h["de"]}</span>a<span>{h["a"]}</span></span><b>{h["nav"]}</b><p>{h["corta"]}</p><i>Abrir</i></a>' for h in HERR)
    s += ('<main id="contenido"><section class="hero"><div class="envoltura"><h1>Convierte tus archivos sin subirlos a ningún sitio</h1>'
          '<p class="sub">Suelta un archivo y te llevamos a la herramienta que toca. La conversión la hace tu propio navegador: es más rápida, no tiene límites y nadie más ve tus documentos.</p>'
          '<span class="priv">Tus archivos no salen de tu dispositivo</span>'
          f'<div class="zona"><div class="soltar" id="soltar" role="button" tabindex="0" aria-label="Suelta un archivo o pulsa para elegir"><span class="ico">{ICONO}</span><b>Suelta aquí cualquier archivo</b>'
          '<small>Fotos, fotos HEIC del iPhone o vídeos: detectamos qué quieres hacer</small></div><input type="file" id="archivo" multiple hidden><p class="estado" id="estado" role="status"></p></div></div></section>'
          f'<section class="bloque blanco"><div class="envoltura"><h2>Herramientas</h2><div class="herr">{tarjetas}</div></div></section>'
          '<section class="bloque"><div class="envoltura"><h2>Por qué usar este conversor</h2><div class="ventajas">'
          '<div class="ventaja" style="--t:var(--mp3)"><h3>Privado de verdad</h3><p>Tus archivos no se suben. Sirve para documentos personales, fotos familiares o contratos sin miedo a que acaben en un servidor ajeno.</p></div>'
          '<div class="ventaja" style="--t:var(--heic)"><h3>Sin límites ni esperas</h3><p>Ni número máximo de archivos, ni tamaño máximo, ni cola. Tampoco hay que esperar a que se suba un vídeo de 500 MB.</p></div>'
          '<div class="ventaja" style="--t:var(--num)"><h3>Gratis y sin registro</h3><p>Sin cuentas, sin marcas de agua y sin versiones de pago que desbloquear. Abre la herramienta y úsala.</p></div>'
          '</div></div></section></main>')
    s += pie('./') + f'<script src="assets/comun.js?v={V}"></script><script src="assets/portada.js?v={V}"></script></body></html>'
    return s


def privacidad():
    t = f'Privacidad | {MARCA}'; d = f'Cómo trata {MARCA} tus archivos y tus datos: no se suben archivos y no se piden cuentas.'
    s = cabeza(t, d, 'privacidad/', '../') + menu('../')
    s += ('<main id="contenido"><section class="bloque"><div class="envoltura texto"><h1>Privacidad</h1>'
          f'<p>{MARCA} es un servicio de AURZANE. Esta página explica qué pasa con tus archivos y tus datos cuando usas las herramientas.</p>'
          '<h2>Tus archivos</h2><p>Las conversiones se hacen en tu navegador, con tu propio dispositivo. Los archivos que eliges no se envían a ningún servidor: ni al nuestro ni al de terceros. Cuando cierras la página, desaparecen.</p>'
          '<p>Si sueltas un archivo en la portada, se guarda un momento en el almacenamiento de tu propio navegador para abrirlo en la herramienta adecuada, y se borra en cuanto esa herramienta lo recoge.</p>'
          '<h2>Lo que sí se carga desde fuera</h2><p>Las fuentes de letra se cargan desde Google Fonts. Las bibliotecas que hacen las conversiones (pdf-lib, heic2any, lamejs y JSZip, todas de código abierto) se sirven desde esta misma web.</p>'
          '<h2>Cuentas, cookies y estadísticas</h2><p>No hay cuentas ni registro. Esta web no instala cookies propias ni herramientas de seguimiento. Si en el futuro se añaden estadísticas o publicidad, se indicará aquí antes.</p>'
          '<h2>Contacto</h2><p>Para cualquier duda: <a href="https://aurzane.com/contacto.html">aurzane.com/contacto</a>.</p></div></section></main>')
    return s + pie('../') + '</body></html>'


def no_existe():
    s = cabeza(f'Página no encontrada | {MARCA}', 'La página que buscas no existe.', '404.html', BASE) + menu(BASE)
    s += ('<main id="contenido"><section class="hero"><div class="envoltura"><h1>Esta página no existe</h1><p class="sub">Puede que el enlace esté mal escrito. Elige una herramienta:</p>'
          '<div class="herr">' + ''.join(f'<a class="tarjeta" style="--t:{h["color"]}" href="{BASE}{h["slug"]}/"><span class="fmt"><span>{h["de"]}</span>a<span>{h["a"]}</span></span><b>{h["nav"]}</b><i>Abrir</i></a>' for h in HERR) +
          '</div></div></section></main>')
    return s + pie(BASE) + '</body></html>'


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
print('páginas:', len(urls) + 1)
