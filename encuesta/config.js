/* Configuración de la encuesta.
 *
 * ENDPOINT: URL de la aplicación web de Google Apps Script que guarda las respuestas en
 *   una hoja de cálculo (ver apps-script/Code.gs y README.md). Termina en /exec.
 *   Si se deja vacío, la encuesta descarga un archivo JSON y pide enviarlo por correo.
 * CORREO: dirección a la que el experto envía el JSON si no hay ENDPOINT o si el envío falla.
 */
window.CONFIG = {
  ENDPOINT: "",
  CORREO: "",
  CONSULTOR: "Luis Rodríguez Outeiro",
  PROYECTO: "Análisis Costo-Beneficio de la restauración de manglares en el Archipiélago de San Andrés, Providencia y Santa Catalina (FORLIANCE / IKI)"
};
