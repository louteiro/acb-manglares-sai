/**
 * Receptor de la encuesta AHP (ACB Manglares San Andrés) en Google Apps Script.
 *
 * Instalación (una vez):
 *  1. Cree una hoja de cálculo de Google (p. ej., «Encuesta AHP — respuestas»).
 *  2. Extensiones → Apps Script. Borre el contenido y pegue este archivo. Guarde.
 *  3. Implementar → Nueva implementación → tipo «Aplicación web».
 *       Ejecutar como: Yo.   Quién tiene acceso: Cualquier usuario.
 *     Autorice los permisos y copie la URL que termina en /exec.
 *  4. Pegue esa URL en encuesta/config.js (ENDPOINT) y suba el cambio a GitHub.
 *  5. Pruebe abriendo la URL /exec en el navegador: debe responder «ok».
 *  Con AVISO, cada envío manda además un correo a esa dirección: uno solo por envío,
 *  aunque traiga varias partes (dimensiones, D1, D2, D3).
 *
 * La pestaña «Enviar» de la encuesta manda todas las partes en una sola petición:
 *   { envio_id, experto_id, enviado_en, respuestas: [ <parte>, <parte>, … ] }
 * También se acepta una parte suelta (formato anterior), por compatibilidad.
 * Cada parte añade una fila en la pestaña «respuestas_<bloque>» (p. ej., respuestas_D1) con un resumen en columnas
 * (pesos globales, RC, decisiones…) y la respuesta completa en la columna «json».
 * Si un experto reenvía, se añade otra fila con el mismo id: el agregador se queda
 * con la más reciente. Si cambia este código, publique una nueva versión de la
 * implementación (Implementar → Gestionar implementaciones → Editar → Nueva versión).
 */
var HOJA = "respuestas";
// Correo que recibe un aviso con cada respuesta (déjelo vacío para no recibir avisos)
var AVISO = "luis.outeiro.ext@forliance.com";
var MAX_BYTES = 2000000;

function doPost(e) {
  var lock = LockService.getScriptLock();
  lock.waitLock(30000);
  try {
    var txt = (e && e.postData && e.postData.contents) || "";
    if (!txt || txt.length > MAX_BYTES) return salida("error: tamaño");
    var d = JSON.parse(txt);
    var partes = (d && Array.isArray(d.respuestas)) ? d.respuestas : [d];
    partes = partes.filter(function (p) { return p && p.id && p.bloque && p.resumen; });
    if (!partes.length) return salida("error: formato");

    var ss = SpreadsheetApp.getActiveSpreadsheet();
    var guardadas = partes.map(function (p) { return guardar(ss, p); });
    avisar(partes, guardadas, ss);
    return salida("ok");
  } catch (err) {
    return salida("error: " + err);
  } finally {
    lock.releaseLock();
  }
}

// Escribe una parte en su pestaña y devuelve el nombre de la pestaña
function guardar(ss, d) {
  var nombre = HOJA + "_" + String(d.bloque).replace(/[^A-Za-z0-9]/g, "");
  var sh = ss.getSheetByName(nombre) || ss.insertSheet(nombre);
  var fila = { recibido: new Date() };
  Object.keys(d.resumen).forEach(function (k) { fila[k] = limpiar(d.resumen[k]); });
  fila.json = JSON.stringify(d);

  // Cabecera dinámica: las claves nuevas se añaden al final, sin mover las existentes
  var cab = sh.getLastRow() > 0 ? sh.getRange(1, 1, 1, sh.getLastColumn()).getValues()[0] : [];
  var nuevas = Object.keys(fila).filter(function (k) { return cab.indexOf(k) < 0; });
  if (nuevas.length) {
    cab = cab.concat(nuevas);
    sh.getRange(1, 1, 1, cab.length).setValues([cab]).setFontWeight("bold");
    sh.setFrozenRows(1);
  }
  sh.appendRow(cab.map(function (k) { return fila[k] === undefined ? "" : fila[k]; }));
  return nombre;
}

function doGet() { return salida("ok"); }

// Un solo aviso por envío, con todas sus partes; si falla, las respuestas ya están guardadas igualmente
function avisar(partes, pestanas, ss) {
  if (!AVISO) return;
  try {
    var r = partes[0].resumen || {};
    var NOMBRES = { DIM: "Pesos de las dimensiones" };
    var lista = partes.map(function (p, i) {
      var c = p.resumen.completada;
      return "  · " + (NOMBRES[p.bloque] || p.bloque) + (c === "no" ? " (incompleta)" : "") + " → pestaña «" + pestanas[i] + "»";
    }).join("\n");
    MailApp.sendEmail(AVISO,
      "Encuesta AHP · nueva respuesta · " + (r.nombre || "sin nombre") + " · " + partes.map(function (p) { return p.bloque; }).join(", "),
      "Nombre: " + (r.nombre || "") + "\nInstitución: " + (r.institucion || "") +
      "\n\nPartes enviadas (" + partes.length + "):\n" + lista +
      "\n\nHoja de respuestas:\n" + ss.getUrl());
  } catch (err) { /* sin aviso */ }
}

// Evita que un texto empiece por =, +, - o @ y se interprete como fórmula
function limpiar(v) {
  if (typeof v === "string" && /^[=+\-@]/.test(v)) return "'" + v;
  return v;
}

function salida(t) { return ContentService.createTextOutput(t).setMimeType(ContentService.MimeType.TEXT); }
