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
  version: "2026-12-04",
  titulo: "Pesos de las tres dimensiones",
  subtitulo: "Cuánto debe pesar cada dimensión en el índice final con el que se seleccionan las Áreas Críticas de Intervención (ACI)",
  minutos: "5–10",
  sin_propuesta: true,
  pasos: ["inicio", "entre", "decisiones", "envio"],

  intro: [
    "Esta consulta ayuda a elegir las <b>Áreas Críticas de Intervención (ACI)</b>: los sitios de San Andrés y Providencia donde restaurar manglar. Para cada uno de esos sitios, el Análisis Costo-Beneficio (ACB) comparará después lo que cuesta restaurar con lo que se gana: daños evitados por inundación y erosión, carbono azul y otros servicios del manglar.",
    "La priorización combina tres dimensiones, cada una calculada como un índice de 0 a 1 sobre una rejilla de 10 m. Esta pestaña pregunta <b>cuánto debe pesar cada dimensión en la decisión final</b>. Es una pregunta de criterio, no técnica: refleja qué considera usted más importante al elegir dónde invertir en restauración. No hay respuestas correctas.",
    "Las tres dimensiones parten con el mismo peso (un tercio cada una). Mueva los deslizadores según su criterio. Cada dimensión tiene además su propia pestaña con el detalle de sus capas (D1, D2 y D3, en la cabecera); puede responderlas antes o después de esta, en el orden que prefiera."
  ],

  tarjetas: [
    {
      titulo: "Cómo se combinan",
      html: "<p>En cada celda de 10 m, el índice final es la suma ponderada de las tres dimensiones:</p>" +
        "<p style='text-align:center;font-size:17px;margin:14px 0'><b>Índice = w<sub>1</sub>·D1 + w<sub>2</sub>·D2 + w<sub>3</sub>·D3</b>, con w<sub>1</sub> + w<sub>2</sub> + w<sub>3</sub> = 1</p>" +
        "<p>Los pesos w son los que usted propone aquí. Las zonas con el índice más alto pasan a la lista corta de ACI candidatas, que se contrastan con las prioridades de restauración de INVEMAR, con el modelo de vulnerabilidad costera (InVEST) y con los actores en el taller de validación.</p>" +
        "<p class='nota' style='margin:0'>La suma ponderada es compensatoria: un valor alto en una dimensión puede compensar uno bajo en otra. Si cree que alguna dimensión debería exigir un mínimo, lo puede indicar en «Decisiones».</p>"
    },
    {
      titulo: "D1 · Exposición y riesgo socioeconómico",
      html: "<p><b>Pregunta: ¿dónde la pérdida de manglar causaría más daño a las personas, los bienes y los medios de vida?</b></p>" +
        "<p>Combina 8 capas en cuatro bloques: <b>exposición</b> (población, infraestructura crítica, edificaciones, medios de vida de pesca y turismo), <b>amenaza</b> (inundación y erosión costera, INVEMAR), <b>vulnerabilidad</b> (sensibilidad socioeconómica) e <b>impacto histórico</b> (daños del huracán Iota en 2020).</p>" +
        "<p><b>Relación con el ACB:</b> es la dimensión más ligada al beneficio principal del análisis, los daños evitados. Restaurar frente a zonas densas protege a más gente y más bienes.</p>" +
        "<p class='nota' style='margin:0'><b>Si le da más peso:</b> se priorizan los manglares junto a barrios, hoteles e infraestructura, aunque el manglar esté más degradado o la intervención sea más difícil.</p>"
    },
    {
      titulo: "D2 · Viabilidad y potencial ecológico",
      html: "<p><b>Pregunta: ¿dónde tiene más probabilidad de éxito la restauración y dónde aporta más al ecosistema?</b></p>" +
        "<p>Combina cinco subcriterios: <b>estado actual del manglar</b> (estructura del bosque en las parcelas de INVEMAR y tamaño del parche), <b>conectividad</b> con pastos marinos y arrecifes, <b>potencial de recuperación</b> (espacio geomorfológicamente apto y manglar perdido desde 2008), <b>presión antrópica</b> (resta) y <b>respaldo normativo</b> (áreas protegidas).</p>" +
        "<p><b>Relación con el ACB:</b> condiciona que la restauración funcione y, por tanto, que los beneficios lleguen: protección costera, carbono azul y hábitat.</p>" +
        "<p class='nota' style='margin:0'><b>Si le da más peso:</b> se priorizan los sitios donde el manglar tiene más probabilidades de prosperar y conecta mejor con el resto del ecosistema, aunque protejan a menos población.</p>"
    },
    {
      titulo: "D3 · Factibilidad de intervención",
      html: "<p><b>Pregunta: ¿dónde es realista intervenir?</b></p>" +
        "<p>Combina cuatro subcriterios: <b>marco normativo</b> (suelo de protección del POT y zonificación de manglar de 2009), <b>tenencia del suelo</b> (bien de uso público, titulado, sin matrícula…), <b>costo relativo del suelo</b> (avalúo catastral) y <b>accesibilidad</b> (cercanía a vías).</p>" +
        "<p><b>Relación con el ACB:</b> se relaciona con los costos y con la posibilidad real de ejecutar la obra. El costo de la restauración en sí se calcula aparte, en la Fase 3.</p>" +
        "<p class='nota' style='margin:0'><b>Si le da más peso:</b> se priorizan los sitios fáciles de ejecutar (suelo público, norma favorable, buen acceso), aunque no sean los que más hacen falta ni los de mayor potencial ecológico.</p>"
    },
    {
      titulo: "Para pensar el reparto",
      html: "<ul style='margin:0;padding-left:20px'>" +
        "<li>¿Es preferible restaurar donde se protege a mucha gente aunque el manglar tenga menos probabilidades de prosperar, o donde prospera mejor aunque proteja a menos?</li>" +
        "<li>¿Un sitio muy necesario pero con la tenencia del suelo complicada debería quedar por debajo de uno menos necesario pero fácil de ejecutar?</li>" +
        "<li>¿El objetivo principal del proyecto es reducir el riesgo para las personas, recuperar el ecosistema o lograr resultados rápidos y demostrables?</li>" +
        "</ul>"
    }
  ],

  textos: {
    paso_entre: "Pesos de las dimensiones",
    grupo: "Dimensión",
    capa: "Dimensión",
    titulo_entre: "Peso de cada dimensión en el índice final",
    lead_entre: "Tres comparaciones. Los deslizadores parten del centro (las tres dimensiones pesan igual). Muévalos hacia la dimensión que considere más importante para elegir dónde restaurar.",
    nombre_corto: "las tres dimensiones",
    nota_resumen: "Peso de cada dimensión en el índice final de priorización (suman 100 %). El punto de partida eran pesos iguales (33,3 % cada una).",
    pregunta_faltante: "¿Falta alguna dimensión o algún aspecto importante que la priorización no recoge?",
    lead_decisiones: "Una pregunta sobre cómo combinar las dimensiones. Elija la opción que considere mejor o «No sé»."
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

  decisiones: [
    {
      id: "compensacion",
      pregunta: "¿Deben poder compensarse las dimensiones entre sí?",
      nota: "Con la suma ponderada, un sitio muy expuesto (D1 alto) puede quedar arriba aunque sea difícil de ejecutar (D3 bajo). Un mínimo excluye los sitios que no lo alcanzan, aunque puntúen alto en las demás.",
      opciones: [
        { id: "wlc", txt: "Sí: suma ponderada de las tres, sin mínimos (método previsto)", propuesta: true },
        { id: "min_d3", txt: "Exigir un mínimo de factibilidad (D3) antes de sumar" },
        { id: "min_d2", txt: "Exigir un mínimo de viabilidad ecológica (D2) antes de sumar" },
        { id: "min_d2_d3", txt: "Exigir un mínimo en D2 y en D3" },
        { id: "ns", txt: "No sé" }
      ]
    }
  ],

  instituciones: ["INVEMAR", "CORALINA", "Gobernación de San Andrés", "FORLIANCE", "DIMAR / CIOH",
                  "Universidad (indique cuál)", "Organización comunitaria / raizal", "Sector turístico", "Sector pesquero", "Otra"]
};
