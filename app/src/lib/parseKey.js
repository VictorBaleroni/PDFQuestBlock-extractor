import { extractPages } from './extractText'

// "1-A", "1 A", "01) B", "3: c", "Questão 4 - Gabarito: D", "5 (E)"
const PAIR =
  /(?<![\d\w])(\d{1,3})\s*[-–:.)=]?\s*(?:(?:gabarito|resposta|letra|alternativa)\s*[:\-–]?\s*)?\(?([A-Ea-e])\)?(?![A-Za-zÀ-ú0-9])/gi

/** Lê o texto de um arquivo de gabarito (.txt ou .pdf). */
export async function readKeyFile(file) {
  const isPdf = file.type === 'application/pdf' || /\.pdf$/i.test(file.name)
  if (isPdf) return (await extractPages(file)).flat().join('\n')
  return file.text()
}

/**
 * Converte o texto do gabarito em { [numeroDaQuestao]: 'A'..'E' }.
 * Aceita pares ("1-A 2:B 3)C", tabelas do PDF) ou uma sequência de letras em ordem ("EBDAC…").
 * Respostas anuladas/sem letra são ignoradas.
 */
export function parseKey(text, questions) {
  const map = {}
  const clean = text.replace(/ /g, ' ')
  const pairs = [...clean.matchAll(PAIR)]

  if (pairs.length >= 2) {
    for (const m of pairs) map[+m[1]] ??= m[2].toUpperCase() // 1ª ocorrência vence
  } else {
    const letters = [...clean.toUpperCase().replace(/[^A-E]/g, '')]
    letters.forEach((l, i) => {
      if (questions[i]) map[questions[i].number] = l
    })
  }
  return map
}
