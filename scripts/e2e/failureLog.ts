import { isNil } from 'ramda';

import { writeArtifact } from './ledgerArtifacts';

const MAX_CAUSE_DEPTH = 5;

/** 例外を、種類・メッセージ・スタックと原因の連鎖を含む文字列にする。 */
export const formatFailure = (error: unknown) => {
  const lines: string[] = [];
  let current: unknown = error;
  for (let depth = 0; depth <= MAX_CAUSE_DEPTH; depth++) {
    if (depth > 0) lines.push('', `--- cause ${depth} ---`);
    if (current instanceof Error) {
      lines.push(current.stack ?? `${current.name}: ${current.message}`);
      current = current.cause;
      if (isNil(current)) break;
      continue;
    }
    lines.push(String(current));
    break;
  }
  return `${lines.join('\n')}\n`;
};

/**
 * 失敗の原因を、外に出す受領記録とは別のファイルに残す。
 * 書き出しに失敗しても、元の失敗の扱いは変えない。
 */
export const writeFailureLog = (
  root: string | undefined,
  file: string,
  error: unknown,
) => {
  if (isNil(root)) return;
  try {
    writeArtifact(root, file, formatFailure(error));
  } catch {
    // 原因の記録は補助。記録できなくても検証の結果を変えない。
  }
};
