/* Aplica el tema guardado antes de pintar la página, para que no parpadee al cargar. */
try { const t = localStorage.getItem("tema"); if (t) document.documentElement.dataset.tema = t; } catch (e) { /* sin almacenamiento */ }
