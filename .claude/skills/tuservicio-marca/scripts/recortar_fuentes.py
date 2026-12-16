"""Recorta las fuentes variables a los pesos y caracteres que usa la web y las guarda en woff2.

La web no usa Google Fonts (enviaría la IP de cada visitante a Google): sirve assets/fuentes/*.woff2.
Inter no está en el repo; descárgala de https://github.com/google/fonts/tree/main/ofl/inter.

Uso, desde la raíz del repo (necesita fonttools y brotli, ver SKILL.md):
  python recortar_fuentes.py fuentes/Outfit.ttf Inter[opsz,wght].ttf assets/fuentes/outfit.woff2 assets/fuentes/inter.woff2
Si cambias una fuente, renombra el .woff2 (o cambia la ruta en css/styles.css): assets/ tiene caché de un año.
"""
import io
import sys
from fontTools.ttLib import TTFont
from fontTools.varLib.instancer import instantiateVariableFont
from fontTools import subset

# Latín básico y Latin-1 (acentos, ñ, ¿¡, ², ×), más comillas, rayas, viñeta, puntos suspensivos y €.
UNICODES = list(range(0x20, 0x7F)) + list(range(0xA0, 0x100)) + [0x152, 0x153, 0x2013, 0x2014, 0x2018, 0x2019, 0x201C, 0x201D, 0x2022, 0x2026, 0x20AC, 0x2192, 0x2713]

def recortar(origen, destino, ejes):
    f = TTFont(origen)
    f = instantiateVariableFont(f, ejes)
    # Recargar tras instanciar: subsetear la fuente en memoria falla con algunas tablas (gvar de Inter).
    tmp = io.BytesIO(); f.save(tmp); tmp.seek(0); f = TTFont(tmp)
    opciones = subset.Options()
    opciones.flavor = "woff2"
    opciones.layout_features = ["kern", "liga", "calt", "ccmp", "locl", "mark", "mkmk", "tnum"]
    sub = subset.Subsetter(opciones)
    sub.populate(unicodes=UNICODES)
    sub.subset(f)
    f.flavor = "woff2"
    f.save(destino)

recortar(sys.argv[1], sys.argv[3], {"wght": (500, 800)})
recortar(sys.argv[2], sys.argv[4], {"wght": (400, 600), "opsz": 14})
