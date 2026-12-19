"""Converte a fonte auditada (resultados-validados.json, branch auditoria-prova-guerreiros-2026-12-19)
no formato dos slides: resultados.json + resultados.js. Não recalcula nada: só copia e formata."""
import json, pathlib
D = pathlib.Path(__file__).parent
A = json.loads((D / "resultados-validados.json").read_text())
H = json.loads((D / "homologacao-desempate.json").read_text())  # homologação do Ramon, registrada à parte
assert H["criterio"] == A["desempate_geral"]["criterio"]
mmss = lambda s: f"{s // 60:02d}:{s % 60:02d}"
out = {
    "fonte": "dados/resultados-validados.json (auditoria 19/12/2026)",
    "desempate_geral": dict(A["desempate_geral"], **{k: H[k] for k in ("status", "homologado_por", "data")}),
    "penalidade_p2": A["penalidade_p2"],
    "alpha_p2": A["alpha_p2"],
    "historico_correcoes": A.get("historico_correcoes", []),
    "cerco_da_penha": [dict(col=r["colocacao"], equipe=r["equipe"], tempo=r["tempo"], pontos=r["pontos"]) for r in A["prova1"]],
    "caminho_dos_gigantes": [dict(col=r["colocacao"], equipe=r["equipe"], tempo_bruto=r["tempo_bruto"], contatos=r["contatos_galao_chao"],
                                  penalidade=("+" + mmss(r["penalidade_segundos"])) if r["penalidade_segundos"] else "0",
                                  penalidade_segundos=r["penalidade_segundos"], motivo=r.get("motivo_penalidade", ""),
                                  tempo_ajustado=r["tempo_ajustado"], pontos=r["pontos"]) for r in A["prova2"]],
    "ascensao_dos_guerreiros": [dict(col=r["colocacao"], equipe=r["equipe"], tempo=r["tempo"], pontos=r["pontos"]) for r in A["prova3"]],
    "rei_do_endurance": [dict(col=r["colocacao"], equipe=r["equipe"], tempo_corrida=r["tempo_corrida"], burpees=r["burpees_validos"],
                              tempo_ajustado=r["tempo_ajustado"], pontos=r["pontos"]) for r in A["prova4"]],
    "ranking_geral": [dict(col=r["posicao"], equipe=r["equipe"], p1=r["pontos_provas"][0], p2=r["pontos_provas"][1],
                           p3=r["pontos_provas"][2], p4=r["pontos_provas"][3], total=r["total"]) for r in A["classificacao_geral"]],
}
for k in ("cerco_da_penha", "caminho_dos_gigantes", "ascensao_dos_guerreiros", "rei_do_endurance", "ranking_geral"):
    out[k].sort(key=lambda r: r["col"])  # ordem estável: mantém a ordem da auditoria dentro de empates
(D / "resultados.json").write_text(json.dumps(out, ensure_ascii=False, indent=2) + "\n")
(D / "resultados.js").write_text("// GERADO por converter.py a partir de resultados-validados.json. Não editar à mão.\nwindow.RESULTADOS = "
                                 + json.dumps(out, ensure_ascii=False) + ";\n")
print({k: len(v) for k, v in out.items() if isinstance(v, list)})
