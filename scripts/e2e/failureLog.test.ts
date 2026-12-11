import { describe, expect, it } from 'vitest';

import { formatFailure, writeFailureLog } from './failureLog';

import { mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

describe('失敗の原因の記録', () => {
  it('メッセージとスタックに加えて、原因の連鎖を残す', () => {
    const text = formatFailure(
      new Error('外側', { cause: new TypeError('内側') }),
    );
    expect(text).toContain('Error: 外側');
    expect(text).toContain('--- cause 1 ---');
    expect(text).toContain('TypeError: 内側');
  });

  it('Error でない値も文字列で残す', () => {
    expect(formatFailure('文字列の失敗')).toBe('文字列の失敗\n');
  });

  it('受領記録と同じフォルダーに書き、書けない場所でも例外を投げない', () => {
    const root = mkdtempSync(join(tmpdir(), 'failure-log-'));
    try {
      writeFailureLog(
        root,
        'test-results/verification/x/failure.log',
        new Error('失敗'),
      );
      expect(
        readFileSync(
          join(root, 'test-results/verification/x/failure.log'),
          'utf8',
        ),
      ).toContain('Error: 失敗');
      expect(() =>
        writeFailureLog(root, '../outside/failure.log', new Error('失敗')),
      ).not.toThrow();
      expect(() =>
        writeFailureLog(undefined, 'x.log', new Error('失敗')),
      ).not.toThrow();
    } finally {
      rmSync(root, { recursive: true, force: true });
    }
  });
});
