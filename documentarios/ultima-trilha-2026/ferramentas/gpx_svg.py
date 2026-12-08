#!/usr/bin/env python3
"""Extrai o traçado REAL do GPX (542 trackpoints) para o palco cartográfico 3600x4800.

Saídas (na pasta do projeto):
  03-mapa/rota-falesias.svg  — SVG autônomo (rota + waypoints + perfil de altimetria), para conferência
  03-mapa/rota.json          — pontos no palco, comprimento acumulado, waypoints e perfil (usado pelo index.html)

Uso: python3 -I ferramentas/gpx_svg.py documentarios/ultima-trilha-2026
O texto interno do GPX ("Agrovila ... 1.8 km") é ignorado: só lat/lon/ele contam.
"""
import json
import math
import sys
import xml.etree.ElementTree as ET
from pathlib import Path

NS = {"g": "http://www.topografix.com/GPX/1/1"}
PALCO_W, PALCO_H = 3600, 4800
# Caixa da rota no palco (deixa a faixa x 2300–3450 livre para o dossiê lateral)
CAIXA = (520, 700, 2100, 3700)          # x0, y0, x1, y1
PERFIL = (360, 3980, 2200, 4420)       # caixa do perfil de altimetria

# Waypoints confirmados pelo Ramon (lat, lon) — o índice é o trackpoint mais próximo
WAYPOINTS = [
    ("entrada", "ENTRADA DAS FALÉSIAS", (-7.3185, -34.8018)),
    ("plato", "PLATÔ DAS FALÉSIAS", (-7.3278, -34.8009)),
    ("dedo", "DEDO DE DEUS", (-7.3276, -34.7983)),
    ("tartarugas", "MIRANTE DAS TARTARUGAS", (-7.3230, -34.7990)),
]


def hav(a, b):
    r = 6371008.8
    p1, p2 = math.radians(a[0]), math.radians(b[0])
    dp, dl = p2 - p1, math.radians(b[1] - a[1])
    return 2 * r * math.asin(math.sqrt(math.sin(dp / 2) ** 2 + math.cos(p1) * math.cos(p2) * math.sin(dl / 2) ** 2))


def main(pasta):
    pasta = Path(pasta)
    raiz = ET.parse(pasta / "02-midias-reais/rota-falesias.gpx").getroot()
    pts = [(float(p.get("lat")), float(p.get("lon")), float(p.find("g:ele", NS).text)) for p in raiz.iterfind(".//g:trkpt", NS)]
    acum = [0.0]
    for i in range(1, len(pts)):
        acum.append(acum[-1] + hav(pts[i - 1], pts[i]))
    ele = [p[2] for p in pts]
    ganho = sum(max(0.0, ele[i + 1] - ele[i]) for i in range(len(ele) - 1))

    # Projeção equiretangular local (metros), norte para cima
    lat0 = sum(p[0] for p in pts) / len(pts)
    kx = 111320 * math.cos(math.radians(lat0))
    xs = [p[1] * kx for p in pts]
    ys = [-p[0] * 110574 for p in pts]
    minx, maxx, miny, maxy = min(xs), max(xs), min(ys), max(ys)
    x0, y0, x1, y1 = CAIXA
    esc = min((x1 - x0) / (maxx - minx), (y1 - y0) / (maxy - miny))
    ox = x0 + ((x1 - x0) - (maxx - minx) * esc) / 2
    oy = y0 + ((y1 - y0) - (maxy - miny) * esc) / 2
    palco = [(round(ox + (x - minx) * esc, 1), round(oy + (y - miny) * esc, 1)) for x, y in zip(xs, ys)]
    d = "M" + " L".join(f"{x},{y}" for x, y in palco)

    wps = []
    for wid, nome, ll in WAYPOINTS:
        i = min(range(len(pts)), key=lambda k: hav(pts[k], ll))
        wps.append({"id": wid, "nome": nome, "idx": i, "x": palco[i][0], "y": palco[i][1], "ele": round(ele[i], 1),
                    "km": round(acum[i] / 1000, 2), "lat": pts[i][0], "lon": pts[i][1], "desvio_m": round(hav(pts[i], ll))})

    # Perfil de altimetria (distância × elevação)
    px0, py0, px1, py1 = PERFIL
    emin, emax, total = min(ele), max(ele), acum[-1]
    perfil = [(round(px0 + a / total * (px1 - px0), 1), round(py1 - (e - emin) / (emax - emin) * (py1 - py0), 1)) for a, e in zip(acum, ele)]
    dperfil = "M" + " L".join(f"{x},{y}" for x, y in perfil)

    saida = pasta / "03-mapa"
    saida.mkdir(exist_ok=True)
    dados = {
        "fonte": "02-midias-reais/rota-falesias.gpx (lat/lon/ele; texto interno ignorado)",
        "pontos": len(pts), "distancia_km": round(total / 1000, 3), "ele_min": round(emin, 1), "ele_max": round(emax, 1),
        "ganho_m": round(ganho, 1), "escala_px_por_m": round(esc, 3), "palco": [PALCO_W, PALCO_H],
        "path": d, "perfil_path": dperfil, "perfil_caixa": PERFIL,
        "acum_m": [round(a, 1) for a in acum], "xy": palco, "waypoints": wps,
    }
    (saida / "rota.json").write_text(json.dumps(dados, ensure_ascii=False))
    (saida / "rota.js").write_text("window.ROTA = " + json.dumps(dados, ensure_ascii=False) + ";\n")

    circ = "".join(f'<circle cx="{w["x"]}" cy="{w["y"]}" r="14" fill="#0B0B0C" stroke="#F5F5F5" stroke-width="4"/>'
                   f'<text x="{w["x"] + 34}" y="{w["y"] + 12}" fill="#F5F5F5" font-family="Inter" font-size="40" '
                   f'font-weight="600" letter-spacing="3">{w["nome"]} · {round(w["ele"])} M</text>' for w in wps)
    svg = (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {PALCO_W} {PALCO_H}" width="{PALCO_W}" height="{PALCO_H}">'
           f'<rect width="100%" height="100%" fill="#0B0B0C"/>'
           f'<path d="{d}" fill="none" stroke="#73874D" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/>{circ}'
           f'<path d="{dperfil}" fill="none" stroke="#F5F5F5" stroke-width="4"/>'
           f'<text x="{px0}" y="{py1 + 70}" fill="#B8BBC2" font-family="Inter" font-size="40" letter-spacing="3">'
           f'{total / 1000:.1f} KM · {emin:.1f} M → {emax:.1f} M · +{round(ganho)} M</text></svg>')
    (saida / "rota-falesias.svg").write_text(svg)
    print(f"{len(pts)} pontos · {total / 1000:.3f} km · ele {emin:.1f}–{emax:.1f} m · ganho +{ganho:.1f} m · escala {esc:.2f} px/m")
    for w in wps:
        print(f"  {w['nome']:<24} idx {w['idx']:>3} · km {w['km']:.2f} · {w['ele']} m · desvio {w['desvio_m']} m")


if __name__ == "__main__":
    main(sys.argv[1])
