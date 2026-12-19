"""Recalcula o placar com as fórmulas oficiais do Notion -> resultados.json."""
import json, pathlib
D = pathlib.Path(__file__).parent
src = json.loads((D / "placar-notion-bruto.json").read_text())
PTS = src["regras"]["pontos_por_colocacao"]
seg = lambda s: int(s.split(":")[0]) * 60 + int(s.split(":")[1])
mmss = lambda t: f"{t // 60:02d}:{t % 60:02d}"
eq = src["equipes"]
for e in eq:
    e["p1_s"] = seg(e["p1"])
    e["p2_s"] = seg(e["p2_bruto"]) + 10 * e["p2_contatos"]
    e["p3_s"] = seg(e["p3"])
    e["p4_s"] = max(0, seg(e["p4_corrida"]) - e["p4_burpees"])
for k in ("p1", "p2", "p3", "p4"):
    for e in eq:
        col = 1 + sum(1 for o in eq if o[k + "_s"] < e[k + "_s"])
        e[k + "_col"] = col
        e[k + "_pts"] = PTS[col - 1]
for e in eq:
    e["total"] = e["p1_pts"] + e["p2_pts"] + e["p3_pts"] + e["p4_pts"]
for e in eq:
    e["geral"] = 1 + sum(1 for o in eq if o["total"] > e["total"] or (o["total"] == e["total"] and (o["p4_s"] < e["p4_s"] or (o["p4_s"] == e["p4_s"] and o["p1_s"] < e["p1_s"]))))
def prova(k, extra):
    rows = sorted(eq, key=lambda e: (e[k + "_col"], e["n"]))
    return [dict(col=e[k + "_col"], equipe=e["equipe"], pontos=e[k + "_pts"], **extra(e)) for e in rows]
out = {
  "fonte": src["fonte"], "regras": src["regras"],
  "cerco_da_penha": prova("p1", lambda e: {"tempo": mmss(e["p1_s"])}),
  "caminho_dos_gigantes": prova("p2", lambda e: {"tempo_bruto": mmss(seg(e["p2_bruto"])), "contatos": e["p2_contatos"], "penalidade": "+" + mmss(10 * e["p2_contatos"]), "tempo_ajustado": mmss(e["p2_s"])}),
  "ascensao_dos_guerreiros": prova("p3", lambda e: {"tempo": mmss(e["p3_s"])}),
  "rei_do_endurance": prova("p4", lambda e: {"tempo_corrida": mmss(seg(e["p4_corrida"])), "burpees": e["p4_burpees"], "tempo_ajustado": mmss(e["p4_s"])}),
  "ranking_geral": [dict(col=e["geral"], equipe=e["equipe"], p1=e["p1_pts"], p2=e["p2_pts"], p3=e["p3_pts"], p4=e["p4_pts"], total=e["total"]) for e in sorted(eq, key=lambda e: e["geral"])],
}
(D / "resultados.json").write_text(json.dumps(out, ensure_ascii=False, indent=2) + "\n")
(D / "resultados.js").write_text("// GERADO por apurar.py a partir de resultados.json. Não editar à mão.\nwindow.RESULTADOS = " + json.dumps(out, ensure_ascii=False) + ";\n")
for k in ("cerco_da_penha", "caminho_dos_gigantes", "ascensao_dos_guerreiros", "rei_do_endurance", "ranking_geral"):
    print("==", k)
    for r in out[k]: print("  ", r)
