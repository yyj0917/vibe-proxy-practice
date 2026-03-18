import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'VibeChatbot',
  description: '구독 중인 AI 모델을 API 비용 없이 사용하는 개인용 챗봇',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ko" className="h-full">
      <body className="h-full antialiased max-w-[1024px] mx-auto border-x border-gray-200">{children}</body>
    </html>
  );
}
