'use client'

import { useState } from 'react'
import EncodePanel from '@/components/EncodePanel'
import DecodePanel from '@/components/DecodePanel'

type Tab = 'encode' | 'decode'

export default function Home() {
  const [activeTab, setActiveTab] = useState<Tab>('encode')

  return (
    <main className="min-h-screen bg-[var(--bg-primary)] px-4 py-10 md:py-16">
      <div className="mx-auto max-w-3xl">
        {/* Header */}
        <header className="mb-10 text-center">
          <div className="mb-3 flex items-center justify-center gap-2.5">
            {/* Quill icon */}
            <svg
              width="28"
              height="28"
              viewBox="0 0 24 24"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              className="text-[var(--gold)]"
            >
              <path
                d="M20.24 12.24a6 6 0 0 0-8.49-8.49L5 10.5V19h8.5z"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
                fill="none"
              />
              <line
                x1="16"
                y1="8"
                x2="2"
                y2="22"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
              />
              <line
                x1="17.5"
                y1="15"
                x2="9"
                y2="15"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
              />
            </svg>
            <h1 className="text-2xl font-bold tracking-tight">
              <span className="gold-text">Shakespeare</span>
              <span className="text-[var(--text-primary)]">Codec</span>
            </h1>
          </div>
          <p className="text-sm text-[var(--text-muted)] max-w-md mx-auto leading-relaxed">
            Translate plain English into code, and code into plain English.
            <br />
            Powered by Claude.
          </p>
        </header>

        {/* Tab bar */}
        <div className="mb-7 flex gap-1 rounded-xl border border-[var(--border)] bg-[var(--bg-secondary)] p-1">
          <TabButton
            active={activeTab === 'encode'}
            onClick={() => setActiveTab('encode')}
            icon={
              <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M8 9l3 3-3 3m5 0h3M5 20h14a2 2 0 002-2V6a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
              </svg>
            }
            label="Encode"
            sublabel="English → Code"
          />
          <TabButton
            active={activeTab === 'decode'}
            onClick={() => setActiveTab('decode')}
            icon={
              <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
            }
            label="Decode"
            sublabel="Code → English"
          />
        </div>

        {/* Panel */}
        <div className="rounded-xl border border-[var(--border)] bg-[var(--bg-secondary)] p-5 md:p-7 panel-glow">
          {activeTab === 'encode' ? <EncodePanel /> : <DecodePanel />}
        </div>

        {/* Footer */}
        <footer className="mt-8 text-center">
          <p className="text-[11px] text-[var(--text-dim)]">
            Built with the Anthropic API · Claude Opus 4.6 with adaptive thinking
          </p>
        </footer>
      </div>
    </main>
  )
}

interface TabButtonProps {
  active: boolean
  onClick: () => void
  icon: React.ReactNode
  label: string
  sublabel: string
}

function TabButton({ active, onClick, icon, label, sublabel }: TabButtonProps) {
  return (
    <button
      onClick={onClick}
      className={`flex flex-1 items-center justify-center gap-2.5 rounded-lg px-4 py-2.5 text-sm font-medium transition-all ${
        active
          ? 'bg-[var(--bg-card)] text-[var(--text-primary)] shadow-sm border border-[var(--border)]'
          : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
      }`}
    >
      <span className={active ? 'text-[var(--gold)]' : ''}>{icon}</span>
      <span className="flex flex-col items-start leading-none">
        <span>{label}</span>
        <span className={`text-[10px] font-normal mt-0.5 ${active ? 'text-[var(--text-muted)]' : 'text-[var(--text-dim)]'}`}>
          {sublabel}
        </span>
      </span>
    </button>
  )
}
