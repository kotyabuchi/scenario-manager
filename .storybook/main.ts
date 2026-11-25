import { storybookAgentationPaths } from './storybookAgentationPaths.ts';

import path from 'node:path';
import { fileURLToPath } from 'node:url';

import type { StorybookConfig } from '@storybook/nextjs-vite';

// ESMモードでの__dirnameの代替
const __dirname = path.dirname(fileURLToPath(import.meta.url));

const config: StorybookConfig = {
  stories: ['../src/**/*.stories.@(js|jsx|mjs|ts|tsx)'],
  addons: ['@storybook/addon-a11y', 'storybook/viewport'],
  framework: {
    name: '@storybook/nextjs-vite',
    options: {},
  },
  staticDirs: ['../public'],
  viteFinal: async (config) => {
    return {
      ...config,
      plugins: [...(config.plugins ?? []), storybookAgentationPaths()],
      // Ark UI の個別 import を事前バンドルし、実行時の再最適化リロードを防ぐ
      optimizeDeps: {
        ...config.optimizeDeps,
        include: [
          ...(config.optimizeDeps?.include ?? []),
          '@ark-ui/react/collapsible',
        ],
      },
      resolve: {
        ...config.resolve,
        alias: {
          '@/lib/supabase/client': path.resolve(
            __dirname,
            './mocks/supabase-client.ts',
          ),
          ...config.resolve?.alias,
          'styled-system': path.resolve(__dirname, '../styled-system'),
          '@/styled-system/css': path.resolve(
            __dirname,
            '../styled-system/css',
          ),
          '@/styled-system/jsx': path.resolve(
            __dirname,
            '../styled-system/jsx',
          ),
          '@/styled-system/recipes': path.resolve(
            __dirname,
            '../styled-system/recipes',
          ),
        },
      },
    };
  },
};

export default config;
