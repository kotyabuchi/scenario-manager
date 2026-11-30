'use client';

import { useId } from 'react';
import { ArrowRight, Plus } from '@phosphor-icons/react/ssr';
import Link from 'next/link';

import * as styles from './SessionPagePanel/styles';

import {
  BrowsePanel,
  BrowsePanelHeader,
} from '@/components/blocks/BrowsePanel';
import { useTwoPaneState } from '@/components/blocks/TwoPaneLayout';
import { LinkButton } from '@/components/elements/link-button';

import type { Route } from 'next';
import type { PropsWithChildren, ReactNode } from 'react';

/** セッション・募集・履歴で共通のページ見出しとコンテンツ面。 */
export const SessionPagePanel = ({
  title,
  description,
  headingAction,
  createAction,
  link,
  children,
}: PropsWithChildren<{
  title: string;
  description?: string;
  headingAction?: ReactNode;
  createAction?: { href: Route; label: string; compactLabel: string };
  link?: { href: Route; label: string };
}>) => {
  const titleId = useId();
  const { isDetailOpen } = useTwoPaneState();

  return (
    <BrowsePanel layout="list" aria-labelledby={titleId}>
      <div className={styles.page_content}>
        <BrowsePanelHeader
          id={titleId}
          layout="list"
          level={isDetailOpen ? 'h2' : 'h1'}
          title={title}
          titleAddon={headingAction}
          {...(description ? { description } : {})}
          actions={
            createAction ? (
              <LinkButton
                href={createAction.href}
                className={styles.page_create}
                aria-label={createAction.label}
              >
                <Plus size={18} aria-hidden="true" />
                <span className={styles.page_createLabel}>
                  {createAction.label}
                </span>
                <span className={styles.page_compactLabel}>
                  {createAction.compactLabel}
                </span>
              </LinkButton>
            ) : null
          }
        />
        <div className={styles.page_results}>
          {link ? (
            <div className={styles.page_history}>
              <Link href={link.href} className={styles.page_historyLink}>
                {link.label}
                <ArrowRight size={16} aria-hidden="true" />
              </Link>
            </div>
          ) : null}
          {children}
        </div>
      </div>
    </BrowsePanel>
  );
};
