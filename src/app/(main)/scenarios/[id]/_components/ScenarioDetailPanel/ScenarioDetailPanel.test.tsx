import { act, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { SCENARIO_DETAIL_SECTION_IDS } from '../../sections';
import {
  reviewFixture,
  reviewFixtures,
  scenarioFixture,
  sessionFixtures,
  videoFixture,
} from './fixtures';
import {
  ScenarioDetailPanel,
  type ScenarioDetailPanelProps,
} from './ScenarioDetailPanel';

import { AuthPromptContext } from '@/components/blocks/AuthPrompt/authPromptContext';

const defaultProps: ScenarioDetailPanelProps = {
  scenario: scenarioFixture,
  sessions: [],
  videos: [],
  reviews: [],
  reviewTotalCount: 0,
  isLoggedIn: true,
};

// 通信境界のコールバックだけを制御し、ヘッド・各セクション・UI部品は実物で確認する。
describe('ScenarioDetailPanel', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('単独ページの戻るリンクとシナリオ指定のセッション作成リンクを表示する', () => {
    render(<ScenarioDetailPanel {...defaultProps} variant="page" />);
    expect(
      screen.getByRole('link', { name: 'シナリオ一覧に戻る' }),
    ).toHaveAttribute('href', '/scenarios');
    expect(
      screen.queryByRole('link', { name: '閉じる' }),
    ).not.toBeInTheDocument();
    for (const link of screen.getAllByRole('link', {
      name: /セッションを作成/,
    })) {
      expect(link).toHaveAttribute('href', '/sessions/new?scenarioId=scn_01');
    }
  });

  it('ペインの閉じる・戻るリンクはいずれも一覧を指す', () => {
    render(<ScenarioDetailPanel {...defaultProps} />);
    // CSSのブレークポイントによる出し分けはブラウザ検証で確認する。
    expect(screen.getByRole('link', { name: '閉じる' })).toHaveAttribute(
      'href',
      '/scenarios',
    );
    expect(
      screen.getByRole('link', { name: 'シナリオ一覧に戻る' }),
    ).toHaveAttribute('href', '/scenarios');
  });

  it('未ログイン時はログイン案内を開き、お気に入り更新は実行しない', async () => {
    const onToggleFavorite = vi.fn(async () => {});
    const openAuthPrompt = vi.fn();
    const user = userEvent.setup();
    render(
      <AuthPromptContext value={openAuthPrompt}>
        <ScenarioDetailPanel
          {...defaultProps}
          isLoggedIn={false}
          onToggleFavorite={onToggleFavorite}
        />
      </AuthPromptContext>,
    );
    const button = screen.getByRole('button', { name: 'お気に入り' });
    expect(button).toBeEnabled();
    await user.click(button);
    expect(openAuthPrompt).toHaveBeenCalledWith({
      message: 'お気に入りに追加するにはログインが必要です。',
    });
    expect(onToggleFavorite).not.toHaveBeenCalled();
  });

  it('未ログイン時のセッション作成導線はシナリオ指定を保持して認証案内を開く', async () => {
    const openAuthPrompt = vi.fn();
    const user = userEvent.setup();
    render(
      <AuthPromptContext value={openAuthPrompt}>
        <ScenarioDetailPanel {...defaultProps} isLoggedIn={false} />
      </AuthPromptContext>,
    );

    for (const link of screen.getAllByRole('link', {
      name: /セッションを作成/,
    })) {
      await user.click(link);
    }
    expect(openAuthPrompt).toHaveBeenCalledTimes(2);
    expect(openAuthPrompt).toHaveBeenCalledWith({
      message: 'セッションを作成するにはログインが必要です。',
      returnTo: '/sessions/new?scenarioId=scn_01',
    });
  });

  it('お気に入り処理が未接続の場合はボタンを無効にする', () => {
    render(<ScenarioDetailPanel {...defaultProps} />);
    expect(screen.getByRole('button', { name: 'お気に入り' })).toBeDisabled();
  });

  it.each([
    false,
    true,
  ])('初期お気に入り=%sから即座に表示を切り替え、処理中の重複操作を防ぐ', async (initialFavorite) => {
    const request = Promise.withResolvers<void>();
    const onToggleFavorite = vi.fn(() => request.promise);
    const props = {
      ...defaultProps,
      isFavorite: initialFavorite,
      onToggleFavorite,
    };
    const { rerender } = render(<ScenarioDetailPanel {...props} />);
    const user = userEvent.setup();
    const button = screen.getByRole('button', { name: 'お気に入り' });

    await user.click(button);
    expect(button).toHaveAttribute('aria-pressed', String(!initialFavorite));
    expect(button).toBeDisabled();
    expect(button).toHaveAttribute('aria-busy', 'true');
    await user.click(button);
    expect(onToggleFavorite).toHaveBeenCalledTimes(1);

    await act(async () => {
      // サーバーの再検証で確定値がpropsへ返る契約を再現する。
      rerender(
        <ScenarioDetailPanel {...props} isFavorite={!initialFavorite} />,
      );
      request.resolve();
    });
    await waitFor(() => expect(button).toBeEnabled());
    expect(button).toHaveAttribute('aria-pressed', String(!initialFavorite));
  });

  it.each([
    false,
    true,
  ])('お気に入り=%sで失敗した場合は表示を戻し、再試行できる', async (initialFavorite) => {
    const request = Promise.withResolvers<void>();
    const onToggleFavorite = vi
      .fn<() => Promise<void>>()
      .mockReturnValueOnce(request.promise)
      .mockResolvedValue(undefined);
    render(
      <ScenarioDetailPanel
        {...defaultProps}
        isFavorite={initialFavorite}
        onToggleFavorite={onToggleFavorite}
      />,
    );
    const user = userEvent.setup();
    const button = screen.getByRole('button', { name: 'お気に入り' });
    await user.click(button);
    expect(button).toHaveAttribute('aria-pressed', String(!initialFavorite));

    await act(async () => request.reject(new Error('Network unavailable')));
    expect(await screen.findByRole('alert')).toHaveTextContent(
      'お気に入りの更新に失敗しました。もう一度お試しください。',
    );
    expect(button).toHaveAttribute('aria-pressed', String(initialFavorite));
    expect(button).toBeEnabled();
    await user.click(button);
    await waitFor(() =>
      expect(screen.queryByRole('alert')).not.toBeInTheDocument(),
    );
    expect(onToggleFavorite).toHaveBeenCalledTimes(2);
  });

  it('関連データがない場合は各セクションの空状態を表示する', () => {
    render(<ScenarioDetailPanel {...defaultProps} />);
    const sessions = screen.getByRole('region', { name: '関連セッション' });
    const videos = screen.getByRole('region', { name: 'プレイ動画' });
    expect(sessions).toHaveAttribute(
      'id',
      SCENARIO_DETAIL_SECTION_IDS.sessions,
    );
    expect(videos).toHaveAttribute('id', SCENARIO_DETAIL_SECTION_IDS.videos);
    expect(
      within(sessions).getByRole('heading', {
        level: 2,
        name: '関連セッション',
      }),
    ).toBeInTheDocument();
    expect(
      within(sessions).getByRole('link', { name: 'セッションを作成する' }),
    ).toHaveAttribute('href', '/sessions/new?scenarioId=scn_01');
    expect(
      within(videos).getByRole('heading', { level: 2, name: 'プレイ動画' }),
    ).toBeInTheDocument();
    expect(
      within(videos).getByText('まだプレイ動画がありません'),
    ).toBeInTheDocument();
    const reviews = screen.getByRole('region', { name: 'レビュー' });
    const reviewHeading = within(reviews).getByRole('heading', {
      level: 2,
      name: 'レビュー',
    });
    expect(reviews).toHaveAttribute('id', SCENARIO_DETAIL_SECTION_IDS.comments);
    expect(reviews).toHaveAttribute('aria-labelledby', reviewHeading.id);
    expect(
      within(reviews).getByText(
        'まだレビューがありません。プレイしたら感想を書いてみましょう！',
      ),
    ).toBeInTheDocument();
    expect(
      screen.queryByRole('button', { name: '動画を登録する' }),
    ).not.toBeInTheDocument();
    expect(
      screen.queryByRole('button', { name: 'レビューを書く' }),
    ).not.toBeInTheDocument();
  });

  it('関連セッションの各行をリンクにし、日程未定と過去の日程を表示する', () => {
    render(
      <ScenarioDetailPanel
        {...defaultProps}
        sessions={[
          {
            gameSessionId: 'session_01',
            sessionName: '週末の探索会',
            sessionPhase: 'RECRUITING',
            keeper: null,
            participantCount: 0,
            maxParticipantCount: null,
            schedule: null,
          },
          ...sessionFixtures.filter(
            ({ sessionPhase }) => sessionPhase === 'COMPLETED',
          ),
        ]}
      />,
    );
    const sessions = within(
      screen.getByRole('region', { name: '関連セッション' }),
    );
    const unscheduled = sessions.getByRole('link', { name: /週末の探索会/ });
    expect(unscheduled).toHaveAttribute('href', '/sessions/session_01');
    expect(within(unscheduled).getByText('未定')).toBeInTheDocument();
    expect(within(unscheduled).getByText('0人参加')).toBeInTheDocument();
    expect(unscheduled).not.toHaveTextContent('GM:');
    const past = sessions.getByRole('link', { name: /週末しっとり卓/ });
    expect(past).toHaveAttribute('href', '/sessions/gs_02');
    expect(
      within(past).getByText('GM: もふもふ ・ 4人参加'),
    ).toBeInTheDocument();
    expect(sessions.getAllByRole('link')).toEqual([unscheduled, past]);
  });

  it('自分のレビューには操作を出さず、他の人のレビューは投稿者名つきの操作で非表示にできる', async () => {
    const user = userEvent.setup();
    const { rerender } = render(
      <ScenarioDetailPanel
        {...defaultProps}
        currentUserId="u1"
        reviews={[reviewFixture]}
        reviewTotalCount={1}
      />,
    );
    // 編集の画面はまだ無いので、押しても何も起きない「編集」は出さない
    expect(
      screen.queryByRole('button', { name: /編集/ }),
    ).not.toBeInTheDocument();
    expect(
      screen.queryByRole('button', { name: /非表示/ }),
    ).not.toBeInTheDocument();
    rerender(
      <ScenarioDetailPanel
        {...defaultProps}
        currentUserId="u2"
        reviews={[reviewFixture]}
        reviewTotalCount={1}
      />,
    );
    await user.click(
      screen.getByRole('button', { name: 'はるかさんのレビューを非表示' }),
    );
    expect(
      screen.queryByText('探索と会話を楽しめました。'),
    ).not.toBeInTheDocument();

    await user.click(
      screen.getByRole('checkbox', { name: '非表示コメントを表示' }),
    );
    expect(screen.getByText('このコメントは非表示中です')).toBeInTheDocument();
    await user.click(
      screen.getByRole('button', { name: 'はるかさんのレビューを再表示' }),
    );
    expect(screen.getByText('探索と会話を楽しめました。')).toBeInTheDocument();
  });

  it('レビューを評価の低い順に並べ替えられる', async () => {
    const user = userEvent.setup();
    render(
      <ScenarioDetailPanel
        {...defaultProps}
        reviews={reviewFixtures}
        reviewTotalCount={reviewFixtures.length}
      />,
    );
    const reviews = within(screen.getByRole('region', { name: 'レビュー' }));
    expect(
      reviews.getAllByRole('link').map((link) => link.textContent),
    ).toEqual(['レン', 'もふもふ']);

    await user.click(
      reviews.getByRole('combobox', { name: 'コメントの並び順' }),
    );
    await user.click(await screen.findByRole('option', { name: '低評価順' }));
    expect(
      reviews.getAllByRole('link').map((link) => link.textContent),
    ).toEqual(['もふもふ', 'レン']);
  });

  it('ネタバレでない動画は最初から開ける', () => {
    render(
      <ScenarioDetailPanel
        {...defaultProps}
        videos={[{ ...videoFixture, spoiler: false }]}
      />,
    );
    expect(
      screen.getByRole('link', {
        name: 'YouTube動画を開く（はるかの投稿、1件目）',
      }),
    ).toHaveAttribute('href', videoFixture.videoUrl);
    expect(
      screen.queryByRole('checkbox', { name: 'ネタバレ表示' }),
    ).not.toBeInTheDocument();
  });

  it('プレイ済みでは投稿導線を表示し、ネタバレ本文は操作するまで隠す', async () => {
    const user = userEvent.setup();
    render(
      <ScenarioDetailPanel
        {...defaultProps}
        isPlayed
        reviews={[reviewFixture]}
        reviewTotalCount={1}
      />,
    );
    expect(
      screen.getByRole('button', { name: '動画を登録する' }),
    ).toBeInTheDocument();
    expect(screen.getByText('探索と会話を楽しめました。')).toBeInTheDocument();
    expect(
      screen.queryByText('失踪事件の真相に驚きました。'),
    ).not.toBeInTheDocument();
    await user.click(
      screen.getByRole('button', { name: 'ネタバレを表示する' }),
    );
    expect(
      screen.getByText('失踪事件の真相に驚きました。'),
    ).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'ネタバレを非表示' }));
    expect(
      screen.queryByText('失踪事件の真相に驚きました。'),
    ).not.toBeInTheDocument();
  });

  it('ネタバレ動画のサムネイルを個別に表示し、一括スイッチで隠せる', async () => {
    const user = userEvent.setup();
    render(<ScenarioDetailPanel {...defaultProps} videos={[videoFixture]} />);
    const thumbnailLabel = 'YouTube動画を開く（はるかの投稿、1件目）';
    expect(
      screen.queryByRole('link', { name: thumbnailLabel }),
    ).not.toBeInTheDocument();
    const toggle = screen.getByRole('checkbox', { name: 'ネタバレ表示' });
    expect(toggle).not.toBeChecked();
    await user.click(
      screen.getByRole('button', {
        name: 'ネタバレ表示（はるかの投稿、1件目）',
      }),
    );
    expect(screen.getByRole('link', { name: thumbnailLabel })).toHaveAttribute(
      'href',
      videoFixture.videoUrl,
    );
    expect(toggle).toBeChecked();
    await user.click(toggle);
    expect(
      screen.queryByRole('link', { name: thumbnailLabel }),
    ).not.toBeInTheDocument();
  });

  it('概要未登録の場合は空の概要見出しを表示しない', () => {
    render(
      <ScenarioDetailPanel
        {...defaultProps}
        scenario={{ ...scenarioFixture, description: null }}
      />,
    );
    expect(
      screen.queryByRole('heading', { name: 'シナリオ概要' }),
    ).not.toBeInTheDocument();
  });
});
