#!/usr/bin/env python3
"""Compila os .gpx (e .geojson) de ./trilhas em data/trilhas.json para o Atlas de Trilhas.

Uso:
    python3 build_map.py            # lê ./trilhas e grava ./data/trilhas.json
    python3 build_map.py --demo     # grava 3 trilhas fictícias em ./trilhas antes de compilar

Só usa a biblioteca padrão do Python (3.8+). Se a pasta ./trilhas estiver vazia,
as 3 trilhas fictícias (GeoJSON) são criadas automaticamente para validar a interface.

O que sai para cada trilha: linha (lat/lon), distância, D+ / D-, elevação mín/máx,
perfil altimétrico reamostrado, tempo estimado (Tobler + fator de terreno), tempo
registrado (se o GPX tiver horário), setores hexagonais com terreno predominante,
dificuldade técnica e selo de especialização. Os critérios estão no Almanaque da interface.
"""
import argparse
import datetime as dt
import json
import math
import re
import sys
import unicodedata
import xml.etree.ElementTree as ET
from pathlib import Path

RAIZ = Path(__file__).resolve().parent
PASTA_TRILHAS = RAIZ / "trilhas"
SAIDA = RAIZ / "data" / "trilhas.json"

R_TERRA = 6371008.8  # m

# ---------------------------------------------------------------- parâmetros
PASSO_MIN_M = 5.0          # menor passo do perfil reamostrado
AMOSTRAS_MAX = 600         # máximo de pontos no perfil enviado ao navegador
JANELA_SUAVE_M = 25.0      # suavização da elevação (média móvel por distância)
HISTERESE_M = 2.0          # variação mínima para contar subida/descida (anula ruído do GPS)
JANELA_RAMPA_M = 30.0      # janela para calcular inclinação (%)
TOL_SIMPLIFICA_M = 2.0     # Douglas-Peucker da linha desenhada no mapa

TERRENOS = ["areia", "mata", "rocha", "estradao"]
FATOR_TERRENO = {"areia": 0.80, "mata": 0.85, "rocha": 0.65, "estradao": 1.00}
NIVEIS = ["Fácil", "Moderado", "Técnico", "Extremo"]


# ---------------------------------------------------------------- utilidades
def slug(txt):
    t = unicodedata.normalize("NFKD", txt).encode("ascii", "ignore").decode()
    return re.sub(r"[^a-z0-9]+", "-", t.lower()).strip("-") or "trilha"


def haversine(a, b):
    la1, lo1, la2, lo2 = map(math.radians, (a[0], a[1], b[0], b[1]))
    h = math.sin((la2 - la1) / 2) ** 2 + math.cos(la1) * math.cos(la2) * math.sin((lo2 - lo1) / 2) ** 2
    return 2 * R_TERRA * math.asin(min(1.0, math.sqrt(h)))


def r(x, n=1):
    return None if x is None else round(x, n)


def parse_time(txt):
    if not txt:
        return None
    try:
        return dt.datetime.fromisoformat(txt.strip().replace("Z", "+00:00"))
    except ValueError:
        return None


# ---------------------------------------------------------------- leitura
def texto(el, caminho):
    achado = el.find(caminho)
    return achado.text.strip() if achado is not None and achado.text else None


def ler_gpx(caminho):
    raiz = ET.parse(caminho).getroot()
    pts = []
    for seg in raiz.iter():
        tag = seg.tag.split("}")[-1]
        if tag not in ("trkseg", "rte"):
            continue
        for p in seg:
            if p.tag.split("}")[-1] not in ("trkpt", "rtept"):
                continue
            ele = texto(p, "{*}ele")
            pts.append({
                "lat": float(p.get("lat")), "lon": float(p.get("lon")),
                "ele": float(ele) if ele else None,
                "t": parse_time(texto(p, "{*}time")),
            })
    nome = texto(raiz, "{*}trk/{*}name") or texto(raiz, "{*}metadata/{*}name") or caminho.stem
    desc = texto(raiz, "{*}trk/{*}desc") or texto(raiz, "{*}metadata/{*}desc")
    autor = texto(raiz, "{*}metadata/{*}author/{*}name")
    link = None
    for l in raiz.findall("{*}metadata/{*}link"):
        link = l.get("href")
    return {
        "nome": nome, "descricao": desc, "pontos": pts,
        "fonte": {"formato": "GPX", "criador": raiz.get("creator"), "autor": autor, "link": link},
        "ficticia": False,
    }


def ler_geojson(caminho):
    gj = json.loads(caminho.read_text(encoding="utf-8"))
    feats = gj["features"] if gj.get("type") == "FeatureCollection" else [gj]
    pts, props = [], {}
    for f in feats:
        geom = f.get("geometry", f)
        props = props or f.get("properties", {}) or {}
        linhas = [geom["coordinates"]] if geom["type"] == "LineString" else geom["coordinates"]
        for linha in linhas:
            for c in linha:
                pts.append({"lat": c[1], "lon": c[0], "ele": c[2] if len(c) > 2 else None, "t": None})
    return {
        "nome": props.get("name") or props.get("nome") or caminho.stem,
        "descricao": props.get("descricao") or props.get("description"),
        "pontos": pts,
        "fonte": {"formato": "GeoJSON", "criador": props.get("criador"), "autor": props.get("autor"), "link": None},
        "ficticia": bool(props.get("ficticia")),
    }


# ---------------------------------------------------------------- geometria
def douglas_peucker(xy, tol):
    """Índices mantidos (pilha, sem recursão)."""
    n = len(xy)
    if n < 3:
        return list(range(n))
    manter = [False] * n
    manter[0] = manter[-1] = True
    pilha = [(0, n - 1)]
    while pilha:
        i, j = pilha.pop()
        ax, ay = xy[i]
        bx, by = xy[j]
        dx, dy = bx - ax, by - ay
        L = math.hypot(dx, dy) or 1e-9
        pior, idx = 0.0, None
        for k in range(i + 1, j):
            d = abs(dy * (xy[k][0] - ax) - dx * (xy[k][1] - ay)) / L
            if d > pior:
                pior, idx = d, k
        if idx is not None and pior > tol:
            manter[idx] = True
            pilha += [(i, idx), (idx, j)]
    return [k for k in range(n) if manter[k]]


class Projecao:
    """Equiretangular local em metros (suficiente para trilhas de algumas dezenas de km)."""

    def __init__(self, lat0, lon0):
        self.lat0, self.lon0 = lat0, lon0
        self.k = math.cos(math.radians(lat0))

    def xy(self, lat, lon):
        return (math.radians(lon - self.lon0) * R_TERRA * self.k, math.radians(lat - self.lat0) * R_TERRA)

    def latlon(self, x, y):
        return (self.lat0 + math.degrees(y / R_TERRA), self.lon0 + math.degrees(x / (R_TERRA * self.k)))


# grade hexagonal "pointy-top" em coordenadas axiais
def hex_de_xy(x, y, s):
    q = (math.sqrt(3) / 3 * x - y / 3) / s
    rr = (2 / 3 * y) / s
    cx, cz = q, rr
    cy = -cx - cz
    rx, ry, rz = round(cx), round(cy), round(cz)
    dx, dy, dz = abs(rx - cx), abs(ry - cy), abs(rz - cz)
    if dx > dy and dx > dz:
        rx = -ry - rz
    elif dy > dz:
        ry = -rx - rz
    else:
        rz = -rx - ry
    return int(rx), int(rz)


def centro_hex(q, rr, s):
    return (s * math.sqrt(3) * (q + rr / 2), s * 1.5 * rr)


def poligono_hex(q, rr, s, proj):
    cx, cy = centro_hex(q, rr, s)
    out = []
    for i in range(6):
        ang = math.radians(60 * i - 30)
        lat, lon = proj.latlon(cx + s * math.cos(ang), cy + s * math.sin(ang))
        out.append([round(lat, 6), round(lon, 6)])
    return out


# ---------------------------------------------------------------- análise
def tobler_kmh(rampa):
    return 6.0 * math.exp(-3.5 * abs(rampa + 0.05))


def analisar(bruto, arquivo):
    pts = [p for p in bruto["pontos"] if p["lat"] is not None]
    if len(pts) < 2:
        raise ValueError("menos de 2 pontos")
    tem_ele = any(p["ele"] is not None for p in pts)
    ult = 0.0
    for p in pts:  # preenche buracos de elevação com o último valor
        if p["ele"] is None:
            p["ele"] = ult
        ult = p["ele"]

    # distância acumulada
    dist = [0.0]
    for a, b in zip(pts, pts[1:]):
        dist.append(dist[-1] + haversine((a["lat"], a["lon"]), (b["lat"], b["lon"])))
    total = dist[-1]

    # tempo registrado (se houver horários)
    tempo_reg = tempo_mov = None
    tempos = [p["t"] for p in pts]
    if all(tempos):
        tempo_reg = (tempos[-1] - tempos[0]).total_seconds() / 60
        mov = 0.0
        for i in range(1, len(pts)):
            dts = (tempos[i] - tempos[i - 1]).total_seconds()
            if 0 < dts < 180:
                v = (dist[i] - dist[i - 1]) / dts * 3.6
                if 0.8 <= v <= 30:
                    mov += dts
        tempo_mov = mov / 60

    # reamostragem uniforme por distância
    passo = max(PASSO_MIN_M, total / AMOSTRAS_MAX)
    n = max(2, int(total // passo) + 1)
    passo = total / (n - 1)
    amostras, j = [], 0
    for i in range(n):
        d = i * passo
        while j < len(dist) - 2 and dist[j + 1] < d:
            j += 1
        seg = dist[j + 1] - dist[j] or 1e-9
        f = min(1.0, max(0.0, (d - dist[j]) / seg))
        a, b = pts[j], pts[j + 1]
        vel = None
        if a["t"] and b["t"]:
            dts = (b["t"] - a["t"]).total_seconds()
            vel = seg / dts * 3.6 if dts > 0 else None
        amostras.append({
            "d": d,
            "lat": a["lat"] + (b["lat"] - a["lat"]) * f,
            "lon": a["lon"] + (b["lon"] - a["lon"]) * f,
            "ele": a["ele"] + (b["ele"] - a["ele"]) * f,
            "vel": vel,
        })

    # suavização da elevação (média móvel em janela de distância)
    k = max(1, int(round(JANELA_SUAVE_M / passo / 2)))
    eles = [a["ele"] for a in amostras]
    for i, a in enumerate(amostras):
        jan = eles[max(0, i - k): i + k + 1]
        a["e"] = sum(jan) / len(jan)

    # D+ / D- com histerese
    dmais = dmenos = 0.0
    ref = amostras[0]["e"]
    for a in amostras[1:]:
        delta = a["e"] - ref
        if delta >= HISTERESE_M:
            dmais += delta
            ref = a["e"]
        elif delta <= -HISTERESE_M:
            dmenos -= delta
            ref = a["e"]

    # inclinação por janela de distância
    kr = max(1, int(round(JANELA_RAMPA_M / passo / 2)))
    for i, a in enumerate(amostras):
        i0, i1 = max(0, i - kr), min(n - 1, i + kr)
        dd = amostras[i1]["d"] - amostras[i0]["d"]
        a["rampa"] = (amostras[i1]["e"] - amostras[i0]["e"]) / dd if dd > 0 else 0.0
    rampas_abs = sorted(abs(a["rampa"]) for a in amostras)
    p95 = rampas_abs[min(len(rampas_abs) - 1, int(0.95 * len(rampas_abs)))]

    # ---- setores hexagonais
    lats = [p["lat"] for p in pts]
    lons = [p["lon"] for p in pts]
    proj = Projecao((min(lats) + max(lats)) / 2, (min(lons) + max(lons)) / 2)
    lado = min(500.0, max(60.0, total / 25))  # raio do hexágono (m), adaptado ao tamanho da trilha
    celulas = {}
    for i, a in enumerate(amostras):
        x, y = proj.xy(a["lat"], a["lon"])
        a["x"], a["y"] = x, y
        chave = hex_de_xy(x, y, lado)
        a["hex"] = chave
        celulas.setdefault(chave, []).append(i)

    def classificar(idx):
        grupo = [amostras[i] for i in idx]
        rampa_max = max(abs(g["rampa"]) for g in grupo)
        amplitude = max(g["e"] for g in grupo) - min(g["e"] for g in grupo)
        ele_media = sum(g["e"] for g in grupo) / len(grupo)
        vels = [g["vel"] for g in grupo if g["vel"] is not None and g["vel"] < 30]
        vel = sum(vels) / len(vels) if vels else None
        # retidão: corda / caminho percorrido dentro do setor
        caminho = sum(math.hypot(grupo[t]["x"] - grupo[t - 1]["x"], grupo[t]["y"] - grupo[t - 1]["y"]) for t in range(1, len(grupo)))
        corda = math.hypot(grupo[-1]["x"] - grupo[0]["x"], grupo[-1]["y"] - grupo[0]["y"])
        retidao = corda / caminho if caminho > 1 else 1.0
        rampa_media = sum(abs(g["rampa"]) for g in grupo) / len(grupo)
        if rampa_max >= 0.18 or (amplitude >= 15.0 and rampa_media >= 0.12):
            t = "rocha"
        elif ele_media <= 8.0 and rampa_max < 0.08:
            t = "areia"
        elif rampa_max < 0.06 and retidao >= 0.92 and (vel is None or vel >= 4.5):
            t = "estradao"
        else:
            t = "mata"
        return t, {"rampa_max": r(rampa_max * 100), "amplitude": r(amplitude), "ele": r(ele_media),
                   "retidao": r(retidao, 2), "vel": r(vel)}

    setores = []
    for (q, rr), idx in celulas.items():
        terr, info = classificar(idx)
        for i in idx:
            amostras[i]["terreno"] = terr
        setores.append({"id": f"{q},{rr}", "terreno": terr, "poly": poligono_hex(q, rr, lado, proj),
                        "km_ini": r(amostras[idx[0]]["d"] / 1000, 2), **info})

    share = {t: 0.0 for t in TERRENOS}
    for a in amostras:
        share[a["terreno"]] += passo
    share = {t: r(100 * v / total if total else 0, 1) for t, v in share.items()}

    # ---- tempo estimado: Tobler × fator de terreno
    horas = 0.0
    for a, b in zip(amostras, amostras[1:]):
        rampa = (b["e"] - a["e"]) / passo if passo else 0
        horas += (passo / 1000) / (tobler_kmh(rampa) * FATOR_TERRENO[b["terreno"]])
    tempo_est = horas * 60

    # ---- dificuldade
    km = total / 1000
    esforco = km + dmais / 100  # "quilômetro-esforço"
    nivel = 0 if esforco < 8 else 1 if esforco < 16 else 2 if esforco < 28 else 3
    motivos = [f"Quilômetro-esforço {esforco:.1f} (km + D+/100) → base {NIVEIS[nivel]}"]
    bonus = 0
    if p95 >= 0.20 or share["rocha"] >= 30:
        bonus += 1
        motivos.append(f"+1 técnico: rampa p95 {p95*100:.0f}% / rocha {share['rocha']:.0f}%")
    if p95 >= 0.35:
        bonus += 1
        motivos.append(f"+1 extremo: rampa p95 {p95*100:.0f}% ≥ 35%")
    nivel = min(3, nivel + bonus)

    # ---- selo de especialização
    circular = haversine((pts[0]["lat"], pts[0]["lon"]), (pts[-1]["lat"], pts[-1]["lon"])) < max(150, total * 0.03)
    dmais_km = dmais / km if km else 0
    if dmais_km >= 60:
        selo = ("Rota de Subida", "Mais de 60 m de D+ por km")
    elif share["rocha"] >= 25:
        selo = ("Rota de Falésia", "Trechos de rocha/falésia dominam o percurso")
    elif share["areia"] >= 40 and km <= 12:
        selo = ("Trilha Costeira Rápida", "Planície litorânea curta e plana")
    elif share["mata"] >= 50:
        selo = ("Travessia de Mata", "Mais da metade sob mata")
    elif share["estradao"] >= 50:
        selo = ("Estradão de Ritmo", "Piso largo e corrível")
    elif km >= 20:
        selo = ("Expedição de Resistência", "Distância acima de 20 km")
    else:
        selo = ("Rota Mista", "Sem terreno dominante")
    selos = [selo[0]] + (["Circuito"] if circular else ["Travessia"])

    # ---- linha simplificada para o mapa
    xy = [proj.xy(p["lat"], p["lon"]) for p in pts]
    linha = [[round(pts[i]["lat"], 6), round(pts[i]["lon"], 6)] for i in douglas_peucker(xy, TOL_SIMPLIFICA_M)]

    perfil = {
        "d": [r(a["d"] / 1000, 3) for a in amostras],
        "e": [r(a["e"], 1) for a in amostras],
        "lat": [round(a["lat"], 6) for a in amostras],
        "lon": [round(a["lon"], 6) for a in amostras],
        "rampa": [r(a["rampa"] * 100, 1) for a in amostras],
        "terreno": [TERRENOS.index(a["terreno"]) for a in amostras],
    }
    e_vals = [a["e"] for a in amostras]
    data = next((p["t"] for p in pts if p["t"]), None)

    return {
        "id": slug(arquivo.stem),
        "arquivo": f"trilhas/{arquivo.name}",
        "nome": bruto["nome"],
        "descricao": bruto["descricao"],
        "ficticia": bruto["ficticia"],
        "fonte": bruto["fonte"],
        "data": data.date().isoformat() if data else None,
        "bbox": [[min(lats), min(lons)], [max(lats), max(lons)]],
        "inicio": [pts[0]["lat"], pts[0]["lon"]],
        "linha": linha,
        "perfil": perfil,
        "stats": {
            "distancia_km": r(km, 2),
            "dmais_m": r(dmais, 0),
            "dmenos_m": r(dmenos, 0),
            "ele_min_m": r(min(e_vals), 1),
            "ele_max_m": r(max(e_vals), 1),
            "rampa_p95": r(p95 * 100, 1),
            "rampa_max": r(rampas_abs[-1] * 100, 1),
            "dmais_por_km": r(dmais_km, 1),
            "km_esforco": r(esforco, 1),
            "tempo_estimado_min": r(tempo_est, 0),
            "tempo_registrado_min": r(tempo_reg, 0),
            "tempo_movimento_min": r(tempo_mov, 0),
            "pontos_gpx": len(pts),
            "tem_elevacao": tem_ele,
            "circular": circular,
        },
        "terreno": share,
        "setores": {"lado_m": r(lado, 0), "celulas": setores},
        "dificuldade": {"nivel": nivel, "rotulo": NIVEIS[nivel], "motivos": motivos},
        "selo": {"nome": selo[0], "motivo": selo[1]},
        "selos": selos,
    }


# ---------------------------------------------------------------- trilhas fictícias
def criar_demo():
    """3 trilhas fictícias (GeoJSON) no litoral sul da Paraíba, só para validar a interface."""
    def gerar(nome, lat0, lon0, km, rumo, onda, ele_fn, arquivo, desc):
        n = int(km * 1000 / 10)
        coords, lat, lon = [], lat0, lon0
        for i in range(n):
            f = i / (n - 1)
            ang = math.radians(rumo + onda * math.sin(f * math.pi * km * 9) + 25 * math.sin(f * math.pi * 1.3))
            lat += math.degrees(10 * math.cos(ang) / R_TERRA)
            lon += math.degrees(10 * math.sin(ang) / (R_TERRA * math.cos(math.radians(lat))))
            coords.append([round(lon, 6), round(lat, 6), round(ele_fn(f), 1)])
        gj = {"type": "Feature", "properties": {"name": nome, "descricao": desc, "ficticia": True,
                                                  "criador": "build_map.py --demo"},
              "geometry": {"type": "LineString", "coordinates": coords}}
        (PASTA_TRILHAS / arquivo).write_text(json.dumps(gj), encoding="utf-8")

    PASTA_TRILHAS.mkdir(exist_ok=True)
    gerar("[Fictícia] Orla das Conchas", -7.40, -34.81, 6.5, 185, 4, lambda f: 3 + 2 * math.sin(f * 20),
          "exemplo-orla-das-conchas.geojson", "Trilha fictícia de praia para teste da interface.")
    gerar("[Fictícia] Falésia do Farol Velho", -7.36, -34.83, 7.0, 160, 40,
          lambda f: 6 + 90 * abs(math.sin(f * math.pi * 3)) ** 6 + 6 * math.sin(f * 50), "exemplo-falesia-farol-velho.geojson",
          "Trilha fictícia com subida forte na falésia.")
    gerar("[Fictícia] Mata do Riacho Fundo", -7.33, -34.88, 17.0, 250, 55,
          lambda f: 40 + 160 * math.sin(f * math.pi * 3) ** 2 + 20 * math.sin(f * 37), "exemplo-mata-riacho-fundo.geojson",
          "Trilha fictícia longa de mata com desnível acumulado.")


# ---------------------------------------------------------------- main
def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--demo", action="store_true", help="cria 3 trilhas fictícias em ./trilhas")
    args = ap.parse_args()

    PASTA_TRILHAS.mkdir(exist_ok=True)
    arquivos = sorted(p for p in PASTA_TRILHAS.iterdir() if p.suffix.lower() in (".gpx", ".geojson", ".json"))
    if args.demo or not arquivos:
        print("» pasta ./trilhas vazia ou --demo: criando 3 trilhas fictícias (GeoJSON)")
        criar_demo()
        arquivos = sorted(p for p in PASTA_TRILHAS.iterdir() if p.suffix.lower() in (".gpx", ".geojson", ".json"))

    trilhas = []
    for arq in arquivos:
        try:
            bruto = ler_gpx(arq) if arq.suffix.lower() == ".gpx" else ler_geojson(arq)
            t = analisar(bruto, arq)
        except Exception as e:  # um arquivo ruim não derruba o atlas
            print(f"  ✗ {arq.name}: {e}", file=sys.stderr)
            continue
        s = t["stats"]
        print(f"  ✓ {t['nome']}: {s['distancia_km']} km · D+ {s['dmais_m']:.0f} m · "
              f"{t['dificuldade']['rotulo']} · {t['selo']['nome']} · {len(t['setores']['celulas'])} setores")
        trilhas.append(t)

    ids = set()
    for t in trilhas:  # ids únicos
        base, k = t["id"], 2
        while t["id"] in ids:
            t["id"] = f"{base}-{k}"
            k += 1
        ids.add(t["id"])

    SAIDA.parent.mkdir(exist_ok=True)
    SAIDA.write_text(json.dumps({
        "gerado_em": dt.datetime.now().isoformat(timespec="seconds"),
        "parametros": {"histerese_m": HISTERESE_M, "janela_suave_m": JANELA_SUAVE_M,
                        "janela_rampa_m": JANELA_RAMPA_M, "fator_terreno": FATOR_TERRENO},
        "trilhas": trilhas,
    }, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")
    print(f"» {len(trilhas)} trilha(s) → {SAIDA.relative_to(RAIZ)}")


if __name__ == "__main__":
    main()
