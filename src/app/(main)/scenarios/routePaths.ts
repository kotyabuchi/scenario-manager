export const SCENARIO_LIST_PATH = '/scenarios';

/** シナリオ詳細のパス。リンク先の判定と、選択中のシナリオ ID の取り出しに使う */
export const SCENARIO_DETAIL_PATH = /^\/scenarios\/([0-9A-HJKMNP-TV-Z]{26})$/i;

/**
 * 2ペインのレイアウトの中で、詳細ルートを表示しているか。
 * レイアウトの中は一覧と詳細だけなので、一覧のパスでなければ詳細とみなす。
 * ID の形式が正しくない URL でも詳細ペインを開き、その中の 404 を見せる。
 */
export const isScenarioDetailRoute = (pathname: string) =>
  pathname !== SCENARIO_LIST_PATH;
