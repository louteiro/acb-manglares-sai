/* Pesos de las tres dimensiones del AHP-WLC (ACB Manglares San Andrés)
 *
 * Pestaña aparte de la encuesta: cada experto decide cuánto pesa cada dimensión (D1, D2, D3)
 * en el índice final de priorización de las ACI. No se precarga la propuesta del Plan de
 * Trabajo (45 / 35 / 20): los juicios parten de 1 (pesos iguales, 1/3 cada una) para no
 * anclar la respuesta, y no se muestran marcas de «propuesta del consultor» (sin_propuesta).
 *
 * Índice final = w1·D1 + w2·D2 + w3·D3, con D1, D2 y D3 normalizados de 0 a 1 en la rejilla de 10 m.
 */
window.BLOQUE = {
  id: "DIM",
  version: "2026-12-04b",
  titulo: "Pesos de las tres dimensiones",
  subtitulo: "Cuánto debe pesar cada dimensión en el índice final con el que se seleccionan las Áreas Críticas de Intervención (ACI)",
  minutos: "5–10",
  sin_propuesta: true,
  // Solo dos pasos; el botón de envío va al final del paso de pesos
  pasos: ["inicio", "entre"],

  intro: [
    "Esta consulta ayuda a elegir las <b>Áreas Críticas de Intervención (ACI)</b>: los sitios de San Andrés y Providencia donde se propone restaurar manglar. Esos sitios se evaluarán después en el Análisis Costo-Beneficio (ACB).",
    "La priorización combina tres dimensiones. Esta pestaña pregunta <b>cuánto debe pesar cada una en la decisión final</b>. Es una pregunta de criterio, no técnica: refleja qué considera usted más importante al elegir dónde restaurar. No hay respuestas correctas.",
    "Las tres dimensiones parten con el mismo peso (un tercio cada una). Mueva los deslizadores según su criterio. Cada dimensión tiene además su propia pestaña (D1, D2 y D3, en la cabecera); puede responderlas antes o después de esta, en el orden que prefiera."
  ],

  tarjetas: [
    {
      titulo: "Cómo se combinan",
      html: "<p>Cada dimensión se expresa como un índice de 0 a 1 en cada punto del territorio. El índice final es su suma ponderada:</p>" +
        "<p style='text-align:center;font-size:17px;margin:14px 0'><b>Índice = w<sub>1</sub>·D1 + w<sub>2</sub>·D2 + w<sub>3</sub>·D3</b>, con w<sub>1</sub> + w<sub>2</sub> + w<sub>3</sub> = 1</p>" +
        "<p>Los pesos w son los que usted propone aquí. Las zonas con el índice más alto pasan a una lista de candidatas, que se revisa con los actores antes de elegir las ACI.</p>" +
        "<p class='nota' style='margin:0'>La suma ponderada es compensatoria: un valor alto en una dimensión puede compensar uno bajo en otra.</p>"
    },
    {
      titulo: "D1 · Exposición y riesgo socioeconómico",
      html: "<p><b>¿Dónde la pérdida de manglar causaría más daño a las personas, los bienes y los medios de vida?</b></p>" +
        "<p>Tiene en cuenta lo que está expuesto (población, infraestructura, edificaciones y actividades como la pesca y el turismo), la amenaza de inundación y erosión costera, la vulnerabilidad de la población y los daños de eventos pasados.</p>" +
        "<p class='nota' style='margin:0'><b>Si le da más peso:</b> se priorizan los manglares que protegen a más gente y más bienes, aunque estén más degradados o sea más difícil intervenir.</p>"
    },
    {
      titulo: "D2 · Viabilidad y potencial ecológico",
      html: "<p><b>¿Dónde tiene más probabilidad de éxito la restauración y dónde aporta más al ecosistema?</b></p>" +
        "<p>Tiene en cuenta el estado actual del manglar, su conexión con pastos marinos y arrecifes, el espacio disponible para que se recupere, la presión humana del entorno y la protección ambiental de la zona.</p>" +
        "<p class='nota' style='margin:0'><b>Si le da más peso:</b> se priorizan los sitios donde el manglar tiene más probabilidades de prosperar, aunque protejan a menos población.</p>"
    },
    {
      titulo: "D3 · Factibilidad de intervención",
      html: "<p><b>¿Dónde es realista intervenir?</b></p>" +
        "<p>Tiene en cuenta lo que permite la normativa, la tenencia del suelo, su costo relativo y la accesibilidad del sitio.</p>" +
        "<p class='nota' style='margin:0'><b>Si le da más peso:</b> se priorizan los sitios más fáciles de ejecutar, aunque no sean los que más hacen falta ni los de mayor potencial ecológico.</p>"
    },
    {
      titulo: "Para pensar el reparto",
      html: "<ul style='margin:0;padding-left:20px'>" +
        "<li>¿Es preferible restaurar donde se protege a mucha gente aunque el manglar tenga menos probabilidades de prosperar, o donde prospera mejor aunque proteja a menos?</li>" +
        "<li>¿Un sitio muy necesario pero difícil de ejecutar debería quedar por debajo de uno menos necesario pero fácil?</li>" +
        "<li>¿El objetivo principal es reducir el riesgo para las personas, recuperar el ecosistema o lograr resultados rápidos y demostrables?</li>" +
        "</ul>"
    }
  ],

  textos: {
    paso_entre: "Pesos de las dimensiones",
    grupo: "Dimensión",
    capa: "Dimensión",
    titulo_entre: "Peso de cada dimensión en el índice final",
    lead_entre: "Tres comparaciones. Los deslizadores parten del centro (las tres dimensiones pesan igual). Muévalos hacia la dimensión que considere más importante para elegir dónde restaurar. Al terminar, envíe sus respuestas con el botón del final de la página.",
    nombre_corto: "las tres dimensiones",
    nota_resumen: "Peso de cada dimensión en el índice final de priorización (suman 100 %). El punto de partida eran pesos iguales (33,3 % cada una).",
    pregunta_faltante: "¿Falta alguna dimensión o algún aspecto importante que la priorización no recoge?"
  },

  niveles: [
    {
      id: "bloques", seccion: "entre",
      titulo: "Importancia de las tres dimensiones",
      pregunta: "Para elegir dónde restaurar manglar, ¿cuál de las dos dimensiones debe pesar más en la decisión, y cuánto más?",
      items: [
        { id: "d1", nombre: "D1 · Exposición y riesgo socioeconómico", desc: "Dónde la pérdida de manglar causaría más daño a personas, bienes y medios de vida." },
        { id: "d2", nombre: "D2 · Viabilidad y potencial ecológico", desc: "Dónde la restauración tiene más probabilidad de éxito y más aporta al ecosistema." },
        { id: "d3", nombre: "D3 · Factibilidad de intervención", desc: "Dónde es realista intervenir: norma, tenencia y costo del suelo, accesibilidad." }
      ],
      // Sin propuesta: todos los juicios parten de 1 (pesos iguales)
      juicios: { "d1|d2": 1, "d1|d3": 1, "d2|d3": 1 }
    }
  ],

  criterios: [
    { id: "d1", nombre: "D1 · Exposición y riesgo socioeconómico", bloque: "d1" },
    { id: "d2", nombre: "D2 · Viabilidad y potencial ecológico", bloque: "d2" },
    { id: "d3", nombre: "D3 · Factibilidad de intervención", bloque: "d3" }
  ],

  puntuaciones: [],
  parametros: [],

  decisiones: [],

  instituciones: ["INVEMAR", "CORALINA", "Gobernación de San Andrés", "FORLIANCE", "DIMAR / CIOH",
                  "Universidad (indique cuál)", "Organización comunitaria / raizal", "Sector turístico", "Sector pesquero", "Otra"]
};
