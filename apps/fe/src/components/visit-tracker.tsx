'use client';

import { useEffect } from 'react';
import { reportVisit } from '@/lib/api';

const VISITOR_ID_KEY = 'lemon_visitor_id';

function ensureVisitorId() {
  const existing = localStorage.getItem(VISITOR_ID_KEY);
  if (existing && existing.trim()) return existing;
  const generated =
    typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
      ? crypto.randomUUID()
      : `v-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
  localStorage.setItem(VISITOR_ID_KEY, generated);
  return generated;
}

export default function VisitTracker() {
  useEffect(() => {
    const visitorId = ensureVisitorId();
    reportVisit(visitorId, window.location.pathname).catch(() => {
      // 忽略上报失败，避免影响页面主流程
    });
  }, []);

  return null;
}

