import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { PageHeader } from './PageHeader';
import * as styles from './styles';

describe('PageHeader', () => {
  const backHref = '/sessions';
  const title = 'スケジュールの提出';
  const description = '参加できる時間を出すと、GMが日程を決めやすくなります';

  it('既定の構成は戻るアイコンと見出しを横並びのスタイルで表示する', () => {
    render(
      <PageHeader
        backHref={backHref}
        title={title}
        actions={<button type="button">編集</button>}
      />,
    );

    const header = screen.getByRole('banner');
    const backLink = screen.getByRole('link', { name: '戻る' });
    const heading = screen.getByRole('heading', { level: 1, name: title });

    expect(header).toHaveClass(styles.header({ variant: 'compact' }));
    expect(backLink).toHaveAttribute('href', backHref);
    expect(backLink).toHaveTextContent(/^$/);
    expect(backLink.nextElementSibling).toBe(heading);
    expect(heading.parentElement).toHaveClass(
      styles.header_left({ variant: 'compact' }),
    );
    expect(heading.nextElementSibling).toBeNull();
    expect(screen.getByRole('button', { name: '編集' })).toBeInTheDocument();
  });

  it('セッション名のリンクを見出しの前に置き、戻る操作として読み上げる', () => {
    render(
      <PageHeader backHref={backHref} backLabel="深海卓 第2回" title={title} />,
    );

    const backLink = screen.getByRole('link', {
      name: '深海卓 第2回に戻る',
    });
    const heading = screen.getByRole('heading', { level: 1, name: title });
    expect(backLink).toHaveAttribute('href', backHref);
    expect(backLink).toHaveTextContent(/^深海卓 第2回$/);
    expect(backLink.nextElementSibling).toBe(heading);
    expect(heading.nextElementSibling).toBeNull();
  });

  it.each([
    { name: '戻る', props: {} },
    { name: '深海卓 第2回に戻る', props: { backLabel: '深海卓 第2回' } },
  ])('戻るリンクが「$name」の場合も補足を見出しの下に表示する', ({
    name,
    props,
  }) => {
    render(
      <PageHeader
        backHref={backHref}
        title={title}
        description={description}
        {...props}
      />,
    );

    expect(screen.getByRole('link', { name })).toHaveAttribute(
      'href',
      backHref,
    );
    const heading = screen.getByRole('heading', { level: 1, name: title });
    expect(heading.nextElementSibling).toBe(screen.getByText(description));
  });
});
