#!/usr/bin/env python3
"""Copia o catálogo da nuvem para produtos.json (reserva do site)."""
import json
import urllib.request

URL = "https://api.restful-api.dev/objects/ff808181a2289a8e01a2776dce370428"

req = urllib.request.Request(URL, headers={"User-Agent": "nc-catalogo-sync/1.0"})
with urllib.request.urlopen(req, timeout=30) as r:
    d = json.load(r)

itens = (d.get("data") or {}).get("itens")
if not isinstance(itens, list):
    raise SystemExit("formato inesperado, nada a fazer")

limpos = [{k: v for k, v in p.items() if k != "__novo"} for p in itens]
with open("produtos.json", "w", encoding="utf-8") as f:
    f.write(json.dumps(limpos, ensure_ascii=False, indent=1) + "\n")
print("itens gravados:", len(limpos))
