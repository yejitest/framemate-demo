import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'Framemate — Demo',
  description: '자연어 한 줄로 Figma 스크린을 생성하는 AI 에이전트 플러그인',
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="ko">
      <body>{children}</body>
    </html>
  )
}
