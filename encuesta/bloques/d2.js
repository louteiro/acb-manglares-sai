/* Bloque D2 — Viabilidad y potencial ecológico (AHP-WLC, ACB Manglares San Andrés)
 *
 * Valores por defecto tomados de D2_sintesis_pesos.json (01-12-2026), que reúne los pesos,
 * puntuaciones y decisiones fijados en los nueve scripts d2_*.py / d2_*.R.
 *
 * Juicios de Saaty precargados (enteros, CR < 0,10):
 *   subcriterios  propuesta 0,25 / 0,20 / 0,25 / 0,20 / 0,10
 *                 -> 0,236 / 0,217 / 0,236 / 0,217 / 0,093 (CR 0,01)
 *                 Los cuatro primeros, iguales entre sí; frente a Respaldo normativo, 3 (estado,
 *                 potencial) y 2 (conectividad, presión). La razón 1,25 no existe en la escala.
 *   estado        estructura 2 : 1 tamaño de parche
 *   conectividad  pastos 1 : 1 arrecifes
 *   potencial     espacio restaurable 2 : 1 manglar perdido 2008→2021 y 2 : 1 pérdida reciente
 *   respaldo      figuras de protección 2 : 1 zona de recuperación (zonificación 2009)
 * El reparto dentro de cada subcriterio es una propuesta nueva de la encuesta: la síntesis solo
 * fijaba el peso de los subcriterios.
 */
window.BLOQUE = {
  id: "D2",
  version: "2026-12-01",
  titulo: "D2 · Viabilidad y potencial ecológico",
  subtitulo: "Bloque 2 de 3 del análisis multicriterio (AHP-WLC) para seleccionar las Áreas Críticas de Intervención (ACI)",
  minutos: "20–25",

  intro: [
    "D2 es una de las tres dimensiones del análisis multicriterio con el que se priorizan las zonas donde restaurar manglar en San Andrés y Providencia. Responde a una pregunta: <b>¿dónde tiene más probabilidad de éxito la restauración y dónde aporta más al ecosistema?</b> D1 (exposición y riesgo socioeconómico) y D3 (factibilidad de intervención) tienen sus propias pestañas. Cuánto pesa cada dimensión en el índice final lo deciden los expertos en la pestaña «Pesos de las dimensiones».",
    "D2 combina 10 componentes, agrupados en 5 subcriterios, en un índice de 0 a 1 sobre una rejilla de 10 m. Las capas proceden de SIGMA 2021 (INVEMAR), las parcelas de monitoreo de INVEMAR, CLIMARES (cobertura de 2008 y geomorfología), los hábitats marinos de INVEMAR-SIAM y del Geoportal de San Andrés, y las áreas protegidas y la zonificación de manglar de 2009. Las parcelas de MangRes aún no se han recibido; mientras tanto, la estructura del bosque se estima con las parcelas de INVEMAR.",
    "Las preguntas ya vienen respondidas con la propuesta del consultor: puede dejarlas como están o moverlas tanto como quiera. No hay respuestas correctas. Algunas decisiones están <b>abiertas</b>: no tienen propuesta porque el consultor quiere conocer primero el criterio de los expertos."
  ],

  textos: {
    paso_entre: "Entre subcriterios",
    paso_dentro: "Dentro de los subcriterios",
    grupo: "Subcriterio",
    capa: "Componente",
    tabla_capas: "Los 10 componentes de D2",
    titulo_entre: "Importancia de los subcriterios",
    lead_entre: "Primero, el peso relativo de los cinco subcriterios que forman D2. Hay 10 comparaciones; la posición inicial de cada deslizador es la propuesta del consultor. <b>Presión antrópica resta</b>: más presión significa menos viabilidad. Aquí se pregunta cuánto debe pesar ese efecto, no si es bueno o malo.",
    titulo_dentro: "Dentro de los subcriterios",
    lead_dentro: "Ahora, el peso de cada componente dentro de su subcriterio. Presión antrópica tiene un solo componente: qué fuente usar se pregunta en «Decisiones».",
    lead_decisiones: "Las decisiones abiertas de D2, ordenadas por tema. La opción marcada como «propuesta» es la del consultor; las marcadas como «abierta» no tienen propuesta. Elija la que considere mejor o «No sé»."
  },

  // ── Jerarquía: niveles de comparación por pares ───────────────────────────
  niveles: [
    {
      id: "bloques", seccion: "entre",
      titulo: "Importancia de los cinco subcriterios de D2",
      pregunta: "Para decidir dónde la restauración de manglar tiene más probabilidad de éxito y más valor ecológico, ¿cuál de los dos subcriterios es más importante, y cuánto más?",
      items: [
        { id: "estado", nombre: "Estado actual del manglar", desc: "Cuán sano y estructurado está el bosque que queda (parcelas) y el tamaño del parche." },
        { id: "conectividad", nombre: "Conectividad ecosistémica", desc: "Cercanía a pastos marinos y arrecifes: el continuo manglar–pasto–arrecife." },
        { id: "potencial", nombre: "Potencial de recuperación", desc: "Espacio geomorfológicamente apto, manglar perdido desde 2008 y pérdida reciente." },
        { id: "presion", nombre: "Presión antrópica (resta)", desc: "Uso del suelo artificial o agrícola y cercanía a poblados, muelles y zonas de pesca." },
        { id: "respaldo", nombre: "Respaldo normativo", desc: "Áreas protegidas y zona de recuperación de la zonificación de manglar. Ver la decisión sobre si pertenece a D2 o a D3." }
      ],
      juicios: { "estado|conectividad": 1, "estado|potencial": 1, "estado|presion": 1, "estado|respaldo": 3,
                 "conectividad|potencial": 1, "conectividad|presion": 1, "conectividad|respaldo": 2,
                 "potencial|presion": 1, "potencial|respaldo": 3, "presion|respaldo": 2 }
    },
    {
      id: "estado", seccion: "dentro", padre: "estado",
      titulo: "Dentro de Estado actual del manglar",
      pregunta: "Para valorar el estado del manglar, ¿qué indica mejor la viabilidad, y cuánto más?",
      items: [
        { id: "estructura", nombre: "Estructura del bosque", desc: "Índice de área basal, DAP, altura y árboles vivos de las parcelas de INVEMAR, asignado a cada parche por sector. Cubre el 97 % del manglar de San Andrés y el 98 % del de Providencia." },
        { id: "parche", nombre: "Tamaño del parche", desc: "Hectáreas del parche continuo (SIGMA 2021), en escala logarítmica. San Andrés: 78 parches, 132 ha; Providencia: 114 parches, 14 ha." }
      ],
      juicios: { "estructura|parche": 2 }
    },
    {
      id: "conectividad", seccion: "dentro", padre: "conectividad",
      titulo: "Dentro de Conectividad ecosistémica",
      pregunta: "Para la conectividad del manglar con el medio marino, ¿qué hábitat cercano es más importante, y cuánto más?",
      items: [
        { id: "pasto", nombre: "Pastos marinos", desc: "Cercanía a praderas (INVEMAR DRM 2025, Seaflower 2022, Geoportal). Vale 1 junto a la pradera y 0 a 500 m." },
        { id: "arrecife", nombre: "Arrecifes", desc: "Cercanía a coral estructural en geoformas someras (INVEMAR, CORALINA). Vale 1 junto al arrecife y 0 a 2 km." }
      ],
      juicios: { "pasto|arrecife": 1 }
    },
    {
      id: "potencial", seccion: "dentro", padre: "potencial",
      titulo: "Dentro de Potencial de recuperación",
      pregunta: "Para valorar el potencial de recuperación, ¿qué componente es más importante, y cuánto más?",
      items: [
        { id: "restaurable", nombre: "Espacio restaurable", desc: "Terreno con geomorfología apta (pantano de manglar, laguna costera, playón) sin manglar hoy, junto a los parches. San Andrés: 63 ha; Providencia: 72 ha." },
        { id: "perdido", nombre: "Manglar perdido 2008→2021", desc: "Manglar en la cobertura CLIMARES 2008 que no está en SIGMA 2021. San Andrés: 45 ha; Providencia: unas 40 ha, sobre todo por Iota." },
        { id: "reciente", nombre: "Pérdida reciente", desc: "Proximidad a la pérdida que localiza la capa de cambio de cobertura de SIGMA (sin fechas ni método). Su sentido, suma o resta, se pregunta en «Decisiones»." }
      ],
      juicios: { "restaurable|perdido": 2, "restaurable|reciente": 2, "perdido|reciente": 1 }
    },
    {
      id: "respaldo", seccion: "dentro", padre: "respaldo",
      titulo: "Dentro de Respaldo normativo",
      pregunta: "Para el respaldo normativo, ¿qué es más relevante, y cuánto más?",
      items: [
        { id: "proteccion", nombre: "Figuras de protección", desc: "Nivel de protección de 0 a 1: PNR Old Point y Johnny Cay, PNN McBean, AMP Seaflower, Reserva de Biósfera. El 95 % del manglar de San Andrés y el 34 % del de Providencia tienen un nivel de 0,7 o más." },
        { id: "recuperacion", nombre: "Zona de recuperación (2009)", desc: "Zona de recuperación de la zonificación de manglar de CORALINA de 2009. Solo 5 ha del espacio restaurable caen en ella en San Andrés y 4 ha en Providencia." }
      ],
      juicios: { "proteccion|recuperacion": 2 }
    },
    {
      id: "estructura", seccion: "intra", padre: "estructura",
      titulo: "Estructura del bosque: variables del índice",
      pregunta: "En el índice estructural de las parcelas, ¿qué variable indica mejor un manglar sano, y cuánto más?",
      items: [
        { id: "ab", nombre: "Área basal", desc: "m²/ha, frente a 61 m²/ha de un bosque maduro de referencia (Smith Channel)." },
        { id: "dap", nombre: "DAP medio", desc: "Diámetro medio de los árboles de 2,5 cm o más." },
        { id: "altura", nombre: "Altura media", desc: "Altura media del dosel en la parcela." },
        { id: "vivos", nombre: "Árboles vivos", desc: "1 − proporción de árboles muertos en pie." }
      ],
      juicios: { "ab|dap": 1, "ab|altura": 1, "ab|vivos": 1, "dap|altura": 1, "dap|vivos": 1, "altura|vivos": 1 }
    },
    {
      id: "presion_sigma", seccion: "intra", padre: "presion",
      titulo: "Presión antrópica (SIGMA): fuentes de presión",
      pregunta: "Si se usa la presión por proximidad de SIGMA, ¿qué fuente presiona más al manglar, y cuánto más?",
      items: [
        { id: "centros", nombre: "Centros poblados", desc: "Bandas de distancia; llega a 0 a 1 km. En San Andrés casi todo el manglar está a menos de 500 m." },
        { id: "muelles", nombre: "Muelles", desc: "Llega a 0 a 3 km. Ya cuenta en D1 como medio de vida." },
        { id: "pesca", nombre: "Zonas de pesca media-alta", desc: "Llega a 0 a 3 km. Ya cuenta en D1 como medio de vida." },
        { id: "escuelas", nombre: "Escuelas", desc: "Llega a 0 a 1,5 km. INVEMAR la trata como beneficio social, no como presión." }
      ],
      juicios: { "centros|muelles": 1, "centros|pesca": 1, "centros|escuelas": 1, "muelles|pesca": 1, "muelles|escuelas": 1, "pesca|escuelas": 1 }
    }
  ],

  criterios: [
    { id: "estructura", nombre: "Estructura del bosque", bloque: "estado" },
    { id: "parche", nombre: "Tamaño del parche", bloque: "estado" },
    { id: "pasto", nombre: "Cercanía a pastos marinos", bloque: "conectividad" },
    { id: "arrecife", nombre: "Cercanía a arrecifes", bloque: "conectividad" },
    { id: "restaurable", nombre: "Espacio restaurable", bloque: "potencial" },
    { id: "perdido", nombre: "Manglar perdido 2008→2021", bloque: "potencial" },
    { id: "reciente", nombre: "Pérdida reciente", bloque: "potencial" },
    { id: "presion", nombre: "Presión antrópica", bloque: "presion",
      desc: "Resta. Cobertura artificial y agrícola alrededor (CLIMARES 2008) y/o cercanía a poblados, muelles, zonas de pesca y escuelas (SIGMA)." },
    { id: "proteccion", nombre: "Figuras de protección", bloque: "respaldo" },
    { id: "recuperacion", nombre: "Zona de recuperación (2009)", bloque: "respaldo" }
  ],
  // Propuesta exacta del consultor (subcriterio × reparto interno propuesto)
  pesos_script: { estructura: 0.1667, parche: 0.0833, pasto: 0.10, arrecife: 0.10,
                  restaurable: 0.125, perdido: 0.0625, reciente: 0.0625, presion: 0.20,
                  proteccion: 0.0667, recuperacion: 0.0333 },

  // ── Puntuaciones de clase (intracapa, 0–1) ────────────────────────────────
  puntuaciones: [
    {
      id: "geo_idoneidad", capa: "Espacio restaurable",
      titulo: "Geomorfología: idoneidad para el manglar",
      pregunta: "Puntúe de 0 (no apta) a 1 (óptima) cada geoforma de CLIMARES para establecer o recuperar manglar. El pantano de manglar vale 1 y las colinas y laderas, 0.",
      clases: [
        { id: "laguna_playon", nombre: "Laguna costera, playón", v: 0.9 },
        { id: "tormenta", nombre: "Depósito de tormenta", v: 0.4 },
        { id: "relleno", nombre: "Relleno artificial sobre antiguo humedal (solo con obra; costo alto)", v: 0.3 },
        { id: "banco_arena", nombre: "Banco de arena", v: 0.3 },
        { id: "plataforma_playa", nombre: "Plataforma o borde arrecifal, playa, depósito coluvio-aluvial", v: 0.2 },
        { id: "beach_rock", nombre: "Beach rock, coluvial, valle kárstico", v: 0.1 }
      ]
    },
    {
      id: "lulc_naturalidad", capa: "Presión antrópica (cobertura 2008)",
      titulo: "Cobertura del suelo: naturalidad del entorno",
      pregunta: "Puntúe de 0 (totalmente artificial) a 1 (natural) cada cobertura de CLIMARES 2008. La presión es 1 − la naturalidad media en 250 m alrededor. Bosque, manglar y agua valen 1.",
      clases: [
        { id: "artificial", nombre: "Tejido urbano, industrial, vías", v: 0 },
        { id: "verde_urbana", nombre: "Zonas verdes urbanas", v: 0.2 },
        { id: "recreativa", nombre: "Instalaciones recreativas", v: 0.1 },
        { id: "agricola", nombre: "Cultivos y pastos", v: 0.3 },
        { id: "pastos_arbolados", nombre: "Pastos arbolados; mosaico de cultivos y pastos con espacios naturales", v: 0.4 },
        { id: "mosaico_natural", nombre: "Mosaico de pastos o cultivos con espacios naturales", v: 0.5 },
        { id: "veg_secundaria", nombre: "Vegetación secundaria", v: 0.7 },
        { id: "herbazal_litoral", nombre: "Herbazal, otra vegetación natural, playas y litoral", v: 0.8 },
        { id: "arbustal", nombre: "Arbustales", v: 0.9 },
        { id: "desnudo", nombre: "Tierras desnudas y degradadas", v: 0.3 }
      ]
    },
    {
      id: "pro_nivel", capa: "Figuras de protección",
      titulo: "Protección: nivel de cada figura o zona",
      pregunta: "Puntúe de 0 a 1 cuánto respaldo da cada figura o zona de manejo a la restauración. Preservación (PNR, «No entry» del AMP, PNN McBean) vale 1.",
      clases: [
        { id: "no_take", nombre: "«No take» del AMP; zona de restauración de Johnny Cay", v: 0.9 },
        { id: "nucleo_rb", nombre: "Zona núcleo de la Reserva de Biósfera", v: 0.8 },
        { id: "amortiguamiento", nombre: "Amortiguamiento de PNR y PNN", v: 0.7 },
        { id: "uso_especial", nombre: "«Special use» del AMP, uso público, amortiguamiento de la RB", v: 0.5 },
        { id: "cooperacion", nombre: "Cooperación de la RB y resto de Providencia (sin zonificación terrestre)", v: 0.2 }
      ]
    }
  ],

  // ── Decisiones metodológicas ──────────────────────────────────────────────
  decisiones: [
    {
      id: "ext_tam_parche", tema: "Estado actual",
      pregunta: "¿Qué parches deben puntuar más por su tamaño?",
      nota: "Los parches grandes son más viables y resilientes; los pequeños y aislados pueden necesitar más la restauración para no desaparecer.",
      opciones: [
        { id: "grandes", txt: "Los grandes (más viables)", propuesta: true },
        { id: "pequenos", txt: "Los pequeños (más necesidad)" },
        { id: "no_usar", txt: "El tamaño no debe contar" },
        { id: "ns", txt: "No sé" }
      ]
    },
    {
      id: "est_densidad", tema: "Estado actual",
      pregunta: "¿Debe entrar la densidad de tallos en el índice estructural?",
      nota: "Está excluida: muchos tallos finos suelen indicar un bosque joven o degradado, no uno sano.",
      opciones: [
        { id: "excluir", txt: "No, excluirla", propuesta: true },
        { id: "incluir_pos", txt: "Sí, más densidad = mejor estado" },
        { id: "incluir_neg", txt: "Sí, pero como señal de degradación (resta)" },
        { id: "ns", txt: "No sé" }
      ]
    },
    {
      id: "mangres", tema: "Estado actual",
      pregunta: "Cuando lleguen las parcelas de MangRes, ¿qué hacer con las de INVEMAR?",
      opciones: [
        { id: "sustituir", txt: "Sustituirlas por MangRes", propuesta: true },
        { id: "combinar", txt: "Combinar las dos fuentes" },
        { id: "invemar", txt: "Mantener INVEMAR" },
        { id: "ns", txt: "No sé" }
      ]
    },
    {
      id: "mar_geoformas", tema: "Conectividad",
      pregunta: "¿Qué coral debe contar como «arrecife» para la conectividad y la protección costera?",
      nota: "La propuesta solo cuenta como arrecife el coral en crestas, pináculos, terraza lagunar, parches y espolones; el resto pasa a «coral disperso», con menos peso en InVEST.",
      opciones: [
        { id: "someras", txt: "Solo el coral en geoformas someras", propuesta: true },
        { id: "todo", txt: "Todo el coral cartografiado" },
        { id: "ns", txt: "No sé" }
      ]
    },
    {
      id: "cam_sentido", tema: "Potencial de recuperación",
      pregunta: "¿Una pérdida reciente de manglar debe sumar o restar en D2?",
      nota: "Suma: es margen de mejora y prioridad de restauración, como en el modelo de INVEMAR. Resta: indica una presión activa que puede hacer fracasar la restauración. La capa de SIGMA no tiene fechas ni método: en San Andrés marca 13,6 ha de pérdida y 22,1 de ganancia, lo que contradice la serie 1:5.000.",
      opciones: [
        { id: "suma", txt: "Suma (margen de mejora)" },
        { id: "resta", txt: "Resta (menor viabilidad)" },
        { id: "excluir", txt: "No usarla hasta conocer fechas y método" },
        { id: "ns", txt: "No sé" }
      ]
    },
    {
      id: "prs_fuente", tema: "Presión antrópica",
      pregunta: "¿Qué medida de presión antrópica debe usarse?",
      nota: "LULC: cobertura artificial y agrícola alrededor, continua pero de 2008. SIGMA: bandas de distancia a poblados, muelles, pesca y escuelas, más actual pero gruesa. En San Andrés casi no se parecen (r = 0,12); en Providencia sí (r = 0,84).",
      opciones: [
        { id: "lulc", txt: "Cobertura del suelo 2008 (CLIMARES)" },
        { id: "sigma", txt: "Proximidad por bandas (SIGMA)" },
        { id: "media", txt: "La media de las dos" },
        { id: "ns", txt: "No sé" }
      ]
    },
    {
      id: "prs_doble_d1", tema: "Presión antrópica",
      pregunta: "Muelles y zonas de pesca ya cuentan en D1 como medios de vida. ¿Deben contar también como presión en D2?",
      nota: "En D1 suman riesgo socioeconómico; en D2 restarían viabilidad. Contarlos en las dos dimensiones puede compensar o duplicar su efecto.",
      opciones: [
        { id: "si", txt: "Sí, en las dos dimensiones" },
        { id: "no", txt: "No, solo en D1" },
        { id: "ns", txt: "No sé" }
      ]
    },
    {
      id: "prs_escuelas", tema: "Presión antrópica",
      pregunta: "La cercanía a escuelas, ¿es una presión sobre el manglar o un beneficio social?",
      opciones: [
        { id: "presion", txt: "Una presión (se queda en D2)" },
        { id: "beneficio", txt: "Un beneficio social (pasa a D3 o se excluye)" },
        { id: "ns", txt: "No sé" }
      ]
    },
    {
      id: "pro_dimension", tema: "Respaldo normativo",
      pregunta: "¿En qué dimensión debe entrar la protección legal?",
      nota: "D3 (factibilidad) también valora la gobernanza. Si se cuenta en las dos, la protección pesa dos veces.",
      opciones: [
        { id: "d2", txt: "En D2 (respaldo a la viabilidad)", propuesta: true },
        { id: "d3", txt: "En D3 (factibilidad); su peso en D2 se reparte entre los demás" },
        { id: "ambas", txt: "En las dos" },
        { id: "ns", txt: "No sé" }
      ]
    },
    {
      id: "pro_zonif2009", tema: "Respaldo normativo",
      pregunta: "¿La zonificación de manglar de CORALINA de 2009 sigue siendo una referencia válida?",
      nota: "No se ha identificado acto de adopción del Ministerio de Ambiente para este estudio (Res. 1263 de 2018, arts. 10, 11 y 20; Ley 2243 de 2022, art. 4): en D3 se usa como criterio técnico de priorización, no como restricción normativa. Su zona de recuperación cubre poco del espacio restaurable: 5 ha en San Andrés y 4 ha en Providencia.",
      opciones: [
        { id: "vigente", txt: "Sí, usarla" },
        { id: "referencia", txt: "Solo como referencia, sin peso" },
        { id: "actualizada", txt: "Hay una zonificación más reciente (indíquela en el comentario final)" },
        { id: "ns", txt: "No sé" }
      ]
    },
    {
      id: "inv_uso", tema: "Referencias y alcance",
      pregunta: "¿Cómo usar la priorización de restauración de INVEMAR (30 sectores, 22 criterios)?",
      nota: "Su índice completo mezcla criterios que en este análisis están en D1 y D3. No se conocen sus pesos: con pesos iguales no reproduce sus clases Alta, Media y Baja.",
      opciones: [
        { id: "contraste", txt: "Solo para contrastar el resultado", propuesta: true },
        { id: "ecologico", txt: "Su parte ecológica como un componente más" },
        { id: "sector", txt: "Su prioridad por sector como un componente más" },
        { id: "ns", txt: "No sé" }
      ]
    },
    {
      id: "islas_norm", tema: "Referencias y alcance",
      pregunta: "¿Se normaliza D2 con las dos islas juntas o por separado?",
      nota: "Juntas, Providencia queda baja en todo lo que dañó el huracán Iota (estructura, tamaño de parche). Por separado, cada isla se compara consigo misma.",
      opciones: [
        { id: "por_isla", txt: "Por separado" },
        { id: "conjunta", txt: "Juntas" },
        { id: "ambas", txt: "Calcular las dos y comparar" },
        { id: "ns", txt: "No sé" }
      ]
    },
    {
      id: "providencia", tema: "Referencias y alcance",
      pregunta: "¿Debe Providencia entrar en la priorización de ACI?",
      nota: "Pendiente de confirmar con los términos de referencia. Providencia perdió en torno al 75 % de su manglar con Iota.",
      opciones: [
        { id: "si", txt: "Sí" },
        { id: "no", txt: "No" },
        { id: "contraste", txt: "Solo como contraste" },
        { id: "ns", txt: "No sé" }
      ]
    }
  ],

  // ── Parámetros (opcional) ─────────────────────────────────────────────────
  parametros: [
    { id: "est_ref_ab", nombre: "Área basal de un manglar maduro de referencia", v: 61, unidad: "m²/ha", min: 20, max: 100, paso: 1,
      desc: "Valor de Smith Channel; puede estar sobreestimado por árboles de DAP mayor de 50 cm." },
    { id: "geo_umbral_apta", nombre: "Idoneidad mínima para contar como espacio apto", v: 0.9, unidad: "0–1", min: 0.3, max: 1, paso: 0.05,
      desc: "Con 0,4 entraría el depósito de tormenta." },
    { id: "lulc_radio", nombre: "Radio del entorno para la presión por cobertura", v: 250, unidad: "m", min: 100, max: 500, paso: 25,
      desc: "Radio en el que se promedia la naturalidad alrededor de cada celda." },
    { id: "mar_dist_pasto", nombre: "Alcance de una pradera de pastos", v: 500, unidad: "m", min: 100, max: 1000, paso: 50,
      desc: "Distancia de protección en InVEST y distancia a la que la cercanía llega a 0." },
    { id: "mar_dist_arrecife", nombre: "Alcance de un arrecife", v: 2000, unidad: "m", min: 500, max: 3000, paso: 100,
      desc: "Distancia de protección en InVEST y distancia a la que la cercanía llega a 0." },
    { id: "mar_dist_coral", nombre: "Alcance del coral disperso", v: 1000, unidad: "m", min: 250, max: 2000, paso: 50,
      desc: "Distancia de protección en InVEST." },
    { id: "mar_dist_manglar", nombre: "Alcance del manglar", v: 1000, unidad: "m", min: 500, max: 2000, paso: 50,
      desc: "Distancia de protección en InVEST." },
    { id: "mar_rank_arrecife", nombre: "Rango InVEST del arrecife", v: 1, unidad: "1–5", min: 1, max: 5, paso: 1,
      desc: "1 = máxima protección costera, 5 = mínima." },
    { id: "mar_rank_coral", nombre: "Rango InVEST del coral disperso", v: 3, unidad: "1–5", min: 1, max: 5, paso: 1,
      desc: "1 = máxima protección costera, 5 = mínima." },
    { id: "mar_rank_pasto", nombre: "Rango InVEST de los pastos marinos", v: 4, unidad: "1–5", min: 1, max: 5, paso: 1,
      desc: "1 = máxima protección costera, 5 = mínima." },
    { id: "mar_rank_manglar", nombre: "Rango InVEST del manglar", v: 1, unidad: "1–5", min: 1, max: 5, paso: 1,
      desc: "1 = máxima protección costera, 5 = mínima." }
  ],

  instituciones: ["INVEMAR", "CORALINA", "Gobernación de San Andrés", "FORLIANCE", "DIMAR / CIOH",
                  "Universidad (indique cuál)", "Organización comunitaria / raizal", "Sector turístico", "Sector pesquero", "Otra"]
};
