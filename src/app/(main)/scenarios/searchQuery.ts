import { isNil, isNotNil } from 'ramda';

import { scenarioCategories, scenarioCategoryLabels } from './searchParams';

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
const SEARCH_KEY_ALIASES = {
  [SEARCH_KEYS.tag]: SEARCH_KEYS.tags,
  [SEARCH_KEYS.systems]: SEARCH_KEYS.system,
} as const;
const SEARCH_KEY_DESCRIPTIONS = {
  [SEARCH_KEYS.author]: '作者名（部分一致）',
  [SEARCH_KEYS.tags]: 'タグ名（カンマで複数）',
  [SEARCH_KEYS.system]: 'システム名',
  [SEARCH_KEYS.players]: '人数（例 2-4）',
  [SEARCH_KEYS.time]: '時間（例 2-4）',
  [SEARCH_KEYS.is]: '分類',
} as const;

const KEY_SEPARATOR = ':';
const LIST_SEPARATOR = ',';
const RANGE_SEPARATOR = '-';
const OUTPUT_SEPARATOR = ' ';
const TOKEN_SEPARATOR_PATTERN = /\s/u;
const QUOTE = '"';
const ESCAPE = '\\';
const SINGLE_NUMBER_PATTERN = /^\d+$/u;
const RANGE_PATTERN = /^(\d*)-(\d*)$/u;
const MAX_NAME_COMPLETIONS = 8;
const graphemes = new Intl.Segmenter();
const categoryNames = scenarioCategories.map((name) => ({
  name,
  description: scenarioCategoryLabels[name],
}));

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

type TextRange = [start: number, end: number];
type CompletionKind = 'key' | 'tag' | 'system' | 'category';
type SearchCompletionItem = {
  label: string;
  insertText: string;
  description?: string;
  match: TextRange | null;
};
type SearchCompletion = {
  kind: CompletionKind | null;
  range: TextRange;
  items: SearchCompletionItem[];
  /**
   * カーソル位置の値が既知の名前と完全に一致し、書き終えている。
   * このとき Enter は補完せずに検索する（長い名前の候補は Tab で選べる）
   */
  isComplete: boolean;
};
type SearchQueryHighlight = {
  key: TextRange;
  value: TextRange;
  isUnmatched: boolean;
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

/** 引用符の外にある区切りだけで分割し、元の文字列上の位置を返す。 */
const splitUnquotedRanges = (
  text: string,
  isSeparator: (character: string) => boolean,
): TextRange[] => {
  const ranges: TextRange[] = [];
  let start = 0;
  let isQuoted = false;

  for (let index = 0; index < text.length; index += 1) {
    const character = text.charAt(index);
    if (isQuoted && character === ESCAPE) {
      index += 1;
      continue;
    }

    if (character === QUOTE) {
      isQuoted = !isQuoted;
      continue;
    }

    if (!isQuoted && isSeparator(character)) {
      ranges.push([start, index]);
      start = index + 1;
    }
  }

  ranges.push([start, text.length]);
  return ranges;
};

const getTokenRanges = (text: string) =>
  splitUnquotedRanges(text, (character) =>
    TOKEN_SEPARATOR_PATTERN.test(character),
  ).filter(([start, end]) => start < end);

const tokenize = (text: string) =>
  getTokenRanges(text).map((range) => text.slice(...range));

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

const getListItemRanges = (value: string) =>
  splitUnquotedRanges(value, (character) => character === LIST_SEPARATOR);

const parseList = (value: string): string[] =>
  // 入力途中の `tags:` や `tags:A,` の空の項目は、指定がないものとして捨てる
  getListItemRanges(value)
    .map((range) => decodeQuotedValue(value.slice(...range)))
    .filter((item) => item.trim() !== '');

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

const getCanonicalKey = (key: (typeof SEARCH_KEY_VALUES)[number]) => {
  if (key === SEARCH_KEYS.tag || key === SEARCH_KEYS.systems) {
    return SEARCH_KEY_ALIASES[key];
  }
  return key;
};

const getSearchSyntax = (token: string) => {
  const separatorIndex = token.indexOf(KEY_SEPARATOR);
  if (separatorIndex < 0) return null;
  const prefix = token.slice(0, separatorIndex).toLowerCase();
  const key = SEARCH_KEY_VALUES.find((searchKey) => searchKey === prefix);
  if (isNil(key)) return null;
  return {
    key: getCanonicalKey(key),
    valueStart: separatorIndex + KEY_SEPARATOR.length,
  };
};

const serializeQuery = (query: string): string => {
  const tokens = tokenize(query);
  if (query.includes(QUOTE) || tokens.join(OUTPUT_SEPARATOR) !== query) {
    return quoteValue(query, true);
  }

  return tokens
    .map((token) =>
      isNotNil(getSearchSyntax(token)) ? quoteValue(token, true) : token,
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
    const syntax = getSearchSyntax(token);
    if (isNil(syntax)) {
      queryTerms.push(decodeQuotedValue(token));
      continue;
    }

    const { key, valueStart } = syntax;
    const rawValue = token.slice(valueStart);

    if (key === SEARCH_KEYS.author) {
      params.author = decodeQuotedValue(rawValue);
      continue;
    }

    if (key === SEARCH_KEYS.tags) {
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

    if (key === SEARCH_KEYS.system) {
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

/** 確定条件を、末尾に語を足せる形で検索欄に表示する。 */
export const formatCommittedSearchQuery = (
  params: FilterParams,
  options: SearchQueryOptions,
): string => {
  const query = serializeSearchQuery(params, options).trimEnd();
  return query === '' ? query : query + OUTPUT_SEPARATOR;
};

const getKeyCompletions = (prefix: string): SearchCompletionItem[] => {
  if (prefix === '') return [];
  const keys = new Set(
    SEARCH_KEY_VALUES.filter((key) => key.startsWith(prefix)).map(
      getCanonicalKey,
    ),
  );

  return [...keys].map((key) => {
    const label = `${key}${KEY_SEPARATOR}`;
    return {
      label,
      insertText: label,
      description: SEARCH_KEY_DESCRIPTIONS[key],
      match: [0, Math.min(prefix.length, key.length)],
    };
  });
};

/** 正規化で文字数が変わっても、元のラベルの書記素全体を強調する。 */
const getNameMatch = (
  name: string,
  offset: number,
  length: number,
): TextRange | null => {
  if (length === 0) return null;
  const end = offset + length;
  let normalizedOffset = 0;
  let start = 0;

  for (const { segment, index } of graphemes.segment(name)) {
    if (normalizedOffset <= offset) start = index;
    normalizedOffset += normalizeName(segment).length;
    if (normalizedOffset >= end) return [start, index + segment.length];
  }
  return null;
};

const getNameCompletions = (
  names: readonly { name: string; description?: string }[],
  prefix: string,
  isAtEnd: boolean,
  selectedNames: Iterable<string> = [],
): SearchCompletionItem[] => {
  const startsWith: SearchCompletionItem[] = [];
  const includes: SearchCompletionItem[] = [];
  const seen = new Set(selectedNames);
  const shouldHideExact = isAtEnd && prefix !== '';

  for (const { name, description } of names) {
    const normalized = normalizeName(name);
    // 書き終えた名前そのものは候補から外すが、それを含む長い名前（Cthulhu → Cthulhu神話）は残す
    if (shouldHideExact && normalized === prefix) continue;
    const offset = normalized.indexOf(prefix);
    if (offset < 0 || seen.has(normalized)) continue;
    const matches = offset === 0 ? startsWith : includes;
    if (matches.length === MAX_NAME_COMPLETIONS) continue;
    seen.add(normalized);
    matches.push({
      label: name,
      insertText: quoteValue(name),
      match: getNameMatch(name, offset, prefix.length),
      ...(isNotNil(description) ? { description } : {}),
    });
    if (startsWith.length === MAX_NAME_COMPLETIONS) break;
  }

  return [...startsWith, ...includes].slice(0, MAX_NAME_COMPLETIONS);
};

/** カーソル位置のキーまたは値の補完候補と、差し替える範囲を返す。 */
export const getSearchCompletions = (
  text: string,
  caret: number,
  { systems, tags }: SearchQueryOptions,
): SearchCompletion => {
  const tokenRange = getTokenRanges(text).find(
    ([start, end]) => start <= caret && caret <= end,
  );
  const empty: SearchCompletion = {
    kind: null,
    range: [caret, caret],
    items: [],
    isComplete: false,
  };
  if (isNil(tokenRange)) return empty;

  const [start, end] = tokenRange;
  const token = text.slice(start, end);
  if (!token.includes(KEY_SEPARATOR)) {
    return {
      kind: 'key',
      range: tokenRange,
      items: getKeyCompletions(token.slice(0, caret - start).toLowerCase()),
      isComplete: false,
    };
  }

  const syntax = getSearchSyntax(token);
  if (isNil(syntax)) return empty;
  const valueStart = start + syntax.valueStart;
  if (caret < valueStart) return empty;
  const value = text.slice(valueStart, end);

  if (syntax.key === SEARCH_KEYS.is) {
    const partial = decodeQuotedValue(text.slice(valueStart, caret));
    const isComplete = caret === end && isScenarioCategory(partial);
    return {
      kind: 'category',
      range: [valueStart, end],
      items: getNameCompletions(
        categoryNames,
        normalizeName(partial),
        isComplete,
      ),
      isComplete,
    };
  }

  const isTag = syntax.key === SEARCH_KEYS.tags;
  if (!isTag && syntax.key !== SEARCH_KEYS.system) return empty;

  const valueCaret = caret - valueStart;
  const ranges = getListItemRanges(value);
  const itemRange = ranges.find(
    ([itemStart, itemEnd]) => itemStart <= valueCaret && valueCaret <= itemEnd,
  );
  if (isNil(itemRange)) return empty;

  const [itemStart, itemEnd] = itemRange;
  const prefix = normalizeName(
    decodeQuotedValue(value.slice(itemStart, valueCaret)),
  );
  const selectedNames = new Set(
    ranges
      .filter((range) => range !== itemRange)
      .map((range) => normalizeName(decodeQuotedValue(value.slice(...range)))),
  );

  const names = isTag ? tags : systems;
  const isAtItemEnd = valueCaret === itemEnd;
  return {
    kind: isTag ? 'tag' : 'system',
    range: [valueStart + itemStart, valueStart + itemEnd],
    items: getNameCompletions(names, prefix, isAtItemEnd, selectedNames),
    isComplete:
      isAtItemEnd &&
      prefix !== '' &&
      names.some(({ name }) => normalizeName(name) === prefix),
  };
};

/** 候補を指定範囲に差し込み、次の入力位置を返す。 */
export const applySearchCompletion = (
  text: string,
  { range: [start, end], kind }: SearchCompletion,
  { insertText }: SearchCompletionItem,
): { text: string; caret: number } => {
  let suffix = text.slice(end);
  let caret = start + insertText.length;
  // 後ろに同じ語のリスト項目がある場合は構文を保ち、区切りのカンマを残す。
  if (kind !== 'key' && !suffix.startsWith(LIST_SEPARATOR)) {
    if (TOKEN_SEPARATOR_PATTERN.test(suffix.charAt(0)))
      suffix = suffix.slice(1);
    suffix = OUTPUT_SEPARATOR + suffix;
    caret += OUTPUT_SEPARATOR.length;
  }
  return { text: text.slice(0, start) + insertText + suffix, caret };
};

/** 検索構文のキーと値の位置、および未登録の名前を含むかどうかを返す。 */
export const getSearchQueryHighlights = (
  text: string,
  { systems, tags }: SearchQueryOptions,
): SearchQueryHighlight[] => {
  const ranges: SearchQueryHighlight[] = [];
  const tagsByName = buildNameMap(tags);
  const systemsByName = buildNameMap(systems);

  for (const [start, end] of getTokenRanges(text)) {
    const syntax = getSearchSyntax(text.slice(start, end));
    if (isNil(syntax)) continue;

    const valueStart = start + syntax.valueStart;
    const value = text.slice(valueStart, end);
    const { key } = syntax;
    const names = key === SEARCH_KEYS.tags ? tagsByName : systemsByName;
    const isUnmatched =
      (key === SEARCH_KEYS.tags || key === SEARCH_KEYS.system) &&
      parseList(value).some((name) => !names.has(normalizeName(name)));

    if (value !== '') {
      if (
        key === SEARCH_KEYS.is &&
        !isScenarioCategory(decodeQuotedValue(value))
      ) {
        continue;
      }
      if (
        (key === SEARCH_KEYS.players || key === SEARCH_KEYS.time) &&
        isNil(parseRange(decodeQuotedValue(value)))
      ) {
        continue;
      }
    }
    ranges.push({
      key: [start, valueStart],
      value: [valueStart, end],
      isUnmatched,
    });
  }
  return ranges;
};

export type { SearchCompletionItem, SearchQueryOptions, UnmatchedSearchQuery };
