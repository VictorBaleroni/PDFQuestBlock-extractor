import { useEffect, useState } from 'react'
import Upload from './components/Upload'
import Config from './components/Config'
import Quiz from './components/Quiz'
import { extractPages } from './lib/extractText'
import { parseQuestions } from './lib/parseQuestions'

const STORE = 'pdf-to-quest:v1'
const load = () => {
  try {
    return JSON.parse(localStorage.getItem(STORE))
  } catch {
    return null
  }
}

export default function App() {
  const [saved] = useState(load)
  const [questions, setQuestions] = useState(saved?.questions ?? [])
  const [view, setView] = useState(saved?.questions?.length ? 'config' : 'upload')
  const [loading, setLoading] = useState(false)
  const [progress, setProgress] = useState({ page: 0, total: 0 })
  const [error, setError] = useState('')

  useEffect(() => {
    try {
      localStorage.setItem(STORE, JSON.stringify({ questions }))
    } catch {
      /* armazenamento indisponível */
    }
  }, [questions])

  const onFile = async (file) => {
    setError('')
    setLoading(true)
    try {
      const pages = await extractPages(file, (page, total) => setProgress({ page, total }))
      const qs = parseQuestions(pages)
      if (!qs.length)
        throw new Error(
          'Nenhuma questão encontrada. O PDF pode ser escaneado (imagem) ou usar outro formato de numeração.',
        )
      setQuestions(qs)
      setView('config')
    } catch (e) {
      setError(e.message || 'Falha ao ler o PDF.')
    } finally {
      setLoading(false)
    }
  }

  const reset = () => {
    if (confirm('Descartar as questões atuais e enviar outro PDF?')) {
      setQuestions([])
      setView('upload')
    }
  }

  const has = questions.length > 0
  const tabs = [
    ['upload', 'Importar', true],
    ['config', 'Gabarito', has],
    ['quiz', 'Responder', questions.some((q) => q.answer)],
  ]

  return (
    <>
      <header className="sticky top-0 z-20 border-b border-line bg-canvas/80 backdrop-blur">
        <div className="mx-auto flex max-w-5xl flex-wrap items-center gap-4 px-4 py-3">
          <div className="flex items-center gap-2.5">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-[#7c5cff] to-[#34d3a1] shadow-md shadow-[#6d4aff]/30">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
                <path d="M6 3h8l4 4v14H6z" />
                <path d="m9.5 14 2 2 3.5-4" />
              </svg>
            </span>
            <span className="text-base font-bold tracking-tight">
              pdf<span className="text-accent">→</span>quest
            </span>
          </div>

          <nav className="ml-auto flex gap-1 rounded-xl border border-line bg-subtle p-1">
            {tabs.map(([id, text, enabled], n) => (
              <button
                key={id}
                disabled={!enabled}
                onClick={() => setView(id)}
                className={`rounded-lg px-3.5 py-1 text-sm font-medium transition disabled:cursor-not-allowed disabled:opacity-40 ${
                  view === id ? 'bg-canvas text-accent shadow-sm' : 'text-muted hover:text-fg'
                }`}
              >
                <span className="mr-1.5 font-mono text-[11px] opacity-60">{n + 1}</span>
                {text}
              </button>
            ))}
          </nav>
          {has && <span className="label">{questions.length} questões</span>}
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-4 py-6">
        {view === 'upload' && <Upload onFile={onFile} loading={loading} progress={progress} error={error} />}
        {view === 'config' && (
          <Config questions={questions} setQuestions={setQuestions} onStart={() => setView('quiz')} onReset={reset} />
        )}
        {view === 'quiz' && <Quiz questions={questions} onBack={() => setView('config')} />}
      </main>
    </>
  )
}
