/* Bloque D3 — Factibilidad de intervención (AHP-WLC, ACB Manglares San Andrés)
 *
 * Valores por defecto tomados de d3_config.json (versión 2026-12-04), la fuente única que leen
 * d3_rasterizar.py y d3_rasterizar.R. Las cifras de las notas salen de D3_sintesis_pesos.json
 * (ejecución de d3_rasterizar.R del 04-12-2026).
 *
 * Juicios de Saaty precargados (enteros, CR = 0):
 *   subcriterios  propuesta 0,30 / 0,30 / 0,20 / 0,20
 *                 -> 0,333 / 0,333 / 0,167 / 0,167 (CR 0)
 *                 La razón 1,5 no existe en la escala: normativa = tenencia, y cada una 2 : 1
 *                 frente a costo y acceso, que son iguales entre sí.
 *   normativo     zonificación 1 : 1 suelo de protección del POT -> 0,5 / 0,5 (exacto)
 *                 (hasta 2026-12-04 era 2 : 1). El POT es un acto adoptado y determinante ambiental;
 *                 la zonificación de 2009 es un estudio técnico sin acto de adopción del MADS
 *                 identificado. Por eso parten iguales y el reparto lo decide la encuesta.
 *
 * Identificadores de clase: en la encuesta van sin tildes ni espacios. Equivalencia con
 * d3_config.json -> zonif_clase: recuperacion = "Recuperación", uso_sostenible = "Uso Sostenible",
 * sin_zonificar = "Sin zonificar", preservacion = "Preservación". El resto coincide.
 */
window.BLOQUE = {
  id: "D3",
  version: "2026-12-04b",
  titulo: "D3 · Factibilidad de intervención",
  subtitulo: "Bloque 3 de 3 del análisis multicriterio (AHP-WLC) para seleccionar las Áreas Críticas de Intervención (ACI)",
  minutos: "15–20",

  intro: [
    "D3 es la tercera dimensión del análisis multicriterio con el que se priorizan las zonas donde restaurar manglar en San Andrés y Providencia. Responde a una pregunta: <b>¿dónde es realista intervenir?</b> No mide dónde hace más falta (eso lo hacen D1, exposición, y D2, viabilidad ecológica), sino qué permite la norma, quién es dueño del suelo, cuánto cuesta ese suelo y si se llega bien al sitio. Cuánto pesa cada dimensión en el índice final lo deciden los expertos en la pestaña «Pesos de las dimensiones».",
    "D3 combina 5 componentes, agrupados en 4 subcriterios, en un índice de 0 a 1 sobre una rejilla de 10 m, con una rejilla por isla. Las capas proceden del Geoportal de la Gobernación (catastro predial 2025 con matrícula y avalúo, POT 2023, construcciones, vías, playas y borde litoral), de las determinantes ambientales de CORALINA, de la zonificación de manglar de 2009 de INVEMAR-SIGMA y, en Providencia, de OpenStreetMap. Ningún servicio público dice si un predio es raizal, privado o del Estado: la tenencia se deduce del código predial, de la matrícula y de la superposición con playas y borde litoral, que son bienes de uso público (Decreto-Ley 2324 de 1984).",
    "<b>Providencia tiene menos datos.</b> Su catastro no trae matrícula ni avalúo y no hay capa pública de su EOT: el costo queda fuera y el suelo de protección se sustituye por las determinantes de CORALINA. Cómo tratar esos vacíos se pregunta en «Decisiones».",
    "Las preguntas ya vienen respondidas con la propuesta del consultor: puede dejarlas como están o moverlas tanto como quiera. No hay respuestas correctas."
  ],

  textos: {
    paso_entre: "Entre subcriterios",
    paso_dentro: "Dentro de los subcriterios",
    grupo: "Subcriterio",
    capa: "Componente",
    tabla_capas: "Los 5 componentes de D3",
    titulo_entre: "Importancia de los subcriterios",
    lead_entre: "Primero, el peso relativo de los cuatro subcriterios que forman D3. Hay 6 comparaciones; la posición inicial de cada deslizador es la propuesta del consultor.",
    titulo_dentro: "Dentro de los subcriterios",
    lead_dentro: "Ahora, el peso de cada componente dentro de su subcriterio. Solo Marco normativo tiene dos componentes; Tenencia, Costo y Accesibilidad tienen uno cada uno y no requieren comparación.",
    lead_decisiones: "Las decisiones abiertas de D3, ordenadas por tema. La opción marcada como «propuesta» es la del consultor. Elija la que considere mejor o «No sé»."
  },

  // ── Jerarquía: niveles de comparación por pares ───────────────────────────
  niveles: [
    {
      id: "bloques", seccion: "entre",
      titulo: "Importancia de los cuatro subcriterios de D3",
      pregunta: "Para decidir dónde es realista intervenir en el manglar, ¿cuál de los dos subcriterios es más importante, y cuánto más?",
      items: [
        { id: "normativo", nombre: "Marco normativo y planificación", desc: "Qué permite la norma en cada sitio: suelo de protección del POT (determinante ambiental adoptado) y zonificación de manglar de 2009, usada como criterio técnico porque no consta adoptada por el Ministerio de Ambiente." },
        { id: "tenencia", nombre: "Tenencia del suelo", desc: "Quién es el titular y si hay conflicto con bienes de uso público; sin acuerdo con el titular no hay obra. Clases: bien de uso público, titulado, sin matrícula, titulado sobre playa, propiedad horizontal. El 14 % de los predios de San Andrés y el 22 % de los que tocan el manglar no tienen matrícula." },
        { id: "costo", nombre: "Costo relativo del suelo", desc: "Avalúo catastral por m² (escala logarítmica, invertida: el suelo más barato vale 1), como aproximación al costo de comprar o compensar el suelo. El costo de la obra se calcula aparte, en la Fase 3. Sin dato en Providencia." },
        { id: "acceso", nombre: "Accesibilidad operativa", desc: "Cercanía a la red vial, para la logística de personal, plántulas y materiales: vale 1 sobre la vía y 0 a 500 m. Vías de la Gobernación en San Andrés y de OpenStreetMap en Providencia." }
      ],
      juicios: { "normativo|tenencia": 1, "normativo|costo": 2, "normativo|acceso": 2,
                 "tenencia|costo": 2, "tenencia|acceso": 2, "costo|acceso": 1 }
    },
    {
      id: "normativo", seccion: "dentro", padre: "normativo",
      titulo: "Dentro de Marco normativo y planificación",
      pregunta: "Para valorar si la norma permite intervenir, ¿qué es más determinante, y cuánto más? La propuesta parte de que pesan igual; mueva el deslizador hacia el lado que considere más importante.",
      items: [
        { id: "zonif", nombre: "Zonificación de manglar (2009)", desc: "Zonas de preservación, recuperación y uso sostenible del estudio de CORALINA-INVEMAR (SIGMA): 202 polígonos en San Andrés y 122 en Providencia. Es un estudio técnico sin acto de adopción del Ministerio de Ambiente identificado (Res. 1263 de 2018, arts. 10, 11 y 20; Ley 2243 de 2022, art. 4): se usa como criterio técnico de priorización, no como restricción normativa. Si se hubiera adoptado, ya habría superado la vigencia máxima de 10 años." },
        { id: "pot", nombre: "Suelo de protección del POT", desc: "Predios marcados como protección en el POT de San Andrés (2023) y elemento de la ecoestructura que protegen (manglar, humedal, borde litoral…). Es una norma adoptada y determinante ambiental (Ley 2243, art. 4; Res. 1263, art. 9). En Providencia se sustituye por las determinantes de CORALINA." }
      ],
      juicios: { "zonif|pot": 1 }
    }
  ],

  criterios: [
    { id: "zonif", nombre: "Zonificación de manglar (2009)", bloque: "normativo" },
    { id: "pot", nombre: "Suelo de protección (POT)", bloque: "normativo" },
    { id: "tenencia", nombre: "Clase de tenencia", bloque: "tenencia",
      desc: "Bien de uso público, predio titulado, sin matrícula, titulado sobre playa o en propiedad horizontal. El 14 % de los predios de San Andrés y el 22 % de los que tocan el manglar no tienen matrícula." },
    { id: "costo", nombre: "Avalúo por m² (invertido)", bloque: "costo",
      desc: "Logaritmo del avalúo catastral por m², recortado entre los percentiles 5 y 95 e invertido: el suelo más barato vale 1. Fuera de predio vale 1. Sin dato en Providencia." },
    { id: "acceso", nombre: "Cercanía a vías", bloque: "acceso",
      desc: "Vale 1 sobre la vía y llega a 0 a 500 m. Vías de la Gobernación en San Andrés y de OpenStreetMap en Providencia." }
  ],
  // Propuesta exacta del consultor (subcriterio × reparto interno propuesto)
  pesos_script: { zonif: 0.15, pot: 0.15, tenencia: 0.30, costo: 0.20, acceso: 0.20 },

  // ── Puntuaciones de clase (intracapa, 0–1) ────────────────────────────────
  puntuaciones: [
    {
      id: "zonif_clase", capa: "Zonificación de manglar",
      titulo: "Zonificación: cuánto facilita cada zona la restauración",
      pregunta: "Puntúe de 0 (impide) a 1 (facilita) cada zona para una intervención de restauración activa. La zona de recuperación es transitoria y está pensada para intervenir.",
      clases: [
        { id: "recuperacion", nombre: "Recuperación (restauración)", v: 1.0 },
        { id: "uso_sostenible", nombre: "Uso sostenible: hay que concertar el régimen de usos", v: 0.6 },
        { id: "sin_zonificar", nombre: "Fuera de la zonificación: sin régimen definido", v: 0.4 },
        { id: "preservacion", nombre: "Preservación: evitar su alteración; solo protección pasiva", v: 0.2 }
      ]
    },
    {
      id: "pot_clase", capa: "Suelo de protección",
      titulo: "Suelo de protección: respaldo del ordenamiento",
      pregunta: "Puntúe de 0 a 1 cuánto respalda cada situación del ordenamiento una intervención de restauración.",
      clases: [
        { id: "eco_humedo", nombre: "Ecoestructura húmeda o costera: manglar, humedal, borde litoral, ronda hídrica (en Providencia, manglar y humedal de CORALINA)", v: 1.0 },
        { id: "eco_otro", nombre: "Otro suelo de protección: bosque seco, recarga del acuífero, litoral rocoso (en Providencia, SINAP)", v: 0.8 },
        { id: "predio_proteccion", nombre: "Predio marcado como protección en el POT, sin elemento asignado", v: 0.8 },
        { id: "resto", nombre: "Resto del suelo, urbano o rural sin protección", v: 0.4 }
      ]
    },
    {
      id: "tenencia_clase", capa: "Clase de tenencia",
      titulo: "Tenencia: facilidad para intervenir según el titular",
      pregunta: "Puntúe de 0 (muy difícil) a 1 (fácil) la facilidad para intervenir según la situación de tenencia.",
      clases: [
        { id: "bup", nombre: "Bien de uso público o sin predio catastral (playa, borde litoral, lagunas): de la Nación, sin compra", v: 1.0 },
        { id: "titulado", nombre: "Predio con matrícula, sin conflicto: requiere acuerdo, compra o servidumbre", v: 0.5 },
        { id: "predio_sin_dato", nombre: "Predio de Providencia (su catastro no trae matrícula)", v: 0.5 },
        { id: "sin_matricula", nombre: "Predio sin matrícula inmobiliaria (su sentido se pregunta en «Decisiones»)", v: 0.4 },
        { id: "conflicto_bup", nombre: "Predio titulado sobre playa o borde litoral: título no oponible, pero conflicto", v: 0.2 },
        { id: "ph", nombre: "Propiedad horizontal o condominio: muchos copropietarios", v: 0.1 }
      ]
    }
  ],

  // ── Decisiones metodológicas ──────────────────────────────────────────────
  decisiones: [
    {
      id: "preservacion", tema: "Marco normativo",
      pregunta: "¿Cómo debe tratarse la zona de preservación de la zonificación de manglar?",
      nota: "La Ley 2243 pide evitar alterar la zona de preservación, pero solo obliga la zonificación adoptada por el Ministerio de Ambiente, y no se ha identificado acto de adopción del estudio de 2009. Las prohibiciones de la Res. 1263 (art. 8) rigen en todo el manglar, haya zonificación o no. Pesa mucho en Providencia: 1.011 de las 1.264 ha del ámbito de manglar están en preservación, frente a 147 de 518 ha en San Andrés.",
      opciones: [
        { id: "penalizar", txt: "Puntuación baja, sin excluir", propuesta: true },
        { id: "excluir", txt: "Excluirla del análisis" },
        { id: "ignorar", txt: "No usar la zonificación de 2009" },
        { id: "ns", txt: "No sé" }
      ]
    },
    {
      id: "zonif_dimension", tema: "Marco normativo",
      pregunta: "La zonificación de manglar, ¿debe contar en D3 (qué permite la norma) o en D2 (respaldo a la viabilidad)?",
      nota: "D2 incluye la «zona de recuperación (2009)» dentro de Respaldo normativo. Si cuenta en las dos dimensiones, pesa dos veces. La propuesta deja en D2 las figuras de protección y pasa toda la zonificación a D3.",
      opciones: [
        { id: "d3", txt: "Solo en D3; se retira de D2", propuesta: true },
        { id: "d2", txt: "Solo en D2; su peso en D3 pasa al POT" },
        { id: "ambas", txt: "En las dos" },
        { id: "ns", txt: "No sé" }
      ]
    },
    {
      id: "sin_matricula", tema: "Tenencia",
      pregunta: "Un predio sin matrícula inmobiliaria, ¿facilita o dificulta la intervención?",
      nota: "El 14 % de los predios de San Andrés y el 22 % de los que tocan el manglar no tienen matrícula. Puede ser un baldío de la Nación (más fácil) o una ocupación informal (más difícil). Es la decisión que más cambia la capa de tenencia.",
      opciones: [
        { id: "dificulta", txt: "Dificulta (informalidad)", propuesta: true },
        { id: "facilita", txt: "Facilita (probable baldío)" },
        { id: "neutro", txt: "Igual que un predio titulado" },
        { id: "ns", txt: "No sé" }
      ]
    },
    {
      id: "tenencia_raizal", tema: "Tenencia",
      pregunta: "Cuando se reciba la capa de tenencia por grupos de CORALINA, ¿cómo debe puntuar la tierra raizal?",
      nota: "La Ley 2243 exige participación y concertación con las comunidades raizales. No impide intervenir, pero alarga los plazos. El único dato disponible (2007, por apellidos) da a los raizales el 47,5 % de los predios de San Andrés.",
      opciones: [
        { id: "igual", txt: "Igual que la privada; el plazo va al costo (Fase 3)", propuesta: true },
        { id: "menos", txt: "Menos factible que la privada" },
        { id: "mas", txt: "Más factible (gobernanza comunitaria)" },
        { id: "ns", txt: "No sé" }
      ]
    },
    {
      id: "costo_fuente", tema: "Costo",
      pregunta: "¿Qué debe medir el costo relativo en D3?",
      nota: "El avalúo catastral aproxima el costo del suelo. El costo de la obra de restauración se calcula aparte, por ACI, en la Fase 3, y entra en el ACB.",
      opciones: [
        { id: "avaluo", txt: "Solo el avalúo del suelo", propuesta: true },
        { id: "avaluo_f3", txt: "Avalúo más el costo unitario de restauración de la Fase 3 según el tipo de sitio" },
        { id: "no_usar", txt: "No incluir costo en D3 (ya está en el ACB)" },
        { id: "ns", txt: "No sé" }
      ]
    },
    {
      id: "acceso_d2", tema: "Accesibilidad",
      pregunta: "La cercanía a vías suma factibilidad en D3, pero en D2 la cercanía a poblados resta viabilidad. ¿Cómo tratarlo?",
      opciones: [
        { id: "ambas", txt: "Mantener las dos; se compensan a propósito", propuesta: true },
        { id: "solo_d3", txt: "Solo la accesibilidad de D3" },
        { id: "umbral", txt: "Accesibilidad con techo: más cerca de cierta distancia ya no suma" },
        { id: "ns", txt: "No sé" }
      ]
    },
    {
      id: "faltantes_isla", tema: "Cobertura de datos",
      pregunta: "Si un componente no tiene datos en una isla (por ejemplo, el avalúo en Providencia), ¿qué hacer?",
      nota: "Repartir su peso mantiene el índice entre 0 y 1 con lo que sí se sabe. Un valor neutro de 0,5 en toda la isla comprime el índice.",
      opciones: [
        { id: "redistribuir", txt: "Repartir su peso entre los demás componentes de esa isla", propuesta: true },
        { id: "neutro", txt: "Valor neutro (0,5) en toda la isla" },
        { id: "ns", txt: "No sé" }
      ]
    },
    {
      id: "islas_norm", tema: "Cobertura de datos",
      pregunta: "¿Se normaliza D3 con las dos islas juntas o por separado?",
      nota: "Igual que en D2. Las fuentes de Providencia son más pobres: comparar las islas directamente favorece a la que tiene más datos.",
      opciones: [
        { id: "por_isla", txt: "Por separado (0–1 dentro de cada isla)", propuesta: true },
        { id: "conjunta", txt: "Juntas" },
        { id: "ns", txt: "No sé" }
      ]
    },
    {
      id: "actores", tema: "Gobernanza",
      pregunta: "¿Cómo incorporar la disposición de los actores locales que salga del Taller 1?",
      nota: "No es una capa: es una valoración cualitativa por área candidata.",
      opciones: [
        { id: "ajuste", txt: "Ajuste posterior sobre las ACI candidatas (±10 %)", propuesta: true },
        { id: "componente", txt: "Un componente más de D3, puntuado por sector" },
        { id: "cualitativo", txt: "Solo cualitativo, en el informe" },
        { id: "ns", txt: "No sé" }
      ]
    },
    {
      id: "construcciones", tema: "Exclusiones",
      pregunta: "¿Deben excluirse del análisis las celdas ocupadas por construcciones?",
      nota: "Restaurar allí implica demoler o restituir. Con un margen de 5 m se excluyen 184 ha en San Andrés y 70 ha en Providencia; solo 9 construcciones urbanas de San Andrés caen dentro del manglar.",
      opciones: [
        { id: "excluir", txt: "Sí, con un margen alrededor", propuesta: true },
        { id: "penalizar", txt: "No, pero con factibilidad 0" },
        { id: "ns", txt: "No sé" }
      ]
    }
  ],

  // ── Parámetros (opcional) ─────────────────────────────────────────────────
  parametros: [
    { id: "acceso_dmax", nombre: "Distancia a vías a la que la accesibilidad llega a 0", v: 500, unidad: "m", min: 100, max: 2000, paso: 50,
      desc: "Caída lineal: 1 sobre la vía, 0 a esta distancia." },
    { id: "acceso_techo", nombre: "Distancia por debajo de la cual la accesibilidad ya no suma", v: 0, unidad: "m", min: 0, max: 200, paso: 10,
      desc: "0 = sin techo. Solo se usa si la decisión sobre accesibilidad es «con techo»." },
    { id: "buffer_construcciones", nombre: "Margen de exclusión alrededor de las construcciones", v: 5, unidad: "m", min: 0, max: 30, paso: 1,
      desc: "Celdas excluidas alrededor de cada huella construida." },
    { id: "costo_p_inf", nombre: "Percentil inferior para recortar el avalúo por m²", v: 5, unidad: "%", min: 0, max: 20, paso: 1,
      desc: "Evita que unos pocos predios casi gratuitos fijen la escala." },
    { id: "costo_p_sup", nombre: "Percentil superior para recortar el avalúo por m²", v: 95, unidad: "%", min: 80, max: 100, paso: 1,
      desc: "Evita que unos pocos predios muy caros fijen la escala." },
    { id: "buffer_costa", nombre: "Margen de la máscara de tierra hacia el mar", v: 20, unidad: "m", min: 0, max: 100, paso: 5,
      desc: "La zona evaluada es tierra más manglar, zonificación y playas, con este margen, para no perder el manglar de borde." },
    { id: "buffer_isla", nombre: "Margen de la extensión de la rejilla", v: 200, unidad: "m", min: 0, max: 1000, paso: 50,
      desc: "Solo define el tamaño del ráster; no cambia la zona evaluada." }
  ],

  instituciones: ["INVEMAR", "CORALINA", "Gobernación de San Andrés", "FORLIANCE", "DIMAR / CIOH",
                  "Universidad (indique cuál)", "Organización comunitaria / raizal", "Sector turístico", "Sector pesquero", "Otra"]
};
