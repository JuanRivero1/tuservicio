#!/usr/bin/env node
/**
 * Copia al HTML estático lo que js/datos.js pinta con JavaScript, para que
 * cualquier buscador lo lea sin ejecutar scripts:
 *   - las tarjetas de servicios       (<!-- datos:servicios --> … <!-- /datos:servicios -->)
 *   - la tabla de precios             (<!-- datos:precios --> … <!-- /datos:precios -->)
 *   - las zonas                       (<!-- datos:zonas --> … <!-- /datos:zonas -->)
 *   - las preguntas frecuentes        (<!-- datos:faq --> … <!-- /datos:faq -->)
 *   - el JSON-LD CleaningService + FAQPage en <head> (<!-- datos:jsonld --> … <!-- /datos:jsonld -->)
 *
 * js/datos.js sigue siendo la única fuente: cambia los datos allí y vuelve a ejecutar esto.
 * js/main.js no vuelve a pintarlos: el HTML estático es lo que se ve.
 *
 * Uso, desde la raíz del repo:
 *   node .claude/skills/tuservicio-seo/scripts/sincronizar_html.mjs              # reescribe index.html
 *   node .claude/skills/tuservicio-seo/scripts/sincronizar_html.mjs --comprobar  # sale con 1 si está desfasado
 *
 * No hay opiniones: cuando existan reseñas reales, nunca las inventes ni las marques como
 * reseñas en datos estructurados sin que sean verificables (ver SKILL.md, "Datos reales").
 */
import { readFileSync, writeFileSync } from "node:fs";
import vm from "node:vm";

const RAIZ = process.cwd();
const HTML = `${RAIZ}/index.html`;
const URL_BASE = "https://tuservicioes.com";
// Horario de atención. Si cambia, cámbialo aquí, en el pie de index.html y en config.horario de datos.js.
const HORARIO = { dias: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"], abre: "08:00", cierra: "20:00" };

function cargarDatos() {
  const contexto = { window: {} };
  vm.createContext(contexto);
  vm.runInContext(readFileSync(`${RAIZ}/js/datos.js`, "utf8"), contexto, { filename: "js/datos.js" });
  const D = contexto.window.TUSERVICIO;
  if (!D) throw new Error("js/datos.js no define window.TUSERVICIO");
  return D;
}

const esc = (t) => String(t).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

// Tarjetas de servicio: precio desde (la tarifa por hora más baja), qué incluye y botón a la calculadora.
const desde = (D, id) => Math.min(...Object.values(D.tarifas[id].precioHora));

function htmlServicios(D) {
  return D.servicios.map((s) => {
    const t = D.tarifas[s.id];
    return `
          <article class="servicio" id="servicio-${esc(s.id)}">
            <div class="servicio__cabeza">
              <span class="servicio__icono"><svg aria-hidden="true"><use href="#i-${esc(s.icono)}"/></svg></span>
              <div><h3>${esc(s.titulo)}</h3><p class="servicio__precio">desde <strong>${desde(D, s.id)} €</strong> la hora</p></div>
            </div>
            <p>${esc(s.texto)}</p>
            <ul class="lista-check">${s.incluye.map((i) => `<li>${esc(i)}</li>`).join("")}</ul>
            <div class="servicio__pie"><span>Mínimo ${t.minHoras} h · ${t.precioHora.unica} €/h si es una vez</span><button class="btn btn--primario btn--sm" type="button" data-elegir="${esc(s.id)}">Calcular precio</button></div>
          </article>`;
  }).join("");
}

// Tabla de tarifas por frecuencia y horas orientativas por tamaño.
const horas = (h) => `${String(h).replace(".", ",")} h`;
function htmlPrecios(D) {
  const frec = Object.keys(D.nombresFrecuencia);
  return D.servicios.map((s) => {
    const t = D.tarifas[s.id];
    return `
          <article class="tarifa">
            <h3>${esc(t.nombre)}</h3>
            <table>
              <thead><tr><th scope="col">Frecuencia</th><th scope="col">Precio por hora</th></tr></thead>
              <tbody>${frec.map((f) => `<tr><th scope="row">${esc(D.nombresFrecuencia[f])}</th><td><strong>${t.precioHora[f]} €</strong></td></tr>`).join("")}</tbody>
            </table>
            <h4>Horas orientativas</h4>
            <ul class="tarifa__horas">${t.tamanos.map((z) => `<li><span>${esc(z.texto)}</span><b>${z.horas ? horas(z.horas) : "a medida"}</b></li>`).join("")}</ul>
            <p class="tarifa__nota">Mínimo ${t.minHoras} horas por visita.</p>
          </article>`;
  }).join("") + "\n        ";
}

function htmlZonas(D) {
  const lista = (z) => z.map((n) => `<li>${esc(n)}</li>`).join("");
  return `<div><h3>Madrid capital</h3><ul class="zonas__lista">${lista(D.zonas.capital)}</ul></div><div><h3>Alrededores</h3><ul class="zonas__lista">${lista(D.zonas.alrededores)}</ul></div>`;
}

function htmlFaq(D) {
  return D.faq.map((f) => `<details><summary>${esc(f.p)}</summary><p>${esc(f.r)}</p></details>`).join("");
}

function jsonLd(D) {
  const c = D.config;
  const empresa = {
    "@context": "https://schema.org",
    "@type": "CleaningService",
    "@id": `${URL_BASE}/#empresa`,
    name: c.nombre,
    url: `${URL_BASE}/`,
    logo: `${URL_BASE}/assets/logo-512.png`,
    image: `${URL_BASE}/assets/og-tuservicio.jpg`,
    description: "Empresa de limpieza de pisos y oficinas en Madrid, con productos incluidos y precio por hora cerrado antes de empezar.",
    telephone: `+${c.telefono}`,
    email: c.email,
    priceRange: "€€",
    address: { "@type": "PostalAddress", addressLocality: "Madrid", addressRegion: "Comunidad de Madrid", addressCountry: "ES" },
    areaServed: [
      { "@type": "City", name: "Madrid" },
      { "@type": "AdministrativeArea", name: "Comunidad de Madrid" },
    ],
    openingHoursSpecification: [{ "@type": "OpeningHoursSpecification", dayOfWeek: HORARIO.dias, opens: HORARIO.abre, closes: HORARIO.cierra }],
    contactPoint: { "@type": "ContactPoint", telephone: `+${c.telefono}`, contactType: "customer service", availableLanguage: "Spanish" },
    hasOfferCatalog: {
      "@type": "OfferCatalog",
      name: "Servicios de limpieza",
      itemListElement: D.servicios.map((s) => ({
        "@type": "Offer",
        itemOffered: { "@type": "Service", name: s.titulo, description: s.texto, areaServed: "Madrid" },
        priceSpecification: { "@type": "UnitPriceSpecification", price: desde(D, s.id), priceCurrency: "EUR", unitCode: "HUR", valueAddedTaxIncluded: true },
      })),
    },
  };
  const faq = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: D.faq.map((f) => ({ "@type": "Question", name: f.p, acceptedAnswer: { "@type": "Answer", text: f.r } })),
  };
  // "</" dentro de un <script> lo cerraría antes de tiempo.
  const bloque = (o) => `<script type="application/ld+json">\n${JSON.stringify(o, null, 2).replace(/<\//g, "<\\/")}\n</script>`;
  return `\n  ${bloque(empresa)}\n  ${bloque(faq)}\n  `;
}

function sustituir(html, nombre, contenido) {
  const re = new RegExp(`(<!-- datos:${nombre} -->)[\\s\\S]*?(<!-- /datos:${nombre} -->)`);
  if (!re.test(html)) throw new Error(`index.html no tiene los marcadores <!-- datos:${nombre} --> … <!-- /datos:${nombre} -->`);
  return html.replace(re, (_, abre, cierra) => `${abre}${contenido}${cierra}`);
}

const D = cargarDatos();
const actual = readFileSync(HTML, "utf8");
let nuevo = actual;
nuevo = sustituir(nuevo, "servicios", `${htmlServicios(D)}\n        `);
nuevo = sustituir(nuevo, "precios", htmlPrecios(D));
nuevo = sustituir(nuevo, "zonas", htmlZonas(D));
nuevo = sustituir(nuevo, "faq", htmlFaq(D));
nuevo = sustituir(nuevo, "jsonld", jsonLd(D));

if (process.argv.includes("--comprobar")) {
  if (nuevo !== actual) {
    console.error("index.html está desfasado respecto a js/datos.js. Ejecuta sincronizar_html.mjs sin --comprobar.");
    process.exit(1);
  }
  console.log("index.html está sincronizado con js/datos.js.");
} else if (nuevo === actual) {
  console.log("Sin cambios: index.html ya estaba sincronizado.");
} else {
  writeFileSync(HTML, nuevo);
  console.log(`index.html actualizado: ${D.servicios.length} servicios, ${D.faq.length} preguntas y JSON-LD.`);
}
