import type { Metadata } from 'next'
import './globals.css'
import VisitTracker from '@/components/visit-tracker'
import RealtimeBridge from '@/components/realtime-bridge'

export const metadata: Metadata = {
  title: '柠檬星球 - 阳光的味道，从枝头到你手中',
  description: '柠檬知识科普与柠檬商城，精选四川安岳黄柠檬，产地直发，新鲜直达',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="zh-CN">
      <body>
        <VisitTracker />
        <RealtimeBridge />
        {children}
      </body>
    </html>
  )
}
