import type { Metadata } from 'next'
import { Inter } from 'next/font/google'
import './globals.css'

const inter = Inter({ subsets: ['latin'] })

export const metadata: Metadata = {
  title: 'CompeteAI - AI-Powered Competitor Analysis',
  description: 'Uncover your competitors\' strengths, weaknesses, and opportunities with AI-driven insights. Get comprehensive reports in under 2 minutes.',
  keywords: 'competitor analysis, AI, business intelligence, SWOT analysis, SEO analysis',
  authors: [{ name: 'CompeteAI Team' }],
}

export const viewport = {
  width: 'device-width',
  initialScale: 1,
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body className={inter.className}>{children}</body>
    </html>
  )
}