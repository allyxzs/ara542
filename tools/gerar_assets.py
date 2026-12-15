#!/usr/bin/env python3
"""Gera assets/print.png e assets/demo.gif (820x460): pilha de caixas
de papelão etiquetadas com os dados reais da demo (parseados)."""
import re
import subprocess
from pathlib import Path

from PIL import Image, ImageDraw, ImageFont

RAIZ = Path(__file__).resolve().parent.parent
L, A = 820, 460
FD = "/usr/share/fonts/truetype/dejavu/"
SANS = lambda t: ImageFont.truetype(FD + "DejaVuSans.ttf", t)  # noqa: E731
BOLD = lambda t: ImageFont.truetype(FD + "DejaVuSans-Bold.ttf", t)  # noqa: E731


def ler_demo():
    saida = subprocess.run([str(RAIZ / "bin" / "ara542"), "demo"],
                           capture_output=True, text=True, check=True, cwd=RAIZ).stdout
    resumo = re.search(r"(\d+) itens · ([\d,]+) L \(([\d,]+) m³\) · ([\d,]+) kg", saida)
    caixas = re.findall(r"^\s+\d+\. \[(\w+)\] (CX-\d+) · ([^·]+?)(?: · FRÁGIL ↑)? · ([\d,]+) kg — ([\d,]+) L: (.+)$", saida, re.M)
    material = re.search(r"estimativa (R\$ [\d,]+)", saida)
    assert resumo and len(caixas) == 8 and material, saida
    return resumo.groups(), caixas, material.group(1)


def caixa(d, x, y, w, h, info, destaque):
    pos, codigo, comodo, peso, vol, _itens = info
    d.rectangle([x, y, x + w, y + h], fill=(200, 155, 98),
                outline=(192, 39, 45) if destaque else (138, 98, 56), width=5 if destaque else 3)
    d.rectangle([x + w // 2 - 13, y, x + w // 2 + 13, y + h], fill=(232, 220, 196))
    d.line([x, y + 22, x + w, y + 22], fill=(138, 98, 56), width=3)
    d.rectangle([x + 16, y + 34, x + w - 16, y + 92], fill=(255, 254, 248))
    d.text((x + 26, y + 40), codigo, font=BOLD(21), fill=(74, 50, 32))
    d.text((x + 26, y + 66), comodo.strip()[:14], font=BOLD(15), fill=(74, 50, 32))
    d.text((x + 16, y + h - 30), f"{vol} L · {peso} kg · {pos}", font=SANS(15), fill=(93, 63, 34))
    if "FRÁGIL" in str(info) or pos == "topo":
        pass


def cena(resumo, caixas, material, quadro=0):
    img = Image.new("RGB", (L, A), (233, 226, 212))
    d = ImageDraw.Draw(img)
    d.rectangle([0, A - 54, L, A], fill=(196, 178, 150))  # chão
    d.text((36, 26), "542 · MUDANÇAS", font=BOLD(38), fill=(74, 50, 32))
    itens, vol, m3, peso = resumo
    d.text((36, 76), f"{itens} itens · {vol} L ({m3} m³) · {peso} kg · 8 caixas · material {material}",
           font=SANS(18), fill=(93, 63, 34))
    # pilha: 4 embaixo, 4 em cima (ordem de carregamento); destaque anima
    for i, info in enumerate(caixas):
        col, linha = i % 4, i // 4
        x = 36 + col * 192
        y = 252 - linha * 138
        if quadro % 8 == i:
            y -= 8  # a caixa da vez "pula" na pilha
        caixa(d, x, y, 176, 128, info, quadro % 8 == i)
        d.ellipse([x + 8, y + 6, x + 36, y + 34], fill=(74, 50, 32))
        d.text((x + 16, y + 11), str(i + 1), font=BOLD(16), fill=(243, 231, 211))
    d.text((36, A - 38), "pesado no fundo · frágil no topo · etiqueta em tudo", font=BOLD(17), fill=(74, 50, 32))
    return img


def main():
    resumo, caixas, material = ler_demo()
    cena(resumo, caixas, material, 0).save(RAIZ / "assets" / "print.png")
    quadros = [cena(resumo, caixas, material, q) for q in range(12)]
    quadros[0].save(RAIZ / "assets" / "demo.gif", save_all=True,
                    append_images=quadros[1:], duration=420, loop=0)
    print("print.png e demo.gif gerados")


if __name__ == "__main__":
    main()
