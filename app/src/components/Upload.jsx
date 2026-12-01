import { useRef, useState } from 'react'

export default function Upload({ onFile, loading, progress, error }) {
  const input = useRef(null)
  const [drag, setDrag] = useState(false)

  const pick = (f) => {
    if (f && f.type === 'application/pdf') onFile(f)
    else if (f) alert('Selecione um arquivo PDF.')
  }

  return (
    <div className="mx-auto max-w-2xl pt-6">
      <h1 className="border-b border-line pb-3 text-2xl font-semibold">Importar prova</h1>
      <p className="mt-3 text-muted">
        Envie o PDF de uma prova de concurso. O texto é extraído, dividido em blocos de questões e você define o
        gabarito para treinar com feedback de acerto e erro.
      </p>

      <div
        onClick={() => !loading && input.current.click()}
        onDragOver={(e) => (e.preventDefault(), setDrag(true))}
        onDragLeave={() => setDrag(false)}
        onDrop={(e) => (e.preventDefault(), setDrag(false), pick(e.dataTransfer.files[0]))}
        className={`mt-6 flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed px-6 py-16 text-center transition ${
          drag ? 'border-accent bg-accent-bg' : 'border-line bg-subtle hover:border-accent'
        }`}
      >
        <input ref={input} type="file" accept="application/pdf" hidden onChange={(e) => pick(e.target.files[0])} />
        {loading ? (
          <>
            <div className="font-semibold">
              Lendo PDF… página {progress.page} de {progress.total}
            </div>
            <div className="mt-4 h-2 w-72 overflow-hidden rounded-full bg-inset">
              <div
                className="h-full bg-gradient-to-r from-[#7c5cff] to-[#34d3a1] transition-all"
                style={{ width: `${(progress.page / (progress.total || 1)) * 100}%` }}
              />
            </div>
          </>
        ) : (
          <>
            <svg width="40" height="40" viewBox="0 0 16 16" className="fill-muted">
              <path d="M2 1.75C2 .784 2.784 0 3.75 0h6.586c.464 0 .909.184 1.237.513l2.914 2.914c.329.328.513.773.513 1.237v9.586A1.75 1.75 0 0 1 13.25 16h-9.5A1.75 1.75 0 0 1 2 14.25Zm1.75-.25a.25.25 0 0 0-.25.25v12.5c0 .138.112.25.25.25h9.5a.25.25 0 0 0 .25-.25V6h-2.75A1.75 1.75 0 0 1 9 4.25V1.5Zm6.75.062V4.25c0 .138.112.25.25.25h2.688l-.011-.013-2.914-2.914-.013-.011Z" />
            </svg>
            <div className="mt-3 text-base font-semibold">Arraste o PDF aqui ou clique para escolher</div>
            <div className="mt-1 text-xs text-muted">
              Processado no seu navegador — nada é enviado a servidores.
            </div>
            <span className="btn-primary mt-4">Escolher arquivo</span>
          </>
        )}
      </div>
      {error && (
        <p className="mt-4 rounded-md border border-danger/40 bg-danger-bg p-3 text-danger">{error}</p>
      )}
    </div>
  )
}
