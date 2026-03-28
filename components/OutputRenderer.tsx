'use client'

import React from 'react'

interface OutputRendererProps {
  text: string
  streaming?: boolean
}

function parseInline(text: string): React.ReactNode[] {
  // Handle **bold**, *italic*, and `inline code`
  const parts = text.split(/(\*\*[^*]+\*\*|\*[^*]+\*|`[^`]+`)/g)
  return parts.map((part, i) => {
    if (part.startsWith('**') && part.endsWith('**')) {
      return <strong key={i}>{part.slice(2, -2)}</strong>
    }
    if (part.startsWith('*') && part.endsWith('*')) {
      return <em key={i}>{part.slice(1, -1)}</em>
    }
    if (part.startsWith('`') && part.endsWith('`')) {
      return <code key={i}>{part.slice(1, -1)}</code>
    }
    return part
  })
}

function renderTextBlock(text: string): React.ReactNode[] {
  const lines = text.split('\n')
  const nodes: React.ReactNode[] = []
  let listItems: React.ReactNode[] = []
  let listType: 'ul' | 'ol' | null = null

  const flushList = () => {
    if (listItems.length > 0) {
      if (listType === 'ul') {
        nodes.push(<ul key={`list-${nodes.length}`}>{listItems}</ul>)
      } else {
        nodes.push(<ol key={`list-${nodes.length}`}>{listItems}</ol>)
      }
      listItems = []
      listType = null
    }
  }

  lines.forEach((line, i) => {
    const trimmed = line.trim()

    // Headers
    if (trimmed.startsWith('### ')) {
      flushList()
      nodes.push(<h3 key={i}>{parseInline(trimmed.slice(4))}</h3>)
      return
    }
    if (trimmed.startsWith('## ')) {
      flushList()
      nodes.push(<h2 key={i}>{parseInline(trimmed.slice(3))}</h2>)
      return
    }
    if (trimmed.startsWith('# ')) {
      flushList()
      nodes.push(<h1 key={i}>{parseInline(trimmed.slice(2))}</h1>)
      return
    }

    // Horizontal rule
    if (trimmed === '---' || trimmed === '***') {
      flushList()
      nodes.push(<hr key={i} />)
      return
    }

    // Unordered list
    const ulMatch = trimmed.match(/^[-*+]\s+(.+)/)
    if (ulMatch) {
      if (listType !== 'ul') {
        flushList()
        listType = 'ul'
      }
      listItems.push(<li key={i}>{parseInline(ulMatch[1])}</li>)
      return
    }

    // Ordered list
    const olMatch = trimmed.match(/^\d+\.\s+(.+)/)
    if (olMatch) {
      if (listType !== 'ol') {
        flushList()
        listType = 'ol'
      }
      listItems.push(<li key={i}>{parseInline(olMatch[1])}</li>)
      return
    }

    // Empty line
    if (trimmed === '') {
      flushList()
      if (nodes.length > 0) {
        nodes.push(<br key={`br-${i}`} />)
      }
      return
    }

    // Regular paragraph line
    flushList()
    nodes.push(<p key={i}>{parseInline(trimmed)}</p>)
  })

  flushList()
  return nodes
}

export default function OutputRenderer({ text, streaming = false }: OutputRendererProps) {
  if (!text) return null

  // Split by fenced code blocks
  // We handle both complete and incomplete (still-streaming) code blocks
  const codeBlockRegex = /```(\w*)\n([\s\S]*?)```/g
  const segments: Array<{ type: 'text' | 'code'; content: string; lang?: string }> = []

  let lastIndex = 0
  let match: RegExpExecArray | null

  codeBlockRegex.lastIndex = 0
  while ((match = codeBlockRegex.exec(text)) !== null) {
    // Text before this code block
    if (match.index > lastIndex) {
      segments.push({ type: 'text', content: text.slice(lastIndex, match.index) })
    }
    segments.push({ type: 'code', lang: match[1] || '', content: match[2] })
    lastIndex = match.index + match[0].length
  }

  // Remaining text (may include an incomplete code block during streaming)
  const remaining = text.slice(lastIndex)
  if (remaining) {
    // Check if we're mid-code-block (unclosed ```)
    const openMatch = remaining.match(/```(\w*)\n([\s\S]*)$/)
    if (openMatch) {
      if (openMatch.index! > 0) {
        segments.push({ type: 'text', content: remaining.slice(0, openMatch.index) })
      }
      // Treat as an in-progress code block
      segments.push({ type: 'code', lang: openMatch[1] || '', content: openMatch[2], })
    } else {
      segments.push({ type: 'text', content: remaining })
    }
  }

  return (
    <div className="output-body">
      {segments.map((seg, i) => {
        if (seg.type === 'code') {
          const isLast = i === segments.length - 1
          return (
            <pre key={i}>
              {seg.lang && <span className="lang-label">{seg.lang}</span>}
              <code>
                {seg.content}
                {streaming && isLast && <span className="stream-cursor" />}
              </code>
            </pre>
          )
        }
        const isLast = i === segments.length - 1
        const nodes = renderTextBlock(seg.content)
        return (
          <React.Fragment key={i}>
            {nodes}
            {streaming && isLast && !text.includes('```') && (
              <span className="stream-cursor" />
            )}
          </React.Fragment>
        )
      })}
    </div>
  )
}
