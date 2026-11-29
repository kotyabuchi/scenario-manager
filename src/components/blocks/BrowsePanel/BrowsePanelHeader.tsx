import * as styles from './styles';

import type { ReactNode, Ref } from 'react';

type BrowsePanelHeaderProps = {
  id?: string;
  level?: 'h1' | 'h2';
  headingRef?: Ref<HTMLHeadingElement>;
  tabIndex?: -1;
  title: ReactNode;
  layout?: 'filter' | 'list' | 'compact' | 'detail';
  titleAddon?: ReactNode;
  actions?: ReactNode;
  description?: string;
};

/** パネルの見出しと、件数・操作・説明を表示する。 */
export const BrowsePanelHeader = ({
  id,
  level: Heading = 'h2',
  headingRef,
  tabIndex,
  title,
  layout = 'filter',
  titleAddon,
  actions,
  description,
}: BrowsePanelHeaderProps) => {
  const rowClassName = styles.headingRow({ layout });
  const heading = (
    <>
      <Heading
        id={id}
        ref={headingRef}
        tabIndex={headingRef ? -1 : tabIndex}
        className={styles.heading({ layout })}
      >
        {title}
      </Heading>
      {titleAddon}
    </>
  );

  return (
    <header className={rowClassName}>
      {description ? (
        <div className={styles.headingWithDescription}>
          <div className={rowClassName}>{heading}</div>
          <p className={styles.description}>{description}</p>
        </div>
      ) : (
        heading
      )}
      {actions ? <div className={styles.actionSpacer} /> : null}
      {actions}
    </header>
  );
};
