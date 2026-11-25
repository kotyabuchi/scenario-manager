import {
  BookOpen,
  Calendar,
  CalendarBlank,
  House,
  Megaphone,
  Users,
} from '@phosphor-icons/react/ssr';

import type { Icon } from '@phosphor-icons/react';
import type { Route } from 'next';

type MainNavItem = {
  href: Route<string>;
  label: string;
  icon: Icon;
};

/** PC のグローバルナビ（SideMenu）の項目。ヘッダーの現在セクション名もここから引く。 */
export const MAIN_NAV_ITEMS: MainNavItem[] = [
  { href: '/home', label: 'ホーム', icon: House },
  { href: '/scenarios', label: 'シナリオ', icon: BookOpen },
  { href: '/recruitments', label: '募集', icon: Megaphone },
  { href: '/sessions', label: 'セッション', icon: Calendar },
  { href: '/schedules', label: 'スケジュール', icon: CalendarBlank },
  { href: '/users', label: 'ユーザー', icon: Users },
];

/** パスがその項目自身か配下のルートなら現在地とみなす（`/scenarios-archive` は含めない）。 */
export const isNavItemActive = (href: string, pathname: string) =>
  pathname === href || pathname.startsWith(`${href}/`);

export const findCurrentNavItem = (pathname: string) =>
  MAIN_NAV_ITEMS.find((item) => isNavItemActive(item.href, pathname));

export type { MainNavItem };
