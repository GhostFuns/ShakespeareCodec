import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'ShakespeareCodec',
  description: 'Translate plain English to code, and code to plain English.',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  )
}
