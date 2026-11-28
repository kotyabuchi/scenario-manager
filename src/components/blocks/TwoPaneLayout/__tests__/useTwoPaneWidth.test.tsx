// @vitest-environment jsdom

import { act, cleanup, renderHook } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { useTwoPaneWidth } from '../useTwoPaneWidth';

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

describe('useTwoPaneWidth', () => {
  it('測定前は null で、1072px を境に切り替わる', () => {
    const observe = vi.fn();
    const disconnect = vi.fn();
    const callbacks: ((entries: ResizeObserverEntry[]) => void)[] = [];
    vi.stubGlobal(
      'ResizeObserver',
      class {
        constructor(callback: (entries: ResizeObserverEntry[]) => void) {
          callbacks.push(callback);
        }

        observe = observe;
        disconnect = disconnect;
      },
    );
    const shell = document.createElement('div');
    const shellRef = { current: shell };
    const resize = (width: number) => {
      act(() => {
        callbacks[0]?.([
          {
            target: shell,
            contentRect: new DOMRect(0, 0, width, 100),
            borderBoxSize: [],
            contentBoxSize: [],
            devicePixelContentBoxSize: [],
          },
        ]);
      });
    };

    const { result, unmount } = renderHook(() =>
      useTwoPaneWidth(shellRef, 1072),
    );

    expect(observe).toHaveBeenCalledWith(shell);
    expect(result.current).toBeNull();
    resize(1071.9);
    expect(result.current).toBe(false);
    resize(1072);
    expect(result.current).toBe(true);
    resize(1071);
    expect(result.current).toBe(false);
    unmount();
    expect(disconnect).toHaveBeenCalledOnce();
  });
});
