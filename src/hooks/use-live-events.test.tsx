import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { act, renderHook } from '@testing-library/react';
import type { ReactNode } from 'react';
import { useLiveEvents } from './use-live-events';

type Handler = (...args: unknown[]) => void;
const handlers: Record<string, Handler> = {};
let anyHandler: Handler | null = null;
const fakeSocket = {
  on: (e: string, h: Handler) => (handlers[e] = h),
  onAny: (h: Handler) => (anyHandler = h),
  removeAllListeners: vi.fn(),
  disconnect: vi.fn(),
};
vi.mock('@/lib/socket', () => ({ connectSocket: vi.fn(() => fakeSocket) }));

describe('useLiveEvents', () => {
  it('tracks connection state and invalidates queries for events', async () => {
    const qc = new QueryClient();
    const spy = vi.spyOn(qc, 'invalidateQueries');
    const wrapper = ({ children }: { children: ReactNode }) => <QueryClientProvider client={qc}>{children}</QueryClientProvider>;
    const { result, unmount } = renderHook(() => useLiveEvents('http://socket.test'), { wrapper });

    expect(result.current).toBe('connecting');
    act(() => handlers.connect!());
    expect(result.current).toBe('connected');

    act(() => anyHandler!('approval:requested', { approvalId: 'a1' }));
    expect(spy).toHaveBeenCalledWith({ queryKey: ['approvals'] });
    expect(spy).toHaveBeenCalledWith({ queryKey: ['dashboard'] });

    act(() => anyHandler!('work_order:sla_at_risk', { id: 'w1' }));
    expect(spy).toHaveBeenCalledWith({ queryKey: ['work-orders'] });
    expect(spy).toHaveBeenCalledWith({ queryKey: ['agent-centre', 'actions'] });

    act(() => handlers.disconnect!());
    expect(result.current).toBe('disconnected');
    unmount();
    expect(fakeSocket.disconnect).toHaveBeenCalled();
  });
});
