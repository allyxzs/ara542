// main.ts — CLI do ARA 542 Mudanças (TypeScript no Node 22+, zero deps).
import { readFileSync, writeFileSync } from "node:fs";
import { relatorioDemo } from "./demo.ts";
import { gerarGrafico } from "./grafico.ts";
import { planejar, fmt, reais, type Item } from "./mudanca.ts";
import { servir, PORTA_PADRAO, VERSAO } from "./servidor.ts";

const AJUDA = `ARA 542 · Mudanças ${VERSAO}
Caixa etiquetada é caixa que chega inteira — e no cômodo certo.

Uso:
  ./bin/ara542 demo                 mudança fictícia (determinística)
  ./bin/ara542 planejar arq.json    sua lista: {"itens":[{nome,comodo,volumeL,pesoKg,fragil}]}
  ./bin/ara542 serve [--porta N]    pilha de caixas web em http://127.0.0.1:${PORTA_PADRAO}/
  ./bin/ara542 grafico [arq.svg]    SVG de volume por cômodo
  ./bin/ara542 --version            mostra a versão
  ./bin/ara542 --help               esta ajuda

Local e privado: estima caixas/etiquetas/ordem de carregamento a partir
dos volumes que você informa. Sem transportadora, sem nuvem, sem IA.
`;

export function executar(argv: string[]): number {
  const [comando, ...args] = argv;
  try {
    switch (comando) {
      case undefined:
      case "help":
      case "--help":
      case "-h":
        process.stdout.write(AJUDA);
        return 0;
      case "--version":
      case "-v":
      case "versao":
        console.log(`ARA 542 Mudanças ${VERSAO}`);
        return 0;
      case "demo":
        process.stdout.write(relatorioDemo());
        return 0;
      case "planejar": {
        if (!args[0]) throw new Error("informe o arquivo JSON de itens");
        const dados = JSON.parse(readFileSync(args[0], "utf8")) as { itens: Item[] } | Item[];
        const itens = Array.isArray(dados) ? dados : dados.itens;
        const p = planejar(itens);
        console.log(`${p.totalItens} itens · ${fmt(p.volumeTotalL)} L (${fmt(p.volumeTotalM3)} m³) · ${fmt(p.pesoTotalKg)} kg`);
        console.log(`Caixas: ${p.caixasNecessarias} · viagens de carro: ${p.viagensCarro} · material estimado: ${reais(p.material.custoEstimado)}`);
        for (const c of [...p.caixas].sort((a, b) => a.ordemCarregamento - b.ordemCarregamento)) {
          console.log(`  ${c.ordemCarregamento}. [${c.posicao}] ${c.etiqueta} — ${fmt(c.volumeL)} L: ${c.itens.map((i) => i.nome).join(", ")}`);
        }
        for (const a of p.avisos) console.log(`  ⚠ ${a}`);
        return 0;
      }
      case "grafico": {
        const svg = gerarGrafico();
        if (args[0]) {
          writeFileSync(args[0], svg);
          console.log(`gráfico gravado em ${args[0]}`);
        } else {
          process.stdout.write(svg);
        }
        return 0;
      }
      case "serve":
      case "servir": {
        const i = args.indexOf("--porta");
        const porta = i >= 0 ? Number(args[i + 1]) : PORTA_PADRAO;
        if (!Number.isInteger(porta) || porta < 1 || porta > 65535) throw new Error("porta inválida");
        servir(porta);
        return 0;
      }
      default:
        console.error(`erro: comando desconhecido: ${comando}`);
        process.stderr.write(AJUDA);
        return 2;
    }
  } catch (e) {
    console.error("erro:", e instanceof Error ? e.message : String(e));
    return 1;
  }
}

if (import.meta.url === `file://${process.argv[1]}`) {
  process.exitCode = executar(process.argv.slice(2));
}
