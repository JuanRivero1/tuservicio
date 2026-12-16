/* ===== TUservicio · datos y configuración =====
   Cambia aquí teléfono, email, precios y textos sin tocar la lógica. */
window.TUSERVICIO = {
  config: {
    nombre: "TUservicio",
    telefono: "34649671247",          // sin espacios ni "+", para WhatsApp
    telefonoBonito: "+34 649 671 247",
    email: "infotuservicioes@gmail.com",
    ciudad: "Madrid y alrededores",
    horario: "lunes a sábado de 8:00 a 20:00",
  },

  // Tarifas por hora (IVA incluido, productos y material incluidos).
  // Las horas de cada tamaño son orientativas; los extras suman tiempo a la misma tarifa.
  tarifas: {
    piso: {
      nombre: "Limpieza de piso",
      precioHora: { unica: 18, quincenal: 16, semanal: 15 },
      minHoras: 2,
      tamanos: [
        { id: "50", texto: "Hasta 50 m² · estudio o 1 dormitorio", horas: 2 },
        { id: "70", texto: "51–70 m² · 2 dormitorios", horas: 2.5 },
        { id: "90", texto: "71–90 m² · 2–3 dormitorios", horas: 3 },
        { id: "120", texto: "91–120 m² · 3–4 dormitorios", horas: 3.5 },
        { id: "150", texto: "121–150 m² · 4 o más dormitorios", horas: 4 },
        { id: "mas", texto: "Más de 150 m² o chalet", horas: null },
      ],
    },
    oficina: {
      nombre: "Limpieza de oficina",
      precioHora: { unica: 20, quincenal: 18, semanal: 17 },
      minHoras: 2,
      tamanos: [
        { id: "80", texto: "Hasta 80 m² · hasta 8 puestos", horas: 2 },
        { id: "150", texto: "81–150 m² · hasta 15 puestos", horas: 3 },
        { id: "250", texto: "151–250 m² · hasta 25 puestos", horas: 4 },
        { id: "mas", texto: "Más de 250 m²", horas: null },
      ],
    },
  },
  extras: [
    { id: "horno", texto: "Horno por dentro", horas: 0.5, servicios: ["piso"] },
    { id: "nevera", texto: "Nevera por dentro", horas: 0.5, servicios: ["piso"] },
    { id: "plancha", texto: "Plancha", horas: 1, servicios: ["piso"] },
    { id: "cristales", texto: "Cristales por dentro", horas: 1, servicios: ["piso", "oficina"] },
  ],
  nombresFrecuencia: { unica: "Una vez", quincenal: "Cada 2 semanas", semanal: "Cada semana" },

  // Tras cambiar servicios o FAQ, ejecuta desde la raíz:
  //   node .claude/skills/tuservicio-seo/scripts/sincronizar_html.mjs
  // para copiarlos al HTML estático y a los datos estructurados de Google.
  servicios: [
    {
      id: "piso", icono: "casa", titulo: "Limpieza de pisos",
      texto: "Limpieza puntual o periódica de tu casa, con productos y material incluidos.",
      incluye: ["Polvo en muebles, estantes y superficies", "Aspirado y fregado de todos los suelos", "Baños completos: sanitarios, ducha, grifería y espejos", "Cocina: encimera, fregadero, frontal de armarios y electrodomésticos por fuera", "Hacer camas y vaciar papeleras"],
    },
    {
      id: "oficina", icono: "oficina", titulo: "Limpieza de oficinas",
      texto: "Oficinas y despachos limpios antes de que llegue tu equipo o cuando se va. Con factura.",
      incluye: ["Mesas, sillas y puestos de trabajo", "Aspirado y fregado de suelos", "Aseos completos y reposición si nos dejas el material", "Zona de office: encimera, fregadero, microondas y cafetera", "Vaciado de papeleras y reciclaje"],
    },
  ],

  faq: [
    { p: "¿Qué incluye la limpieza de un piso?", r: "Polvo en todas las superficies, aspirado y fregado de suelos, baños completos, cocina por fuera (encimera, fregadero, frontales y electrodomésticos), hacer camas y vaciar papeleras. Horno o nevera por dentro, plancha y cristales se añaden como extras." },
    { p: "¿Cuántas horas necesito?", r: "Como referencia, un piso de 70 a 90 m² son unas 3 horas. La calculadora te propone las horas según el tamaño; si tu casa necesita más o menos, lo ajustamos contigo antes de empezar." },
    { p: "¿Traéis los productos y el material?", r: "Sí, están incluidos en el precio. Si prefieres que usemos los tuyos, dínoslo en las notas de la reserva." },
    { p: "¿Tengo que estar en casa durante la limpieza?", r: "No es necesario. Puedes dejarnos las llaves o abrirnos a distancia. Te avisamos por WhatsApp al terminar." },
    { p: "¿Cómo se paga?", r: "Después del servicio, cuando lo hayas revisado: tarjeta, Bizum o transferencia. Para servicios periódicos, una factura al mes." },
    { p: "¿Qué pasa si no quedo satisfecho?", r: "Volvemos y lo repasamos sin coste en las siguientes 48 horas." },
    { p: "¿Puedo cancelar o cambiar la fecha?", r: "Sí, gratis hasta 24 horas antes desde el mismo WhatsApp de confirmación. Con menos antelación se cobra el 50 %." },
    { p: "¿Hacéis fin de obra, cristales, tapicerías u otros servicios?", r: "Escríbenos por WhatsApp o email contándonos qué necesitas y te preparamos un presupuesto sin compromiso." },
    { p: "¿En qué zonas trabajáis?", r: "Madrid capital y municipios a menos de 30 km. Para otras zonas, escríbenos y te decimos si podemos." },
  ],

  zonas: {
    capital: ["Centro", "Arganzuela", "Retiro", "Salamanca", "Chamartín", "Tetuán", "Chamberí", "Fuencarral-El Pardo", "Moncloa-Aravaca", "Latina", "Carabanchel", "Usera", "Puente de Vallecas", "Moratalaz", "Ciudad Lineal", "Hortaleza", "Villaverde", "Villa de Vallecas", "Vicálvaro", "San Blas-Canillejas", "Barajas"],
    alrededores: ["Alcobendas", "San Sebastián de los Reyes", "Tres Cantos", "Pozuelo de Alarcón", "Majadahonda", "Las Rozas", "Boadilla del Monte", "Alcorcón", "Móstoles", "Leganés", "Getafe", "Fuenlabrada", "Rivas-Vaciamadrid", "Coslada", "San Fernando de Henares", "Torrejón de Ardoz"],
  },
};
