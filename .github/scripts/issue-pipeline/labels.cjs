// issue 自動対応パイプラインのラベル定義（単一ソース）
// ラベル作成スクリプトと各ワークフローの両方から参照する。
const LABELS = {
  DRAFT: '起票',
  INVESTIGATING: '調査中',
  INVESTIGATED: '調査済み',
  APPROVED: '承認済み',
  WORKING: '作業中',
  REVIEWING: 'レビュー中',
  DONE: '完了',
  NEEDS_INFO: '要確認',
};

// パイプラインの状態ラベル（1つの issue に同時に付くのは1つだけ）
const STATE_LABELS = Object.values(LABELS);

// 優先度ラベル（上ほど先に処理する）
const PRIORITY_ORDER = ['priority:high', 'priority:mid', 'priority:low'];

// Claude の調査レポートなど、ワークフローが投稿するコメントの目印
const REPORT_MARKER = '<!-- issue-pipeline:report -->';

module.exports = { LABELS, STATE_LABELS, PRIORITY_ORDER, REPORT_MARKER };
