import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { resolve, sep } from 'node:path';

/** キー順を固定し、環境やAIの出力順による差分をなくす。 */
export const stableJson = (value) =>
  `${JSON.stringify(
    value,
    (_key, item) => {
      if (item && typeof item === 'object' && !Array.isArray(item)) {
        return Object.fromEntries(
          Object.entries(item).sort(([a], [b]) => a.localeCompare(b, 'en')),
        );
      }
      return item;
    },
    2,
  )}\n`;

export const sha256 = (value) =>
  createHash('sha256').update(value).digest('hex');

/** 契約ファイルのパスからリポジトリ外を参照させない。 */
export const repoPath = (root, value) => {
  const target = resolve(root, value);
  if (target !== root && !target.startsWith(`${root}${sep}`)) {
    throw new Error(`リポジトリ外のパスです: ${value}`);
  }
  return target;
};

export const fileHash = (root, path) =>
  sha256(readFileSync(repoPath(root, path)));

/** Pandaの単位を推測せず、明示されたpx/remのみ変換する。 */
export const dimension = (value) => {
  if (value === 0 || value === '0') return { value: 0, unit: 'px' };
  if (typeof value !== 'string') return undefined;
  const match = /^(-?\d+(?:\.\d+)?)(px|rem)$/.exec(value);
  return match ? { value: Number(match[1]), unit: match[2] } : undefined;
};

/** 同一名のトークンが値と子グループを持つ場合も失わず格納する。 */
export const putToken = (tree, path, token) => {
  let current = tree;
  for (const part of path.slice(0, -1)) {
    current[part] ??= {};
    current = current[part];
  }
  const name = path.at(-1);
  current[name] = { ...current[name], ...token };
};

/** 全体エイリアスだけを参照として保持する。複合式は別途原本に残す。 */
export const aliasTarget = (value) =>
  typeof value === 'string' ? /^\{([\w.-]+)\}$/.exec(value)?.[1] : undefined;
