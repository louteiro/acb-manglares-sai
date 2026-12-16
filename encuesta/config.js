/* Configuración de la encuesta.
 *
 * ENDPOINT: URL de la aplicación web de Google Apps Script que guarda las respuestas en
 *   una hoja de cálculo (ver apps-script/Code.gs y README.md). Termina en /exec.
 *   Si se deja vacío, la encuesta descarga un archivo JSON y pide enviarlo por correo.
 * CORREO: dirección a la que el experto envía el JSON si no hay ENDPOINT o si el envío falla.
 */
window.CONFIG = {
  ENDPOINT: "https://script.google.com/macros/s/AKfycbxHbmTLctdNgD5YJXSRmr21FkQybxAmC_c2Ei5LPrDgPHo-G00DyS2dO2xpO6LFC4836w/exec",
  CORREO: "luis.outeiro.ext@forliance.com",
  // true: «Enviar» manda todas las partes en una sola petición (un solo correo de aviso).
  // Requiere la versión de apps-script/Code.gs que acepta { respuestas: [...] } publicada como nueva versión.
  ENVIO_UNICO: true,
  // true: sin la pregunta de confianza en cada grupo; el comentario queda plegado (versión esencial)
  SIN_CONFIANZA: true,
  // Pestaña donde se piden los datos del experto (una sola vez); las demás los toman de ahí
  DATOS_EN: "dim",
  // Pestaña de envío centralizado: todas las partes se envían juntas desde aquí
  ENVIO_EN: "envio",
  // Bloques publicados: aparecen como enlaces en la cabecera (?b=<id>)
  BLOQUES: [
    { id: "dim", txt: "Pesos de las dimensiones" },
    { id: "d1", txt: "D1 · Exposición" },
    { id: "d2", txt: "D2 · Viabilidad ecológica" },
    { id: "d3", txt: "D3 · Factibilidad" },
    { id: "envio", txt: "Enviar" }
  ],
  CONSULTOR: "Luis Rodríguez Outeiro",
  PROYECTO: "Análisis Costo-Beneficio de la restauración de manglares en el Archipiélago de San Andrés, Providencia y Santa Catalina (FORLIANCE / IKI)"
};
