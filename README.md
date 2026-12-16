# TUservicio · web de servicios de limpieza

Web estática (HTML + CSS + JS, sin frameworks ni build) para una empresa de limpieza. Pensada para cargar en milisegundos y desplegarse en Vercel.

## Qué tiene

- **Portada con calculadora**: piso u oficina, tamaño, frecuencia y extras, con el precio por hora y el total al momento.
- **Servicios**: limpieza de pisos y de oficinas con lo que incluye cada una. Para cualquier otro servicio (fin de obra, cristales, tapicerías...), la web invita a pedir presupuesto por WhatsApp o email.
- **Precios** por hora y frecuencia, con las horas orientativas por tamaño.
- **Reserva**: formulario que abre WhatsApp o el correo con el mensaje ya redactado.
- Cómo funciona, garantías, zonas de Madrid, preguntas frecuentes, modo claro/oscuro y botón flotante de WhatsApp.

## Estructura

```
index.html            página única
css/styles.css        estilos (variables en :root; tema oscuro con [data-tema="oscuro"])
js/datos.js           configuración: teléfono, email, tarifas por hora, tamaños, extras, servicios, FAQ y zonas
js/main.js            calculadora, reserva, menú y tema
assets/               favicon, iconos, logos e imagen para compartir
vercel.json           cabeceras y URLs limpias
```

## Personalizar

Casi todo lo editable está en `js/datos.js`:

- `config.telefono` (sin `+` ni espacios, para WhatsApp), `config.email`, ciudad y horario.
- `tarifas`: precio por hora de cada frecuencia, horas mínimas y horas orientativas por tamaño. `extras`: tiempo que suma cada extra.
- `servicios`, `faq` y `zonas`.

Después de cambiar servicios, tarifas, FAQ o zonas, copia los datos al HTML estático (para Google):

```bash
node .claude/skills/tuservicio-seo/scripts/sincronizar_html.mjs
```

`css/` y `js/` se sirven con caché de un año: al cambiarlos, sube el `?v=` de sus enlaces en `index.html`.

## Desarrollo local

```bash
python3 -m http.server 8030
```

y abre <http://localhost:8030>. Para comprobar la sintaxis del JS: `node --check js/*.js`.

## Despliegue

El proyecto está pensado para Vercel: al importar el repositorio no hace falta ningún comando de build ni carpeta de salida (es un sitio estático).

- Web: <https://tuservicioes.com> (también <https://tuservicio-es.vercel.app>).
- Repositorio: `JuanRivero1/tuservicio` en GitHub. Cada push a `main` se publica solo en el proyecto `tuservicio` de Vercel.
- DNS del dominio: en Wix, con registros A `@` → `216.198.79.1` y `64.29.17.1` y CNAME `www` → `abba3ceef78d0c5b.vercel-dns-017.com`.

## Seguridad

`vercel.json` define las cabeceras: Content-Security-Policy estricta (solo archivos propios, sin scripts ni estilos en línea), HSTS, Permissions-Policy, COOP y anti-iframe. Por eso la web no carga nada de terceros: las fuentes están en `assets/fuentes/` y el tema se aplica desde `js/tema.js`. Si añades un recurso externo (analítica, mapa, vídeo), hay que permitirlo en la CSP.

Los dominios antiguos (brilliaes.com y los `*.vercel.app`) redirigen con 308 a tuservicioes.com.

## Marca

Logo, colores, tipografía y tono están en la skill `.claude/skills/tuservicio-marca/`: guía en `references/marca.md`, manual visual en `manual-de-marca.html` y scripts para regenerar los logos. Los archivos finales están en `assets/marca/`.

## SEO

La skill de Claude Code `.claude/skills/tuservicio-seo/` recoge cómo auditar y mejorar el posicionamiento de la web: script de auditoría, plantillas (títulos, JSON-LD, robots.txt, sitemap, páginas de servicio), mapa de palabras clave y guía de Search Console y Google Business. Para auditar a mano:

```bash
python3 .claude/skills/tuservicio-seo/scripts/auditar_seo.py https://tuservicioes.com
```

La carpeta `.claude/` y este README no se publican en la web (ver `.vercelignore`).
