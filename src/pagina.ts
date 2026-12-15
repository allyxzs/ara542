// UI-objeto: caixas de papelão etiquetadas empilhadas — papelão com
// fita adesiva cruzada, etiqueta branca torta escrita a canetão e
// carimbo FRÁGIL. Clicar numa caixa abre a tampa (mostra o conteúdo).
export const paginaHTML = `<!DOCTYPE html>
<html lang="pt-BR"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>ARA 542 · Mudanças</title>
<style>
*{box-sizing:border-box}body{margin:0;background:#e9e2d4;background-image:repeating-linear-gradient(0deg,transparent 0 118px,rgba(120,90,50,.18) 118px 120px);font-family:"Comic Sans MS","Segoe Print",cursive,sans-serif;color:#4a3220;padding:28px 14px 70px}
.sala{max-width:1000px;margin:0 auto}
h1{font-size:clamp(34px,6vw,58px);margin:0;transform:rotate(-1deg)}
h1 .n{background:#4a3220;color:#f3e7d3;padding:0 12px}
.slogan{font-size:18px;max-width:720px}
.resumo{background:#fffaf0;border:2px dashed #8a6238;padding:12px 18px;font-size:17px;max-width:760px;transform:rotate(.4deg)}
.pilha{display:flex;flex-wrap:wrap;gap:22px;margin:30px 0;align-items:flex-end}
.caixa{background:linear-gradient(160deg,#d3a96e,#c29455 60%,#b58545);border:3px solid #8a6238;width:290px;min-height:190px;position:relative;cursor:pointer;box-shadow:0 14px 22px rgba(74,50,32,.35);padding:38px 16px 14px}
.caixa:before{content:"";position:absolute;left:50%;top:0;bottom:0;width:34px;transform:translateX(-50%);background:rgba(240,230,205,.75);border-left:1px dashed rgba(138,98,56,.6);border-right:1px dashed rgba(138,98,56,.6)}
.caixa:after{content:"";position:absolute;left:0;right:0;top:26px;height:3px;background:rgba(138,98,56,.65)}
.caixa:nth-child(odd){transform:rotate(-1.2deg)}.caixa:nth-child(even){transform:rotate(1deg)}
.etiqueta{background:#fffef8;padding:8px 12px;transform:rotate(-2deg);box-shadow:0 3px 8px rgba(0,0,0,.25);position:relative;z-index:2}
.etiqueta .cod{font-size:24px;font-weight:900;letter-spacing:1px}
.etiqueta .comodo{font-size:19px;text-transform:uppercase}
.etiqueta .meta{font-size:14px;color:#7a5c3e}
.fragil{position:absolute;right:10px;bottom:12px;border:4px solid #c0272d;color:#c0272d;font-weight:900;padding:2px 9px;transform:rotate(-9deg);font-size:18px;background:rgba(255,255,255,.55);z-index:2}
.setas{position:absolute;left:12px;bottom:8px;font-size:26px;color:#6d4a26;z-index:2}
.conteudo{display:none;background:rgba(255,250,240,.92);margin-top:12px;padding:9px 12px;position:relative;z-index:2;font-size:15px}
.caixa.aberta .conteudo{display:block}
.ordem{position:absolute;top:6px;left:10px;background:#4a3220;color:#f3e7d3;border-radius:50%;width:30px;height:30px;display:grid;place-items:center;font-weight:900;z-index:3}
.pos{position:absolute;top:10px;right:12px;font-size:13px;text-transform:uppercase;letter-spacing:1px;color:#5d3f22;z-index:3}
form{background:#fffaf0;border:3px solid #8a6238;padding:16px;display:flex;flex-wrap:wrap;gap:10px;align-items:end;max-width:900px}
label{font-size:12px;font-weight:900;text-transform:uppercase;letter-spacing:1px;display:block}
input{font-size:16px;padding:8px;border:2px solid #8a6238;background:#fff;font-family:inherit}
button{background:#4a3220;color:#f3e7d3;border:none;font-weight:900;font-size:16px;padding:11px 20px;cursor:pointer;font-family:inherit}
.check{background:#fffaf0;border:2px solid #8a6238;padding:14px 20px;max-width:760px}
.check li{margin:6px 0;font-size:16px}.check b{display:inline-block;min-width:52px}
h2{transform:rotate(-.6deg);margin:30px 0 8px}
.erro{color:#c0272d;font-weight:700}
</style></head><body><div class="sala">
<h1><span class="n">542</span> Mudanças</h1>
<p class="slogan">Caixa etiquetada é caixa que chega inteira — e no cômodo certo.
Liste o que vai; aqui viram caixas com etiqueta, ordem de carregamento e checklist. Tudo nesta máquina.</p>
<div class="resumo" id="resumo">empacotando…</div>
<h2>A pilha (clique numa caixa para abrir a tampa)</h2>
<div class="pilha" id="pilha"></div>
<h2>Colocar mais uma coisa na mudança</h2>
<form id="form">
<div><label>Item</label><input id="f-nome" value="Violão" required></div>
<div><label>Cômodo</label><input id="f-comodo" value="sala" required></div>
<div><label>Volume (L)</label><input id="f-vol" value="25" style="width:90px" required></div>
<div><label>Peso (kg)</label><input id="f-peso" value="4" style="width:90px" required></div>
<div><label>Frágil?</label><input id="f-fragil" type="checkbox" style="width:24px;height:24px"></div>
<button type="submit">Embalar</button>
</form>
<p class="erro" id="erro"></p>
<h2>Checklist da mudança</h2>
<ol class="check" id="check"></ol>
<p>Estimativas a partir dos volumes que você informa — meça móveis grandes à parte. Sem transportadora, sem nuvem: só papelão e conta.</p>
</div>
<script>
let itens=[];
const fmt=v=>String(v).replace(".",",");
async function carregar(){
  const d=await (await fetch("/api/demo")).json();
  itens=d.itens; render(d.plano);
}
function render(p){
  document.getElementById("resumo").innerHTML=
    "<b>"+p.totalItens+" itens</b> · "+fmt(p.volumeTotalL)+" L ("+fmt(p.volumeTotalM3)+" m³) · "+fmt(p.pesoTotalKg)+" kg<br>"+
    "<b>"+p.caixasNecessarias+" caixas</b> (60 L / até 20 kg) · "+p.viagensCarro+" viagens de carro comum<br>"+
    "Material: "+p.material.caixas+" caixas, "+p.material.fitaRolos+" rolo(s) de fita, "+p.material.plasticoBolhaM+
    " m de plástico-bolha — estimativa <b>R$ "+p.material.custoEstimado.toFixed(2).replace(".",",")+"</b>"+
    (p.avisos.length?"<br>"+p.avisos.map(a=>"⚠ "+a).join("<br>"):"");
  const ordenadas=[...p.caixas].sort((a,b)=>a.ordemCarregamento-b.ordemCarregamento);
  document.getElementById("pilha").innerHTML=ordenadas.map(c=>
    '<div class="caixa" onclick="this.classList.toggle(\\'aberta\\')">'+
    '<span class="ordem" title="ordem de carregamento">'+c.ordemCarregamento+'</span><span class="pos">'+c.posicao+'</span>'+
    '<div class="etiqueta"><div class="cod">'+c.codigo+'</div><div class="comodo">'+c.comodo+'</div>'+
    '<div class="meta">'+fmt(c.volumeL)+' L · '+fmt(c.pesoKg)+' kg · prioridade '+c.prioridade+'</div></div>'+
    (c.fragil?'<span class="fragil">FRÁGIL</span><span class="setas">↑↑</span>':'')+
    '<div class="conteudo">'+c.itens.map(i=>"• "+i.nome+(i.fragil?" (frágil)":"")).join("<br>")+'</div></div>'
  ).join("");
  document.getElementById("check").innerHTML=p.checklist.map(t=>"<li><b>"+t.quando+"</b> "+t.tarefa+"</li>").join("");
}
document.getElementById("form").addEventListener("submit",async e=>{
  e.preventDefault();
  const num=id=>parseFloat(document.getElementById(id).value.replace(",","."));
  itens.push({nome:document.getElementById("f-nome").value,comodo:document.getElementById("f-comodo").value,
    volumeL:num("f-vol"),pesoKg:num("f-peso"),fragil:document.getElementById("f-fragil").checked});
  const r=await fetch("/api/planejar",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({itens})});
  const d=await r.json();
  if(!r.ok){document.getElementById("erro").textContent=d.erro||"erro";itens.pop();return;}
  document.getElementById("erro").textContent=""; render(d.plano);
});
carregar();
</script></body></html>
`;
