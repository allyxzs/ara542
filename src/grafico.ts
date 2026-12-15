import { planoDemo } from "./demo.ts";
import { fmt } from "./mudanca.ts";

// SVG determinístico: volume por cômodo (barras de papelão) gerado
// pelo próprio código a partir da demo.
export function gerarGrafico(): string {
  const p = planoDemo();
  const larg = 820, margem = 210;
  const alt = 92 + p.porComodo.length * 52;
  const max = Math.max(...p.porComodo.map((c) => c.volumeL));
  const area = larg - margem - 170;
  const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;");
  const linhas = [
    `<svg xmlns="http://www.w3.org/2000/svg" width="${larg}" height="${alt}" viewBox="0 0 ${larg} ${alt}">`,
    `<rect width="100%" height="100%" fill="#f3e7d3"/>`,
    `<text x="28" y="40" font-family="monospace" font-size="22" font-weight="bold" fill="#4a3220">ARA 542 · volume por cômodo</text>`,
    `<text x="28" y="64" font-family="monospace" font-size="13" fill="#7a5c3e">demo · ${p.caixasNecessarias} caixas · ${fmt(p.volumeTotalM3)} m³ · ${fmt(p.pesoTotalKg)} kg</text>`,
  ];
  p.porComodo.forEach((c, i) => {
    const y = 92 + i * 52;
    const w = (area * c.volumeL) / max;
    linhas.push(`<text x="28" y="${y + 22}" font-family="monospace" font-size="14" fill="#4a3220">${esc(c.comodo)}</text>`);
    linhas.push(`<rect x="${margem}" y="${y}" width="${w.toFixed(1)}" height="30" fill="#c89b62" stroke="#8a6238" stroke-width="2"/>`);
    linhas.push(`<line x1="${margem + w / 2}" y1="${y}" x2="${margem + w / 2}" y2="${y + 30}" stroke="#e8dcc4" stroke-width="6"/>`);
    linhas.push(`<text x="${(margem + w + 10).toFixed(1)}" y="${y + 20}" font-family="monospace" font-size="13" fill="#4a3220">${fmt(c.volumeL)} L · ${c.caixas} caixa(s)</text>`);
  });
  linhas.push("</svg>");
  return linhas.join("\n") + "\n";
}
