import { useMemo, useState } from 'react'

const ROW = {
  idle: 'hover:bg-subtle cursor-pointer',
  right: 'bg-success-bg',
  wrong: 'bg-danger-bg',
  dim: 'opacity-50',
}
const DOT = {
  idle: 'border-line text-muted',
  right: 'border-success-btn bg-success-btn text-white',
  wrong: 'border-danger bg-danger text-white',
  dim: 'border-line text-muted',
}

export default function Quiz({ questions, onBack }) {
  const list = useMemo(() => questions.filter((q) => q.answer), [questions])
  const [i, setI] = useState(0)
  const [picked, setPicked] = useState({}) // id -> letra escolhida
  const q = list[i]

  const hits = list.filter((x) => picked[x.id] === x.answer).length
  const answered = Object.keys(picked).length
  const rate = answered ? Math.round((hits / answered) * 100) : 0

  const choose = (letter) => !picked[q.id] && setPicked({ ...picked, [q.id]: letter })
  const retry = () => {
    const next = { ...picked }
    delete next[q.id]
    setPicked(next)
  }
  const state = (letter) => {
    const p = picked[q.id]
    if (!p) return 'idle'
    if (letter === q.answer) return 'right'
    if (letter === p) return 'wrong'
    return 'dim'
  }
  const ok = picked[q.id] === q.answer

  return (
    <div>
      <div className="mb-4 flex flex-wrap items-center gap-3">
        <button onClick={onBack} className="btn">← Gabarito</button>
        <h1 className="text-xl font-semibold">Responder</h1>
        <div className="ml-auto flex flex-wrap gap-2">
          <span className="label label-success">{hits} acertos</span>
          <span className="label label-danger">{answered - hits} erros</span>
          <span className="label">{answered}/{list.length} respondidas</span>
          <span className="label label-accent">{rate}% de aproveitamento</span>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-[220px_1fr]">
        <aside className="box h-fit">
          <div className="box-header font-semibold">Questões</div>
          <div className="grid grid-cols-5 gap-1.5 p-3">
            {list.map((x, n) => {
              const p = picked[x.id]
              const c = !p
                ? 'bg-subtle text-fg hover:bg-inset'
                : p === x.answer
                  ? 'border-success-btn bg-success-btn text-white'
                  : 'border-danger bg-danger text-white'
              return (
                <button
                  key={x.id}
                  onClick={() => setI(n)}
                  className={`h-8 rounded-md border border-line text-xs font-semibold ${c} ${n === i ? 'ring-2 ring-accent' : ''}`}
                >
                  {x.number}
                </button>
              )
            })}
          </div>
        </aside>

        <section>
          <article className="box">
            <header className="box-header">
              <span className="font-semibold">Questão {q.number}</span>
              {q.section && <span className="label">{q.section}</span>}
              <span className="ml-auto text-xs text-muted">{i + 1} de {list.length}</span>
            </header>

            <div className="p-4">
              <p className="whitespace-pre-line leading-relaxed">{q.statement}</p>

              <div className="mt-4 divide-y divide-line overflow-hidden rounded-md border border-line">
                {q.options.map((o) => {
                  const s = state(o.letter)
                  return (
                    <button
                      key={o.letter}
                      onClick={() => choose(o.letter)}
                      disabled={!!picked[q.id]}
                      className={`flex w-full items-start gap-3 px-3 py-2.5 text-left transition ${ROW[s]}`}
                    >
                      <span className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border text-xs font-semibold ${DOT[s]}`}>
                        {o.letter}
                      </span>
                      <span className="flex-1">{o.text}</span>
                      {s === 'right' && <span className="font-semibold text-success">✓ Correta</span>}
                      {s === 'wrong' && <span className="font-semibold text-danger">✗ Sua resposta</span>}
                    </button>
                  )
                })}
              </div>

              {picked[q.id] && (
                <div
                  className={`mt-4 flex flex-wrap items-center gap-3 rounded-md border p-3 ${
                    ok ? 'border-success/40 bg-success-bg text-success' : 'border-danger/40 bg-danger-bg text-danger'
                  }`}
                >
                  <span className="font-semibold">
                    {ok ? 'Resposta correta!' : `Resposta incorreta. A correta é a alternativa ${q.answer}.`}
                  </span>
                  <button onClick={retry} className="btn ml-auto !py-0.5 !text-xs">Tentar de novo</button>
                </div>
              )}
            </div>
          </article>

          <div className="mt-4 flex justify-between">
            <button disabled={i === 0} onClick={() => setI(i - 1)} className="btn">← Anterior</button>
            <button disabled={i === list.length - 1} onClick={() => setI(i + 1)} className="btn-primary">
              Próxima →
            </button>
          </div>
        </section>
      </div>
    </div>
  )
}
