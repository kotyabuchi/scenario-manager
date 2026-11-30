import '../src/app/globals.css';

import { createElement } from 'react';
import { Noto_Sans_JP } from 'next/font/google';
import { sb } from 'storybook/test';
import { MINIMAL_VIEWPORTS } from 'storybook/viewport';

import { AgentationCanvas } from './AgentationCanvas';
import { StoryQueryProvider } from './components/StoryQueryProvider';

import type { Preview } from '@storybook/react';

// 部品テストでは Storybook のビルド時変換が働かない。
// import() の評価を避け、各テストの vi.mock に差し替えを任せる。
if (typeof process === 'undefined' || process.env.VITEST !== 'true') {
  sb.mock(import('../src/app/(auth)/logout/actions.ts'));
  sb.mock(import('../src/app/(main)/feedback/actions.ts'));
  sb.mock(import('../src/app/(main)/profile/actions.ts'));
  sb.mock(import('../src/app/(main)/scenarios/[id]/actions.ts'));
  sb.mock(import('../src/app/(main)/scenarios/import/actions.ts'));
  sb.mock(import('../src/app/(main)/scenarios/new/actions.ts'));
  sb.mock(import('../src/app/(main)/sessions/[id]/actions.ts'));
  sb.mock(import('../src/app/(main)/sessions/[id]/applications/actions.ts'));
  sb.mock(
    import('../src/app/(main)/sessions/[id]/schedule/availability/actions.ts'),
  );
  sb.mock(
    import('../src/app/(main)/sessions/[id]/schedule/confirm/actions.ts'),
  );
  sb.mock(import('../src/app/(main)/sessions/new/actions.ts'));
  sb.mock(import('../src/components/blocks/FeedbackModal/actions.ts'));
  sb.mock(import('../src/components/blocks/SignupModal/actions.ts'));
}

// Storybook は layout.tsx を通らないため、next/font の CSS 変数が注入されない。
// アプリと同じ設定でフォントを読み込み、変数を全ストーリーに当てる。
// （@storybook/nextjs-vite が next/font を変換して実フォントをロードする）
const notoSansJP = Noto_Sans_JP({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  display: 'swap',
  variable: '--font-noto-sans-jp',
  preload: false,
});

// Portal先もアプリと同じフォントを継承する。ラッパーだけではbody直下のメニューに届かない。
if (typeof document !== 'undefined') {
  document.documentElement.classList.add(notoSansJP.variable);
  document.body?.classList.add(notoSansJP.className);
}

const preview: Preview = {
  decorators: [
    (Story, context) =>
      createElement(
        'div',
        {
          className: notoSansJP.variable,
          style: { fontFamily: 'var(--font-noto-sans-jp), sans-serif' },
        },
        // key で Story ごとに作り直し、取得結果のキャッシュを Story 間で共有しない
        createElement(
          StoryQueryProvider,
          { key: context.id },
          createElement(Story),
        ),
        process.env.NODE_ENV === 'development' &&
          context.viewMode === 'story' &&
          createElement(AgentationCanvas, {
            key: context.id,
            storyId: context.id,
          }),
      ),
  ],
  parameters: {
    options: {
      storySort: {
        order: [
          'Pages',
          ['Home', 'Scenarios', 'Recruitments', 'Sessions', 'Feedback'],
          'Components',
          '*',
        ],
      },
    },
    nextjs: {
      appDirectory: true,
    },

    viewport: {
      options: {
        ...MINIMAL_VIEWPORTS,
        desktop1920: {
          name: 'PC 1920 × 1080',
          styles: { width: '1920px', height: '1080px' },
          type: 'desktop',
        },
        smartphone390: {
          name: 'スマホ 390 × 844',
          styles: { width: '390px', height: '844px' },
          type: 'mobile',
        },
        // パネル幅の検証用プリセット。
        // 高さを控えめ(700px)にしてキャンバスに収め、外側スクロールを防ぐ
        // （端末プリセットは実機サイズ再現が目的のため、画面より背が高いと外側スクロールが出るのは仕様）
        panelNarrow: {
          name: '2ペイン詳細（狭 600px）',
          styles: { width: '600px', height: '700px' },
          type: 'desktop',
        },
        panelWide: {
          name: '2ペイン詳細（広 1100px）',
          styles: { width: '1100px', height: '700px' },
          type: 'desktop',
        },
      },
    },

    controls: {
      matchers: {
        color: /(background|color)$/i,
        date: /Date$/i,
      },
    },

    backgrounds: {
      default: 'app',
      values: [
        { name: 'app', value: '#f6f8f7' },
        { name: 'white', value: '#ffffff' },
      ],
    },

    a11y: {
      // 'todo' - show a11y violations in the test UI only
      // 'error' - fail CI on a11y violations
      // 'off' - skip a11y checks entirely
      test: 'todo',
    },
  },
};

export default preview;
