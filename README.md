# ARA 542 · Mudanças

![Demonstração do ARA 542](assets/demo.gif)

<img src="assets/logo.svg" width="96" alt="Logo do ARA 542: caixa de papelão etiquetada">

**Caixa etiquetada é caixa que chega inteira — e no cômodo certo.**

Agente de domínio da família ARA para organizar a mudança sem caos: você
lista o que vai (item, cômodo, volume estimado, peso, frágil) e o 542
empacota tudo em caixas de papelão padrão, etiqueta cada uma
(`CX-001 · COZINHA · FRÁGIL ↑`), define a **ordem de carregamento**
(pesado no fundo do caminhão, frágil por último, no topo), estima o
material necessário e monta o checklist de D-30 até D+1. Tudo **local e
privado**: TypeScript no Node 22+ só com a biblioteca padrão, zero
dependências, sem nuvem.

> Honestidade: as estimativas partem dos volumes que **você** informa.
> Não há integração com transportadora nem IA — é papelão e conta.

## O que ele faz

- **Empacotamento por cômodo** — caixas de 60 L e até 20 kg (acima disso
  ninguém carrega com segurança); frágil nunca divide caixa com item
  pesado (vidro e panela de ferro não viajam juntos).
- **Etiquetas prontas** — código, cômodo, peso e carimbo FRÁGIL, com
  prioridade de abertura na casa nova (prioridade 1 abre primeiro).
- **Ordem de carregamento** — numerada caixa a caixa, com posição no
  caminhão: fundo, meio ou topo.
- **Estimativas** — volume total em litros e m³, peso total, viagens de
  carro comum (~400 L úteis) e custo de material com preços declarados
  (caixa R$ 12, fita R$ 15/rolo, plástico-bolha R$ 3/m).
- **Checklist D-30 → D+1** — do orçamento do frete à abertura das caixas
  de prioridade 1.
- **Pilha de caixas web** — a interface é a pilha de papelão etiquetada;
  clicar numa caixa abre a tampa e mostra o conteúdo.

## Exemplo real (demo determinística)

```text
$ ./bin/ara542 demo
12 itens · 330 L (0,33 m³) · 93 kg
Caixas necessárias: 8 (padrão 60 L / até 20 kg) · viagens de carro comum: 1
Material: 8 caixas, 1 rolo(s) de fita, 6 m de plástico-bolha — estimativa R$ 129,00

Caixas etiquetadas (ordem de carregamento: pesado no fundo, frágil no topo):
  1. [fundo] CX-003 · ESCRITÓRIO · 18 kg — 35 L: Livros
  2. [fundo] CX-001 · COZINHA · 16 kg — 58 L: Eletros pequenos, Panelas e frigideiras
  ...
  8. [topo] CX-004 · ESCRITÓRIO · FRÁGIL ↑ · 9 kg — 30 L: Monitor e cabos, Documentos e papelada
```

![Pilha de caixas do ARA 542](assets/print.png)

![Gráfico de volume por cômodo](assets/grafico.svg)

## Como rodar

Requer Node 22.18+ (type stripping nativo, sem build nem dependências).

```bash
./bin/ara542 demo                          # mudança fictícia determinística
./bin/ara542 planejar exemplo/mudanca.json
./bin/ara542 serve                         # http://127.0.0.1:5420 (só local)
./bin/ara542 grafico > assets/grafico.svg  # regenera o gráfico
./bin/ara542 --help
```

Sua lista vai num JSON simples — veja [`exemplo/mudanca.json`](exemplo/mudanca.json):

```json
{"itens": [
  {"nome": "Pratos e copos", "comodo": "cozinha", "volumeL": 22, "pesoKg": 6, "fragil": true, "prioridade": 1},
  {"nome": "Livros", "comodo": "escritório", "volumeL": 35, "pesoKg": 18}
]}
```

## Interface web e API JSON

`./bin/ara542 serve` sobe a pilha de caixas em **http://127.0.0.1:5420**
(somente localhost). Endpoints:

- `GET /` — pilha de caixas etiquetadas (clique para abrir)
- `GET /api/health` — `{"ok":true,"agente":"ara542","versao":"1.0.0","porta":5420}`
- `GET /api/demo` — itens e plano da demo
- `POST /api/planejar` — `{"itens":[...]}` devolve o plano completo

## Testes

```bash
make test    # node --test tests/*.test.ts
make check   # testes + gráfico byte a byte + demo + exemplo
```

Os testes cobrem os valores exatos da demo (8 caixas, 330 L, 93 kg,
material R$ 129,00), limites de volume/peso por caixa, separação de
frágil, ordem de carregamento e os endpoints HTTP.

## Privacidade

Nada sai da máquina: sem rede externa, sem telemetria, sem cadastro.
O inventário da sua casa fica onde você o colocou.

## Licença

MIT — veja [LICENSE](LICENSE). Copyright (c) 2026 allyxzs.
