'use client'

import { useState, useRef } from 'react'
import OutputRenderer from './OutputRenderer'

export default function DecodePanel() {
  const [code, setCode] = useState('')
  const [output, setOutput] = useState('')
  const [streaming, setStreaming] = useState(false)
  const [error, setError] = useState('')
  const [copied, setCopied] = useState(false)
  const abortRef = useRef<AbortController | null>(null)

  const handleSubmit = async () => {
    if (!code.trim() || streaming) return

    setOutput('')
    setError('')
    setStreaming(true)

    abortRef.current = new AbortController()

    try {
      const res = await fetch('/api/decode', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ code: code.trim() }),
        signal: abortRef.current.signal,
      })

      if (!res.ok) {
        throw new Error(`Request failed: ${res.statusText}`)
      }

      const reader = res.body!.getReader()
      const decoder = new TextDecoder()

      while (true) {
        const { done, value } = await reader.read()
        if (done) break
        setOutput((prev) => prev + decoder.decode(value, { stream: true }))
      }
    } catch (err) {
      if ((err as Error).name !== 'AbortError') {
        setError((err as Error).message || 'Something went wrong')
      }
    } finally {
      setStreaming(false)
      abortRef.current = null
    }
  }

  const handleStop = () => {
    abortRef.current?.abort()
    setStreaming(false)
  }

  const handleCopy = () => {
    navigator.clipboard.writeText(output)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if ((e.metaKey || e.ctrlKey) && e.key === 'Enter') {
      handleSubmit()
    }
  }

  const lineCount = code.split('\n').length

  return (
    <div className="flex flex-col gap-5">
      {/* Input section */}
      <div className="flex flex-col gap-3">
        <div className="flex items-center justify-between">
          <label className="text-xs font-medium tracking-widest text-[var(--text-muted)] uppercase">
            Paste your code
          </label>
          {code && (
            <span className="text-[10px] text-[var(--text-dim)]">
              {lineCount} line{lineCount !== 1 ? 's' : ''}
            </span>
          )}
        </div>
        <textarea
          value={code}
          onChange={(e) => setCode(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder={`Paste any code snippet here…\n\nExamples:\n  • A function you found on Stack Overflow\n  • A config file you don't recognise\n  • A regex pattern that confuses you\n  • An entire script you want explained`}
          rows={10}
          spellCheck={false}
          className="w-full resize-none rounded-lg border border-[var(--border)] bg-[var(--bg-input)] px-4 py-3 text-sm text-[var(--text-primary)] placeholder-[var(--text-dim)] outline-none transition-colors focus:border-[var(--gold-dim)] focus:ring-1 focus:ring-[var(--gold-dim)] font-[family-name:var(--font-mono,_'JetBrains_Mono',_'Fira_Code',_monospace)]"
          disabled={streaming}
          style={{ fontFamily: "'JetBrains Mono', 'Fira Code', 'Cascadia Code', 'Consolas', monospace" }}
        />
      </div>

      {/* Actions row */}
      <div className="flex gap-3 items-center">
        {streaming ? (
          <button
            onClick={handleStop}
            className="rounded-lg border border-red-800 bg-red-950/50 px-6 py-2.5 text-sm font-medium text-red-400 transition-colors hover:bg-red-950"
          >
            Stop
          </button>
        ) : (
          <button
            onClick={handleSubmit}
            disabled={!code.trim()}
            className="rounded-lg bg-[var(--gold)] px-6 py-2.5 text-sm font-semibold text-black transition-all hover:bg-[var(--gold-light)] disabled:opacity-30 disabled:cursor-not-allowed active:scale-[0.98]"
          >
            Decode
          </button>
        )}
        <span className="text-[10px] text-[var(--text-dim)]">
          {streaming ? 'Analysing…' : '⌘ + Enter to submit'}
        </span>
      </div>

      {/* Output section */}
      {(output || error || streaming) && (
        <div className="mt-1">
          <div className="flex items-center justify-between mb-2.5">
            <span className="text-xs font-medium tracking-widest text-[var(--text-muted)] uppercase">
              Analysis
            </span>
            {output && !streaming && (
              <button
                onClick={handleCopy}
                className="flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs text-[var(--text-muted)] transition-colors hover:bg-[var(--bg-card)] hover:text-[var(--text-primary)]"
              >
                {copied ? (
                  <>
                    <svg className="h-3.5 w-3.5 text-green-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                    </svg>
                    Copied
                  </>
                ) : (
                  <>
                    <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
                    </svg>
                    Copy
                  </>
                )}
              </button>
            )}
          </div>
          <div className="min-h-[120px] rounded-lg border border-[var(--border)] bg-[var(--bg-card)] p-4 panel-glow animate-fade-in">
            {error ? (
              <p className="text-sm text-red-400">{error}</p>
            ) : (
              <OutputRenderer text={output} streaming={streaming} />
            )}
          </div>
        </div>
      )}
    </div>
  )
}
