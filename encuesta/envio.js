/* Envío centralizado de la consulta a expertos (ACB Manglares San Andrés).
 * Lee de localStorage lo que dejó cada parte (encuesta_ahp_carga_<ID>, escrito por encuesta.js)
 * y los datos del experto (encuesta_ahp_respondente), y envía una carga por parte al ENDPOINT
 * de Apps Script, de modo que cada parte sigue llegando a su propia pestaña de la hoja.
 * Sin ENDPOINT, descarga un único JSON con todas las partes, que lee agregar_ahp.py.
 */
(function () {
  "use strict";
  var B = window.BLOQUE, C = window.CONFIG || {};
  var CLAVE_R = "encuesta_ahp_respondente", CLAVE_ENVIOS = "encuesta_ahp_envios";

  function $(s, r) { return (r || document).querySelector(s); }
  function esc(t) { return String(t == null ? "" : t).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function leer(k) { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } }
  function escribir(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* sin almacenamiento */ } }
  function uid() { return "xxxxxxxx".replace(/x/g, function () { return (Math.random() * 16 | 0).toString(16); }) + Date.now().toString(36); }
  function fecha(iso) { return new Date(iso).toLocaleString("es-CO", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" }); }

  var PARTES = (C.BLOQUES || []).filter(function (b) { return b.id !== C.ENVIO_EN; });
  var PDATOS = (C.BLOQUES || []).filter(function (b) { return b.id === C.DATOS_EN; })[0] || PARTES[0];

  // ── Cabecera (mismas pestañas que el resto de la consulta) ────────────────
  function cabecera() {
    $("#titulo").textContent = B.titulo;
    $("#subtitulo").textContent = B.subtitulo;
    $("#pie-proyecto").textContent = (C.PROYECTO || "") + (C.CONSULTOR ? " · Consultor: " + C.CONSULTOR : "");
    document.title = "Consulta a expertos — " + B.titulo;
    var nb = document.createElement("nav");
    nb.className = "bloques"; nb.setAttribute("aria-label", "Partes de la consulta");
    nb.innerHTML = "<div class='bloques-in'>" + (C.BLOQUES || []).map(function (b, k) {
      var t = "<span class='bn'>" + (k + 1) + "</span>" + esc(b.txt);
      return b.id === C.ENVIO_EN ? "<span class='bq activo' aria-current='page'>" + t + "</span>" : "<a class='bq' href='?b=" + esc(b.id) + "'>" + t + "</a>";
    }).join("") + "</div>";
    var top = $(".top"); top.insertBefore(nb, top.firstChild);
    $("#pasos").remove();
  }

  // ── Estado de cada parte ──────────────────────────────────────────────────
  function estadoPartes() {
    var envios = leer(CLAVE_ENVIOS) || {};
    return PARTES.map(function (b) {
      var ID = b.id.toUpperCase(), g = leer("encuesta_ahp_carga_" + ID), e = { b: b, ID: ID, g: g, enviado: envios[ID] || null };
      if (!g || !g.carga || !g.paso_max) e.estado = "no";
      else if (g.paso_max < g.n_pasos - 1) e.estado = "curso";
      else e.estado = "lista";
      e.crAlta = g && g.carga ? Object.keys(g.carga.resultados.niveles).some(function (k) {
        var st = g.carga.niveles[k]; return !st.sin_opinion && g.carga.resultados.niveles[k].cr > 0.10;
      }) : false;
      e.cambiada = e.enviado && g && g.actualizado > e.enviado;
      return e;
    });
  }

  function datosExperto() {
    var rc = leer(CLAVE_R) || {}, r = rc.respondente || {};
    var ok = !!(r.nombre && r.nombre.trim() && r.institucion && rc.consentimiento &&
      (!/Otra|Universidad/.test(r.institucion) || (r.institucion_otra || "").trim()));
    return { rc: rc, r: r, ok: ok };
  }

  // ── Render ────────────────────────────────────────────────────────────────
  var ESTADOS = {
    no: ["No empezada", "tag-gris"],
    curso: ["En curso", "tag-ambar"],
    lista: ["Revisada", "tag-verde"]
  };

  function render(msg) {
    var d = datosExperto(), ps = estadoPartes(), algo = ps.some(function (p) { return p.estado !== "no"; });
    var h = "<h2>Enviar las respuestas</h2><p class='lead'>Aquí se reúnen las partes que ha respondido en este navegador. " +
      "Marque las que quiere enviar y pulse «Enviar». Puede enviar solo algunas partes: cada experto responde las de su especialidad.</p>";

    h += d.ok ? "<div class='card suave'><p style='margin:0'>Responde como <b>" + esc(d.r.nombre) + "</b> · " +
      esc(d.r.institucion + (d.r.institucion_otra ? " — " + d.r.institucion_otra : "")) +
      ". <a href='?b=" + esc(PDATOS.id) + "&datos=1'>Cambiar mis datos</a></p></div>"
      : "<div class='aviso warn'><b>Falta registrar sus datos</b> (nombre, institución y autorización) en la pestaña «" + esc(PDATOS.txt) + "». Sin ellos no se puede enviar." +
        "<a class='btn' style='display:block;width:fit-content;margin-top:10px;text-decoration:none' href='?b=" + esc(PDATOS.id) + "&datos=1'>Ir a registrar mis datos</a></div>";

    h += "<div class='card'><h3>Partes de la consulta</h3><div class='partes'>" + ps.map(function (p) {
      var es = ESTADOS[p.estado], g = p.g, notas = [];
      if (p.estado === "curso") notas.push("Llegó al paso " + (g.paso_max + 1) + " de " + g.n_pasos + ". Puede enviarla así o terminarla antes.");
      if (p.estado !== "no" && !g.modificado) notas.push(g.sin_propuesta ? "No ha movido ningún deslizador: se enviarían pesos iguales." : "No ha cambiado nada: se enviaría la propuesta del consultor tal cual.");
      if (p.crAlta) notas.push("Algún grupo de comparaciones tiene una razón de consistencia superior a 0,10.");
      if (p.enviado) notas.push(p.cambiada ? "Enviada (" + fecha(p.enviado) + "); ha cambiado desde entonces." : "Enviada (" + fecha(p.enviado) + ").");
      var marcar = p.estado !== "no" && !(p.enviado && !p.cambiada);
      return "<div class='parte'><label class='parte-sel'><input type='checkbox' data-parte='" + p.ID + "'" + (p.estado === "no" ? " disabled" : "") + (marcar ? " checked" : "") + ">" +
        "<span><b>" + esc(p.b.txt) + "</b> <span class='tag " + es[1] + "'>" + es[0] + "</span>" +
        (notas.length ? "<small>" + notas.map(esc).join(" ") + "</small>" : "") + "</span></label>" +
        "<a class='btn sec parte-ir' href='?b=" + esc(p.b.id) + "'>" + (p.estado === "no" ? "Responder" : "Revisar") + "</a></div>";
    }).join("") + "</div></div>";

    h += "<div class='card'><h3>Enviar</h3><p>" + (C.ENDPOINT ? "Al pulsar «Enviar», las partes marcadas se guardan en la hoja de cálculo de la consultoría. Si después cambia algo, puede volver a enviar: se conserva su último envío de cada parte." :
      "Al pulsar «Enviar» se descargará un único archivo con las partes marcadas. Envíelo por correo" + (C.CORREO ? " a <a href='mailto:" + esc(C.CORREO) + "'>" + esc(C.CORREO) + "</a>" : " al consultor") + ".") + "</p>" +
      "<div class='acciones'><button type='button' class='btn' id='btn-enviar'" + (!d.ok || !algo ? " disabled" : "") + ">Enviar</button>" +
      "<button type='button' class='btn sec' id='btn-copia'" + (!algo ? " disabled" : "") + ">Descargar una copia</button></div>" +
      "<div id='msg-envio' style='margin-top:12px'>" + (msg || (!algo ? "<div class='aviso warn'>Todavía no ha respondido ninguna parte.</div>" : "")) + "</div></div>";

    $("#app").innerHTML = h;
    $("#btn-enviar").addEventListener("click", enviar);
    $("#btn-copia").addEventListener("click", function () { var c = cargas(); if (c.length) descargar(c); });
  }

  // ── Cargas y envío ────────────────────────────────────────────────────────
  function cargas() {
    var d = datosExperto(), envioId = uid(), ahora = new Date().toISOString(), out = [];
    estadoPartes().forEach(function (p) {
      var cb = $("input[data-parte='" + p.ID + "']");
      if (!cb || !cb.checked || !p.g) return;
      var c = JSON.parse(JSON.stringify(p.g.carga)), r = d.r;
      c.respondente = r; c.consentimiento = !!d.rc.consentimiento;
      c.experto_id = d.rc.experto_id || ""; c.envio_id = envioId; c.enviado_en = ahora; c.paso_max = p.g.paso_max;
      Object.assign(c.resumen, { nombre: r.nombre || "", institucion: (r.institucion || "") + (r.institucion_otra ? " — " + r.institucion_otra : ""),
        cargo: r.cargo || "", especialidad: r.especialidad || "", anios: r.anios || "", email: r.email || "",
        experto_id: c.experto_id, envio_id: envioId, completada: p.estado === "lista" ? "sí" : "no" });
      out.push(c);
    });
    return out;
  }

  function descargar(lista) {
    var r = datosExperto().r;
    var nom = (r.nombre || "experto").normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^A-Za-z0-9]+/g, "_").replace(/^_|_$/g, "");
    var obj = { envio_id: lista[0].envio_id, experto_id: lista[0].experto_id, enviado_en: lista[0].enviado_en, respuestas: lista };
    var a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([JSON.stringify(obj, null, 2)], { type: "application/json" }));
    a.download = "encuesta_" + nom + "_" + lista.map(function (c) { return c.bloque; }).join("-") + ".json";
    document.body.appendChild(a); a.click(); setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 500);
  }

  function marcarEnviadas(lista) {
    var envios = leer(CLAVE_ENVIOS) || {};
    lista.forEach(function (c) { envios[c.bloque] = c.enviado_en; });
    escribir(CLAVE_ENVIOS, envios);
  }

  function enviar() {
    if (!datosExperto().ok) { render(); return; }
    var lista = cargas();
    if (!lista.length) { $("#msg-envio").innerHTML = "<div class='aviso warn'>Marque al menos una parte.</div>"; return; }
    var nombres = lista.map(function (c) { return c.bloque === "DIM" ? "pesos de las dimensiones" : c.bloque; }).join(", ");
    if (!C.ENDPOINT) {
      descargar(lista); marcarEnviadas(lista);
      render("<div class='aviso ok'>Archivo descargado con: " + esc(nombres) + ". Envíelo por correo" +
        (C.CORREO ? " a <a href='mailto:" + esc(C.CORREO) + "?subject=" + encodeURIComponent("Consulta a expertos — " + lista[0].respondente.nombre) + "'>" + esc(C.CORREO) + "</a>" : " al consultor") + ". Muchas gracias por su tiempo.</div>");
      return;
    }
    var btn = $("#btn-enviar"); btn.disabled = true; btn.textContent = "Enviando…";
    // Una petición por parte, en serie (Apps Script escribe cada una en su pestaña). text/plain + no-cors: sin consulta previa CORS.
    function post(obj) {
      return fetch(C.ENDPOINT, { method: "POST", mode: "no-cors", headers: { "Content-Type": "text/plain;charset=utf-8" }, body: JSON.stringify(obj) });
    }
    // ENVIO_UNICO: todas las partes en una sola petición (el Apps Script las reparte por pestañas y manda un solo aviso).
    // Si no, una petición por parte, en serie (Apps Script anterior).
    (C.ENVIO_UNICO
      ? post({ envio_id: lista[0].envio_id, experto_id: lista[0].experto_id, enviado_en: lista[0].enviado_en, respuestas: lista })
      : lista.reduce(function (pr, c) { return pr.then(function () { return post(c); }); }, Promise.resolve()))
      .then(function () {
        marcarEnviadas(lista);
        render("<div class='aviso ok'>Respuestas enviadas (" + esc(nombres) + "). Muchas gracias por su tiempo. Puede descargar una copia para sus archivos.</div>");
      })
      .catch(function () {
        descargar(lista);
        render("<div class='aviso err'>No se pudo conectar con el servidor. Se ha descargado un archivo con sus respuestas: envíelo por correo" +
          (C.CORREO ? " a <a href='mailto:" + esc(C.CORREO) + "'>" + esc(C.CORREO) + "</a>" : " al consultor") + ".</div>");
      });
  }

  cabecera();
  render();
})();
