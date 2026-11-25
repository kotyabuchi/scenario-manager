import './compat.mjs';

import { registerHooks } from 'node:module';

// 固定版のWindowsにおけるfile URL変換だけを補正する。配布物は書き換えない。
if (process.platform === 'win32') {
  const patches = new Map(
    [
      [
        'canvaskit.js',
        [
          'return decodeURIComponent(new URL(file, ckPath).pathname);',
          'return fileURLToPath(new URL(file, ckPath));',
        ],
      ],
      [
        'io/formats/raster/headless.js',
        [
          'const binDir = new URL(".", ckPath).pathname;',
          'const binDir = fileURLToPath(new URL(".", ckPath));',
        ],
      ],
    ].map(([path, change]) => [
      new URL(`./node_modules/@open-pencil/core/dist/${path}`, import.meta.url)
        .href,
      change,
    ]),
  );
  registerHooks({
    load(url, context, nextLoad) {
      const result = nextLoad(url, context),
        patch = patches.get(url);
      if (!patch) return result;
      const source = String(result.source);
      if (!source.includes(patch[0]))
        throw new Error('OpenPencilの固定版とWindows補正が一致しません。');
      return {
        ...result,
        source: `import {fileURLToPath} from 'node:url';\n${source.replace(patch[0], patch[1])}`,
      };
    },
  });
}
