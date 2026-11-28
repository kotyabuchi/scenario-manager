'use client';

import * as styles from './styles';

import { useTwoPaneState } from '@/components/blocks/TwoPaneLayout';

/** 詳細の隣に表示する一覧の見出しを h2 にする。 */
export const SessionListTitle = ({ title }: { title: string }) => {
  const { isDetailOpen } = useTwoPaneState();
  const Heading = isDetailOpen ? 'h2' : 'h1';
  return <Heading className={styles.page_title}>{title}</Heading>;
};
