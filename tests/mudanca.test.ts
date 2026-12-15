import { test } from "node:test";
import assert from "node:assert/strict";
import { empacotar, planejar, CAPACIDADE_L, PESO_MAX_KG } from "../src/mudanca.ts";
import { itensDemo, planoDemo, relatorioDemo } from "../src/demo.ts";
import { gerarGrafico } from "../src/grafico.ts";

test("demo: valores-chave", () => {
  const p = planoDemo();
  assert.equal(p.totalItens, 12);
  assert.equal(p.volumeTotalL, 330);
  assert.equal(p.volumeTotalM3, 0.33);
  assert.equal(p.pesoTotalKg, 93);
  assert.equal(p.caixasNecessarias, 8);
  assert.equal(p.material.custoEstimado, 129);
  assert.equal(p.material.plasticoBolhaM, 6);
});

test("nenhuma caixa estoura volume/peso na demo", () => {
  for (const c of planoDemo().caixas) {
    assert.ok(c.volumeL <= CAPACIDADE_L, `${c.codigo} volume ${c.volumeL}`);
    assert.ok(c.pesoKg <= PESO_MAX_KG, `${c.codigo} peso ${c.pesoKg}`);
    assert.match(c.codigo, /^CX-\d{3}$/);
    assert.ok(c.etiqueta.includes(c.codigo));
  }
});

test("frágil não divide caixa com item pesado e carrega por último", () => {
  const caixas = empacotar([
    { nome: "Vasos", comodo: "sala", volumeL: 20, pesoKg: 3, fragil: true },
    { nome: "Halteres", comodo: "sala", volumeL: 15, pesoKg: 19 },
    { nome: "Almofadas", comodo: "sala", volumeL: 30, pesoKg: 2 },
  ]);
  for (const c of caixas) {
    const nomes = c.itens.map((i) => i.nome);
    assert.ok(!(nomes.includes("Vasos") && nomes.includes("Halteres")), "frágil com pesado");
  }
  const fragil = caixas.find((c) => c.fragil);
  assert.ok(fragil);
  assert.equal(fragil.posicao, "topo");
  assert.equal(fragil.ordemCarregamento, caixas.length);
});

test("empacota por cômodo e respeita prioridade", () => {
  const p = planoDemo();
  const cozinha = p.porComodo.find((c) => c.comodo === "cozinha");
  assert.equal(cozinha?.volumeL, 90);
  assert.equal(cozinha?.caixas, 2);
  const cx2 = p.caixas.find((c) => c.codigo === "CX-002");
  assert.equal(cx2?.prioridade, 1);
  assert.equal(cx2?.fragil, true);
});

test("validação e item gigante gera aviso", () => {
  assert.throws(() => planejar([]), /nenhum item/);
  assert.throws(() => planejar([{ nome: "X", comodo: "sala", volumeL: 0, pesoKg: 1 }]), /inválidos/);
  const p = planejar([{ nome: "Sofá", comodo: "sala", volumeL: 900, pesoKg: 45 }]);
  assert.ok(p.avisos.some((a) => a.includes("excede")));
  assert.ok(p.avisos.some((a) => a.includes("passa de")));
  assert.equal(p.viagensCarro, 3);
});

test("demo e gráfico determinísticos", () => {
  assert.equal(relatorioDemo(), relatorioDemo());
  assert.equal(gerarGrafico(), gerarGrafico());
  assert.ok(relatorioDemo().includes("Caixas necessárias: 8"));
  assert.ok(gerarGrafico().includes("<svg"));
  assert.equal(itensDemo().length, 12);
});
