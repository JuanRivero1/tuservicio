/* ===== TUservicio · interacción ===== */
(() => {
  "use strict";
  const D = window.TUSERVICIO;
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const raiz = document.documentElement;
  const reducirMovimiento = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const euros = (n) => `${Number.isInteger(n) ? n : n.toFixed(2).replace(".", ",")} €`;
  const horas = (h) => `${String(h).replace(".", ",")} h`;
  const enlaceWhatsapp = (texto) => `https://wa.me/${D.config.telefono}?text=${encodeURIComponent(texto)}`;

  /* ---------- Tema claro / oscuro ---------- */
  const btnTema = $("#btnTema");
  const pintarTema = () => {
    const oscuro = raiz.dataset.tema === "oscuro";
    btnTema.setAttribute("aria-label", oscuro ? "Cambiar a tema claro" : "Cambiar a tema oscuro");
    btnTema.setAttribute("aria-pressed", String(oscuro));
  };
  btnTema.addEventListener("click", () => {
    raiz.dataset.tema = raiz.dataset.tema === "oscuro" ? "claro" : "oscuro";
    try { localStorage.setItem("tema", raiz.dataset.tema); } catch (e) { /* sin almacenamiento */ }
    pintarTema();
  });
  pintarTema();

  /* ---------- Cabecera y pestañas de sección ---------- */
  const cabecera = $("#cabecera");
  const enlaces = $("#enlaces");
  const pestanas = $$("a", enlaces);
  const secciones = pestanas.map((a) => $(a.hash));
  // Marca la pestaña de la sección que está bajo la cabecera y, en móvil, la desliza a la vista.
  function marcarSeccion() {
    cabecera.classList.toggle("con-sombra", scrollY > 10);
    const linea = cabecera.getBoundingClientRect().bottom + 40;
    let actual = -1;
    secciones.forEach((s, i) => { if (s.getBoundingClientRect().top <= linea) actual = i; });
    pestanas.forEach((a, i) => {
      const activa = i === actual;
      if (activa === a.classList.contains("activo")) return;
      a.classList.toggle("activo", activa);
      if (activa) {
        a.setAttribute("aria-current", "true");
        const izq = a.offsetLeft - (enlaces.clientWidth - a.offsetWidth) / 2;
        enlaces.scrollTo({ left: izq, behavior: reducirMovimiento ? "auto" : "smooth" });
      } else a.removeAttribute("aria-current");
    });
  }
  addEventListener("scroll", marcarSeccion, { passive: true });
  marcarSeccion();

  /* ---------- Enlaces de WhatsApp con mensaje ---------- */
  $$("[data-whatsapp]").forEach((a) => { a.href = enlaceWhatsapp(a.dataset.whatsapp); });

  /* ---------- Calculadora ---------- */
  const calc = $("#calculadora");
  const selTamano = $("#tamano");
  const optFrecuencia = $("#optFrecuencia");
  const optExtras = $("#optExtras");

  const leerCalc = () => {
    const datos = new FormData(calc);
    return {
      servicio: datos.get("servicio"),
      tamano: datos.get("tamano"),
      frecuencia: datos.get("frecuencia"),
      extras: datos.getAll("extras"),
    };
  };

  function presupuesto({ servicio, tamano, frecuencia, extras }) {
    const t = D.tarifas[servicio];
    const z = t.tamanos.find((x) => x.id === tamano) || t.tamanos[0];
    const precioHora = t.precioHora[frecuencia];
    if (z.horas == null) return { aMedida: true, t, z, precioHora };
    const elegidos = D.extras.filter((x) => extras.includes(x.id) && x.servicios.includes(servicio));
    const h = Math.max(t.minHoras, z.horas + elegidos.reduce((s, x) => s + x.horas, 0));
    return { aMedida: false, t, z, precioHora, horas: h, total: h * precioHora, extras: elegidos };
  }

  // Al cambiar de piso a oficina, se rehacen las opciones que dependen del servicio.
  function pintarOpciones() {
    const { servicio, tamano, frecuencia, extras } = leerCalc();
    const t = D.tarifas[servicio];
    const tamanoPrevio = t.tamanos.some((z) => z.id === tamano) ? tamano : t.tamanos[servicio === "piso" ? 2 : 0].id;
    selTamano.innerHTML = t.tamanos.map((z) => `<option value="${z.id}"${z.id === tamanoPrevio ? " selected" : ""}>${z.texto}</option>`).join("");
    const f = frecuencia || "unica";
    optFrecuencia.innerHTML = Object.entries(D.nombresFrecuencia).map(([id, nombre]) =>
      `<label><input type="radio" name="frecuencia" value="${id}"${id === f ? " checked" : ""}><span><b>${nombre}</b><small>${t.precioHora[id]} €/h</small></span></label>`).join("");
    const disponibles = D.extras.filter((x) => x.servicios.includes(servicio));
    optExtras.innerHTML = disponibles.map((x) =>
      `<label><input type="checkbox" name="extras" value="${x.id}"${extras.includes(x.id) ? " checked" : ""}><span>${x.texto} <small>+${horas(x.horas)}</small></span></label>`).join("");
    $("#grupoExtras").hidden = disponibles.length === 0;
  }

  const btnContinuar = $("#btnContinuar");
  function calcular() {
    const p = presupuesto(leerCalc());
    const frec = D.nombresFrecuencia[leerCalc().frecuencia].toLowerCase();
    if (p.aMedida) {
      $("#precioTotal").textContent = "A medida";
      $("#precioDetalle").textContent = `${p.precioHora} €/h · te preparamos un presupuesto`;
      btnContinuar.textContent = "Pedir presupuesto";
    } else {
      $("#precioTotal").textContent = euros(p.total);
      $("#precioDetalle").textContent = `${horas(p.horas)} × ${p.precioHora} €/h · por visita${p.t.precioHora.unica > p.precioHora ? ` (${frec})` : ""}`;
      btnContinuar.textContent = "Reservar";
    }
    pintarResumen(p);
  }

  calc.addEventListener("change", (e) => {
    if (e.target.name === "servicio") pintarOpciones();
    calcular();
  });
  calc.addEventListener("submit", (e) => e.preventDefault());
  pintarOpciones();
  calcular();

  // «Calcular precio» en las tarjetas de servicio: elige el servicio y sube a la calculadora.
  $$("[data-elegir]").forEach((b) => b.addEventListener("click", () => {
    const radio = $(`input[name="servicio"][value="${b.dataset.elegir}"]`, calc);
    radio.checked = true;
    pintarOpciones();
    calcular();
    calc.scrollIntoView({ behavior: reducirMovimiento ? "auto" : "smooth", block: "center" });
    radio.focus({ preventScroll: true });
  }));

  /* ---------- Reserva ---------- */
  const formReserva = $("#formReserva");
  const fecha = $("#fecha");
  const manana = new Date(Date.now() + 864e5);
  fecha.min = manana.toISOString().slice(0, 10);
  fecha.value = fecha.min;

  function textoServicio(p) {
    const frec = D.nombresFrecuencia[leerCalc().frecuencia].toLowerCase();
    const extras = p.extras && p.extras.length ? ` + ${p.extras.map((x) => x.texto.toLowerCase()).join(", ")}` : "";
    return `${p.t.nombre} · ${p.z.texto} · ${frec}${extras}`;
  }

  function pintarResumen(p) {
    $("#formResumen").innerHTML = `
      <span>Tu servicio</span>
      <strong>${textoServicio(p)}</strong>
      <em>${p.aMedida ? `Presupuesto a medida · ${p.precioHora} €/h` : `${euros(p.total)} por visita · ${horas(p.horas)} × ${p.precioHora} €/h`}</em>`;
  }

  function mensajeReserva() {
    const p = presupuesto(leerCalc());
    const d = Object.fromEntries(new FormData(formReserva));
    const dia = new Date(`${d.fecha}T12:00`).toLocaleDateString("es-ES", { weekday: "long", day: "numeric", month: "long" });
    return [
      `Hola, quiero reservar una limpieza con ${D.config.nombre}:`,
      `• Servicio: ${textoServicio(p)}`,
      `• Precio: ${p.aMedida ? "presupuesto a medida" : `${euros(p.total)} (${horas(p.horas)} × ${p.precioHora} €/h)`}`,
      `• Fecha: ${dia}, ${d.hora}`,
      `• Dirección: ${d.direccion}, ${d.cp}`,
      `• Nombre: ${d.nombre}`,
      `• Teléfono: ${d.telefono}`,
      d.notas ? `• Notas: ${d.notas}` : "",
    ].filter(Boolean).join("\n");
  }

  const error = $("#formError");
  function validar() {
    const invalidos = $$("input[required], select[required]", formReserva).filter((c) => !c.checkValidity());
    $$(".campo", formReserva).forEach((c) => c.classList.remove("campo--error"));
    invalidos.forEach((c) => c.closest(".campo").classList.add("campo--error"));
    if (!invalidos.length) { error.hidden = true; return true; }
    const nombres = invalidos.map((c) => $(`label[for="${c.id}"]`).firstChild.textContent.trim().toLowerCase());
    error.textContent = `Revisa: ${nombres.join(", ")}.`;
    error.hidden = false;
    invalidos[0].focus();
    return false;
  }

  formReserva.addEventListener("submit", (e) => {
    e.preventDefault();
    if (!validar()) return;
    open(enlaceWhatsapp(mensajeReserva()), "_blank", "noopener");
  });
  $("#btnEmail").addEventListener("click", () => {
    if (!validar()) return;
    location.href = `mailto:${D.config.email}?subject=${encodeURIComponent("Reserva de limpieza")}&body=${encodeURIComponent(mensajeReserva())}`;
  });

  $("#anio").textContent = new Date().getFullYear();
})();
