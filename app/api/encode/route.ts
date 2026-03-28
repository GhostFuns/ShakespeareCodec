import Anthropic from '@anthropic-ai/sdk'
import { NextRequest } from 'next/server'

const client = new Anthropic()

export async function POST(req: NextRequest) {
  const { description, language } = await req.json()

  if (!description?.trim() || !language?.trim()) {
    return new Response('Missing description or language', { status: 400 })
  }

  const stream = new ReadableStream({
    async start(controller) {
      const encoder = new TextEncoder()
      try {
        const anthropicStream = client.messages.stream({
          model: 'claude-opus-4-6',
          max_tokens: 4096,
          thinking: { type: 'adaptive' },
          system: `You are ShakespeareCodec — a master translator between human intention and code. Your purpose is to take plain English descriptions and produce the best, most idiomatic ${language} code possible.

Always structure your response as:
1. A properly formatted ${language} code block with the implementation
2. A brief "How it works" explanation covering the approach and any key decisions

Write clean, production-quality code. Include helpful inline comments for non-obvious parts. Prefer idiomatic ${language} patterns and conventions.`,
          messages: [
            {
              role: 'user',
              content: `Translate the following description to ${language}:\n\n${description.trim()}`,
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
