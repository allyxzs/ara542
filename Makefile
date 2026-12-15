.PHONY: build test demo grafico serve assets check clean

build:
	./bin/ara542 --version

test:
	node --test tests/*.test.ts

demo:
	./bin/ara542 demo

grafico:
	./bin/ara542 grafico > assets/grafico.svg

serve:
	./bin/ara542 serve

assets:
	python3 tools/gerar_assets.py

check: test
	./bin/ara542 grafico > /tmp/ara542-grafico-check.svg
	diff assets/grafico.svg /tmp/ara542-grafico-check.svg
	./bin/ara542 demo > /dev/null
	./bin/ara542 planejar exemplo/mudanca.json > /dev/null

clean:
	rm -rf node_modules dist
