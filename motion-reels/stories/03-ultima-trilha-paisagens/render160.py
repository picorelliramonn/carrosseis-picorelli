#!/usr/bin/env python3
"""Render do story a 160 BPM reaproveitando o render.py da série (sem editá-lo): só troca o andamento da trilha.
Uso: python3 motion-reels/stories/03-ultima-trilha-paisagens/render160.py [--previews | --final]"""
import json, sys
from pathlib import Path
PASTA = Path(__file__).resolve().parent
sys.path.insert(0, str(PASTA.parents[1] / "prova-dos-guerreiros" / "_base"))
import render, trilha  # noqa: E402
ep = json.loads((PASTA / "episodio.json").read_text(encoding="utf-8"))
trilha.BPM = ep.get("bpm", 160); trilha.BEAT = 60 / trilha.BPM
(render.final if "--final" in sys.argv else render.previews)(PASTA, ep)
