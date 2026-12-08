#!/usr/bin/env python3
"""Converte os tempos de fala medidos na FONTE (abertura / narração) para o tempo do VÍDEO editado,
usando tempos.json (gerado por montar_voz.py). Escreve cues.json (legível) e cues.js (lido pelo index.html).

Tempos de fonte: envelope RMS + silencedetect (Portão 1). Os marcados medido=False são estimados.
Uso: python3 -I ferramentas/gerar_cues.py documentarios/ultima-trilha-2026
"""
import json
import sys
from pathlib import Path

# (fonte, de, ate, texto da legenda em blocos "|" , medido)
FALA = [
    ("abertura", 0.70, 1.98, "DEPOIS DE|MUITOS PEDIDOS,", True),
    ("abertura", 2.80, 4.32, "DOMINGO,|DIA 13,", True),
    ("abertura", 4.62, 6.20, "É DIA DA|ÚLTIMA TRILHA|DO ANO", True),
    ("abertura", 6.46, 7.90, "E ESCOLHEMOS|UMA DAS PAISAGENS", True),
    ("abertura", 7.90, 9.76, "MAIS BONITAS|DO BRASIL.", False),
    ("narracao", 3.40, 7.44, "MAIS DE TRÊS|QUILÔMETROS|PELO CIRCUITO|DAS FALÉSIAS,", True),
    ("narracao", 7.76, 8.88, "CHEGANDO EM|COQUEIRINHO,", True),
    ("narracao", 9.12, 10.92, "PASSANDO PELO|DEDO DE DEUS,", True),
    ("narracao", 11.26, 12.74, "MIRANTE DAS|TARTARUGAS.", True),
    ("narracao", 14.50, 16.92, "DIFERENTE DA|ÚLTIMA TRILHA|QUE REALIZAMOS,", True),
    ("narracao", 17.48, 21.18, "A ETAPA|GUERRILHA,|DESTA VEZ|VAMOS TER|DUAS CATEGORIAS:", True),
    ("narracao", 21.80, 25.28, "CATEGORIA|ALFA, PARA|QUEM REALIZA|O PERCURSO|CORRENDO;", True),
    ("narracao", 25.88, 29.68, "CATEGORIA|BRAVO, PARA|QUEM FAZ|O PERCURSO|CAMINHANDO.", True),
    ("narracao", 30.28, 33.90, "O CENÁRIO|TÁ INCRÍVEL|E O PERCURSO|É FANTÁSTICO.", False),
    ("narracao", 33.90, 38.34, "ESCOLHA SUA|CATEGORIA|E FECHE O ANO|COM O PICORELLI|ADVENTURE.", False),
]
# Palavra(s) que ganham a faixa verde-oliva com hastes na legenda
DESTAQUE = {"DOMINGO,", "13,", "ÚLTIMA", "TRILHA", "BRASIL.", "ANO", "FALÉSIAS,", "COQUEIRINHO,", "DEDO", "DEUS,", "TARTARUGAS.", "GUERRILHA,", "ALFA,", "BRAVO,", "CATEGORIA"}


def para_video(tempos, fonte, t):
    segs = tempos[fonte]
    for s in segs:
        if s["fonte_de"] - 0.02 <= t <= s["fonte_ate"] + 0.02:
            return round(s["video_de"] + max(0.0, t - s["fonte_de"]), 3)
    # dentro de uma pausa removida → início do trecho seguinte
    for s in segs:
        if t < s["fonte_de"]:
            return s["video_de"]
    return segs[-1]["video_ate"]


def main(pasta):
    pasta = Path(pasta)
    tempos = json.loads((pasta / "tempos.json").read_text())
    blocos, frases = [], []
    for fonte, a, b, texto, medido in FALA:
        va, vb = para_video(tempos, fonte, a), para_video(tempos, fonte, b)
        partes = texto.split("|")
        pesos = [len(p.replace(" ", "")) + 2 for p in partes]
        tot, acc = sum(pesos), 0
        frases.append({"fonte": fonte, "fonte_de": a, "fonte_ate": b, "video_de": va, "video_ate": vb, "texto": texto.replace("|", " "), "medido": medido})
        for p, w in zip(partes, pesos):
            de = va + (vb - va) * acc / tot
            acc += w
            ate = va + (vb - va) * acc / tot
            ws = p.split(); lw = [len(x) + 1 for x in ws]; tw, aw, pal = sum(lw), 0, []
            for x, l in zip(ws, lw):
                pal.append(round(de + (ate - de) * aw / tw, 3)); aw += l
            blocos.append({"de": round(de, 3), "ate": round(ate, 3), "texto": p, "palavras_de": pal,
                           "destaque": [x for x in p.split() if x in DESTAQUE]})
    # segura cada bloco até o próximo (legenda nunca pisca vazia dentro de uma frase)
    for i in range(len(blocos) - 1):
        if blocos[i + 1]["de"] - blocos[i]["ate"] < 0.6:
            blocos[i]["ate"] = blocos[i + 1]["de"]

    def n(fonte, t):
        return para_video(tempos, fonte, t)

    marcos = {
        "inserto_baia": n("abertura", 8.50),         # cut-away curto: a voz da abertura continua por baixo
        "mergulho": round(tempos["duracao_abertura"] - 0.15, 3),
        "domingo": n("abertura", 2.80),
        "ultima_trilha": n("abertura", 5.15),         # estimado dentro de 4,62–6,20
        "do_brasil": n("abertura", 8.90),             # estimado
        "voz_abertura_fim": n("abertura", 9.76),
        "narr_inicio": n("narracao", 3.40),
        "coqueirinho": n("narracao", 7.76),
        "dedo": n("narracao", 9.12),
        "mirante": n("narracao", 11.26),
        "bloco2": n("narracao", 14.50),
        "guerrilha": n("narracao", 17.48),
        "duas_categorias": n("narracao", 19.60),     # estimado: "duas categorias" no fim da frase 17,48–21,18
        "alfa": n("narracao", 21.80),
        "bravo": n("narracao", 25.88),
        "bloco3": n("narracao", 30.28),
        "escolha": n("narracao", 33.90),           # estimado
        "voz_fim": tempos["voz_fim"],
    }
    dur = round((tempos["voz_fim"] + 0.7) * 2) / 2      # fecha na batida seguinte com ~0,7 s de respiro
    marcos["lockup"] = round(dur - 3.0, 3)
    marcos["panoramica"] = round(marcos["bloco3"] - 0.10, 3)
    marcos["mirante_fim"] = n("narracao", 12.74)
    marcos["percurso"] = next(x["de"] for x in blocos if x["texto"] == "E O PERCURSO")   # estimado (letras)
    marcos["corte_pano"] = round(marcos["escolha"] - 0.05, 3)                              # corte seco p/ a panorâmica limpa
    marcos = {k: round(v, 3) for k, v in marcos.items()}
    cues = {"_metodo": "Tempos de fala medidos na fonte por envelope RMS (20 ms, highpass 85 Hz) + silencedetect/volumedetect; "
                       "sem transcrição automática. Blocos de legenda distribuídos dentro de cada frase por nº de letras (estimado). "
                       "medido=false: início/fim da frase estimado.",
            "fps": 30, "bpm": 120, "duracao": dur, "marcos": marcos, "frases": frases, "legenda": blocos,
            "impactos": [marcos[k] for k in ("mergulho", "coqueirinho", "dedo", "mirante", "bloco2", "guerrilha", "alfa", "bravo", "panoramica", "lockup")]}
    (pasta / "cues.json").write_text(json.dumps(cues, indent=1, ensure_ascii=False))
    (pasta / "cues.js").write_text("window.CUES = " + json.dumps(cues, ensure_ascii=False) + ";\n")
    print("duração", dur, json.dumps(marcos))


if __name__ == "__main__":
    main(sys.argv[1])
