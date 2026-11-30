import { NextRequest } from 'next/server';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { GET } from '../route';

const { createClientMock, searchFeedbacksMock } = vi.hoisted(() => ({
  createClientMock: vi.fn(),
  searchFeedbacksMock: vi.fn(),
}));

vi.mock('@/lib/supabase/server', () => ({ createClient: createClientMock }));
vi.mock('@/app/(main)/feedback/adapter', () => ({
  searchFeedbacks: searchFeedbacksMock,
}));

describe('GET /api/feedback/search', () => {
  beforeEach(() => {
    vi.resetAllMocks();
  });

  it.each([
    { description: 'ユーザー行がある場合', user: { user_id: 'app-user-id' } },
    { description: 'ユーザー行がない場合', user: null },
  ])('$descriptionに検索結果とuserIdを返す', async ({ user }) => {
    const userQuery = {
      select: vi.fn().mockReturnThis(),
      eq: vi.fn().mockReturnThis(),
      maybeSingle: vi.fn().mockResolvedValue({ data: user }),
    };
    createClientMock.mockResolvedValue({
      auth: {
        getUser: vi.fn().mockResolvedValue({
          data: { user: { id: 'auth-user-id' } },
        }),
      },
      from: vi.fn().mockReturnValue(userQuery),
    });
    searchFeedbacksMock.mockResolvedValue({
      success: true,
      data: { feedbacks: [], totalCount: 0 },
    });

    const response = await GET(
      new NextRequest('http://localhost/api/feedback/search'),
    );

    expect(userQuery.eq).toHaveBeenCalledWith('auth_user_id', 'auth-user-id');
    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({
      feedbacks: [],
      totalCount: 0,
      userId: user?.user_id ?? null,
    });
  });
});
