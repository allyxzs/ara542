// mudanca.ts — núcleo do ARA 542 Mudanças.
// Você lista o que vai; ele estima caixas, etiqueta cada uma, ordena o
// carregamento e monta o checklist. Local e privado, sem fingir IA nem
// integração com transportadora.

export interface Item {
  nome: string;
  comodo: string; // origem/destino (cozinha, quarto…)
  volumeL: number; // volume estimado em litros
  pesoKg: number;
  fragil?: boolean;
  prioridade?: number; // 1 = abrir primeiro na casa nova
}

export interface Caixa {
  codigo: string; // CX-001
  comodo: string;
  itens: Item[];
  volumeL: number;
  pesoKg: number;
  fragil: boolean;
  prioridade: number;
  ordemCarregamento: number; // 1 = entra primeiro no caminhão (fundo)
  posicao: string; // fundo / meio / topo
  etiqueta: string;
}

export interface Plano {
  caixas: Caixa[];
  totalItens: number;
  volumeTotalL: number;
  volumeTotalM3: number;
  pesoTotalKg: number;
  caixasNecessarias: number;
  viagensCarro: number; // carro comum ~400 L úteis por viagem
  material: { caixas: number; fitaRolos: number; plasticoBolhaM: number; custoEstimado: number };
  porComodo: { comodo: string; itens: number; volumeL: number; pesoKg: number; caixas: number }[];
  checklist: { quando: string; tarefa: string }[];
  avisos: string[];
}

export const CAPACIDADE_L = 60; // caixa de papelão padrão de mudança
export const PESO_MAX_KG = 20; // acima disso, ninguém carrega com segurança
export const CARRO_L = 400;

export function validar(itens: Item[]): Item[] {
  if (!Array.isArray(itens) || itens.length === 0) throw new Error("nenhum item informado");
  return itens.map((i) => {
    if (!i.nome?.trim() || !i.comodo?.trim()) throw new Error("item precisa de nome e cômodo");
    if (!(i.volumeL > 0) || !(i.pesoKg >= 0)) throw new Error(`volume/peso inválidos: ${i.nome}`);
    return { ...i, nome: i.nome.trim(), comodo: i.comodo.trim(), fragil: !!i.fragil, prioridade: i.prioridade ?? 3 };
  });
}

// Empacota por cômodo (first-fit decreasing por volume), respeitando
// volume e peso da caixa. Frágil nunca divide caixa com item pesado
// (>8 kg): vidro e panela de ferro não viajam juntos.
export function empacotar(itensBrutos: Item[]): Caixa[] {
  const itens = validar(itensBrutos);
  const porComodo = new Map<string, Item[]>();
  for (const i of itens) {
    const lista = porComodo.get(i.comodo) ?? [];
    lista.push(i);
    porComodo.set(i.comodo, lista);
  }
  const caixas: Caixa[] = [];
  for (const comodo of [...porComodo.keys()].sort()) {
    const lista = [...(porComodo.get(comodo) as Item[])].sort((a, b) => b.volumeL - a.volumeL);
    const abertas: Caixa[] = [];
    for (const item of lista) {
      let alvo = abertas.find((c) =>
        c.volumeL + item.volumeL <= CAPACIDADE_L &&
        c.pesoKg + item.pesoKg <= PESO_MAX_KG &&
        !(item.fragil && c.itens.some((x) => x.pesoKg > 8)) &&
        !(item.pesoKg > 8 && c.fragil));
      if (!alvo) {
        alvo = {
          codigo: "", comodo, itens: [], volumeL: 0, pesoKg: 0, fragil: false,
          prioridade: 3, ordemCarregamento: 0, posicao: "", etiqueta: "",
        };
        abertas.push(alvo);
        caixas.push(alvo);
      }
      alvo.itens.push(item);
      alvo.volumeL = arred(alvo.volumeL + item.volumeL, 1);
      alvo.pesoKg = arred(alvo.pesoKg + item.pesoKg, 1);
      alvo.fragil = alvo.fragil || !!item.fragil;
      alvo.prioridade = Math.min(alvo.prioridade, item.prioridade ?? 3);
    }
  }
  caixas.forEach((c, idx) => {
    c.codigo = `CX-${String(idx + 1).padStart(3, "0")}`;
    c.etiqueta = `${c.codigo} · ${c.comodo.toUpperCase()}${c.fragil ? " · FRÁGIL ↑" : ""} · ${fmt(c.pesoKg)} kg`;
  });
  // Carregamento: pesado e não-frágil primeiro (fundo), frágil por
  // último (topo, sai primeiro e não é esmagado).
  const ordem = [...caixas].sort((a, b) =>
    Number(a.fragil) - Number(b.fragil) || b.pesoKg - a.pesoKg || a.codigo.localeCompare(b.codigo));
  ordem.forEach((c, idx) => {
    c.ordemCarregamento = idx + 1;
    const fracao = caixas.length <= 1 ? 0 : idx / (caixas.length - 1);
    c.posicao = c.fragil || fracao > 0.75 ? "topo" : fracao < 0.4 ? "fundo" : "meio";
  });
  return caixas;
}

export function checklist(): { quando: string; tarefa: string }[] {
  return [
    { quando: "D-30", tarefa: "Pedir orçamentos de frete/caminhão e reservar a data" },
    { quando: "D-21", tarefa: "Desapegar: doar/vender o que não vai (menos caixa, menos custo)" },
    { quando: "D-14", tarefa: "Comprar caixas, fita, plástico-bolha e canetão" },
    { quando: "D-10", tarefa: "Transferir internet, luz, água e correspondências" },
    { quando: "D-7", tarefa: "Embalar o que pouco se usa (livros, enfeites, roupas de outra estação)" },
    { quando: "D-3", tarefa: "Caixa de sobrevivência: documentos, remédios, carregadores, roupa de cama" },
    { quando: "D-1", tarefa: "Descongelar geladeira, fotografar medidores e conferir etiquetas" },
    { quando: "D0", tarefa: "Carregar na ordem das etiquetas: pesado no fundo, frágil no topo" },
    { quando: "D+1", tarefa: "Abrir primeiro as caixas de prioridade 1 e conferir o frágil" },
  ];
}

export function planejar(itensBrutos: Item[]): Plano {
  const itens = validar(itensBrutos);
  const caixas = empacotar(itens);
  const volumeTotalL = arred(itens.reduce((s, i) => s + i.volumeL, 0), 1);
  const pesoTotalKg = arred(itens.reduce((s, i) => s + i.pesoKg, 0), 1);
  const frageis = itens.filter((i) => i.fragil).length;
  const material = {
    caixas: caixas.length,
    fitaRolos: Math.max(1, Math.ceil(caixas.length / 8)),
    plasticoBolhaM: frageis * 2,
    // Estimativa transparente: caixa R$ 12, fita R$ 15/rolo, bolha R$ 3/m.
    custoEstimado: 0,
  };
  material.custoEstimado = arred(material.caixas * 12 + material.fitaRolos * 15 + material.plasticoBolhaM * 3, 2);
  const comodos = new Map<string, { comodo: string; itens: number; volumeL: number; pesoKg: number; caixas: number }>();
  for (const i of itens) {
    const c = comodos.get(i.comodo) ?? { comodo: i.comodo, itens: 0, volumeL: 0, pesoKg: 0, caixas: 0 };
    c.itens++; c.volumeL = arred(c.volumeL + i.volumeL, 1); c.pesoKg = arred(c.pesoKg + i.pesoKg, 1);
    comodos.set(i.comodo, c);
  }
  for (const cx of caixas) (comodos.get(cx.comodo) as { caixas: number }).caixas++;
  const avisos: string[] = [];
  for (const c of caixas) {
    if (c.pesoKg > PESO_MAX_KG) avisos.push(`${c.codigo} (${c.comodo}) passa de ${PESO_MAX_KG} kg: divida o conteúdo`);
    if (c.volumeL > CAPACIDADE_L) avisos.push(`${c.codigo} (${c.comodo}) excede a caixa padrão: item grande vai avulso/mantado`);
  }
  if (frageis > 0) avisos.push(`${frageis} item(ns) frágil(eis): plástico-bolha e etiqueta FRÁGIL para cima`);
  return {
    caixas,
    totalItens: itens.length,
    volumeTotalL,
    volumeTotalM3: arred(volumeTotalL / 1000, 2),
    pesoTotalKg,
    caixasNecessarias: caixas.length,
    viagensCarro: Math.max(1, Math.ceil(volumeTotalL / CARRO_L)),
    material,
    porComodo: [...comodos.values()].sort((a, b) => b.volumeL - a.volumeL),
    checklist: checklist(),
    avisos,
  };
}

export function arred(v: number, casas: number): number {
  const p = 10 ** casas;
  return Math.round(v * p) / p;
}
export function fmt(v: number): string {
  return String(v).replace(".", ",");
}
export function reais(v: number): string {
  return "R$ " + v.toFixed(2).replace(".", ",");
}
