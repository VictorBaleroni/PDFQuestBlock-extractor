import { useState } from 'react'

const LETTERS = ['A', 'B', 'C', 'D', 'E']

// aceita "ABCDE..." (em ordem) ou pares "1-A 2:B 3)C"
function parseKey(text, questions) {
  const pairs = [...text.matchAll(/(\d{1,3})\s*[-:.)=]?\s*([A-Ea-e])\b/g)]
  const map = {}
  if (pairs.length >= 2) pairs.forEach((m) => (map[+m[1]] = m[2].toUpperCase()))
  else
    [...text.toUpperCase().replace(/[^A-E]/g, '')].forEach((l, i) => {
      if (questions[i]) map[questions[i].number] = l
    })
  return map
}

export default function Config({ questions, setQuestions, onStart, onReset }) {
  const [key, setKey] = useState('')
  const [editing, setEditing] = useState(null)
  const [filter, setFilter] = useState('all')
  const done = questions.filter((q) => q.answer).length
  const pct = questions.length ? (done / questions.length) * 100 : 0

  const patch = (id, p) => setQuestions(questions.map((q) => (q.id === id ? { ...q, ...p } : q)))
  const applyKey = () => {
    const map = parseKey(key, questions)
    setQuestions(questions.map((q) => (map[q.number] ? { ...q, answer: map[q.number] } : q)))
  }
  const shown = questions.filter((q) => (filter === 'all' ? true : filter === 'todo' ? !q.answer : !!q.answer))

  return (
    <div>
      <div className="mb-4 flex flex-wrap items-center gap-3">
        <div className="min-w-60 flex-1">
          <h1 className="text-xl font-semibold">Configurar gabarito</h1>
          <div className="mt-2 flex items-center gap-3">
            <div className="h-2 w-48 overflow-hidden rounded-full bg-inset">
              <div className="h-full bg-gradient-to-r from-[#7c5cff] to-[#34d3a1] transition-all" style={{ width: `${pct}%` }} />
            </div>
            <span className="text-xs text-muted">
              {done} / {questions.length} definidas
            </span>
          </div>
        </div>
        <button onClick={onReset} className="btn">Novo PDF</button>
        <button disabled={!done} onClick={onStart} className="btn-primary">Começar a responder</button>
      </div>

      <details className="box mb-4">
        <summary className="box-header cursor-pointer font-semibold">Colar gabarito inteiro</summary>
        <div className="p-4">
          <p className="text-xs text-muted">
            Ex.: <code className="rounded bg-inset px-1 font-mono">EBDAC…</code> (em ordem) ou{' '}
            <code className="rounded bg-inset px-1 font-mono">1-E 2-D 3-B …</code>
          </p>
          <textarea
            value={key}
            onChange={(e) => setKey(e.target.value)}
            rows={3}
            className="mt-2 w-full rounded-md border border-line bg-inset p-2 font-mono text-sm outline-none focus:border-accent focus:ring-1 focus:ring-accent"
          />
          <button onClick={applyKey} className="btn-primary mt-2">Aplicar gabarito</button>
        </div>
      </details>

      <div className="mb-3 inline-flex overflow-hidden rounded-md border border-line text-xs">
        {[['all', 'Todas'], ['todo', 'Pendentes'], ['done', 'Definidas']].map(([v, t]) => (
          <button
            key={v}
            onClick={() => setFilter(v)}
            className={`px-3 py-1.5 font-medium ${filter === v ? 'bg-accent-bg text-accent' : 'bg-subtle text-muted hover:bg-inset'} ${v !== 'all' ? 'border-l border-line' : ''}`}
          >
            {t}
          </button>
        ))}
      </div>

      <div className="space-y-4">
        {shown.map((q) => (
          <article key={q.id} className="box">
            <header className="box-header">
              <span className="font-semibold">Questão {q.number}</span>
              {q.section && <span className="label">{q.section}</span>}
              <span className={`label ml-auto ${q.answer ? 'label-success' : 'label-attention'}`}>
                {q.answer ? `Resposta ${q.answer}` : 'Pendente'}
              </span>
              <button onClick={() => setEditing(editing === q.id ? null : q.id)} className="btn !py-0.5 !text-xs">
                {editing === q.id ? 'Fechar' : 'Editar'}
              </button>
            </header>

            <div className="p-4">
              {editing === q.id ? (
                <textarea
                  value={q.statement}
                  onChange={(e) => patch(q.id, { statement: e.target.value })}
                  rows={7}
                  className="w-full rounded-md border border-line bg-inset p-2 text-sm outline-none focus:border-accent"
                />
              ) : (
                <p className="whitespace-pre-line leading-relaxed">{q.statement}</p>
              )}

              <div className="mt-4 divide-y divide-line overflow-hidden rounded-md border border-line">
                {q.options.map((o) => {
                  const on = q.answer === o.letter
                  return (
                    <button
                      key={o.letter}
                      onClick={() => patch(q.id, { answer: on ? null : o.letter })}
                      className={`flex w-full items-start gap-3 px-3 py-2 text-left transition ${on ? 'bg-success-bg' : 'hover:bg-subtle'}`}
                    >
                      <span
                        className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border text-xs font-semibold ${
                          on ? 'border-success-btn bg-success-btn text-white' : 'border-line text-muted'
                        }`}
                      >
                        {o.letter}
                      </span>
                      <span className="flex-1">{o.text}</span>
                      {on && <span className="text-xs font-semibold text-success">Correta</span>}
                    </button>
                  )
                })}
              </div>
              {!q.options.length && (
                <p className="mt-3 text-attention">
                  Nenhuma alternativa detectada. Escolha a correta:
                  {LETTERS.map((l) => (
                    <button key={l} onClick={() => patch(q.id, { answer: l })} className="btn ml-2 !py-0">
                      {l}
                    </button>
                  ))}
                </p>
              )}
            </div>
          </article>
        ))}
        {!shown.length && <p className="py-10 text-center text-muted">Nenhuma questão neste filtro.</p>}
      </div>
    </div>
  )
}
