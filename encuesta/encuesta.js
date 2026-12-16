/* Motor de la encuesta AHP (comparaciones por pares de Saaty + puntuaciones de clase).
 * Lee window.BLOQUE (bloques/<id>.js) y window.CONFIG (config.js). Sin dependencias.
 */
(function () {
  "use strict";
  var B = window.BLOQUE, C = window.CONFIG || {};
  // Textos que cambian de un bloque a otro; los valores por defecto son los de D1.
  var T = Object.assign({
    paso_entre: "Entre bloques", paso_dentro: "Dentro de los bloques",
    grupo: "Bloque", capa: "Capa",
    tabla_capas: "Las " + B.criterios.length + " capas de " + B.id,
    mapa_resumen: "Ver el mapa preliminar de " + B.id + " calculado con los pesos propuestos",
    mapa_alt: "Mapa preliminar del índice " + B.id,
    titulo_entre: "Importancia de los bloques",
    lead_entre: "Primero, el peso relativo de los cuatro bloques que forman D1. Hay 6 comparaciones; la posición inicial de cada deslizador es la propuesta del consultor.",
    titulo_dentro: "Dentro de los bloques",
    lead_dentro: "Ahora, el peso de cada capa dentro de su bloque. Vulnerabilidad e Impacto histórico tienen una sola capa cada uno, así que no requieren comparación.",
    lead_decisiones: "Tres decisiones abiertas del análisis. La opción marcada como «propuesta» es la del consultor; elija la que considere mejor.",
    nombre_corto: B.id,
    nota_resumen: "Peso de cada " + (B.textos && B.textos.capa ? B.textos.capa : "capa").toLowerCase() + " sobre el total de " + B.id + " (suman 100 %).",
    pregunta_faltante: "¿Falta algún criterio o capa importante para " + B.id + "? ¿Conoce datos mejores que los usados?"
  }, B.textos || {});
  // B.sin_propuesta: el bloque no trae pesos del consultor (parte de pesos iguales) y no se muestran marcas de referencia
  var SINPROP = !!B.sin_propuesta;
  // Sin paso «envio» en B.pasos: el botón de envío se muestra al final del último paso, sin resumen aparte
  var ENVIO_COMPACTO = !!(B.pasos && B.pasos.indexOf("envio") < 0);
  // CONFIG.ENVIO_EN: pestaña de envío centralizado. Cada parte guarda su respuesta en el navegador
  // (clave encuesta_ahp_carga_<ID>) y se envían todas juntas desde esa pestaña.
  var CENTRAL = !!C.ENVIO_EN;
  var CLAVE_CARGA = "encuesta_ahp_carga_" + B.id;
  var LEYENDA = "<div class='leyenda'><span><i></i>Su peso</span>" + (SINPROP ? "" : "<span><i class='r'></i>Propuesta del consultor</span>") + "</div>";
  var CLAVE = "encuesta_ahp_" + B.id + "_" + B.version;
  var RI = { 1: 0, 2: 0, 3: 0.58, 4: 0.90, 5: 1.12, 6: 1.24, 7: 1.32, 8: 1.41, 9: 1.45, 10: 1.49 };
  var VERBAL = { 1: "igual de importante que", 2: "entre igual y moderadamente más importante que",
    3: "moderadamente más importante que", 4: "entre moderada y fuertemente más importante que",
    5: "fuertemente más importante que", 6: "entre fuerte y muy fuertemente más importante que",
    7: "muy fuertemente más importante que", 8: "entre muy fuerte y extremadamente más importante que",
    9: "extremadamente más importante que" };
  var PASOS = [
    { id: "inicio", txt: "Presentación" },
    { id: "entre", txt: T.paso_entre },
    { id: "dentro", txt: T.paso_dentro },
    { id: "intra", txt: "Dentro de las capas" },
    { id: "decisiones", txt: "Decisiones" },
    { id: "envio", txt: C.ENVIO_EN ? "Resumen" : "Resumen y envío" }
  ].filter(function (p) { return !B.pasos || B.pasos.indexOf(p.id) >= 0; });

  // ── Utilidades ──────────────────────────────────────────────────────────
  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
  function esc(t) { return String(t == null ? "" : t).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function pct(w) { return (100 * w).toFixed(1).replace(".", ",") + " %"; }
  function num(x, d) { return x.toFixed(d == null ? 2 : d).replace(".", ","); }
  function uid() { return "xxxxxxxx".replace(/x/g, function () { return (Math.random() * 16 | 0).toString(16); }) + Date.now().toString(36); }
  function clon(o) { return JSON.parse(JSON.stringify(o)); }
  function nivel(id) { return B.niveles.filter(function (n) { return n.id === id; })[0]; }

  // ── AHP ─────────────────────────────────────────────────────────────────
  function pares(items) {
    var p = [];
    for (var i = 0; i < items.length; i++) for (var j = i + 1; j < items.length; j++) p.push([items[i].id, items[j].id]);
    return p;
  }
  function evaluar(niv, juicios) {
    var ids = niv.items.map(function (x) { return x.id; }), n = ids.length, A = [], i, j;
    for (i = 0; i < n; i++) { A.push([]); for (j = 0; j < n; j++) A[i].push(1); }
    pares(niv.items).forEach(function (p) {
      var a = juicios[p[0] + "|" + p[1]] || 1, i = ids.indexOf(p[0]), j = ids.indexOf(p[1]);
      A[i][j] = a; A[j][i] = 1 / a;
    });
    var w = ids.map(function () { return 1 / n; });
    for (var it = 0; it < 300; it++) {
      var v = A.map(function (f) { return f.reduce(function (s, x, k) { return s + x * w[k]; }, 0); });
      var s = v.reduce(function (a, b) { return a + b; }, 0);
      v = v.map(function (x) { return x / s; });
      var d = v.reduce(function (m, x, k) { return Math.max(m, Math.abs(x - w[k])); }, 0);
      w = v; if (d < 1e-12) break;
    }
    var lam = A.reduce(function (s, f, k) { return s + f.reduce(function (t, x, m) { return t + x * w[m]; }, 0) / w[k]; }, 0) / n;
    var cr = n > 2 ? ((lam - n) / (n - 1)) / RI[n] : 0;
    // par más inconsistente: mayor |log(a_ij · w_j / w_i)|
    var peor = null;
    if (n > 2) pares(niv.items).forEach(function (p) {
      var i = ids.indexOf(p[0]), j = ids.indexOf(p[1]), e = Math.abs(Math.log(A[i][j] * w[j] / w[i]));
      if (!peor || e > peor.e) peor = { e: e, clave: p[0] + "|" + p[1], sugerido: saatyCercano(w[i] / w[j]) };
    });
    var pesos = {}; ids.forEach(function (id, k) { pesos[id] = w[k]; });
    return { pesos: pesos, cr: Math.max(0, cr), peor: peor };
  }
  function saatyCercano(r) {
    var vals = [];
    for (var k = 1; k <= 9; k++) { vals.push(k); vals.push(1 / k); }
    return vals.reduce(function (b, v) { return Math.abs(Math.log(v / r)) < Math.abs(Math.log(b / r)) ? v : b; }, 1);
  }
  // posición del deslizador (−8…8, izquierda = gana el primero) ↔ valor de Saaty
  function aPos(a) { return a >= 1 ? -(Math.round(a) - 1) : Math.round(1 / a) - 1; }
  function aVal(p) { p = +p; return p < 0 ? 1 - p : p > 0 ? 1 / (1 + p) : 1; }
  function crClase(cr) { return cr <= 0.10 ? "ok" : cr <= 0.20 ? "warn" : "err"; }

  // ── Estado ──────────────────────────────────────────────────────────────
  function estadoInicial() {
    var e = { id: uid(), iniciado: new Date().toISOString(), paso: 0, enviado: null,
      respondente: { nombre: "", institucion: "", institucion_otra: "", cargo: "", email: "", anios: "", especialidad: "" },
      consentimiento: false, niveles: {}, puntuaciones: {}, decisiones: {}, parametros: {}, comentario_general: "", criterio_faltante: "" };
    B.niveles.forEach(function (n) { e.niveles[n.id] = { juicios: clon(n.juicios), confianza: "", sin_opinion: false, comentario: "", modificado: false }; });
    B.puntuaciones.forEach(function (p) {
      var c = {}; p.clases.forEach(function (k) { c[k.id] = k.v; });
      e.puntuaciones[p.id] = { clases: c, sin_opinion: false, comentario: "", modificado: false };
    });
    B.parametros.forEach(function (p) { e.parametros[p.id] = { v: p.v, sin_opinion: true }; });
    return e;
  }
  var E;
  try { E = JSON.parse(localStorage.getItem(CLAVE)); } catch (err) { E = null; }
  if (!E || !E.niveles) E = estadoInicial();
  // Datos del experto compartidos entre pestañas (dimensiones, D1, D2, D3) del mismo navegador
  // CONFIG.DATOS_EN: pestaña donde se piden los datos (una sola vez); las demás los leen de ahí.
  var CLAVE_R = "encuesta_ahp_respondente";
  var DATOS_AQUI = !C.DATOS_EN || C.DATOS_EN.toUpperCase() === B.id;
  var PESTANA_DATOS = (C.BLOQUES || []).filter(function (b) { return C.DATOS_EN && b.id === C.DATOS_EN; })[0];
  var NOMBRE_PESTANA_DATOS = PESTANA_DATOS ? PESTANA_DATOS.txt : "la primera pestaña";
  if (!DATOS_AQUI || !E.respondente.nombre) {
    try {
      var rc = JSON.parse(localStorage.getItem(CLAVE_R));
      if (rc && rc.respondente) {
        Object.assign(E.respondente, rc.respondente);
        E.consentimiento = DATOS_AQUI ? (E.consentimiento || !!rc.consentimiento) : !!rc.consentimiento;
      }
    } catch (err) { /* sin almacenamiento */ }
  }
  var tGuardado;
  function guardar() {
    try { localStorage.setItem(CLAVE, JSON.stringify(E)); } catch (err) { /* sin almacenamiento */ }
    if (DATOS_AQUI && E.respondente.nombre) try {
      var prev = JSON.parse(localStorage.getItem(CLAVE_R) || "{}");
      localStorage.setItem(CLAVE_R, JSON.stringify({ respondente: E.respondente, consentimiento: E.consentimiento, experto_id: prev.experto_id || uid() }));
    } catch (err) { /* sin almacenamiento */ }
    if (CENTRAL) try {
      var mod = Object.keys(E.niveles).some(function (k) { return E.niveles[k].modificado; }) ||
        Object.keys(E.puntuaciones).some(function (k) { return E.puntuaciones[k].modificado; }) ||
        Object.keys(E.decisiones).length > 0 || !!E.comentario_general || !!E.criterio_faltante;
      localStorage.setItem(CLAVE_CARGA, JSON.stringify({ carga: carga(), titulo: B.titulo, paso_max: E.paso_max || 0,
        n_pasos: PASOS.length, modificado: mod, sin_propuesta: SINPROP, actualizado: new Date().toISOString() }));
    } catch (err) { /* sin almacenamiento */ }
    var g = $("#guardado"); if (!g) return;
    clearTimeout(tGuardado);
    g.textContent = "Borrador guardado en este navegador · " + new Date().toLocaleTimeString("es-CO", { hour: "2-digit", minute: "2-digit" });
  }

  // Referencias (juicios precargados)
  var REF = {};
  B.niveles.forEach(function (n) { REF[n.id] = evaluar(n, n.juicios); });

  function pesosGlobales(usarRef) {
    var g = {}, nb = nivel("bloques");
    var wb = usarRef ? REF.bloques.pesos : evaluar(nb, E.niveles.bloques.juicios).pesos;
    B.criterios.forEach(function (c) {
      var nv = B.niveles.filter(function (n) { return n.padre === c.bloque && n.seccion === "dentro"; })[0];
      var wl = 1;
      if (nv) wl = (usarRef ? REF[nv.id] : evaluar(nv, E.niveles[nv.id].juicios)).pesos[c.id];
      g[c.id] = wb[c.bloque] * wl;
    });
    return g;
  }

  // ── Render ──────────────────────────────────────────────────────────────
  function renderCabecera() {
    $("#titulo").textContent = B.titulo;
    $("#subtitulo").textContent = B.subtitulo;
    $("#pie-proyecto").textContent = (C.PROYECTO || "") + (C.CONSULTOR ? " · Consultor: " + C.CONSULTOR : "");
    document.title = "Consulta a expertos — " + B.titulo;
    if (C.BLOQUES && C.BLOQUES.length > 1 && !$(".bloques")) {
      var nb = document.createElement("nav");
      nb.className = "bloques"; nb.setAttribute("aria-label", "Partes de la consulta");
      nb.innerHTML = "<div class='bloques-in'>" + C.BLOQUES.map(function (b, k) {
        var t = "<span class='bn'>" + (k + 1) + "</span>" + esc(b.txt);
        return b.id.toUpperCase() === B.id ? "<span class='bq activo' aria-current='page'>" + t + "</span>" : "<a class='bq' href='?b=" + esc(b.id) + "'>" + t + "</a>";
      }).join("") + "</div>";
      var top = $(".top"); top.insertBefore(nb, top.firstChild);
    }
    $("#pasos").innerHTML = PASOS.map(function (p, i) {
      return "<button type='button' data-paso='" + i + "'><span class='n'>" + (i + 1) + "</span>" + esc(p.txt) + "</button>";
    }).join("");
    $$("#pasos button").forEach(function (b) { b.addEventListener("click", function () { ir(+b.dataset.paso); }); });
  }

  function htmlInicio() {
    var r = E.respondente, g = pesosGlobales(true);
    var filas = B.criterios.map(function (c) {
      var nb = nivel("bloques").items.filter(function (x) { return x.id === c.bloque; })[0];
      var it = null;
      B.niveles.forEach(function (n) { n.items.forEach(function (x) { if (x.id === c.id) it = x; }); });
      var desc = (it && it.desc) || c.desc || "";
      return "<tr><td><b>" + esc(c.nombre) + "</b></td><td><span class='tag'>" + esc(nb.nombre) + "</span></td><td>" + esc(desc) + "</td><td class='num'>" + pct(g[c.id]) + "</td></tr>";
    }).join("");
    var inst = B.instituciones.map(function (i) { return "<option" + (r.institucion === i ? " selected" : "") + ">" + esc(i) + "</option>"; }).join("");
    var datos;
    if (DATOS_AQUI) datos = htmlDatos(r, inst);
    else if (!validar().length) datos = "<div class='card suave'><p style='margin:0'>Responde como <b>" + esc(r.nombre) + "</b> · " + esc(r.institucion + (r.institucion_otra ? " — " + r.institucion_otra : "")) +
      ". Sus datos se registran una sola vez, en la pestaña «" + esc(NOMBRE_PESTANA_DATOS) + "». <a href='?b=" + esc(C.DATOS_EN) + "&datos=1'>Cambiar mis datos</a></p></div>";
    else datos = "<div class='aviso warn'><b>Antes de responder, registre sus datos</b> (nombre, institución y autorización) en la pestaña «" + esc(NOMBRE_PESTANA_DATOS) + "». Se piden una sola vez y valen para todas las pestañas. " +
      "<a class='btn' style='display:block;width:fit-content;margin-top:10px;text-decoration:none' href='?b=" + esc(C.DATOS_EN) + "&datos=1'>Ir a registrar mis datos</a></div>";
    return "" +
      "<h2>Presentación</h2><p class='lead'>Tiempo estimado: " + esc(B.minutos) + " minutos. Sus respuestas se guardan en este navegador mientras avanza: puede cerrar la página y retomarla después." +
      (DATOS_AQUI && C.DATOS_EN ? " Empiece por sus datos: se piden solo aquí y valen para todas las pestañas." : "") + "</p>" +
      datos +
      "<div class='card'>" + B.intro.map(function (p) { return "<p>" + p + "</p>"; }).join("") + "</div>" +
      (B.tarjetas ? B.tarjetas.map(function (t) { return "<div class='card'><h3>" + esc(t.titulo) + "</h3>" + t.html + "</div>"; }).join("") :
      "<div class='card'><h3>" + esc(T.tabla_capas) + "</h3><p class='nota'>Peso propuesto por el consultor, sobre el total de " + esc(B.id) + ".</p><div class='tw'><table><thead><tr><th>" + esc(T.capa) + "</th><th>" + esc(T.grupo) + "</th><th>Qué mide</th><th class='num'>Peso propuesto</th></tr></thead><tbody>" + filas + "</tbody></table></div>" +
      (B.mapa ? "<details><summary>" + esc(T.mapa_resumen) + "</summary><img src='" + esc(B.mapa) + "' alt='" + esc(T.mapa_alt) + "' loading='lazy'></details>" : "") +
      "</div>") +
      "<div class='card suave'><h3>Cómo se responde</h3><p>La mayoría de las preguntas comparan dos elementos. Mueva el deslizador hacia el que considere más importante; cuanto más lejos del centro, más importante. En el centro, los dos pesan igual. Es la escala de Saaty (1980):</p>" +
      "<div class='escala'><div><b>1</b>Igual de importantes</div><div><b>3</b>Moderadamente más importante</div><div><b>5</b>Fuertemente más importante</div><div><b>7</b>Muy fuertemente más importante</div><div><b>9</b>Extremadamente más importante</div></div>" +
      "<p style='margin-top:12px'>Los pesos resultantes y la <b>razón de consistencia</b> (RC) se calculan a medida que responde. Una RC de hasta 0,10 indica juicios coherentes entre sí; si la supera, la página le señala el par que más se aparta y le sugiere un valor. Puede aceptar la sugerencia o mantener su juicio.</p></div>";
  }

  function htmlDatos(r, inst) {
    return"<div class='card'><h3>Sus datos</h3><p class='nota'>Sirven para ponderar y documentar la consulta. En los informes los resultados se presentan agregados; solo se nombra a las instituciones participantes.</p><div class='grid2'>" +
      "<label class='campo'>Nombre y apellidos<input type='text' data-r='nombre' value='" + esc(r.nombre) + "' autocomplete='name'></label>" +
      "<label class='campo'>Institución<select data-r='institucion'><option value=''>Seleccione…</option>" + inst + "</select></label>" +
      "<label class='campo' id='campo-otra'" + (/Otra|Universidad/.test(r.institucion) ? "" : " hidden") + ">¿Cuál?<input type='text' data-r='institucion_otra' value='" + esc(r.institucion_otra) + "'></label>" +
      "<label class='campo'>Cargo o rol <span class='opc'>(opcional)</span><input type='text' data-r='cargo' value='" + esc(r.cargo) + "'></label>" +
      "<label class='campo'>Especialidad <span class='opc'>(opcional)</span><input type='text' data-r='especialidad' value='" + esc(r.especialidad) + "' placeholder='p. ej., manglares, riesgo costero, SIG…'></label>" +
      "<label class='campo'>Años de experiencia en el archipiélago <span class='opc'>(opcional)</span><input type='number' min='0' max='70' data-r='anios' value='" + esc(r.anios) + "'></label>" +
      "<label class='campo'>Correo electrónico <span class='opc'>(opcional, para enviarle los resultados)</span><input type='email' data-r='email' value='" + esc(r.email) + "' autocomplete='email'></label>" +
      "</div><label class='check'><input type='checkbox' id='consent'" + (E.consentimiento ? " checked" : "") + "><span>Autorizo el tratamiento de mis datos personales con el único fin de esta consultoría, conforme a la Ley 1581 de 2012 de Colombia. Mis respuestas individuales no se publicarán con mi nombre.</span></label><div id='aviso-datos'></div></div>";
  }

  function htmlNivel(n) {
    var st = E.niveles[n.id];
    var items = "<div class='items'>" + n.items.map(function (x) { return "<div class='item'><b>" + esc(x.nombre) + "</b>" + esc(x.desc) + "</div>"; }).join("") + "</div>";
    var ticks = "<div class='ticks' aria-hidden='true'>" + [9, 8, 7, 6, 5, 4, 3, 2, 1, 2, 3, 4, 5, 6, 7, 8, 9].map(function (k) { return "<span>" + (k % 2 ? k : "·") + "</span>"; }).join("") + "</div>";
    var nombres = {}; n.items.forEach(function (x) { nombres[x.id] = x.nombre; });
    var filas = pares(n.items).map(function (p) {
      var k = p[0] + "|" + p[1];
      return "<div class='par' data-par='" + k + "'><div class='par-fila'><div class='lado izq'>" + esc(nombres[p[0]]) + "</div>" +
        "<div class='slider'><input type='range' min='-8' max='8' step='1' value='" + aPos(st.juicios[k] || 1) + "' data-nivel='" + n.id + "' data-par='" + k + "' aria-label='" + esc(nombres[p[0]] + " frente a " + nombres[p[1]]) + "'>" + ticks + "</div>" +
        "<div class='lado der'>" + esc(nombres[p[1]]) + "</div></div><div class='lectura'></div><div class='sug'></div></div>";
    }).join("");
    var conf = ["", "1 · Muy poca", "2 · Poca", "3 · Media", "4 · Alta", "5 · Muy alta"].map(function (t, i) {
      return "<option value='" + (i || "") + "'" + (String(st.confianza) === String(i || "") ? " selected" : "") + ">" + (t || "Seleccione…") + "</option>";
    }).join("");
    return "<div class='card' id='nivel-" + n.id + "' data-nivel='" + n.id + "'><h3>" + esc(n.titulo) + "</h3><p class='pregunta'>" + esc(n.pregunta) + "</p>" + items +
      "<div class='pares" + (st.sin_opinion ? " desactivado" : "") + "'>" + filas + "</div>" +
      "<div class='res'><div><div class='barras'></div>" + LEYENDA + "</div>" +
      (n.items.length > 2 ? "<div class='cr'></div>" : "<div></div>") + "</div>" +
      (C.SIN_CONFIANZA
        ? "<details class='coment'" + (st.comentario ? " open" : "") + "><summary>Añadir un comentario (opcional)</summary><textarea data-com='" + n.id + "' aria-label='Comentario'>" + esc(st.comentario) + "</textarea></details>"
        : "<div class='extra'><label class='campo'>Su confianza en estos juicios<select data-conf='" + n.id + "'>" + conf + "</select></label>" +
          "<label class='campo'>Comentario <span class='opc'>(opcional: razones, matices, fuentes)</span><textarea data-com='" + n.id + "'>" + esc(st.comentario) + "</textarea></label></div>") +
      "<label class='check'><input type='checkbox' data-sinop='" + n.id + "'" + (st.sin_opinion ? " checked" : "") + "><span>Prefiero no opinar sobre esta comparación (no se tendrá en cuenta en el promedio).</span></label></div>";
  }

  function htmlPuntuacion(p) {
    var st = E.puntuaciones[p.id];
    var filas = p.clases.map(function (k) {
      return "<div class='clase'><div class='nom'>" + esc(k.nombre) + "<small>Propuesta: " + num(k.v, 2) + "</small></div>" +
        "<input type='range' min='0' max='1' step='0.05' value='" + st.clases[k.id] + "' data-punt='" + p.id + "' data-clase='" + k.id + "' aria-label='" + esc(k.nombre) + "'>" +
        "<div class='v'>" + num(+st.clases[k.id], 2) + "</div></div>";
    }).join("");
    return "<div class='card' data-puntcard='" + p.id + "'><h3>" + esc(p.titulo) + "</h3><p class='pregunta'>" + esc(p.pregunta) + "</p>" +
      "<div class='clases" + (st.sin_opinion ? " desactivado" : "") + "'>" + filas + "</div>" +
      "<div class='extra'><div></div><label class='campo'>Comentario <span class='opc'>(opcional)</span><textarea data-pcom='" + p.id + "'>" + esc(st.comentario) + "</textarea></label></div>" +
      "<label class='check'><input type='checkbox' data-psinop='" + p.id + "'" + (st.sin_opinion ? " checked" : "") + "><span>Prefiero no opinar sobre esta pregunta.</span></label></div>";
  }

  function htmlSeccion(sec, titulo, lead) {
    var h = "<h2>" + esc(titulo) + "</h2><p class='lead'>" + lead + "</p>";
    B.niveles.filter(function (n) { return n.seccion === sec; }).forEach(function (n) { h += htmlNivel(n); });
    return h;
  }

  function htmlIntra() {
    var h = htmlSeccion("intra", "Dentro de las capas",
      "Algunas capas combinan varios componentes, y otras asignan una puntuación de 0 a 1 a cada clase o categoría. Las preguntas marcadas como opcionales son técnicas: si no son de su especialidad, marque «prefiero no opinar».");
    B.puntuaciones.forEach(function (p) { h += htmlPuntuacion(p); });
    return h;
  }

  function htmlDecisiones() {
    var h = "<h2>Decisiones metodológicas</h2><p class='lead'>" + T.lead_decisiones + "</p>";
    var temaPrev = null;
    B.decisiones.forEach(function (d) {
      if (d.tema && d.tema !== temaPrev) { h += "<h3 class='tema'>" + esc(d.tema) + "</h3>"; temaPrev = d.tema; }
      var abierta = !d.opciones.some(function (o) { return o.propuesta; });
      h += "<div class='card'><h3>" + esc(d.pregunta) + (abierta ? " <span class='tag'>abierta: sin propuesta</span>" : "") + "</h3>" + (d.nota ? "<p class='nota'>" + esc(d.nota) + "</p>" : "") + "<div class='opciones'>" +
        d.opciones.map(function (o) {
          return "<label><input type='radio' name='dec-" + d.id + "' value='" + o.id + "' data-dec='" + d.id + "'" + (E.decisiones[d.id] === o.id ? " checked" : "") + "><span>" + esc(o.txt) + (o.propuesta ? "<span class='prop'>propuesta</span>" : "") + "</span></label>";
        }).join("") + "</div></div>";
    });
    if (B.parametros.length) h += "<div class='card'><h3>Parámetros espaciales <span class='tag'>opcional</span></h3><p class='nota'>Solo si tiene conocimiento local para proponer otro valor. Si no, deje marcado «sin opinión».</p>" +
      B.parametros.map(function (p) {
        var st = E.parametros[p.id];
        return "<div class='param'><div><b>" + esc(p.nombre) + "</b><div class='nota'>" + esc(p.desc) + " Propuesta: " + p.v + " " + esc(p.unidad) + ".</div>" +
          "<label class='check' style='margin-top:4px'><input type='checkbox' data-parsin='" + p.id + "'" + (st.sin_opinion ? " checked" : "") + "><span>Sin opinión</span></label></div>" +
          "<div class='unidad'><input type='number' min='" + p.min + "' max='" + p.max + "' step='" + p.paso + "' value='" + st.v + "' data-par-v='" + p.id + "'" + (st.sin_opinion ? " disabled" : "") + " aria-label='" + esc(p.nombre) + "'>" + esc(p.unidad) + "</div></div>";
      }).join("") + "</div>";
    h += "<div class='card'><label class='campo'>" + esc(T.pregunta_faltante) + " <span class='opc'>(opcional)</span><textarea data-gen='criterio_faltante'>" + esc(E.criterio_faltante) + "</textarea></label>" +
      "<label class='campo' style='margin-top:14px'>Comentario general <span class='opc'>(opcional)</span><textarea data-gen='comentario_general'>" + esc(E.comentario_general) + "</textarea></label></div>";
    return h;
  }

  function htmlEnvio() {
    return (CENTRAL ? "<h2>Resumen</h2><p class='lead'>Revise sus pesos. Puede volver a cualquier sección para cambiarlos. Las respuestas de todas las partes se envían juntas al final, desde la pestaña de envío.</p>" :
      "<h2>Resumen y envío</h2><p class='lead'>Revise sus pesos. Puede volver a cualquier sección antes de enviar. Si cambia de opinión después de enviar, puede corregir y volver a enviar: se conservará su última respuesta.</p>") +
      "<div id='resumen'></div>";
  }

  function navHtml(i) {
    return "<div class='nav'>" + (i > 0 ? "<button type='button' class='btn sec' data-ir='" + (i - 1) + "'>← Anterior</button>" : "<span></span>") +
      (i < PASOS.length - 1 ? "<button type='button' class='btn' data-ir='" + (i + 1) + "'>Siguiente →</button>" : "") + "</div>";
  }

  function renderTodo() {
    var app = $("#app");
    var cons = {
      inicio: htmlInicio,
      entre: function () { return htmlSeccion("entre", T.titulo_entre, T.lead_entre); },
      dentro: function () { return htmlSeccion("dentro", T.titulo_dentro, T.lead_dentro); },
      intra: htmlIntra, decisiones: htmlDecisiones, envio: htmlEnvio
    };
    app.innerHTML = PASOS.map(function (p, i) {
      var extra = (i === PASOS.length - 1 && ENVIO_COMPACTO) ? "<div id='resumen' style='margin-top:24px'></div>" : "";
      return "<section class='paso' data-paso='" + i + "'>" + cons[p.id]() + extra + navHtml(i) + "</section>";
    }).join("");
    B.niveles.forEach(function (n) { actualizarNivel(n.id); });
    enlazar();
    // ?datos=1 (enlace «Cambiar mis datos» / «Ir a registrar mis datos»): abrir en el formulario de datos
    var irDatos = DATOS_AQUI && new URLSearchParams(location.search).get("datos") === "1";
    ir(irDatos ? 0 : (E.paso || 0), true);
    if (irDatos) { var fd = $("[data-r='nombre']"); if (fd) { fd.scrollIntoView({ block: "center" }); fd.focus({ preventScroll: true }); } }
  }

  function actualizarNivel(id) {
    var n = nivel(id), st = E.niveles[id], card = $("#nivel-" + id);
    if (!card) return;
    var r = evaluar(n, st.juicios), ref = REF[id];
    var nombres = {}; n.items.forEach(function (x) { nombres[x.id] = x.nombre; });
    $$(".par", card).forEach(function (el) {
      var k = el.dataset.par, a = st.juicios[k] || 1, ids = k.split("|");
      var izq = $(".lado.izq", el), der = $(".lado.der", el);
      izq.classList.toggle("gana", a > 1); der.classList.toggle("gana", a < 1);
      var txt;
      if (Math.abs(a - 1) < 1e-9) txt = "<b>" + esc(nombres[ids[0]]) + "</b> es igual de importante que <b>" + esc(nombres[ids[1]]) + "</b> <em>(1)</em>";
      else {
        var g = a > 1 ? ids[0] : ids[1], p = a > 1 ? ids[1] : ids[0], v = Math.round(a > 1 ? a : 1 / a);
        txt = "<b>" + esc(nombres[g]) + "</b> es " + VERBAL[v] + " <b>" + esc(nombres[p]) + "</b> <em>(" + v + ")</em>";
      }
      $(".lectura", el).innerHTML = txt;
      var s = r.cr > 0.10 && !st.sin_opinion && r.peor && r.peor.clave === k;
      el.classList.toggle("sugerido", s);
      if (s) {
        var sv = r.peor.sugerido, sg = sv >= 1 ? ids[0] : ids[1], vv = Math.round(sv >= 1 ? sv : 1 / sv);
        $(".sug", el).innerHTML = "Este es el juicio que más se aparta del resto. Valor coherente: " +
          (vv === 1 ? "igual de importantes (1)" : esc(nombres[sg]) + " " + vv) +
          "<button type='button' data-aplicar='" + id + "' data-par='" + k + "' data-v='" + sv + "'>Aplicar</button>";
      }
    });
    $(".barras", card).innerHTML = n.items.map(function (x) {
      return "<div class='barra'><span>" + esc(x.nombre) + "</span><div class='pista'><div class='valor' style='width:" + (100 * r.pesos[x.id]).toFixed(1) + "%'></div>" +
        (SINPROP ? "" : "<div class='ref' style='left:" + (100 * ref.pesos[x.id]).toFixed(1) + "%' title='Propuesta: " + pct(ref.pesos[x.id]) + "'></div>") + "</div><span class='pct'>" + pct(r.pesos[x.id]) + "</span></div>";
    }).join("");
    var crEl = $(".cr", card);
    if (crEl) {
      var c = crClase(r.cr);
      crEl.className = "cr " + c;
      crEl.innerHTML = "Razón de consistencia<b>" + num(r.cr, 2) + "</b>" + (c === "ok" ? "Coherente" : c === "warn" ? "Revise el par señalado" : "Juicios contradictorios");
    }
  }

  function renderResumen() {
    var g = pesosGlobales(false), gr = pesosGlobales(true);
    var faltan = validar();
    var crs = B.niveles.filter(function (n) { return n.items.length > 2; }).map(function (n) {
      var st = E.niveles[n.id], r = evaluar(n, st.juicios), c = st.sin_opinion ? "" : crClase(r.cr);
      return "<tr><td>" + esc(n.titulo) + "</td><td class='num'>" + (st.sin_opinion ? "sin opinión" : "<span class='cr " + c + "' style='padding:2px 8px;min-width:0;display:inline-block'>" + num(r.cr, 2) + "</span>") + "</td></tr>";
    }).join("");
    var mal = B.niveles.some(function (n) { return n.items.length > 2 && !E.niveles[n.id].sin_opinion && evaluar(n, E.niveles[n.id].juicios).cr > 0.10; });
    var esc_ = Math.max.apply(null, B.criterios.map(function (c) { return Math.max(g[c.id], gr[c.id]); })) * 1.1;
    var filas = B.criterios.map(function (c) {
      var nb = nivel("bloques").items.filter(function (x) { return x.id === c.bloque; })[0];
      return "<div class='barra'><span>" + esc(c.nombre) + " <small style='color:var(--muted)'>· " + esc(nb.nombre) + "</small></span><div class='pista'><div class='valor' style='width:" + (100 * g[c.id] / esc_).toFixed(1) + "%'></div>" +
        (SINPROP ? "" : "<div class='ref' style='left:" + (100 * gr[c.id] / esc_).toFixed(1) + "%'></div>") + "</div><span class='pct'>" + pct(g[c.id]) + "</span></div>";
    }).join("");
    var envio = (E.enviado && !CENTRAL) ? "<div class='aviso ok'>Respuestas enviadas el " + new Date(E.enviado).toLocaleString("es-CO") + ". Gracias. Si modifica algo, puede volver a enviarlas.</div>" : "";
    $("#resumen").innerHTML = envio +
      (faltan.length ? "<div class='aviso " + (CENTRAL ? "warn" : "err") + "'>" + (CENTRAL ? "Recuerde que para enviar hará falta: " : "Antes de enviar falta: ") + faltan.map(esc).join("; ") + ".</div>" : "") +
      (mal ? "<div class='aviso warn'>Algún grupo de comparaciones tiene una razón de consistencia superior a 0,10. Puede enviar igualmente, pero le recomendamos revisar el par señalado en esa sección.</div>" : "") +
      (ENVIO_COMPACTO ? "" :
      "<div class='card'><h3>Sus pesos finales de " + esc(T.nombre_corto) + "</h3><p class='nota'>" + esc(T.nota_resumen) + (SINPROP ? "" : " La marca vertical indica la propuesta del consultor.") + "</p><div class='barras'>" + filas + "</div>" +
      LEYENDA + "</div>" +
      "<div class='card'><h3>Consistencia</h3><table><tbody>" + crs + "</tbody></table></div>") +
      (CENTRAL ? htmlSiguiente() :
      "<div class='card'><h3>Enviar</h3><p>" + (C.ENDPOINT ? "Al pulsar «Enviar respuestas», sus respuestas se guardan en la hoja de cálculo de la consultoría." :
        "Al pulsar «Enviar respuestas» se descargará un archivo con sus respuestas. Envíelo por correo" + (C.CORREO ? " a <a href='mailto:" + esc(C.CORREO) + "'>" + esc(C.CORREO) + "</a>" : " al consultor") + ".") + "</p>" +
      "<div class='acciones'><button type='button' class='btn' id='btn-enviar'" + (faltan.length ? " disabled" : "") + ">Enviar respuestas</button>" +
      "<button type='button' class='btn sec' id='btn-json'>Descargar una copia</button>" +
      "<button type='button' class='btn peligro' id='btn-reset'>Borrar y empezar de nuevo</button></div><div id='msg-envio' style='margin-top:12px'></div></div>");
    if ($("#btn-enviar")) $("#btn-enviar").addEventListener("click", enviar);
    if ($("#btn-json")) $("#btn-json").addEventListener("click", function () { descargar(carga()); });
    $("#btn-reset").addEventListener("click", function () {
      var b = this;
      if (b.dataset.seguro) { try { localStorage.removeItem(CLAVE); localStorage.removeItem(CLAVE_CARGA); } catch (err) {} E = estadoInicial(); renderTodo(); ir(0); return; }
      b.dataset.seguro = "1"; b.textContent = "Pulse otra vez para confirmar";
    });
  }

  function htmlSiguiente() {
    var bl = (C.BLOQUES || []).filter(function (b) { return b.id !== C.ENVIO_EN; });
    var k = bl.map(function (b) { return b.id.toUpperCase(); }).indexOf(B.id), sig = bl[k + 1];
    var envT = ((C.BLOQUES || []).filter(function (b) { return b.id === C.ENVIO_EN; })[0] || { txt: "Enviar" }).txt;
    return "<div class='card suave'><h3>Respuestas de esta parte guardadas</h3>" +
      "<p>Quedan guardadas en este navegador; puede volver a cambiarlas cuando quiera. No hace falta enviarlas ahora: " +
      "cuando termine las partes que desee responder, las envía <b>todas juntas</b> desde la pestaña «" + esc(envT) + "».</p>" +
      "<div class='acciones'>" + (sig ? "<a class='btn' style='text-decoration:none' href='?b=" + esc(sig.id) + "'>Continuar con " + esc(sig.txt) + " →</a>" : "") +
      "<a class='btn " + (sig ? "sec" : "") + "' style='text-decoration:none' href='?b=" + esc(C.ENVIO_EN) + "'>Ir a «" + esc(envT) + "»</a>" +
      "<button type='button' class='btn peligro' id='btn-reset'>Borrar esta parte y empezar de nuevo</button></div></div>";
  }

  function validar() {
    var f = [], r = E.respondente;
    if (!DATOS_AQUI && (!r.nombre.trim() || !r.institucion || !E.consentimiento))
      return ["sus datos (nombre, institución y autorización), que se registran en la pestaña «" + NOMBRE_PESTANA_DATOS + "»"];
    if (!r.nombre.trim()) f.push("su nombre");
    if (!r.institucion) f.push("su institución");
    if (/Otra|Universidad/.test(r.institucion) && !r.institucion_otra.trim()) f.push("el nombre de su institución");
    if (!E.consentimiento) f.push("la autorización de tratamiento de datos");
    return f;
  }

  // ── Navegación y eventos ────────────────────────────────────────────────
  function ir(i, inicial) {
    i = Math.max(0, Math.min(PASOS.length - 1, i));
    E.paso = i; E.paso_max = Math.max(E.paso_max || 0, i); guardar();
    $$(".paso").forEach(function (s) { s.classList.toggle("activo", +s.dataset.paso === i); });
    $$("#pasos button").forEach(function (b, k) { b.classList.toggle("activo", k === i); b.classList.toggle("hecho", k < i); });
    if (i === PASOS.length - 1) renderResumen();
    if (!inicial) window.scrollTo({ top: 0, behavior: "smooth" });
    var act = $("#pasos button.activo"); if (act && act.scrollIntoView) act.scrollIntoView({ block: "nearest", inline: "center" });
  }

  function enlazar() {
    var app = $("#app");
    app.addEventListener("input", function (ev) {
      var t = ev.target, d = t.dataset;
      if (d.nivel && d.par) {
        E.niveles[d.nivel].juicios[d.par] = aVal(t.value); E.niveles[d.nivel].modificado = true;
        actualizarNivel(d.nivel);
      } else if (d.punt) {
        E.puntuaciones[d.punt].clases[d.clase] = +t.value; E.puntuaciones[d.punt].modificado = true;
        t.parentNode.querySelector(".v").textContent = num(+t.value, 2);
      } else if (d.r) {
        E.respondente[d.r] = t.value; t.classList.remove("invalido");
        if (d.r === "institucion") $("#campo-otra").hidden = !/Otra|Universidad/.test(t.value);
      } else if (d.com) E.niveles[d.com].comentario = t.value;
      else if (d.pcom) E.puntuaciones[d.pcom].comentario = t.value;
      else if (d.gen) E[d.gen] = t.value;
      else if (d.parV) E.parametros[d.parV].v = t.value === "" ? "" : +t.value;
      guardar();
    });
    app.addEventListener("change", function (ev) {
      var t = ev.target, d = t.dataset;
      if (t.id === "consent") { E.consentimiento = t.checked; t.parentNode.classList.remove("invalido-check"); }
      else if (d.conf) E.niveles[d.conf].confianza = t.value === "" ? "" : +t.value;
      else if (d.r === "institucion") { E.respondente.institucion = t.value; $("#campo-otra").hidden = !/Otra|Universidad/.test(t.value); }
      else if (d.sinop) {
        E.niveles[d.sinop].sin_opinion = t.checked;
        $("#nivel-" + d.sinop + " .pares").classList.toggle("desactivado", t.checked); actualizarNivel(d.sinop);
      } else if (d.psinop) {
        E.puntuaciones[d.psinop].sin_opinion = t.checked;
        $("[data-puntcard='" + d.psinop + "'] .clases").classList.toggle("desactivado", t.checked);
      } else if (d.dec) E.decisiones[d.dec] = t.value;
      else if (d.parsin) {
        E.parametros[d.parsin].sin_opinion = t.checked;
        $("[data-par-v='" + d.parsin + "']").disabled = t.checked;
      }
      guardar();
    });
    app.addEventListener("click", function (ev) {
      var t = ev.target.closest("button"); if (!t) return;
      if (t.dataset.ir != null) {
        var dest = +t.dataset.ir;
        if (DATOS_AQUI && E.paso === 0 && dest >= 1 && validar().length) {
          marcarInvalidos();
          var av = $("#aviso-datos");
          if (av) { av.innerHTML = "<div class='aviso err' style='margin:12px 0 0'>Para continuar falta: " + validar().map(esc).join("; ") + ".</div>"; av.scrollIntoView({ block: "center", behavior: "smooth" }); }
          return;
        }
        ir(dest);
      } else if (t.dataset.aplicar) {
        var id = t.dataset.aplicar, k = t.dataset.par, v = +t.dataset.v;
        E.niveles[id].juicios[k] = v; E.niveles[id].modificado = true;
        $("#nivel-" + id + " input[data-par='" + k + "']").value = aPos(v);
        actualizarNivel(id); guardar();
      }
    });
  }
  function marcarInvalidos() {
    var r = E.respondente;
    if (!r.nombre.trim()) $("[data-r='nombre']").classList.add("invalido");
    if (!r.institucion) $("[data-r='institucion']").classList.add("invalido");
    if (!E.consentimiento && $("#consent")) $("#consent").parentNode.classList.add("invalido-check");
  }

  // ── Envío ───────────────────────────────────────────────────────────────
  function carga() {
    var res = { niveles: {}, globales: pesosGlobales(false) };
    B.niveles.forEach(function (n) { var r = evaluar(n, E.niveles[n.id].juicios); res.niveles[n.id] = { pesos: r.pesos, cr: r.cr }; });
    var p = clon(E); delete p.paso;
    function solo(obj, ids) { var o = {}; ids.forEach(function (k) { if (obj && k in obj) o[k] = obj[k]; }); return o; }
    p.niveles = solo(p.niveles, B.niveles.map(function (n) { return n.id; }));
    p.puntuaciones = solo(p.puntuaciones, B.puntuaciones.map(function (x) { return x.id; }));
    p.decisiones = solo(p.decisiones, B.decisiones.map(function (x) { return x.id; }));
    p.parametros = solo(p.parametros, B.parametros.map(function (x) { return x.id; }));
    p.bloque = B.id; p.version = B.version; p.enviado_en = new Date().toISOString();
    p.navegador = navigator.userAgent; p.resultados = res;
    // Estructura del bloque, para que el agregador no dependa de leer bloques/<id>.js
    p.estructura = {
      niveles: B.niveles.map(function (n) { return { id: n.id, seccion: n.seccion, padre: n.padre || null, items: n.items.map(function (x) { return x.id; }), juicios_ref: n.juicios }; }),
      criterios: B.criterios.map(function (c) { return { id: c.id, nombre: c.nombre, bloque: c.bloque }; }),
      pesos_script: B.pesos_script || null
    };
    // Resumen plano para las columnas de la hoja de cálculo
    var r = E.respondente, s = { id: E.id, bloque: B.id, version: B.version, nombre: r.nombre,
      institucion: r.institucion + (r.institucion_otra ? " — " + r.institucion_otra : ""), cargo: r.cargo,
      especialidad: r.especialidad, anios: r.anios, email: r.email };
    B.niveles.forEach(function (n) {
      var st = E.niveles[n.id];
      if (n.items.length > 2) s["rc_" + n.id] = st.sin_opinion ? "" : +res.niveles[n.id].cr.toFixed(3);
      s["conf_" + n.id] = st.confianza;
    });
    B.criterios.forEach(function (c) { s["w_" + c.id] = +res.globales[c.id].toFixed(4); });
    B.decisiones.forEach(function (d) { s["dec_" + d.id] = E.decisiones[d.id] || ""; });
    s.criterio_faltante = E.criterio_faltante; s.comentario_general = E.comentario_general;
    p.resumen = s;
    return p;
  }
  function descargar(p) {
    var nom = (p.respondente.nombre || "experto").normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^A-Za-z0-9]+/g, "_").replace(/^_|_$/g, "");
    var a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([JSON.stringify(p, null, 2)], { type: "application/json" }));
    a.download = "encuesta_" + B.id + "_" + nom + "_" + p.id.slice(0, 6) + ".json";
    document.body.appendChild(a); a.click(); setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 500);
  }
  function enviar() {
    if (validar().length) { renderResumen(); return; }
    var p = carga(), msg = $("#msg-envio"), btn = $("#btn-enviar");
    if (!C.ENDPOINT) {
      descargar(p); E.enviado = p.enviado_en; guardar();
      msg.innerHTML = "<div class='aviso ok'>Archivo descargado. Envíelo por correo" + (C.CORREO ? " a <a href='mailto:" + esc(C.CORREO) + "?subject=" + encodeURIComponent("Encuesta " + B.id + " — " + E.respondente.nombre) + "'>" + esc(C.CORREO) + "</a>" : " al consultor") + ". Gracias por su tiempo.</div>";
      return;
    }
    btn.disabled = true; btn.textContent = "Enviando…";
    // text/plain evita la consulta previa CORS; Apps Script no devuelve cabeceras CORS legibles (no-cors)
    fetch(C.ENDPOINT, { method: "POST", mode: "no-cors", headers: { "Content-Type": "text/plain;charset=utf-8" }, body: JSON.stringify(p) })
      .then(function () {
        E.enviado = p.enviado_en; guardar(); renderResumen();
        $("#msg-envio").innerHTML = "<div class='aviso ok'>Respuestas enviadas. Muchas gracias por su tiempo. Puede descargar una copia para sus archivos.</div>";
      })
      .catch(function () {
        btn.disabled = false; btn.textContent = "Enviar respuestas";
        descargar(p);
        msg.innerHTML = "<div class='aviso err'>No se pudo conectar con el servidor. Se ha descargado un archivo con sus respuestas: envíelo por correo" + (C.CORREO ? " a <a href='mailto:" + esc(C.CORREO) + "'>" + esc(C.CORREO) + "</a>" : " al consultor") + ".</div>";
      });
  }

  renderCabecera();
  renderTodo();
})();
