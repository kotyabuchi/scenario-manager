import type {
  GameScheduleTimeBlockRow,
  GameSessionRow,
  ScenarioRow,
  ScenarioSystemRow,
  SessionLinkRow,
  SessionParticipantRow,
  UserRow,
} from '@/db/helpers';
import type { Database } from '@/db/types';
import type { PublicSearchPhase } from './publicSearchPhases';

// 基本型
type GameSession = GameSessionRow;
type GameScheduleTimeBlock = GameScheduleTimeBlockRow;
type Scenario = ScenarioRow;
type ScenarioSystem = ScenarioSystemRow;
type SessionParticipant = SessionParticipantRow;
type User = UserRow;
type SessionLink = SessionLinkRow;

type NextUpcomingSession = Pick<
  GameSession,
  'gameSessionId' | 'sessionName'
> & {
  /** JST の ISO 日時。開催時刻が無い場合は YYYY-MM-DD。 */
  startsAt: string;
  /** リクエスト時点の日本時間の日付（YYYY-MM-DD）。 */
  today: string;
};

// 参加者（ユーザー情報付き）
type ParticipantWithUser = SessionParticipant & {
  user: User;
};

// タイムラインイベント。date は出来事が発生した日時。
type TimelineEvent = {
  type: 'created' | 'applied' | 'approved' | 'date_confirmed' | 'completed';
  date: string;
  actor?: Pick<User, 'userId' | 'userName'>;
  description: string;
};

// セッション詳細ページ用の統合型
type SessionDetail = GameSession & {
  scenario:
    | (Scenario & {
        system: ScenarioSystem;
      })
    | null;
  scheduleTimeBlocks: GameScheduleTimeBlock[];
  participants: ParticipantWithUser[];
  links: SessionLink[];
  keeper: Pick<User, 'userId' | 'userName'> | null;
  creator: Pick<User, 'userId' | 'userName'>;
};

// セッション（リレーション込み）
// クライアントへ渡せる詳細列。管理者のみメモを追加する。
type SessionDetailView = Pick<
  GameSession,
  | 'gameSessionId'
  | 'sessionName'
  | 'sessionPhase'
  | 'schedulePhase'
  | 'scheduleDate'
  | 'sessionDescription'
  | 'isBeginnerFriendly'
  | 'visibility'
  | 'maxParticipantCount'
  | 'remainingSeatCount'
  | 'tools'
  | 'createdAt'
  | 'updatedAt'
> & {
  sessionMemo?: GameSession['sessionMemo'];
  scenario:
    | (Pick<Scenario, 'scenarioId' | 'name' | 'minPlaytime' | 'maxPlaytime'> & {
        system: Pick<ScenarioSystem, 'name'> | null;
      })
    | null;
  scheduleTimeBlocks: Pick<GameScheduleTimeBlock, 'startAt' | 'endAt'>[];
  participants: SessionParticipantView[];
  links: SessionLink[];
  keeper: Pick<User, 'userId' | 'userName'> | null;
  creator: Pick<User, 'userId' | 'userName'>;
};

type SessionParticipantView = Pick<
  SessionParticipant,
  'userId' | 'participantType' | 'participantStatus' | 'characterSheetUrl'
> & {
  hasCharacterSheet?: boolean;
  user: Pick<User, 'userId' | 'userName' | 'nickname' | 'image'>;
};

// 自分のセッション（役割付き）
type MySessionWithRole = Pick<
  GameSession,
  | 'gameSessionId'
  | 'sessionName'
  | 'sessionPhase'
  | 'schedulePhase'
  | 'scheduleDate'
  | 'scenarioId'
  | 'createdAt'
  | 'maxParticipantCount'
> & {
  scenario:
    | (Pick<Scenario, 'name' | 'minPlaytime' | 'maxPlaytime'> & {
        system: Pick<ScenarioSystem, 'name'> | null;
      })
    | null;
  scheduleTimeBlocks: Pick<GameScheduleTimeBlock, 'startAt' | 'endAt'>[];
  confirmedCount: number;
  myRole: SessionParticipant['participantType'] | null;
  isHost: boolean;
  isOrganizer: boolean;
  myParticipantStatus: SessionParticipant['participantStatus'] | null;
  isReviewed?: boolean;
  hasVideo?: boolean;
};

type UpcomingSession = MySessionWithRole & {
  pendingApplicationCount: number;
  hasAvailabilitySubmission: boolean;
  actionLabel: '詳細を見る' | '申請を確認' | 'スケジュールを提出' | '承認待ち';
};

// 公開セッション（ネタバレ保護）
type PublicSession = {
  gameSessionId: string;
  sessionName: string;
  sessionDescription: string;
  isBeginnerFriendly: boolean;
  sessionPhase: string;
  scenarioId: string;
  scenarioName: string;
  systemName: string;
  scheduleDate: string | null;
  scheduleTimeBlocks?: Pick<GameScheduleTimeBlock, 'startAt' | 'endAt'>[];
  schedulePhase: string | null;
  keeperName: string | null;
  keeperUserId: string | null;
  participantCount: number;
  maxPlayer: number | null;
  remainingSeatCount: number | null;
  minPlaytime: number | null;
  maxPlaytime: number | null;
  createdAt: string;
};

// タブの種類
type TabType = 'upcoming' | 'history' | 'public';

// 表示形式
type ViewType = 'list' | 'calendar';

// ソートオプション（公開卓）
type PublicSortOption = 'date_asc' | 'created_desc' | 'seats_desc';

// ソートオプション（参加予定）
type UpcomingSortOption = 'date_asc' | 'created_desc';

// ソートオプション（履歴）
type HistorySortOption = 'date_desc' | 'date_asc';

// 役割フィルタ（複数選択）
type RoleFilterValue = 'keeper' | 'player' | 'spectator';

// ステータスフィルタ（複数選択）
type StatusFilterValue = 'completed' | 'cancelled';

// セッションフェーズ（Supabase生成型から導出: SSoT）
type SessionPhase = Database['public']['Enums']['session_phase'];

// 公開卓検索パラメータ
type PublicSearchParams = {
  keeperId?: string;
  systemIds?: string[];
  phases?: PublicSearchPhase[];
  dateFrom?: Date;
  dateTo?: Date;
  scenarioName?: string;
};

// 検索結果
type SearchResult<T> = {
  sessions: T[];
  totalCount: number;
};

/** 日程未確定のページでは、同じ範囲に含まれる募集中の総数も返す。 */
type UpcomingSessionPage = SearchResult<UpcomingSession> & {
  recruitingCount?: number;
};

// 公開卓検索結果
type PublicSearchResult = SearchResult<PublicSession>;

// カレンダー用データ
type CalendarSession = {
  gameSessionId: string;
  sessionName: string;
  sessionPhase: string;
  scenarioName: string;
  scheduleDate: string | null;
  myRole: 'KEEPER' | 'PLAYER' | 'SPECTATOR' | null;
  isHost?: boolean;
};

type CalendarData = {
  sessions: CalendarSession[];
  unscheduledSessions: CalendarSession[];
};

export type {
  GameSession,
  GameScheduleTimeBlock,
  Scenario,
  ScenarioSystem,
  SessionParticipant,
  User,
  SessionLink,
  ParticipantWithUser,
  TimelineEvent,
  SessionDetail,
  SessionDetailView,
  SessionParticipantView,
  MySessionWithRole,
  NextUpcomingSession,
  UpcomingSession,
  UpcomingSessionPage,
  PublicSession,
  TabType,
  ViewType,
  PublicSortOption,
  UpcomingSortOption,
  HistorySortOption,
  RoleFilterValue,
  StatusFilterValue,
  SessionPhase,
  PublicSearchParams,
  SearchResult,
  PublicSearchResult,
  CalendarSession,
  CalendarData,
};

/** ユーザーのセッションにおける役割 */
export type UserRole = 'manager' | 'participant' | 'guest';
