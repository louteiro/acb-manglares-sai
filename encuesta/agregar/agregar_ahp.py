#!/usr/bin/env python3
"""
Agrega las respuestas de la encuesta AHP a expertos (ACB Manglares San Andrés).

Entradas (una o varias, mezclables):
  - CSV descargado de la hoja de Google (Archivo → Descargar → CSV) con la columna «json»
  - archivos .json descargados por los expertos (envío por correo)
  - carpetas que contengan cualquiera de los anteriores

Método
  - Si un experto envió varias veces, se usa su envío más reciente (mismo id).
  - Por nivel de comparación se excluyen los expertos que marcaron «sin opinión» y los que
    superan la razón de consistencia máxima (--rc-max, por defecto 0,20).
  - AIJ (agregación de juicios individuales): media geométrica de cada juicio a_ij,
    opcionalmente ponderada por la confianza declarada (--ponderar-confianza), y pesos por
    vector propio principal de la matriz agregada (Forman y Peniwati, 1998). Es el método
    recomendado cuando el grupo actúa como una unidad.
  - AIP (agregación de prioridades individuales): media geométrica normalizada de los vectores
    de pesos de cada experto; se reporta como contraste.
  - Dispersión de cada juicio: desviación estándar geométrica (DEG; 1 = unanimidad).
  - Puntuaciones de clase: mediana y rango intercuartílico. Parámetros: mediana.

Salidas en --salida (por defecto ./resultados_<bloque>):
  pesos_globales.csv, pesos_por_nivel.csv, juicios_por_par.csv, expertos.csv,
  pesos_por_experto.csv (para el análisis de sensibilidad), puntuaciones_clase.csv,
  decisiones.csv, parametros.csv, comentarios.csv, PESOS_wlc.py (bloque para pegar en
  d1_indice_wlc.py)

Uso
  python agregar_ahp.py respuestas.csv correos/ --rc-max 0.2 --ponderar-confianza
Solo biblioteca estándar de Python 3.8+.
"""
import argparse, csv, glob, json, math, os, statistics, sys
from collections import Counter, defaultdict

csv.field_size_limit(10 ** 8)
RI = {1: 0, 2: 0, 3: 0.58, 4: 0.90, 5: 1.12, 6: 1.24, 7: 1.32, 8: 1.41, 9: 1.45, 10: 1.49}


# ── Lectura ────────────────────────────────────────────────────────────────
def leer_entradas(rutas):
    archivos = []
    for r in rutas:
        if os.path.isdir(r):
            archivos += sorted(glob.glob(os.path.join(r, "**", "*.json"), recursive=True))
            archivos += sorted(glob.glob(os.path.join(r, "**", "*.csv"), recursive=True))
        else:
            archivos.append(r)
    resp = []
    for f in archivos:
        if f.lower().endswith(".json"):
            with open(f, encoding="utf-8-sig") as h:
                obj = json.load(h)
            # Un JSON puede traer una parte o varias (envío centralizado: {"respuestas": [...]})
            if isinstance(obj, dict) and isinstance(obj.get("respuestas"), list):
                resp.extend(obj["respuestas"])
            elif isinstance(obj, list):
                resp.extend(obj)
            else:
                resp.append(obj)
        elif f.lower().endswith(".csv"):
            with open(f, encoding="utf-8-sig", newline="") as h:
                for fila in csv.DictReader(h):
                    if fila.get("json"):
                        resp.append(json.loads(fila["json"]))
    return resp


def ultimos(resp, bloque):
    por_id = {}
    for r in resp:
        if bloque and r.get("bloque") != bloque:
            continue
        k = r["id"]
        if k not in por_id or r.get("enviado_en", "") > por_id[k].get("enviado_en", ""):
            por_id[k] = r
    return sorted(por_id.values(), key=lambda r: r.get("enviado_en", ""))


# ── AHP ────────────────────────────────────────────────────────────────────
def matriz(items, juicios):
    n = len(items)
    A = [[1.0] * n for _ in range(n)]
    for i in range(n):
        for j in range(i + 1, n):
            a = float(juicios.get(f"{items[i]}|{items[j]}", 1))
            A[i][j], A[j][i] = a, 1 / a
    return A


def vector_propio(A):
    n = len(A)
    w = [1 / n] * n
    for _ in range(500):
        v = [sum(A[i][k] * w[k] for k in range(n)) for i in range(n)]
        s = sum(v)
        v = [x / s for x in v]
        if max(abs(a - b) for a, b in zip(v, w)) < 1e-13:
            w = v
            break
        w = v
    lam = sum(sum(A[i][k] * w[k] for k in range(n)) / w[i] for i in range(n)) / n
    rc = ((lam - n) / (n - 1)) / RI[n] if n > 2 else 0.0
    return w, max(rc, 0.0)


def media_geom(valores, pesos=None):
    pesos = pesos or [1.0] * len(valores)
    return math.exp(sum(p * math.log(v) for v, p in zip(valores, pesos)) / sum(pesos))


def deg(valores):
    if len(valores) < 2:
        return 1.0
    return math.exp(statistics.pstdev([math.log(v) for v in valores]))


def globales_experto(r, est):
    """Pesos globales de un experto recalculados desde sus juicios (no se usan los del navegador)."""
    niv = {n["id"]: n for n in est["niveles"]}
    loc = {nid: dict(zip(n["items"], vector_propio(matriz(n["items"], r["niveles"].get(nid, {}).get("juicios", n["juicios_ref"])))[0]))
           for nid, n in niv.items()}
    out = {}
    for c in est["criterios"]:
        nv = [n for n in niv.values() if n["seccion"] == "dentro" and n["padre"] == c["bloque"]]
        out[c["id"]] = loc["bloques"][c["bloque"]] * (loc[nv[0]["id"]][c["id"]] if nv else 1.0)
    return out


# ── Agregación ─────────────────────────────────────────────────────────────
def agregar(resp, rc_max, ponderar):
    est = resp[-1]["estructura"]
    niveles = {n["id"]: n for n in est["niveles"]}
    crits = est["criterios"]
    res_niv, juicios_par, exp_filas = {}, [], []

    rc_exp = defaultdict(dict)
    for r in resp:
        for nid, n in niveles.items():
            st = r["niveles"].get(nid, {})
            _, rc = vector_propio(matriz(n["items"], st.get("juicios", {})))
            rc_exp[r["id"]][nid] = rc

    for nid, n in niveles.items():
        items = n["items"]
        incl, conf = [], []
        for r in resp:
            st = r["niveles"].get(nid, {})
            if st.get("sin_opinion") or rc_exp[r["id"]][nid] > rc_max:
                continue
            incl.append(r)
            c = st.get("confianza")
            conf.append(float(c) if (ponderar and c not in ("", None)) else (3.0 if ponderar else 1.0))
        ref_w, _ = vector_propio(matriz(items, n["juicios_ref"]))
        if not incl:
            res_niv[nid] = dict(n=0, aij=dict(zip(items, ref_w)), aip=dict(zip(items, ref_w)), rc=None, ref=dict(zip(items, ref_w)))
            continue
        jagg = {}
        for i in range(len(items)):
            for j in range(i + 1, len(items)):
                k = f"{items[i]}|{items[j]}"
                vals = [float(r["niveles"][nid]["juicios"].get(k, 1)) for r in incl]
                jagg[k] = media_geom(vals, conf)
                juicios_par.append(dict(nivel=nid, a=items[i], b=items[j], n=len(vals),
                                        media_geom=round(jagg[k], 3), deg=round(deg(vals), 3),
                                        min=round(min(vals), 3), max=round(max(vals), 3),
                                        referencia=n["juicios_ref"].get(k, 1)))
        w_aij, rc_aij = vector_propio(matriz(items, jagg))
        indiv = [vector_propio(matriz(items, r["niveles"][nid]["juicios"]))[0] for r in incl]
        g = [media_geom([v[i] for v in indiv], conf) for i in range(len(items))]
        w_aip = [x / sum(g) for x in g]
        res_niv[nid] = dict(n=len(incl), aij=dict(zip(items, w_aij)), aip=dict(zip(items, w_aip)),
                            rc=rc_aij, ref=dict(zip(items, ref_w)))

    def globales(clave):
        bl = res_niv["bloques"][clave]
        out = {}
        for c in crits:
            nv = [n for n in niveles.values() if n["seccion"] == "dentro" and n["padre"] == c["bloque"]]
            out[c["id"]] = bl[c["bloque"]] * (res_niv[nv[0]["id"]][clave][c["id"]] if nv else 1.0)
        return out

    g_aij, g_aip, g_ref = globales("aij"), globales("aip"), globales("ref")

    for r in resp:
        rp = r["respondente"]
        fila = dict(id=r["id"], enviado_en=r.get("enviado_en", ""), nombre=rp.get("nombre", ""),
                    institucion=rp.get("institucion", "") + (" — " + rp["institucion_otra"] if rp.get("institucion_otra") else ""),
                    especialidad=rp.get("especialidad", ""), anios=rp.get("anios", ""))
        for nid, n in niveles.items():
            st = r["niveles"].get(nid, {})
            if len(n["items"]) > 2:
                fila[f"rc_{nid}"] = round(rc_exp[r["id"]][nid], 3)
            fila[f"incluido_{nid}"] = "no (sin opinión)" if st.get("sin_opinion") else ("no (RC)" if rc_exp[r["id"]][nid] > rc_max else "sí")
            fila[f"conf_{nid}"] = st.get("confianza", "")
        exp_filas.append(fila)
    return est, res_niv, g_aij, g_aip, g_ref, juicios_par, exp_filas


def escribir(ruta, filas, campos=None):
    if not filas:
        return
    campos = campos or list(dict.fromkeys(k for f in filas for k in f))
    with open(ruta, "w", encoding="utf-8-sig", newline="") as h:
        w = csv.DictWriter(h, fieldnames=campos)
        w.writeheader()
        w.writerows(filas)


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("entradas", nargs="+")
    ap.add_argument("--bloque", default="D1")
    ap.add_argument("--rc-max", type=float, default=0.20, help="RC máxima para incluir un experto en un nivel (0,10 estricto; 0,20 tolerante)")
    ap.add_argument("--ponderar-confianza", action="store_true", help="ponderar cada experto por su confianza declarada (1–5)")
    ap.add_argument("--salida", default=None)
    a = ap.parse_args()

    resp = ultimos(leer_entradas(a.entradas), a.bloque)
    if not resp:
        sys.exit(f"No hay respuestas del bloque {a.bloque}.")
    sal = a.salida or f"resultados_{a.bloque}"
    os.makedirs(sal, exist_ok=True)
    est, niv, g_aij, g_aip, g_ref, jp, ef = agregar(resp, a.rc_max, a.ponderar_confianza)
    script = est.get("pesos_script") or {}
    nombres = {c["id"]: c["nombre"] for c in est["criterios"]}
    bloque_de = {c["id"]: c["bloque"] for c in est["criterios"]}

    # Pesos por experto (para sensibilidad) y su rango
    pe = []
    for r in resp:
        f = dict(id=r["id"], nombre=r["respondente"].get("nombre", ""))
        f.update({c: round(v, 4) for c, v in globales_experto(r, est).items()})
        pe.append(f)
    escribir(os.path.join(sal, "pesos_por_experto.csv"), pe)

    filas = []
    for c in g_aij:
        vals = [globales_experto(r, est)[c] for r in resp]
        filas.append(dict(criterio=c, nombre=nombres[c], bloque=bloque_de[c], peso_AIJ=round(g_aij[c], 4),
                          peso_AIP=round(g_aip[c], 4), propuesta_encuesta=round(g_ref[c], 4),
                          peso_script=script.get(c, ""), min_expertos=round(min(vals), 4),
                          mediana_expertos=round(statistics.median(vals), 4), max_expertos=round(max(vals), 4)))
    escribir(os.path.join(sal, "pesos_globales.csv"), filas)

    pn = []
    for nid, r in niv.items():
        for it in r["aij"]:
            pn.append(dict(nivel=nid, item=it, n_expertos=r["n"], peso_AIJ=round(r["aij"][it], 4),
                           peso_AIP=round(r["aip"][it], 4), propuesta=round(r["ref"][it], 4),
                           rc_matriz_agregada=("" if r["rc"] is None else round(r["rc"], 3))))
    escribir(os.path.join(sal, "pesos_por_nivel.csv"), pn)
    escribir(os.path.join(sal, "juicios_por_par.csv"), jp)
    escribir(os.path.join(sal, "expertos.csv"), ef)

    # Puntuaciones de clase
    pc = defaultdict(list)
    for r in resp:
        for pid, st in r.get("puntuaciones", {}).items():
            if st.get("sin_opinion"):
                continue
            for cid, v in st["clases"].items():
                pc[(pid, cid)].append(float(v))
    filas_pc = []
    for (pid, cid), v in pc.items():
        q = statistics.quantiles(v, n=4) if len(v) >= 2 else [v[0], v[0], v[0]]
        filas_pc.append(dict(pregunta=pid, clase=cid, n=len(v), mediana=round(statistics.median(v), 3),
                             q1=round(q[0], 3), q3=round(q[2], 3), min=min(v), max=max(v)))
    escribir(os.path.join(sal, "puntuaciones_clase.csv"), filas_pc)

    # Decisiones
    dc = defaultdict(Counter)
    for r in resp:
        for d, o in r.get("decisiones", {}).items():
            dc[d][o] += 1
    escribir(os.path.join(sal, "decisiones.csv"),
             [dict(decision=d, opcion=o, votos=n) for d, c in dc.items() for o, n in c.most_common()])

    # Parámetros
    pa = defaultdict(list)
    for r in resp:
        for pid, st in r.get("parametros", {}).items():
            if not st.get("sin_opinion") and st.get("v") not in ("", None):
                pa[pid].append(float(st["v"]))
    escribir(os.path.join(sal, "parametros.csv"),
             [dict(parametro=p, n=len(v), mediana=statistics.median(v), min=min(v), max=max(v)) for p, v in pa.items()])

    # Comentarios
    com = []
    for r in resp:
        quien = f'{r["respondente"].get("nombre", "")} ({r["respondente"].get("institucion", "")})'
        for nid, st in r["niveles"].items():
            if st.get("comentario", "").strip():
                com.append(dict(experto=quien, seccion=nid, comentario=st["comentario"].strip()))
        for pid, st in r.get("puntuaciones", {}).items():
            if st.get("comentario", "").strip():
                com.append(dict(experto=quien, seccion=pid, comentario=st["comentario"].strip()))
        for k in ("criterio_faltante", "comentario_general"):
            if r.get(k, "").strip():
                com.append(dict(experto=quien, seccion=k, comentario=r[k].strip()))
    escribir(os.path.join(sal, "comentarios.csv"), com, ["experto", "seccion", "comentario"])

    # Bloque para el script del índice (d1_indice_wlc.py en D1)
    lineas = [f"# Pesos AIJ de la consulta a expertos ({len(resp)} respuestas, RC ≤ {a.rc_max}"
              + (", ponderado por confianza" if a.ponderar_confianza else "") + ")",
              "PESOS_EXPERTOS = {"]
    lineas += [f'    "{c}": {g_aij[c]:.4f},' for c in g_aij]
    lineas += ["}"]
    if a.bloque == "D1":
        lineas += ["# Para usarlos: PESOS = {k: (PESOS_EXPERTOS[k], v[1], v[2]) for k, v in PESOS.items()}"]
    with open(os.path.join(sal, "PESOS_wlc.py"), "w", encoding="utf-8") as h:
        h.write("\n".join(lineas) + "\n")

    print(f"{len(resp)} respuestas del bloque {a.bloque} · RC máx {a.rc_max} · salida en {sal}/\n")
    print(f"{'criterio':18s} {'AIJ':>7s} {'AIP':>7s} {'propuesta':>9s} {'mín':>6s} {'máx':>6s}")
    for f in filas:
        print(f"{f['criterio']:18s} {f['peso_AIJ']:7.3f} {f['peso_AIP']:7.3f} {f['propuesta_encuesta']:9.3f} {f['min_expertos']:6.3f} {f['max_expertos']:6.3f}")
    print("\nExpertos por nivel y RC de la matriz agregada:")
    for nid, r in niv.items():
        print(f"  {nid:12s} n={r['n']:2d}  RC={'—' if r['rc'] is None else round(r['rc'], 3)}")


if __name__ == "__main__":
    main()
