import { planejar, fmt, reais, type Item, type Plano } from "./mudanca.ts";

// Mudança fictícia fixa (determinística, offline).
export function itensDemo(): Item[] {
  return [
    { nome: "Panelas e frigideiras", comodo: "cozinha", volumeL: 28, pesoKg: 9 },
    { nome: "Pratos e copos", comodo: "cozinha", volumeL: 22, pesoKg: 6, fragil: true, prioridade: 1 },
    { nome: "Talheres e utensílios", comodo: "cozinha", volumeL: 10, pesoKg: 3, prioridade: 1 },
    { nome: "Eletros pequenos", comodo: "cozinha", volumeL: 30, pesoKg: 7 },
    { nome: "Roupas de cama e banho", comodo: "quarto", volumeL: 45, pesoKg: 8, prioridade: 1 },
    { nome: "Roupas do guarda-roupa", comodo: "quarto", volumeL: 55, pesoKg: 12 },
    { nome: "Livros", comodo: "escritório", volumeL: 35, pesoKg: 18 },
    { nome: "Monitor e cabos", comodo: "escritório", volumeL: 18, pesoKg: 5, fragil: true, prioridade: 1 },
    { nome: "Documentos e papelada", comodo: "escritório", volumeL: 12, pesoKg: 4, prioridade: 1 },
    { nome: "Brinquedos e jogos", comodo: "sala", volumeL: 40, pesoKg: 6 },
    { nome: "Quadros e enfeites", comodo: "sala", volumeL: 20, pesoKg: 4, fragil: true },
    { nome: "Ferramentas", comodo: "área de serviço", volumeL: 15, pesoKg: 11 },
  ];
}

export function planoDemo(): Plano {
  return planejar(itensDemo());
}

export function relatorioDemo(): string {
  const p = planoDemo();
  const linhas: string[] = [
    "ARA 542 — Mudanças · demo (mudança fictícia, offline)",
    "Caixa etiquetada é caixa que chega inteira — e no cômodo certo.",
    "",
    `${p.totalItens} itens · ${fmt(p.volumeTotalL)} L (${fmt(p.volumeTotalM3)} m³) · ${fmt(p.pesoTotalKg)} kg`,
    `Caixas necessárias: ${p.caixasNecessarias} (padrão 60 L / até 20 kg) · viagens de carro comum: ${p.viagensCarro}`,
    `Material: ${p.material.caixas} caixas, ${p.material.fitaRolos} rolo(s) de fita, ${p.material.plasticoBolhaM} m de plástico-bolha — estimativa ${reais(p.material.custoEstimado)}`,
    "",
    "Caixas etiquetadas (ordem de carregamento: pesado no fundo, frágil no topo):",
  ];
  for (const c of [...p.caixas].sort((a, b) => a.ordemCarregamento - b.ordemCarregamento)) {
    linhas.push(`  ${c.ordemCarregamento}. [${c.posicao}] ${c.etiqueta} — ${fmt(c.volumeL)} L: ${c.itens.map((i) => i.nome).join(", ")}`);
  }
  linhas.push("", "Por cômodo:");
  for (const c of p.porComodo) {
    linhas.push(`  ${c.comodo}: ${c.itens} itens, ${fmt(c.volumeL)} L, ${fmt(c.pesoKg)} kg, ${c.caixas} caixa(s)`);
  }
  linhas.push("", "Checklist:");
  for (const t of p.checklist) linhas.push(`  ${t.quando}: ${t.tarefa}`);
  if (p.avisos.length) {
    linhas.push("", "Avisos:");
    for (const a of p.avisos) linhas.push(`  ⚠ ${a}`);
  }
  linhas.push("", "Estimativas a partir dos volumes que você informa — confira medidas de móveis grandes à parte.");
  return linhas.join("\n") + "\n";
}
