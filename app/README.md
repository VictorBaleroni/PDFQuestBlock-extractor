# PDFQuestBlock-extractor

Transforma o PDF de uma prova de concurso em blocos de questões, permite definir o gabarito e treinar com feedback imediato de acerto e erro. Tudo roda no navegador: o PDF não é enviado a nenhum servidor.

## Como funciona

1. **Importar:** arraste o PDF da prova. O texto é extraído com [pdf.js](https://mozilla.github.io/pdf.js/), preservando as linhas pela posição de cada trecho.
2. **Blocos de questões:** um parser identifica `Questão NN`, as alternativas `A)` a `E)`, os itens `( )` e I/II/III/IV, ignora cabeçalhos e rodapés repetidos e reconhece títulos de seção.
3. **Gabarito:** marque a alternativa correta de cada questão, ou cole o gabarito inteiro (`EBDAC…` ou `1-E 2-D …`). O texto de cada questão pode ser editado se a extração falhar.
4. **Responder:** ao clicar numa alternativa, a correta fica verde e a errada vermelha, com placar de acertos, erros e aproveitamento.

O progresso fica salvo no `localStorage` do navegador.

## Stack

- React 19 + Vite
- Tailwind CSS v4
- pdfjs-dist

## Executando

```bash
cd app
npm install
npm run dev
```

Para gerar o build de produção: `npm run build`.

## Limitações

- PDFs escaneados (só imagem) não funcionam, pois não há texto para extrair. Seria necessário OCR.
- O parser espera o formato `Questão NN` seguido de alternativas `A)` a `E)`. Outras numerações exigem ajuste em `app/src/lib/parseQuestions.js`.
- Imagens e figuras dentro das questões não são extraídas.

## Estrutura

```
app/
  src/
    lib/extractText.js      # extração de texto do PDF (pdf.js)
    lib/parseQuestions.js   # texto -> blocos de questões
    components/             # Upload, Config (gabarito), Quiz
```
