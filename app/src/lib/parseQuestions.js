const START = /^(?:quest[ãa]o|quest\.?)\s*(\d{1,3})\b[\s.:\-–)]*(.*)$/i
const ALT = /^\(?([A-Ea-e])\)\s+(.*)$/
// cabeçalho/rodapé que se repete em toda página (ex.: "UEM – Edital ... 8")
const PAGE_NOISE = /^(?:.*edital.*\s\d{1,3}|p[áa]gina\s+\d+.*|\d{1,3}\s*\/\s*\d{1,3})$/i

const isHeading = (l) =>
  l.length > 3 && l.length < 90 && l === l.toUpperCase() && /[A-ZÀ-Ý]{3}/.test(l) && !ALT.test(l)

/**
 * Transforma as linhas do PDF em blocos de questões.
 * Cada bloco: { id, number, section, statement, options: [{letter,text}] }
 */
export function parseQuestions(pages) {
  const lines = pages.flat().filter((l) => !PAGE_NOISE.test(l))
  const questions = []
  let cur = null
  let section = ''
  let target = null // 'statement' | letra da alternativa atual

  const flush = () => {
    if (cur) questions.push(cur)
    cur = null
  }
  const append = (s, text) => (s ? (/-$/.test(s) ? s.slice(0, -1) + text : s + ' ' + text) : text)

  for (const line of lines) {
    const start = line.match(START)
    if (start) {
      flush()
      cur = { id: crypto.randomUUID(), number: +start[1], section, statement: '', options: [] }
      target = 'statement'
      if (start[2]) cur.statement = start[2]
      continue
    }
    if (!cur) {
      if (isHeading(line)) section = line
      continue
    }

    const alt = line.match(ALT)
    if (alt && alt[1].toUpperCase().charCodeAt(0) - 65 === cur.options.length) {
      cur.options.push({ letter: alt[1].toUpperCase(), text: alt[2] })
      target = alt[1].toUpperCase()
      continue
    }

    // título de seção (ex.: "ESTATUTO DA CRIANÇA E DO ADOLESCENTE") após a última alternativa
    if (cur.options.length >= 2 && isHeading(line)) {
      section = line
      continue
    }

    if (target === 'statement') cur.statement = append(cur.statement, line)
    else {
      const o = cur.options.find((x) => x.letter === target)
      if (o) o.text = append(o.text, line)
    }
  }
  flush()

  // quebra "( ) ... ( ) ..." do enunciado em linhas separadas para ficar legível
  return questions.map((q) => ({
    ...q,
    statement: q.statement
      .replace(/\s+([.,;:!?])/g, '$1')
      .replace(/\s(?=\( \)|\b(?:I|II|III|IV|V|VI) - |Assinale a alternativa que apresenta)/g, '\n'),
    answer: null,
  }))
}
