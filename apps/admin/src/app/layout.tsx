import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: '柠檬星球管理后台',
  description: '柠檬星球商家运营后台',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="zh-CN">
      <body>{children}</body>
    </html>
  );
}
