import { ArrowLeft } from '@phosphor-icons/react/ssr';
import Link from 'next/link';

import * as styles from './styles';

import { IconButton } from '@/components/elements/icon-button/icon-button';

import type { Route } from 'next';
import type { ReactNode } from 'react';

type PageHeaderProps = {
  backHref: Route<string>;
  backLabel?: string;
  title: string;
  description?: string;
  actions?: ReactNode;
};

export const PageHeader = ({
  backHref,
  backLabel,
  title,
  description,
  actions,
}: PageHeaderProps) => {
  const variant = backLabel || description ? 'stacked' : 'compact';

  return (
    <header className={styles.header({ variant })}>
      <div className={styles.header_left({ variant })}>
        {backLabel ? (
          <Link
            href={backHref}
            className={styles.header_backLink}
            aria-label={`${backLabel}に戻る`}
          >
            <ArrowLeft aria-hidden="true" />
            {backLabel}
          </Link>
        ) : (
          <IconButton
            variant="ghost"
            status="secondary"
            size="sm"
            fontSize="xl"
            asChild
          >
            <Link href={backHref} aria-label="戻る">
              <ArrowLeft />
            </Link>
          </IconButton>
        )}
        <h1 className={styles.header_title({ variant })}>{title}</h1>
        {description ? (
          <p className={styles.header_description}>{description}</p>
        ) : null}
      </div>
      {actions}
    </header>
  );
};
