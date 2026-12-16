# Consulta a expertos — pesos del AHP-WLC

Encuesta web estática (GitHub Pages) para que los expertos de INVEMAR, CORALINA, la Gobernación, FORLIANCE y otros actores den sus pesos del análisis multicriterio. Una sola página y un solo motor; cada dimensión es un bloque independiente (`bloques/<b>.js`), con su propio enlace, su borrador y su pestaña de respuestas:

| Bloque | URL | Preguntas |
|---|---|---|
| Pesos de las dimensiones (D1, D2, D3) | `https://louteiro.github.io/acb-manglares-sai/encuesta/?b=dim` (también la portada, `encuesta/`) | 5–10 min |
| D1 · Exposición y riesgo socioeconómico | `https://louteiro.github.io/acb-manglares-sai/encuesta/?b=d1` | 15–20 min |
| D2 · Viabilidad y potencial ecológico | `https://louteiro.github.io/acb-manglares-sai/encuesta/?b=d2` | 20–25 min |
| D3 · Factibilidad de intervención | `https://louteiro.github.io/acb-manglares-sai/encuesta/?b=d3` | 15–20 min |
| Enviar (todas las partes juntas) | `https://louteiro.github.io/acb-manglares-sai/encuesta/?b=envio` | — |

**Envío centralizado** (`ENVIO_EN: "envio"` en `config.js`). Las partes no tienen botón de envío propio: su último paso es un «Resumen» que guarda las respuestas en el navegador y lleva a la parte siguiente o a «Enviar». La pestaña «Enviar» (`envio.js`, motor propio) muestra cada parte con su estado (no empezada, en curso, revisada), avisa si no se ha cambiado nada respecto a la propuesta o si la RC supera 0,10, y envía con un solo botón las partes marcadas. Exige los datos del experto. Con `ENDPOINT` y `ENVIO_UNICO: true`, manda todas las partes en una sola petición `{"respuestas": [...]}`: el Apps Script reparte cada una en su pestaña de la hoja (`respuestas_DIM`, `respuestas_D1`…) y envía **un solo correo de aviso** por envío. Con `ENVIO_UNICO: false` (Apps Script anterior), manda una petición por parte; todas llevan el mismo `experto_id` y `envio_id` y la columna `completada`. Sin `ENDPOINT`, descarga un único JSON `{"respuestas": [...]}` que `agregar_ahp.py` también lee. Reenviar es posible: el agregador se queda con el último envío de cada parte.

Cada experto responde solo los bloques de su especialidad. Los bloques publicados se enlazan entre sí en la cabecera (`BLOQUES` en `config.js`). Los textos que cambian de un bloque a otro (nombres de los pasos, «bloque» o «subcriterio», introducciones de sección) se fijan en `textos` dentro de cada bloque; si se omiten, se usan los de D1.


> **Versión esencial (16 dic 2026).** Para que la encuesta sea más corta, D1, D2 y D3 solo preguntan los pesos entre y dentro de sus bloques o subcriterios (13, 16 y 7 comparaciones; con la pestaña de dimensiones, 39 en total), en tres pasos por pestaña y sin la pregunta de confianza (`SIN_CONFIANZA: true`; el comentario queda plegado). Las comparaciones internas de las capas, las puntuaciones de clase, las decisiones y los parámetros **se asumen con la propuesta del consultor**. Siguen definidos en cada `bloques/dX.js` y los desactiva el bloque «Versión esencial» al final del archivo: para volver a preguntarlos, quite ese bloque o amplíe su lista `NIVELES`. Las secciones siguientes describen la versión completa. En D2 la decisión abierta sobre el sentido de la pérdida reciente se asume como **suma** (margen de mejora), y las demás decisiones abiertas de D2 quedan para el consultor.

## Webinar para los participantes

`encuesta/webinar/` (`https://louteiro.github.io/acb-manglares-sai/encuesta/webinar/`): vídeo de unos 14 minutos presentado por el consultor, con cámara y subtítulos (`webinar_encuesta.mp4`), más una versión ligera solo subtitulada (`webinar_subtitulado.mp4`) , presentación HTML con notas del orador (`presentacion.html`, teclas ← → N F) y guion para grabar una versión con voz (`guion.md`). El vídeo muestra la encuesta tal como estaba el 16-12-2026 (versión esencial): si cambian las preguntas o el envío, conviene regrabarlo.

## Pesos de las dimensiones en resumen

Pestaña aparte (`bloques/dim.js`) en la que cada experto decide cuánto pesa cada dimensión en el índice final: `Índice = w₁·D1 + w₂·D2 + w₃·D3`. **No se da por supuesto el 45 / 35 / 20 del Plan de Trabajo**: los tres juicios parten de 1 (un tercio cada una) y no se muestra ninguna marca de «propuesta del consultor» (`sin_propuesta: true`), para no anclar la respuesta.

- **Presentación:** tarjetas de contexto por dimensión, con la pregunta a la que responde, lo que combina, su relación con el ACB (daños evitados, éxito de la restauración y carbono, costos y ejecución) y qué pasa si se le da más peso, más tres preguntas para pensar el reparto.
- **3 comparaciones por pares** (D1–D2, D1–D3, D2–D3), con RC, confianza y comentario.
- Solo dos pasos (presentación y pesos). El botón de envío va al final del paso de pesos (`pasos: ["inicio", "entre"]`; el motor muestra el envío compacto cuando un bloque no tiene paso `envio`).

Los datos del experto (nombre, institución, autorización…) se piden **una sola vez**, al principio de la pestaña de las dimensiones (`DATOS_EN: "dim"` en `config.js`), y no se puede pasar al paso de pesos sin completarlos. D1, D2 y D3 no muestran el formulario: indican «Responde como…» con un enlace para cambiarlos, o, si aún no hay datos en ese navegador, un aviso con el botón «Ir a registrar mis datos»; sin datos no se puede enviar. Los datos se guardan en el navegador, así que quien cambie de dispositivo tendrá que registrarlos otra vez. El motor admite en cada bloque `pasos` (pasos a mostrar), `sin_propuesta` y `tarjetas` (contexto en la presentación en lugar de la tabla de capas), además de los `textos` `nombre_corto`, `nota_resumen` y `pregunta_faltante`.

## D2 en resumen

Valores por defecto de `D2_sintesis_pesos.json` (01-12-2026), que recoge lo fijado en los nueve scripts `d2_*.py` / `d2_*.R`.

- **Entre subcriterios (10 pares):** Estado actual, Conectividad, Potencial de recuperación, Presión antrópica (resta) y Respaldo normativo. Propuesta 0,25 / 0,20 / 0,25 / 0,20 / 0,10; con enteros de Saaty queda en 0,236 / 0,217 / 0,236 / 0,217 / 0,093 (RC 0,01).
- **Dentro de los subcriterios:** estructura frente a tamaño de parche (2:1); pastos frente a arrecifes (1:1); espacio restaurable, manglar perdido 2008→2021 y pérdida reciente (2:1:1); figuras de protección frente a zona de recuperación de 2009 (2:1). Este reparto es una propuesta nueva de la encuesta.
- **Dentro de las capas:** variables del índice estructural (4, iguales); fuentes de presión SIGMA (4, iguales); puntuaciones 0–1 de idoneidad geomorfológica, naturalidad de la cobertura 2008 y nivel de protección.
- **12 decisiones** agrupadas por tema; las marcadas «abierta» no tienen propuesta (sentido de la pérdida reciente, fuente de presión, doble conteo de muelles y pesca con D1, escuelas, zonificación 2009, normalización por isla, Providencia).
- **11 parámetros opcionales:** área basal de referencia, umbral de idoneidad, radio de la presión por cobertura y distancias y rangos de los hábitats de InVEST.

## D3 en resumen

Valores por defecto de `d3_config.json` (versión 2026-12-04), la fuente única que leen `d3_rasterizar.py` y `d3_rasterizar.R`; las cifras de las notas salen de `D3_sintesis_pesos.json` (04-12-2026).

- **Entre subcriterios (6 pares):** Marco normativo, Tenencia, Costo y Accesibilidad. Propuesta 0,30 / 0,30 / 0,20 / 0,20; con enteros de Saaty queda en 0,333 / 0,333 / 0,167 / 0,167 (RC 0), porque la razón 1,5 no existe en la escala.
- **Dentro de los subcriterios:** zonificación de manglar 2009 frente a suelo de protección del POT (1:1; hasta el 04-12-2026 era 2:1). El POT es una norma adoptada; la zonificación de 2009 es un estudio técnico sin acto de adopción del MADS identificado, así que parten iguales y la encuesta decide. Tenencia, Costo y Accesibilidad tienen un solo componente.
- **Dentro de las capas:** puntuaciones 0–1 de las zonas de la zonificación, de las situaciones del suelo de protección y de las clases de tenencia. En la encuesta los identificadores van sin tildes (`recuperacion` = «Recuperación», etc.; equivalencia en la cabecera de `bloques/d3.js`).
- **10 decisiones** agrupadas por tema, todas con propuesta: preservación, zonificación en D2 o D3 (enlazada con `pro_dimension` de D2), predios sin matrícula, tierra raizal, fuente del costo, accesibilidad frente a presión de D2, datos que faltan en Providencia, normalización por isla, actores del Taller 1 y construcciones.
- **7 parámetros opcionales:** distancia y techo de la accesibilidad, margen de las construcciones, percentiles del avalúo y márgenes de la máscara y de la rejilla.

Para que las respuestas cambien los rásteres, los pesos agregados se pasan a `d3_config.json` (`peso_propuesta`, `peso_dentro_propuesta`, juicios, `v` de cada clase) y las decisiones como `"elegida": "<id>"`.

## Qué pregunta

| Sección | Contenido | Método |
|---|---|---|
| Entre bloques | Exposición, Amenaza, Vulnerabilidad, Impacto histórico (6 pares) | Comparación por pares de Saaty, vector propio, RC |
| Dentro de los bloques | 4 capas de Exposición (6 pares); Inundación frente a Erosión (1 par) | Ídem |
| Dentro de las capas | Pesca/turismo, muelles/zonas, alojamientos/playas (1 par cada uno); puntuaciones 0–1 de clases (causas de inundación, erosión, infraestructura, vías, Iota, años de ANM) | Pares y deslizadores 0–1 |
| Decisiones | Uso de Iota, escenario de inundación, islas juntas o separadas; 4 parámetros espaciales opcionales | Elección única / número |

Todo viene precargado con los valores de `d1_indice_wlc.py` (28-11-2026). Como la escala de Saaty solo admite enteros, los juicios precargados son los que mejor reproducen esos pesos con RC < 0,10. La diferencia está en Población e Infraestructura: quedan en 0,183 cada una en lugar de 0,20 y 0,15, porque la razón 1,33 no se puede expresar en la escala.

Cada grupo de pares muestra los pesos y la razón de consistencia (RC) en tiempo real. Si la RC supera 0,10, la página señala el juicio que más se aparta y sugiere el valor coherente. El experto puede marcar «sin opinión» en cualquier grupo y declarar su confianza (1–5). El borrador se guarda en su navegador.

## Puesta en marcha (≈ 10 minutos, una vez)

1. Cree una hoja de cálculo de Google, abra **Extensiones → Apps Script** y pegue `apps-script/Code.gs`.
2. **Implementar → Nueva implementación → Aplicación web**. Ejecutar como: *Yo*; acceso: *Cualquier usuario*. Copie la URL `/exec`.
3. Pegue la URL en `config.js` → `ENDPOINT`. Opcionalmente, añada en `CORREO` una dirección de respaldo.
4. Suba el cambio a GitHub. Haga un envío de prueba y compruebe que aparece la pestaña `respuestas_D1` (los envíos de D2 y D3 crean `respuestas_D2` y `respuestas_D3` automáticamente). Borre esa fila de prueba.

Sin `ENDPOINT`, la encuesta funciona igual, pero el botón «Enviar» descarga un JSON que el experto debe enviar por correo.

Las respuestas quedan en tu Google Drive, no en GitHub. El repositorio solo contiene la encuesta, que es pública aunque no esté indexada (`noindex`).

## Agregación

Descargue la pestaña de la hoja como CSV (Archivo → Descargar → CSV) y ejecute, para cada bloque (`--bloque DIM`, `D1`, `D2` o `D3`):

```
python encuesta/agregar/agregar_ahp.py respuestas_DIM.csv [carpeta_con_json/] --bloque DIM --rc-max 0.2 --ponderar-confianza
python encuesta/agregar/agregar_ahp.py respuestas_D1.csv [carpeta_con_json/] --rc-max 0.2 --ponderar-confianza
python encuesta/agregar/agregar_ahp.py respuestas_D2.csv [carpeta_con_json/] --bloque D2 --rc-max 0.2 --ponderar-confianza
python encuesta/agregar/agregar_ahp.py respuestas_D3.csv [carpeta_con_json/] --bloque D3 --rc-max 0.2 --ponderar-confianza
```

En el bloque `DIM`, la columna `propuesta_encuesta` de `pesos_globales.csv` es el punto de partida (pesos iguales), no una propuesta del consultor. Sus pesos AIJ son los w₁, w₂ y w₃ del índice final.

- Usa el último envío de cada experto. En cada grupo excluye a quien marcó «sin opinión» o supera la RC máxima.
- **AIJ**: media geométrica de los juicios y vector propio de la matriz agregada (Forman y Peniwati, 1998). **AIP**: media geométrica de los vectores individuales, como contraste.
- Salidas: `pesos_globales.csv` (AIJ, AIP, propuesta, peso del script, rango entre expertos), `pesos_por_experto.csv` (base para las 15–20 combinaciones de sensibilidad), `juicios_por_par.csv` (con dispersión geométrica), `expertos.csv` (RC e inclusión por grupo), `puntuaciones_clase.csv`, `decisiones.csv`, `parametros.csv`, `comentarios.csv` y `PESOS_wlc.py`, un bloque para pegar en `d1_indice_wlc.py`.

## Archivos

```
encuesta/
  index.html            página (carga config.js, bloques/<b>.js y encuesta.js)
  encuesta.js / .css    motor genérico AHP (sin dependencias)
  config.js             ENDPOINT y CORREO
  bloques/d1.js         criterios, textos, juicios precargados, clases, decisiones
  bloques/d2.js         ídem para D2
  bloques/d3.js         ídem para D3
  img/                  mapa preliminar de D1
  apps-script/Code.gs   receptor en Google Sheets
  agregar/agregar_ahp.py
```

Al cambiar las preguntas de un bloque, suba `version` en `bloques/<b>.js`: los borradores guardados con la versión anterior se descartan.
