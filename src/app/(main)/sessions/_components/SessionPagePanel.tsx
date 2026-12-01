'use client';

import { useId } from 'react';
import { Plus } from '@phosphor-icons/react/ssr';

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
  actions,
  createAction,
  children,
}: PropsWithChildren<{
  title: string;
  description?: string;
  headingAction?: ReactNode;
  actions?: ReactNode;
  createAction?: { href: Route; label: string; compactLabel: string };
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
            actions || createAction ? (
              <>
                {actions}
                {createAction ? (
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
                ) : null}
              </>
            ) : null
          }
        />
        <div className={styles.page_results}>{children}</div>
      </div>
    </BrowsePanel>
  );
};
