import Anthropic from '@anthropic-ai/sdk'
import { NextRequest } from 'next/server'

const client = new Anthropic()

export async function POST(req: NextRequest) {
  const { code } = await req.json()

  if (!code?.trim()) {
    return new Response('Missing code', { status: 400 })
  }

  const isLargeSnippet = code.trim().length > 3000

  const stream = new ReadableStream({
    async start(controller) {
      const encoder = new TextEncoder()
      try {
        const anthropicStream = client.messages.stream({
          model: 'claude-opus-4-6',
          max_tokens: 4096,
          thinking: { type: 'adaptive' },
          system: `You are ShakespeareCodec — a master code interpreter who translates the arcane language of machines into plain human English.

For each code snippet you receive, provide a structured analysis in this format:

## Language
Identify the programming language (and version/dialect if determinable).

## What It Does
A clear, concise description of the code's overall purpose and behaviour.

${isLargeSnippet ? '' : `## Breakdown
Walk through the key components, functions, classes, and logic step by step. Explain what each significant part does.

`}## Key Concepts
List the important programming patterns, techniques, algorithms, or language features used.

Be educational and clear. Write for someone who understands programming concepts but may not know this specific code or language well.`,
          messages: [
            {
              role: 'user',
              content: `Decode this code snippet:\n\n\`\`\`\n${code.trim()}\n\`\`\``,
            },
          ],
        })

        for await (const event of anthropicStream) {
          if (
            event.type === 'content_block_delta' &&
            event.delta.type === 'text_delta'
          ) {
            controller.enqueue(encoder.encode(event.delta.text))
          }
        }
      } catch (error) {
        const message = error instanceof Error ? error.message : 'Unknown error'
        controller.enqueue(encoder.encode(`\n\nError: ${message}`))
      } finally {
        controller.close()
      }
    },
  })

  return new Response(stream, {
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
      'Cache-Control': 'no-cache',
      'X-Content-Type-Options': 'nosniff',
    },
  })
}
