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
 *  Con AVISO, cada respuesta envía además un correo a esa dirección.
 *
 * Cada envío añade una fila en la pestaña «respuestas_<bloque>» (p. ej., respuestas_D1) con un resumen en columnas
 * (pesos globales, RC, decisiones…) y la respuesta completa en la columna «json».
 * Si un experto reenvía, se añade otra fila con el mismo id: el agregador se queda
 * con la más reciente. Si cambia este código, publique una nueva versión de la
 * implementación (Implementar → Gestionar implementaciones → Editar → Nueva versión).
 */
var HOJA = "respuestas";
// Correo que recibe un aviso con cada respuesta (déjelo vacío para no recibir avisos)
var AVISO = "luis.outeiro.ext@forliance.com";
var MAX_BYTES = 200000;

function doPost(e) {
  var lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    var txt = (e && e.postData && e.postData.contents) || "";
    if (!txt || txt.length > MAX_BYTES) return salida("error: tamaño");
    var d = JSON.parse(txt);
    if (!d || !d.id || !d.bloque || !d.resumen) return salida("error: formato");

    var ss = SpreadsheetApp.getActiveSpreadsheet();
    var nombre = HOJA + "_" + String(d.bloque).replace(/[^A-Za-z0-9]/g, "");
    var sh = ss.getSheetByName(nombre) || ss.insertSheet(nombre);
    var fila = { recibido: new Date() };
    Object.keys(d.resumen).forEach(function (k) { fila[k] = limpiar(d.resumen[k]); });
    fila.json = txt;

    // Cabecera dinámica: las claves nuevas se añaden al final, sin mover las existentes
    var cab = sh.getLastRow() > 0 ? sh.getRange(1, 1, 1, sh.getLastColumn()).getValues()[0] : [];
    var nuevas = Object.keys(fila).filter(function (k) { return cab.indexOf(k) < 0; });
    if (nuevas.length) {
      cab = cab.concat(nuevas);
      sh.getRange(1, 1, 1, cab.length).setValues([cab]).setFontWeight("bold");
      sh.setFrozenRows(1);
    }
    sh.appendRow(cab.map(function (k) { return fila[k] === undefined ? "" : fila[k]; }));
    avisar(d, ss, nombre);
    return salida("ok");
  } catch (err) {
    return salida("error: " + err);
  } finally {
    lock.releaseLock();
  }
}

function doGet() { return salida("ok"); }

// Aviso por correo de cada respuesta; si falla, la respuesta ya está guardada igualmente
function avisar(d, ss, pestana) {
  if (!AVISO) return;
  try {
    var r = d.resumen || {};
    MailApp.sendEmail(AVISO,
      "Encuesta AHP · nueva respuesta " + d.bloque + " · " + (r.nombre || "sin nombre"),
      "Parte: " + d.bloque + "\nNombre: " + (r.nombre || "") + "\nInstitución: " + (r.institucion || "") +
      "\n\nGuardada en la pestaña «" + pestana + "» de la hoja:\n" + ss.getUrl());
  } catch (err) { /* sin aviso */ }
}

// Evita que un texto empiece por =, +, - o @ y se interprete como fórmula
function limpiar(v) {
  if (typeof v === "string" && /^[=+\-@]/.test(v)) return "'" + v;
  return v;
}

function salida(t) { return ContentService.createTextOutput(t).setMimeType(ContentService.MimeType.TEXT); }
