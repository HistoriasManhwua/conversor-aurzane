"""Tipos de cambio de referencia del Banco Central Europeo (uso libre, con la fuente citada). Lo ejecuta monedas.yml cada día laborable."""
import json, re, urllib.request, os
x = urllib.request.urlopen('https://www.ecb.europa.eu/stats/eurofxref/eurofxref-daily.xml', timeout=60).read().decode()
fecha = re.search(r"time='(\d{4}-\d\d-\d\d)'", x).group(1)
tasas = {m: float(v) for m, v in re.findall(r"currency='([A-Z]{3})' rate='([\d.]+)'", x)}
assert len(tasas) > 20, 'respuesta del BCE incompleta'
json.dump({'fecha': fecha, 'base': 'EUR', 'fuente': 'Banco Central Europeo', 'tasas': tasas}, open(os.path.join(os.path.dirname(__file__), 'monedas.json'), 'w'), separators=(',', ':'))
print(fecha, len(tasas), 'monedas')
