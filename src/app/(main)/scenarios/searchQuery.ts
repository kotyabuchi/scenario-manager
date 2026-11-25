import { isNil, isNotNil } from 'ramda';

import { scenarioCategories } from './searchParams';

import type {
  SystemItem,
  TagItem,
} from '@/components/blocks/FilterPanel/interface';
import type { FilterParams, ScenarioCategory } from './searchParams';

const SEARCH_KEYS = {
  author: 'author',
  tag: 'tag',
  tags: 'tags',
  system: 'system',
  systems: 'systems',
  players: 'players',
  time: 'time',
  is: 'is',
} as const;
const SEARCH_KEY_VALUES = Object.values(SEARCH_KEYS);

const KEY_SEPARATOR = ':';
const LIST_SEPARATOR = ',';
const RANGE_SEPARATOR = '-';
const OUTPUT_SEPARATOR = ' ';
const TOKEN_SEPARATOR_PATTERN = /\s/u;
const QUOTE = '"';
const ESCAPE = '\\';
const SINGLE_NUMBER_PATTERN = /^\d+$/u;
const RANGE_PATTERN = /^(\d*)-(\d*)$/u;

type SearchQueryOptions = {
  systems: SystemItem[];
  tags: TagItem[];
};

type NumericRange = {
  min: number | null;
  max: number | null;
};

type UnmatchedSearchQuery = {
  kind: 'tag' | 'system';
  name: string;
};

const createDefaultParams = (): FilterParams => ({
  systems: [],
  tags: [],
  minPlayer: null,
  maxPlayer: null,
  minPlaytime: null,
  maxPlaytime: null,
  q: '',
  author: '',
  is: null,
  unmatched: [],
});

const normalizeName = (name: string) => name.normalize('NFKC').toLowerCase();

const tokenize = (text: string): string[] => {
  const tokens: string[] = [];
  let current = '';
  let isQuoted = false;
  let isEscaped = false;

  for (const character of text) {
    if (isEscaped) {
      current += character;
      isEscaped = false;
      continue;
    }

    if (isQuoted && character === ESCAPE) {
      current += character;
      isEscaped = true;
      continue;
    }

    if (character === QUOTE) {
      current += character;
      isQuoted = !isQuoted;
      continue;
    }

    if (!isQuoted && TOKEN_SEPARATOR_PATTERN.test(character)) {
      if (current !== '') {
        tokens.push(current);
        current = '';
      }
      continue;
    }

    current += character;
  }

  if (current !== '') {
    tokens.push(current);
  }

  return tokens;
};

const decodeQuotedValue = (value: string): string => {
  let decoded = '';
  let isQuoted = false;
  let isEscaped = false;

  for (const character of value) {
    if (isEscaped) {
      decoded += character;
      isEscaped = false;
      continue;
    }

    if (isQuoted && character === ESCAPE) {
      isEscaped = true;
      continue;
    }

    if (character === QUOTE) {
      isQuoted = !isQuoted;
      continue;
    }

    decoded += character;
  }

  if (isEscaped) {
    decoded += ESCAPE;
  }

  return decoded;
};

/** 解決できなかったタグ・システム指定を表示用の構造へ変換する。 */
export const parseUnmatchedSearchQuery = (
  unmatched: string,
): UnmatchedSearchQuery | null => {
  const separatorIndex = unmatched.indexOf(KEY_SEPARATOR);
  if (separatorIndex < 0) return null;

  const key = unmatched.slice(0, separatorIndex);
  const name = decodeQuotedValue(
    unmatched.slice(separatorIndex + KEY_SEPARATOR.length),
  );
  if (key === SEARCH_KEYS.tags) return { kind: 'tag', name };
  if (key === SEARCH_KEYS.systems) return { kind: 'system', name };
  return null;
};

const UNMATCHED_TARGET_LABELS = {
  tag: 'タグ',
  system: 'システム',
} as const satisfies Record<UnmatchedSearchQuery['kind'], string>;

/**
 * 見つからない指定（例 `tags:XXX`）を「タグ『XXX』」の形の表示名にする。解釈できない値は null
 */
export const formatUnmatchedTarget = (unmatched: string): string | null => {
  const parsed = parseUnmatchedSearchQuery(unmatched);
  if (isNil(parsed)) return null;
  return `${UNMATCHED_TARGET_LABELS[parsed.kind]}『${parsed.name}』`;
};

const parseList = (value: string): string[] => {
  const values: string[] = [];
  let current = '';
  let isQuoted = false;
  let isEscaped = false;

  for (const character of value) {
    if (isEscaped) {
      current += character;
      isEscaped = false;
      continue;
    }

    if (isQuoted && character === ESCAPE) {
      isEscaped = true;
      continue;
    }

    if (character === QUOTE) {
      isQuoted = !isQuoted;
      continue;
    }

    if (!isQuoted && character === LIST_SEPARATOR) {
      values.push(current);
      current = '';
      continue;
    }

    current += character;
  }

  if (isEscaped) {
    current += ESCAPE;
  }
  values.push(current);

  // 入力途中の `tags:` や `tags:A,` の空の項目は、指定がないものとして捨てる
  return values.filter((item) => item.trim() !== '');
};

const parseSafeInteger = (value: string): number | null => {
  if (!SINGLE_NUMBER_PATTERN.test(value)) return null;
  const parsed = Number(value);
  return Number.isSafeInteger(parsed) ? parsed : null;
};

const parseRange = (value: string): NumericRange | null => {
  const single = parseSafeInteger(value);
  if (isNotNil(single)) return { min: single, max: single };

  const match = RANGE_PATTERN.exec(value);
  if (isNil(match)) return null;

  const minText = match[1] ?? '';
  const maxText = match[2] ?? '';
  if (minText === '' && maxText === '') return null;

  const min = minText === '' ? null : parseSafeInteger(minText);
  const max = maxText === '' ? null : parseSafeInteger(maxText);
  if ((minText !== '' && isNil(min)) || (maxText !== '' && isNil(max))) {
    return null;
  }
  if (isNotNil(min) && isNotNil(max) && min > max) return null;

  return { min, max };
};

const isScenarioCategory = (value: string): value is ScenarioCategory =>
  scenarioCategories.some((category) => category === value);

const quoteValue = (value: string, shouldForce = false): string => {
  const requiresQuote =
    shouldForce ||
    TOKEN_SEPARATOR_PATTERN.test(value) ||
    value.includes(LIST_SEPARATOR) ||
    value.includes(QUOTE);
  if (!requiresQuote) return value;

  const escaped = value
    .replaceAll(ESCAPE, `${ESCAPE}${ESCAPE}`)
    .replaceAll(QUOTE, `${ESCAPE}${QUOTE}`);
  return `${QUOTE}${escaped}${QUOTE}`;
};

const isSearchSyntaxToken = (token: string): boolean => {
  const separatorIndex = token.indexOf(KEY_SEPARATOR);
  if (separatorIndex < 0) return false;
  const key = token.slice(0, separatorIndex).toLowerCase();
  return SEARCH_KEY_VALUES.some((searchKey) => searchKey === key);
};

const serializeQuery = (query: string): string => {
  const tokens = tokenize(query);
  if (query.includes(QUOTE) || tokens.join(OUTPUT_SEPARATOR) !== query) {
    return quoteValue(query, true);
  }

  return tokens
    .map((token) =>
      isSearchSyntaxToken(token) ? quoteValue(token, true) : token,
    )
    .join(OUTPUT_SEPARATOR);
};

const buildNameMap = <T extends { name: string }>(
  items: T[],
): Map<string, T> => {
  const result = new Map<string, T>();
  for (const item of items) {
    const normalized = normalizeName(item.name);
    if (!result.has(normalized)) result.set(normalized, item);
  }
  return result;
};

const formatRange = ({ min, max }: NumericRange): string => {
  if (isNotNil(min) && min === max) return min.toString();
  if (isNil(min)) return `${RANGE_SEPARATOR}${max ?? ''}`;
  if (isNil(max)) return `${min}${RANGE_SEPARATOR}`;
  return `${min}${RANGE_SEPARATOR}${max}`;
};

/**
 * 検索欄の構文をURLと同期できるフィルター条件へ変換する。
 */
export const parseSearchQuery = (
  text: string,
  { systems, tags }: SearchQueryOptions,
): FilterParams => {
  const params = createDefaultParams();
  const queryTerms: string[] = [];
  const systemByName = buildNameMap(systems);
  const tagByName = buildNameMap(tags);
  const selectedSystems = new Set<string>();
  const selectedTags = new Set<string>();
  const unmatched = new Set<string>();

  for (const token of tokenize(text)) {
    const separatorIndex = token.indexOf(KEY_SEPARATOR);
    if (separatorIndex < 0) {
      queryTerms.push(decodeQuotedValue(token));
      continue;
    }

    const originalKey = token.slice(0, separatorIndex);
    const key = originalKey.toLowerCase();
    const rawValue = token.slice(separatorIndex + KEY_SEPARATOR.length);

    if (key === SEARCH_KEYS.author) {
      params.author = decodeQuotedValue(rawValue);
      continue;
    }

    if (key === SEARCH_KEYS.tag || key === SEARCH_KEYS.tags) {
      for (const name of parseList(rawValue)) {
        const tag = tagByName.get(normalizeName(name));
        if (isNotNil(tag)) {
          selectedTags.add(tag.tagId);
        } else {
          unmatched.add(
            `${SEARCH_KEYS.tags}${KEY_SEPARATOR}${quoteValue(name)}`,
          );
        }
      }
      continue;
    }

    if (key === SEARCH_KEYS.system || key === SEARCH_KEYS.systems) {
      for (const name of parseList(rawValue)) {
        const system = systemByName.get(normalizeName(name));
        if (isNotNil(system)) {
          selectedSystems.add(system.systemId);
        } else {
          unmatched.add(
            `${SEARCH_KEYS.systems}${KEY_SEPARATOR}${quoteValue(name)}`,
          );
        }
      }
      continue;
    }

    if (key === SEARCH_KEYS.players || key === SEARCH_KEYS.time) {
      const range = parseRange(decodeQuotedValue(rawValue));
      if (isNil(range)) {
        queryTerms.push(decodeQuotedValue(token));
        continue;
      }
      if (key === SEARCH_KEYS.players) {
        params.minPlayer = range.min;
        params.maxPlayer = range.max;
      } else {
        params.minPlaytime = range.min;
        params.maxPlaytime = range.max;
      }
      continue;
    }

    if (key === SEARCH_KEYS.is) {
      const category = decodeQuotedValue(rawValue);
      if (isScenarioCategory(category)) {
        params.is = category;
      } else {
        queryTerms.push(decodeQuotedValue(token));
      }
      continue;
    }

    queryTerms.push(decodeQuotedValue(token));
  }

  params.systems = [...selectedSystems];
  params.tags = [...selectedTags];
  params.q = queryTerms.join(OUTPUT_SEPARATOR);
  params.unmatched = [...unmatched];
  return params;
};

/**
 * URLと同期しているフィルター条件を検索欄の構文へ変換する。
 */
export const serializeSearchQuery = (
  params: FilterParams,
  { systems, tags }: SearchQueryOptions,
): string => {
  const parts: string[] = [];
  const systemById = new Map(
    systems.map((system) => [system.systemId, system] as const),
  );
  const tagById = new Map(tags.map((tag) => [tag.tagId, tag] as const));

  if (params.q !== '') parts.push(serializeQuery(params.q));
  if (params.author !== '') {
    parts.push(
      `${SEARCH_KEYS.author}${KEY_SEPARATOR}${quoteValue(params.author)}`,
    );
  }

  const systemNames = params.systems
    .map((id) => systemById.get(id))
    .filter(isNotNil)
    .map((system) => quoteValue(system.name));
  if (systemNames.length > 0) {
    parts.push(
      `${SEARCH_KEYS.system}${KEY_SEPARATOR}${systemNames.join(LIST_SEPARATOR)}`,
    );
  }

  const tagNames = params.tags
    .map((id) => tagById.get(id))
    .filter(isNotNil)
    .map((tag) => quoteValue(tag.name));
  if (tagNames.length > 0) {
    parts.push(
      `${SEARCH_KEYS.tags}${KEY_SEPARATOR}${tagNames.join(LIST_SEPARATOR)}`,
    );
  }

  if (isNotNil(params.minPlayer) || isNotNil(params.maxPlayer)) {
    parts.push(
      `${SEARCH_KEYS.players}${KEY_SEPARATOR}${formatRange({
        min: params.minPlayer,
        max: params.maxPlayer,
      })}`,
    );
  }

  if (isNotNil(params.minPlaytime) || isNotNil(params.maxPlaytime)) {
    parts.push(
      `${SEARCH_KEYS.time}${KEY_SEPARATOR}${formatRange({
        min: params.minPlaytime,
        max: params.maxPlaytime,
      })}`,
    );
  }

  if (isNotNil(params.is)) {
    parts.push(`${SEARCH_KEYS.is}${KEY_SEPARATOR}${params.is}`);
  }

  parts.push(...params.unmatched);
  return parts.join(OUTPUT_SEPARATOR);
};

export type { UnmatchedSearchQuery };
