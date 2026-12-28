# Conversor AURZANE

Conversores gratis que funcionan en el navegador: los archivos nunca salen del dispositivo de quien los usa.

- Imagen a PDF (JPG, PNG, WEBP, HEIC) con pdf-lib
- HEIC a JPG o PNG con heic2any (y ZIP con JSZip)
- Vídeo a MP3 con la Web Audio API y lamejs
- Números a letras en español, con moneda y formato de cheque

Las páginas se generan con `python3 gen.py`. Con el dominio propio: `DOMINIO=conversoraurzane.com python3 gen.py`.
Las bibliotecas de `vendor/` son de código abierto (pdf-lib MIT, heic2any MIT, lamejs LGPL, JSZip MIT).
