# Consulta a expertos — pesos del AHP-WLC

Encuesta web estática (GitHub Pages) para que los expertos de INVEMAR, CORALINA, la Gobernación, FORLIANCE y otros actores den sus pesos del análisis multicriterio. El primer bloque es **D1 · Exposición y riesgo socioeconómico**. Los bloques D2 y D3 se añadirán como `bloques/d2.js` y `bloques/d3.js` y se abrirán con `?b=d2`.

URL del bloque D1: `https://louteiro.github.io/acb-manglares-sai/encuesta/` (equivale a `?b=d1`).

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
4. Suba el cambio a GitHub. Haga un envío de prueba y compruebe que aparece la pestaña `respuestas_D1`. Borre esa fila de prueba.

Sin `ENDPOINT`, la encuesta funciona igual, pero el botón «Enviar» descarga un JSON que el experto debe enviar por correo.

Las respuestas quedan en tu Google Drive, no en GitHub. El repositorio solo contiene la encuesta, que es pública aunque no esté indexada (`noindex`).

## Agregación

Descargue la hoja como CSV (Archivo → Descargar → CSV) y ejecute:

```
python encuesta/agregar/agregar_ahp.py respuestas_D1.csv [carpeta_con_json/] --rc-max 0.2 --ponderar-confianza
```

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
  img/                  mapa preliminar de D1
  apps-script/Code.gs   receptor en Google Sheets
  agregar/agregar_ahp.py
```

Al cambiar las preguntas de un bloque, suba `version` en `bloques/<b>.js`: los borradores guardados con la versión anterior se descartan.
