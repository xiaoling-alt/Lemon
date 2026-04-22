'use client';

import { useEffect, useRef } from 'react';
import { io, type Socket } from 'socket.io-client';
import { getToken } from '@/lib/auth-storage';

type RealtimeEvent = {
  type: string;
  ts: number;
  payload?: Record<string, unknown>;
};

function resolveWsBaseUrl(): string {
  const fromEnv = process.env.NEXT_PUBLIC_API_BASE_URL?.trim();
  if (fromEnv) {
    return fromEnv.replace(/\/api\/v1\/?$/, '').replace(/\/$/, '');
  }
  if (typeof window !== 'undefined') {
    return window.location.origin;
  }
  return 'http://127.0.0.1:3000';
}

export default function RealtimeBridge() {
  const socketRef = useRef<Socket | null>(null);

  useEffect(() => {
    const token = getToken();
    if (!token) return;

    const socket = io(`${resolveWsBaseUrl()}/realtime`, {
      transports: ['websocket'],
      auth: { token },
    });
    socketRef.current = socket;

    socket.on('event', (evt: RealtimeEvent) => {
      // 统一在浏览器内广播，让各页面按需刷新
      window.dispatchEvent(new CustomEvent('lemon-realtime', { detail: evt }));

      // 用户资料变更：同步触发原有事件（如昵称）
      if (evt?.type === 'profile.updated') {
        window.dispatchEvent(new Event('lemon-user-updated'));
      }
    });

    return () => {
      socket.disconnect();
      socketRef.current = null;
    };
  }, []);

  return null;
}

