import { beforeEach, describe, expect, it, vi } from 'vitest';

import { GET } from '../route';

import { Script } from 'node:vm';

const { createClientMock } = vi.hoisted(() => ({
  createClientMock: vi.fn(),
}));

vi.mock('@/lib/supabase/server', () => ({
  createClient: createClientMock,
}));

const getCallbackScript = async (code?: string) => {
  const url = new URL('http://localhost:3000/auth/callback');
  if (code) url.searchParams.set('code', code);
  const response = await GET(new Request(url));
  const html = await response.text();
  const script = /<script>([\s\S]*?)<\/script>/.exec(html)?.[1];
  if (!script) throw new Error('認証コールバックのスクリプトがありません');
  return new Script(script);
};

const createBrowserContext = (name: string, savedReturnTo: string | null) => {
  const postMessage = vi.fn();
  const closeChannel = vi.fn();
  const channelNames: string[] = [];
  class TestBroadcastChannel {
    postMessage = postMessage;
    close = closeChannel;

    constructor(channelName: string) {
      channelNames.push(channelName);
    }
  }
  const browserWindow = {
    name,
    close: vi.fn(),
    location: { replace: vi.fn() },
    sessionStorage: {
      getItem: vi.fn().mockReturnValue(savedReturnTo),
      removeItem: vi.fn(),
    },
  };
  return {
    context: { window: browserWindow, BroadcastChannel: TestBroadcastChannel },
    browserWindow,
    postMessage,
    closeChannel,
    channelNames,
  };
};

describe('認証コールバックHTML', () => {
  beforeEach(() => {
    createClientMock.mockReset();
    createClientMock.mockResolvedValue({
      auth: {
        exchangeCodeForSession: vi.fn().mockResolvedValue({ error: null }),
        getUser: vi.fn().mockResolvedValue({
          data: { user: { id: 'auth-user', user_metadata: {} } },
        }),
      },
      from: vi.fn().mockReturnValue({
        select: vi.fn().mockReturnValue({
          eq: vi.fn().mockReturnValue({
            maybeSingle: vi.fn().mockResolvedValue({
              data: { nickname: 'テスト"</script>\\ユーザー' },
            }),
          }),
        }),
      }),
    });
  });

  it('生成したJavaScript全体を構文エラーなく読み込める', async () => {
    await expect(getCallbackScript()).resolves.toBeInstanceOf(Script);
  });

  it('ポップアップは認証成功を親画面へ通知して閉じる', async () => {
    const browser = createBrowserContext('discord-auth', null);
    const script = await getCallbackScript('test-code');

    script.runInNewContext(browser.context);

    expect(browser.channelNames).toEqual(['auth']);
    expect(browser.postMessage).toHaveBeenCalledWith({
      type: 'success',
      redirectTo: '/home',
      isNewUser: false,
      nickname: 'テスト"</script>\\ユーザー',
    });
    expect(browser.closeChannel).toHaveBeenCalledOnce();
    expect(browser.browserWindow.close).toHaveBeenCalledOnce();
    expect(browser.browserWindow.location.replace).not.toHaveBeenCalled();
  });

  it('通常ウィンドウは保存されたアプリ内URLへ戻る', async () => {
    const returnTo = '/recruitments?systems=coc';
    const browser = createBrowserContext('', returnTo);
    const script = await getCallbackScript('test-code');

    script.runInNewContext(browser.context);

    expect(browser.browserWindow.location.replace).toHaveBeenCalledWith(
      returnTo,
    );
    expect(
      browser.browserWindow.sessionStorage.removeItem,
    ).toHaveBeenCalledWith('scenario-manager:auth-return-to');
    expect(browser.browserWindow.close).not.toHaveBeenCalled();
  });

  it.each([
    '//outside.example',
    '/\\outside.example',
    '/auth/callback',
    'https://outside.example',
  ])('不正な戻り先 %s は使用しない', async (returnTo) => {
    const browser = createBrowserContext('', returnTo);
    const script = await getCallbackScript();

    script.runInNewContext(browser.context);

    expect(browser.browserWindow.location.replace).toHaveBeenCalledWith(
      '/scenarios',
    );
  });
});
