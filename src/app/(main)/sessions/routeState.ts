import type { Route } from 'next';

const PARAMS = {
  '/recruitments': [
    'systems',
    'phases',
    'dateFrom',
    'dateTo',
    'q',
    'publicSort',
  ],
  '/sessions': ['upcomingSort', 'view', 'month', 'day'],
  '/sessions/history': ['roles', 'statuses', 'historySystems', 'historySort'],
} as const;

type SessionListPath = keyof typeof PARAMS;

/** 旧タブURLを用途別URLへ変換する。tabがない場合は変換しない。 */
export const resolveLegacySessionUrl = (
  params: URLSearchParams,
): Route | null => {
  const tab = params.get('tab');
  const path: SessionListPath | null =
    tab === 'public'
      ? '/recruitments'
      : tab === 'upcoming'
        ? '/sessions'
        : tab === 'history'
          ? '/sessions/history'
          : null;
  if (path === null) return null;
  const selected = new URLSearchParams();
  for (const key of PARAMS[path]) {
    for (const value of params.getAll(key)) selected.append(key, value);
  }
  const query = selected.toString();
  return (query ? `${path}?${query}` : path) as Route;
};

/** 一覧への復帰先だけを許可し、外部URLや未知の条件を拒否する。 */
export const resolveSessionReturnTo = (
  value: string | string[] | undefined,
  fallback: SessionListPath = '/sessions',
): string => {
  if (
    typeof value !== 'string' ||
    !value.startsWith('/') ||
    value.startsWith('//') ||
    value.includes('\\')
  )
    return fallback;
  try {
    const url = new URL(value, 'https://session-return.invalid');
    if (
      url.origin !== 'https://session-return.invalid' ||
      url.hash ||
      !(url.pathname in PARAMS)
    )
      return fallback;
    const path = url.pathname as SessionListPath;
    const allowed: readonly string[] = PARAMS[path];
    if ([...url.searchParams.keys()].some((key) => !allowed.includes(key)))
      return fallback;
    return `${path}${url.search}`;
  } catch {
    return fallback;
  }
};

/** 操作サブページから同一セッション詳細だけに戻す。 */
export const resolveSessionDetailReturnTo = (
  value: string | string[] | undefined,
  id: string,
): Route => {
  if (!/^[0-9A-HJKMNP-TV-Z]{26}$/i.test(id)) return '/sessions';
  const fallback = `/sessions/${id}` as Route;
  if (
    typeof value !== 'string' ||
    !value.startsWith('/') ||
    value.startsWith('//') ||
    value.includes('\\')
  )
    return fallback;
  try {
    const url = new URL(value, 'https://session-return.invalid');
    if (
      url.origin !== 'https://session-return.invalid' ||
      url.hash ||
      ![`/sessions/${id}`, `/recruitments/${id}`].includes(url.pathname) ||
      [...url.searchParams.keys()].some((key) => key !== 'returnTo')
    )
      return fallback;
    const rawReturn = url.searchParams.get('returnTo');
    if (!rawReturn) return url.pathname as Route;
    const list = resolveSessionReturnTo(
      rawReturn,
      url.pathname.startsWith('/recruitments/') ? '/recruitments' : '/sessions',
    );
    return `${url.pathname}?returnTo=${encodeURIComponent(list)}` as Route;
  } catch {
    return fallback;
  }
};

export const sessionSubpageHref = (
  subpage: string,
  id: string,
  pathname: string,
  search: URLSearchParams,
): Route => {
  const detail = resolveSessionDetailReturnTo(
    `${pathname}${search.size ? `?${search}` : ''}`,
    id,
  );
  return `/sessions/${id}/${subpage}?detailReturnTo=${encodeURIComponent(detail)}` as Route;
};
