import type { CommentWithUser, FeedbackDetail } from '../interface';

// ── 共通ベースデータ ─────────────────────────

const baseUser = {
  userId: 'user-1',
  nickname: 'たろう',
  image: 'https://api.dicebear.com/7.x/avataaars/svg?seed=taro',
};

const baseFeedback = {
  adminNote: null,
  browserInfo: null,
  pageUrl: null,
  priority: null,
  resolvedAt: null,
  screenshotUrl: null,
  mergedIntoId: null,
  updatedAt: '2026-01-15T10:00:00Z',
} as const;

// ── CommentWithUser モック ───────────────────

export const mockComments: CommentWithUser[] = [
  {
    commentId: 'comment-1',
    content:
      'この機能、ぜひ実装してほしいです！夜にシナリオを読むことが多いので、ダークモードがあると助かります。',
    feedbackId: '01JFEEDBACK0001',
    userId: 'user-2',
    isOfficial: false,
    createdAt: '2026-01-11T10:00:00Z',
    updatedAt: '2026-01-11T10:00:00Z',
    user: {
      userId: 'user-2',
      nickname: 'はなこ',
      image: 'https://api.dicebear.com/7.x/avataaars/svg?seed=hanako',
    },
  },
  {
    commentId: 'comment-2',
    content:
      'ご要望ありがとうございます！ダークモードは次のメジャーアップデートで対応予定です。具体的なスケジュールが決まり次第、こちらでお知らせします。',
    feedbackId: '01JFEEDBACK0001',
    userId: 'user-admin',
    isOfficial: true,
    createdAt: '2026-01-12T09:00:00Z',
    updatedAt: '2026-01-12T09:00:00Z',
    user: {
      userId: 'user-admin',
      nickname: '管理者',
      image: null,
    },
  },
  {
    commentId: 'comment-3',
    content: '賛成です！システム設定に連動するオプションもあると嬉しいですね。',
    feedbackId: '01JFEEDBACK0001',
    userId: 'user-3',
    isOfficial: false,
    createdAt: '2026-01-13T15:30:00Z',
    updatedAt: '2026-01-13T15:30:00Z',
    user: {
      userId: 'user-3',
      nickname: 'じろう',
      image: null,
    },
  },
];

// ── FeedbackDetail モック ────────────────────

export const mockFeedbackDetail: FeedbackDetail = {
  ...baseFeedback,
  feedbackId: '01JFEEDBACK0001',
  title: 'ダークモードに対応してほしい',
  description:
    '夜間に使用する際、画面が明るすぎて目が疲れます。ダークモードがあると嬉しいです。\n\n設定画面からトグルで切り替えられると理想的です。また、OSのダークモード設定に連動するオプションもあると便利だと思います。\n\n参考: 他のTRPGツールではすでに対応しているものが多いです。',
  category: 'FEATURE',
  status: 'PLANNED',
  voteCount: 42,
  commentCount: 3,
  userId: 'user-1',
  createdAt: '2026-01-10T09:00:00Z',
  hasVoted: true,
  mergedFeedbacks: [
    {
      feedbackId: '01JFEEDBACK0006',
      title: 'ナイトモード対応のお願い',
      status: 'DUPLICATE',
      createdAt: '2026-01-14T12:00:00Z',
    },
    {
      feedbackId: '01JFEEDBACK0009',
      title: '夜間に使える暗いテーマがほしい',
      status: 'DUPLICATE',
      createdAt: '2026-01-17T12:00:00Z',
    },
  ],
  user: baseUser,
  comments: mockComments,
};

/** ステータスが DUPLICATE + マージ先ありの詳細 */
export const mockMergedFeedbackDetail: FeedbackDetail = {
  ...baseFeedback,
  feedbackId: '01JFEEDBACK0006',
  title: 'ナイトモード対応のお願い',
  description: 'ダークテーマがほしいです。',
  category: 'FEATURE',
  status: 'DUPLICATE',
  voteCount: 3,
  commentCount: 0,
  userId: 'user-5',
  createdAt: '2026-01-14T12:00:00Z',
  hasVoted: false,
  mergedFeedbacks: [],
  mergedIntoId: '01JFEEDBACK0001',
  user: {
    userId: 'user-5',
    nickname: 'ゆうき',
    image: 'https://api.dicebear.com/7.x/avataaars/svg?seed=yuki',
  },
  comments: [],
};
