/* Bloque D1 — Exposición y riesgo socioeconómico (AHP-WLC, ACB Manglares San Andrés)
 *
 * Valores por defecto tomados de d1_indice_wlc.py (PESOS, 28-11-2026) y de la hoja
 * Pesos_clase / Parametros de D1_resumen_capas_decisiones.xlsx.
 *
 * Juicios de Saaty: valor a = importancia de A frente a B (a > 1: A más importante;
 * a < 1: B más importante). Los juicios precargados son los enteros de Saaty que mejor
 * reproducen los pesos del script con CR < 0,10:
 *   bloques     0,55 / 0,30 / 0,10 / 0,05  -> 0,549 / 0,299 / 0,099 / 0,052 (CR 0,04)
 *   exposición  0,20 / 0,15 / 0,10 / 0,10  -> 0,333 / 0,333 / 0,167 / 0,167 del bloque (CR 0)
 *               (población 0,183 y infraestructura 0,183 globales en lugar de 0,20 y 0,15:
 *                la razón 1,33 no existe en la escala de Saaty)
 *   amenaza     inundación 2 : 1 erosión -> 0,667 / 0,333 (exacto)
 */
window.BLOQUE = {
  id: "D1",
  version: "2026-11-28",
  titulo: "D1 · Exposición y riesgo socioeconómico",
  subtitulo: "Bloque 1 de 3 del análisis multicriterio (AHP-WLC) para seleccionar las Áreas Críticas de Intervención (ACI)",
  minutos: "5–8",

  intro: [
    "D1 es una de las tres dimensiones del análisis multicriterio con el que se priorizan las zonas donde restaurar manglar en San Andrés y Providencia. Responde a una pregunta: <b>¿dónde la pérdida de manglar causaría más daño a las personas, los bienes y los medios de vida?</b> D2 (viabilidad ecológica) y D3 (factibilidad de intervención) tienen sus propias pestañas. Cuánto pesa cada dimensión en el índice final lo deciden los expertos en la pestaña «Pesos de las dimensiones».",
    "D1 combina 8 capas en un índice de 0 a 1. Le pedimos su criterio experto sobre cuánto debe pesar cada capa. Las preguntas ya vienen respondidas con la propuesta del consultor: puede dejarlas como están o moverlas tanto como quiera. No hay respuestas correctas."
  ],

  // ── Jerarquía: niveles de comparación por pares ───────────────────────────
  niveles: [
    {
      id: "bloques", seccion: "entre",
      titulo: "Importancia de los cuatro bloques de D1",
      pregunta: "Para decidir dónde la pérdida de manglar causaría más daño, ¿cuál de los dos bloques es más importante, y cuánto más?",
      items: [
        { id: "exposicion", nombre: "Exposición", desc: "Qué hay en juego: personas, infraestructura, edificaciones y medios de vida." },
        { id: "amenaza", nombre: "Amenaza", desc: "Hasta dónde llega el peligro costero: inundación y erosión." },
        { id: "vulnerabilidad", nombre: "Vulnerabilidad", desc: "Cuán afectada se vería la población por sus condiciones sociales y económicas." },
        { id: "impacto", nombre: "Impacto histórico", desc: "Daño observado en un evento real: el huracán Iota (2020)." }
      ],
      juicios: { "exposicion|amenaza": 2, "exposicion|vulnerabilidad": 7, "exposicion|impacto": 8,
                 "amenaza|vulnerabilidad": 4, "amenaza|impacto": 5, "vulnerabilidad|impacto": 3 }
    },
    {
      id: "exposicion", seccion: "dentro", padre: "exposicion",
      titulo: "Dentro de Exposición",
      pregunta: "Dentro del bloque Exposición, ¿cuál de las dos capas indica mejor lo que se perdería, y cuánto más?",
      items: [
        { id: "poblacion", nombre: "Población", desc: "Número de personas que viven en cada zona." },
        { id: "infraestructura", nombre: "Infraestructura crítica", desc: "Equipamientos y redes esenciales (aeropuerto, energía, agua, salud, puertos, vías), según su importancia para la isla." },
        { id: "edificaciones", nombre: "Edificaciones", desc: "Superficie construida: aproxima los bienes expuestos." },
        { id: "medios_vida", nombre: "Medios de vida", desc: "Cercanía a los lugares de los que dependen la pesca y el turismo." }
      ],
      juicios: { "poblacion|infraestructura": 1, "poblacion|edificaciones": 2, "poblacion|medios_vida": 2,
                 "infraestructura|edificaciones": 2, "infraestructura|medios_vida": 2, "edificaciones|medios_vida": 1 }
    },
    {
      id: "amenaza", seccion: "dentro", padre: "amenaza",
      titulo: "Dentro de Amenaza",
      pregunta: "Dentro del bloque Amenaza, ¿cuál de los dos peligros es más relevante para priorizar la restauración, y cuánto más?",
      items: [
        { id: "inundacion", nombre: "Inundación", desc: "Zonas expuestas a inundación costera, por lluvia o por ascenso del nivel del mar." },
        { id: "erosion", nombre: "Erosión costera", desc: "Franja de costa afectada por erosión." }
      ],
      juicios: { "inundacion|erosion": 2 }
    },
    {
      id: "mv", seccion: "intra", padre: "medios_vida",
      titulo: "Medios de vida: pesca frente a turismo",
      pregunta: "En la capa de medios de vida, ¿qué actividad depende más del manglar y de la costa que protege?",
      items: [
        { id: "pesca", nombre: "Pesca", desc: "Cercanía a muelles y a zonas de pesca de calificación media-alta." },
        { id: "turismo", nombre: "Turismo", desc: "Densidad de alojamientos y cercanía a playas." }
      ],
      juicios: { "pesca|turismo": 1 }
    },
    {
      id: "pesca", seccion: "intra", padre: "pesca",
      titulo: "Pesca: muelles frente a zonas de pesca",
      pregunta: "Para la pesca, ¿qué refleja mejor la dependencia de la costa?",
      items: [
        { id: "muelles", nombre: "Cercanía a muelles", desc: "Cercanía a los muelles." },
        { id: "zonas", nombre: "Zonas de pesca media-alta", desc: "Cercanía a las zonas de pesca más importantes." }
      ],
      juicios: { "muelles|zonas": 1 }
    },
    {
      id: "turismo", seccion: "intra", padre: "turismo",
      titulo: "Turismo: alojamientos frente a playas",
      pregunta: "Para el turismo, ¿qué refleja mejor lo que se perdería?",
      items: [
        { id: "alojamientos", nombre: "Alojamientos", desc: "Concentración de hoteles, posadas y hostales." },
        { id: "playas", nombre: "Cercanía a playas", desc: "Cercanía a las playas." }
      ],
      juicios: { "alojamientos|playas": 1 }
    }
  ],

  // Criterios del índice: bloque al que pertenecen. Los bloques con una sola capa
  // (vulnerabilidad, impacto) la heredan con peso 1.
  criterios: [
    { id: "poblacion", nombre: "Población", bloque: "exposicion" },
    { id: "infraestructura", nombre: "Infraestructura crítica", bloque: "exposicion" },
    { id: "edificaciones", nombre: "Edificaciones", bloque: "exposicion" },
    { id: "medios_vida", nombre: "Medios de vida", bloque: "exposicion" },
    { id: "inundacion", nombre: "Inundación", bloque: "amenaza" },
    { id: "erosion", nombre: "Erosión costera", bloque: "amenaza" },
    { id: "sensibilidad", nombre: "Sensibilidad socioeconómica", bloque: "vulnerabilidad",
      desc: "Condiciones sociales y económicas que hacen a la población más o menos sensible a un evento." },
    { id: "iota", nombre: "Daños del huracán Iota", bloque: "impacto",
      desc: "Daños en edificaciones registrados tras el huracán Iota (2020)." }
  ],
  // Pesos del script, para mostrar la referencia exacta
  pesos_script: { poblacion: 0.20, infraestructura: 0.15, edificaciones: 0.10, medios_vida: 0.10,
                  inundacion: 0.20, erosion: 0.10, sensibilidad: 0.10, iota: 0.05 },

  // ── Puntuaciones de clase (intracapa, 0–1) ────────────────────────────────
  puntuaciones: [
    {
      id: "inundacion_causa", capa: "Inundación",
      titulo: "Inundación: ¿cuánto pesa cada causa?",
      pregunta: "Puntúe de 0 (no aporta riesgo) a 1 (riesgo máximo) cada tipo de zona inundable de INVEMAR.",
      clases: [
        { id: "oleaje", nombre: "Oleaje extremo", v: 1 },
        { id: "anm", nombre: "Ascenso del nivel del mar (2040)", v: 1 },
        { id: "pluvial", nombre: "Sectores inundables por lluvia", v: 0.8 },
        { id: "susceptible", nombre: "Zonas susceptibles a inundación", v: 0.8 },
        { id: "humedal_int", nombre: "Humedales intervenidos", v: 0.6 },
        { id: "natural", nombre: "Inundación natural del ecosistema", v: 0.3 }
      ]
    },
    {
      id: "erosion_clase", capa: "Erosión costera",
      titulo: "Erosión: ¿cuánto pesa cada clase de tramo?",
      pregunta: "Puntúe de 0 a 1 cada clase de tramo costero. «Protección» es un tramo con obra que sigue expuesto.",
      clases: [
        { id: "alta", nombre: "Erosión alta", v: 1 },
        { id: "media", nombre: "Erosión media", v: 0.6 },
        { id: "baja", nombre: "Erosión baja", v: 0.3 },
        { id: "proteccion", nombre: "Tramo con obra de protección", v: 0.3 },
        { id: "sedimentacion", nombre: "Sedimentación", v: 0 }
      ]
    },
    {
      id: "infra_categoria", capa: "Infraestructura crítica",
      titulo: "Infraestructura: criticidad de cada tipo",
      pregunta: "Puntúe de 0 a 1 cuán crítica es para la isla la pérdida o interrupción de cada tipo de infraestructura.",
      clases: [
        { id: "aeropuerto", nombre: "Aeropuerto", v: 1 },
        { id: "energia", nombre: "Energía", v: 1 },
        { id: "agua", nombre: "Agua y saneamiento", v: 1 },
        { id: "salud", nombre: "Salud", v: 1 },
        { id: "puertos", nombre: "Puertos y muelles", v: 0.9 },
        { id: "emergencias", nombre: "Emergencias y seguridad", v: 0.9 },
        { id: "combustible", nombre: "Combustible", v: 0.8 },
        { id: "telecom", nombre: "Telecomunicaciones", v: 0.7 },
        { id: "educacion", nombre: "Educación", v: 0.6 },
        { id: "gobierno", nombre: "Gobierno", v: 0.5 },
        { id: "turismo_aloj", nombre: "Turismo (alojamiento)", v: 0.5 }
      ]
    },
    {
      id: "vias_clase", capa: "Infraestructura crítica", opcional: true,
      titulo: "Vías: criticidad por tipo (opcional)",
      pregunta: "Puntúe de 0 a 1 la importancia de cada tipo de vía. Sección técnica: puede marcar «sin opinión».",
      clases: [
        { id: "principal", nombre: "Vía principal (circunvalar)", v: 0.8 },
        { id: "secundaria", nombre: "Secundaria", v: 0.8 },
        { id: "terciaria", nombre: "Terciaria", v: 0.6 },
        { id: "residencial", nombre: "Residencial / sin clasificar", v: 0.4 },
        { id: "peatonal", nombre: "Calle de prioridad peatonal", v: 0.3 },
        { id: "servicio", nombre: "De servicio", v: 0.3 },
        { id: "trocha", nombre: "Trocha / camino", v: 0.2 }
      ]
    },
    {
      id: "iota_clase", capa: "Daños del huracán Iota",
      titulo: "Iota: estructuras «potencialmente dañadas»",
      pregunta: "Una estructura dañada vale 1. ¿Cuánto debe valer una estructura que UNOSAT clasificó como potencialmente dañada?",
      clases: [
        { id: "posible", nombre: "Potencialmente dañada", v: 0.5 }
      ]
    },
    {
      id: "anm_tiempo", capa: "Inundación (escenario IPCC AR6)", opcional: true,
      titulo: "Ascenso del nivel del mar: urgencia según el año (opcional)",
      pregunta: "En el escenario IPCC AR6, una zona que el mar cubre antes recibe más puntuación. Puntúe de 0 a 1 según el primer año en que queda bajo el agua.",
      clases: [
        { id: "t10", nombre: "En 10 años (2036)", v: 1 },
        { id: "t20", nombre: "En 20 años (2046)", v: 0.8 },
        { id: "t30", nombre: "En 30 años (2056)", v: 0.6 },
        { id: "t50", nombre: "En 50 años (2076)", v: 0.4 },
        { id: "t100", nombre: "En 100 años (2126)", v: 0.2 }
      ]
    }
  ],

  // ── Decisiones metodológicas ──────────────────────────────────────────────
  decisiones: [
    {
      id: "iota_uso",
      pregunta: "¿Cómo debe usarse la capa de daños del huracán Iota?",
      nota: "En San Andrés se registraron 31 estructuras dañadas y 221 potencialmente dañadas; en Providencia, el 65 % de la isla quedó sin analizar por nubes.",
      opciones: [
        { id: "peso_bajo", txt: "Como criterio con peso bajo", propuesta: true },
        { id: "validacion", txt: "Solo para comprobar el resultado, sin peso" },
        { id: "peso_normal", txt: "Como criterio con un peso como los demás" },
        { id: "ns", txt: "No sé" }
      ]
    },
    {
      id: "escenario_inundacion",
      pregunta: "¿Con qué amenaza de inundación se debería priorizar?",
      nota: "La restauración tarda 15–30 años en madurar; el horizonte del ACB es de 30 a 100 años.",
      opciones: [
        { id: "actual", txt: "Inundación actual (INVEMAR, CLIMARES)" },
        { id: "futura2040", txt: "Inundación futura 2040 (INVEMAR, CLIMARES, con ascenso del nivel del mar)", propuesta: true },
        { id: "ar6", txt: "Ascenso del nivel del mar del IPCC AR6 a 2056" },
        { id: "comparar", txt: "Calcular las tres y comparar" },
        { id: "ns", txt: "No sé" }
      ]
    },
    {
      id: "islas",
      pregunta: "¿Se deben priorizar San Andrés y Providencia por separado o juntas?",
      nota: "Juntas, San Andrés domina por densidad y Providencia casi no aparece; por separado, cada isla tiene sus propias zonas prioritarias.",
      opciones: [
        { id: "separado", txt: "Por separado (ranking por isla)", propuesta: true },
        { id: "juntas", txt: "Juntas (un único ranking)" },
        { id: "ns", txt: "No sé" }
      ]
    }
  ],

  // ── Parámetros espaciales (opcional) ──────────────────────────────────────
  parametros: [
    { id: "dist_muelle", nombre: "Alcance de un muelle para la pesca", v: 3000, unidad: "m", min: 500, max: 10000, paso: 100,
      desc: "Distancia a la que la cercanía a un muelle deja de contar." },
    { id: "dist_playa", nombre: "Alcance de una playa para el turismo", v: 500, unidad: "m", min: 100, max: 2000, paso: 50,
      desc: "Franja tierra adentro que depende de la playa." },
    { id: "radio_aloj", nombre: "Radio de un barrio turístico", v: 300, unidad: "m", min: 100, max: 1000, paso: 50,
      desc: "Radio para calcular la densidad de alojamientos." },
    { id: "franja_erosion", nombre: "Franja de tierra afectada por erosión", v: 50, unidad: "m", min: 10, max: 200, paso: 5,
      desc: "Ancho de tierra junto al tramo erosivo que se considera expuesto." }
  ],

  instituciones: ["INVEMAR", "CORALINA", "Gobernación de San Andrés", "FORLIANCE", "DIMAR / CIOH",
                  "Universidad (indique cuál)", "Organización comunitaria / raizal", "Sector turístico", "Sector pesquero", "Otra"]
};

/* ── Versión esencial (16 dic 2026) ─────────────────────────────────────────
 * Para que la encuesta sea más corta, solo se preguntan los pesos entre y dentro de los
 * bloques. Todo lo demás (comparaciones internas de las capas, puntuaciones de clase,
 * decisiones y parámetros) se asume con la propuesta del consultor y sigue definido arriba:
 * para volver a preguntarlo, quite este bloque o amplíe las listas.
 */
(function (B) {
  var NIVELES = ["bloques", "exposicion", "amenaza"];
  B.niveles = B.niveles.filter(function (n) { return NIVELES.indexOf(n.id) >= 0; });
  B.puntuaciones = [];
  B.decisiones = [];
  B.parametros = [];
  B.pasos = ["inicio", "entre", "dentro"];
})(window.BLOQUE);
