/** 取り込み失敗や件数不足を、成功メッセージだけで見逃さない。 */
export const assertTokenImport = (report, expected) => {
  if (
    !Array.isArray(report.skipped) ||
    !Array.isArray(report.issues) ||
    report.skipped.length > 0 ||
    report.issues.length > 0 ||
    report.added + report.updated !== expected
  ) {
    throw new Error(
      `OpenPencilのトークン取り込みが不完全です。期待件数: ${expected}`,
    );
  }
};

/** 小数名を階層と混同せず、元の名前は契約で追跡する。 */
export const portableTokenPath = (path) =>
  path.map((part) => String(part).replaceAll('.', '_'));
