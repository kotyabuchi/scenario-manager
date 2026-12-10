import { z } from 'zod';

import { gitShaSchema } from './gitObjects';

const approvalSchema = z.strictObject({
  base: gitShaSchema,
  head: gitShaSchema,
  pendingDigest: z.string().regex(/^[a-f0-9]{64}$/u),
});

/** 承認の形式不正と固定入力との不一致を同じ失敗として扱う。 */
export class SurfaceRebaselineApprovalError extends Error {
  constructor() {
    super('UI保留一覧の作り直し承認とbase/head/pendingDigestが一致しません。');
    this.name = 'SurfaceRebaselineApprovalError';
  }
}

/** 外部承認を固定した比較元・HEAD・保存済み保留一覧に照合する。 */
export const verifySurfaceRebaselineApproval = (
  expected: z.infer<typeof approvalSchema>,
  raw: string,
) => {
  let value: unknown;
  try {
    value = JSON.parse(raw);
  } catch {
    throw new SurfaceRebaselineApprovalError();
  }
  const approved = approvalSchema.safeParse(value);
  if (
    !approved.success ||
    approved.data.base !== expected.base ||
    approved.data.head !== expected.head ||
    approved.data.pendingDigest !== expected.pendingDigest
  )
    throw new SurfaceRebaselineApprovalError();
};
