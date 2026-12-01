import * as pdfjs from 'pdfjs-dist'
import workerUrl from 'pdfjs-dist/build/pdf.worker.min.mjs?url'

pdfjs.GlobalWorkerOptions.workerSrc = workerUrl

/**
 * Extrai o texto de um PDF preservando as linhas (agrupa itens pela posição Y).
 * Retorna um array de páginas, cada uma com um array de linhas.
 */
export async function extractPages(file, onProgress) {
  const data = new Uint8Array(await file.arrayBuffer())
  const pdf = await pdfjs.getDocument({ data }).promise
  const pages = []

  for (let p = 1; p <= pdf.numPages; p++) {
    const page = await pdf.getPage(p)
    const { items } = await page.getTextContent()

    const rows = []
    for (const it of items) {
      if (!it.str.trim()) continue
      const y = it.transform[5]
      const x = it.transform[4]
      let row = rows.find((r) => Math.abs(r.y - y) < 3)
      if (!row) rows.push((row = { y, parts: [] }))
      row.parts.push({ x, str: it.str })
    }
    rows.sort((a, b) => b.y - a.y)
    pages.push(
      rows.map((r) =>
        r.parts
          .sort((a, b) => a.x - b.x)
          .map((s) => s.str)
          .join(' ')
          .replace(/\s+/g, ' ')
          .trim(),
      ),
    )
    onProgress?.(p, pdf.numPages)
  }
  return pages
}
