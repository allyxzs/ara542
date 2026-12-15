import { createServer, type IncomingMessage, type ServerResponse } from "node:http";
import { itensDemo, planoDemo } from "./demo.ts";
import { planejar, type Item } from "./mudanca.ts";
import { paginaHTML } from "./pagina.ts";

export const PORTA_PADRAO = 5420;
export const VERSAO = "1.0.0";

function json(res: ServerResponse, status: number, corpo: unknown): void {
  res.writeHead(status, { "Content-Type": "application/json; charset=utf-8" });
  res.end(JSON.stringify(corpo));
}

export function criarServidor() {
  return createServer(async (req: IncomingMessage, res: ServerResponse) => {
    const url = new URL(req.url ?? "/", "http://127.0.0.1");
    try {
      if (req.method === "GET" && url.pathname === "/") {
        res.writeHead(200, { "Content-Type": "text/html; charset=utf-8" });
        res.end(paginaHTML);
      } else if (req.method === "GET" && url.pathname === "/api/health") {
        json(res, 200, { ok: true, agente: "ara542", versao: VERSAO, porta: PORTA_PADRAO });
      } else if (req.method === "GET" && url.pathname === "/api/demo") {
        json(res, 200, { itens: itensDemo(), plano: planoDemo() });
      } else if (req.method === "POST" && url.pathname === "/api/planejar") {
        const partes: Buffer[] = [];
        let tamanho = 0;
        for await (const parte of req) {
          tamanho += (parte as Buffer).length;
          if (tamanho > 1_000_000) throw new Error("corpo grande demais");
          partes.push(parte as Buffer);
        }
        const corpo = JSON.parse(Buffer.concat(partes).toString("utf8")) as { itens: Item[] };
        json(res, 200, { itens: corpo.itens, plano: planejar(corpo.itens) });
      } else {
        json(res, 404, { erro: "rota não encontrada" });
      }
    } catch (e) {
      json(res, 400, { erro: e instanceof Error ? e.message : String(e) });
    }
  });
}

export function servir(porta: number = PORTA_PADRAO): void {
  criarServidor().listen(porta, "127.0.0.1", () => {
    console.log(`ARA 542 Mudanças em http://127.0.0.1:${porta} (só local)`);
  });
}
