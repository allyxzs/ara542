import { test } from "node:test";
import assert from "node:assert/strict";
import { criarServidor } from "../src/servidor.ts";
import { executar } from "../src/main.ts";

async function comServidor(fn: (base: string) => Promise<void>): Promise<void> {
  const servidor = criarServidor();
  await new Promise<void>((r) => servidor.listen(0, "127.0.0.1", r));
  const endereco = servidor.address() as { port: number };
  try {
    await fn(`http://127.0.0.1:${endereco.port}`);
  } finally {
    servidor.close();
  }
}

test("health, demo e UI de caixas", async () => {
  await comServidor(async (base) => {
    const health = await (await fetch(`${base}/api/health`)).json() as { agente: string; porta: number };
    assert.equal(health.agente, "ara542");
    assert.equal(health.porta, 5420);
    const demo = await (await fetch(`${base}/api/demo`)).json() as { plano: { caixasNecessarias: number } };
    assert.equal(demo.plano.caixasNecessarias, 8);
    const html = await (await fetch(`${base}/`)).text();
    assert.ok(html.includes("FRÁGIL"));
    assert.ok(html.includes("pilha"));
  });
});

test("POST /api/planejar e erro de validação", async () => {
  await comServidor(async (base) => {
    const r = await fetch(`${base}/api/planejar`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ itens: [{ nome: "Livros", comodo: "escritório", volumeL: 35, pesoKg: 18 }] }),
    });
    const d = await r.json() as { plano: { caixas: { codigo: string }[] } };
    assert.equal(d.plano.caixas[0].codigo, "CX-001");
    const erro = await fetch(`${base}/api/planejar`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ itens: [] }),
    });
    assert.equal(erro.status, 400);
  });
});

test("CLI versão e comando desconhecido", () => {
  assert.equal(executar(["--version"]), 0);
  assert.equal(executar(["demo"]), 0);
  assert.equal(executar(["inexistente"]), 2);
});
