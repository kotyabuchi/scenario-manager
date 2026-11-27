import { Noto_Sans_JP } from 'next/font/google';
import Script from 'next/script';
import { NuqsAdapter } from 'nuqs/adapters/next/app';

import { DevTools } from './_components/DevTools';

import { SystemMessage } from '@/components/blocks/SystemMessage';
import { toneInitScript } from '@/components/blocks/ToneToggle';
import { JotaiProvider } from '@/components/providers/JotaiProvider';
import { QueryProvider } from '@/components/providers/QueryProvider';

import type { Metadata } from 'next';
import './globals.css';

import { bodyStyle } from './styles';

// 日本語UI向けフォント。CJKはサブセット削減が効かないため preload:false で
// 「使用時に取得」させ、巨大ファイルの全ページ先読みを避ける。
// variable で吐いた CSS 変数を <html> に当て、PandaCSS の fonts トークンから参照する。
const notoSansJP = Noto_Sans_JP({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  display: 'swap',
  variable: '--font-noto-sans-jp',
  preload: false,
});

export const metadata: Metadata = {
  title: 'シナプレ管理くん',
  description: 'TRPGセッションを、もっと快適に。',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    // 保存済みの配色を描画前に data-panda-theme で当てるため、html の属性はサーバーとずれてよい
    <html lang="ja" className={notoSansJP.variable} suppressHydrationWarning>
      <head>
        <Script id="tone-init" strategy="beforeInteractive">
          {toneInitScript}
        </Script>
      </head>
      <body className={bodyStyle}>
        <JotaiProvider>
          <QueryProvider>
            <NuqsAdapter>
              <SystemMessage />
              {children}
            </NuqsAdapter>
          </QueryProvider>
        </JotaiProvider>
        <DevTools />
      </body>
    </html>
  );
}
