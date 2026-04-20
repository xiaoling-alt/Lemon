'use client';

import Link from 'next/link';
import { useEffect, useMemo, useState } from 'react';
import { clearAuth, getUser } from '@/lib/auth-storage';
import { selectCartItemCount, useCartStore } from '@/stores/cart';

type SimpleUser = {
  nickname?: string;
  phone?: string;
};

export default function AuthNav() {
  const [user, setUser] = useState<SimpleUser | null>(null);
  const itemCount = useCartStore(selectCartItemCount);
  const loadCart = useCartStore((s) => s.loadCart);

  useEffect(() => {
    function refreshUser() {
      const current = getUser() as SimpleUser | null;
      setUser(current);
      if (current) {
        void loadCart();
      }
    }
    refreshUser();
    window.addEventListener('storage', refreshUser);
    window.addEventListener('lemon-user-updated', refreshUser);
    return () => {
      window.removeEventListener('storage', refreshUser);
      window.removeEventListener('lemon-user-updated', refreshUser);
    };
  }, [loadCart]);

  const displayName = useMemo(() => {
    if (!user) return '';
    if (user.nickname && user.nickname.trim()) return user.nickname;
    if (user.phone && user.phone.length >= 4) return `用户${user.phone.slice(-4)}`;
    return '用户';
  }, [user]);

  function handleLogout() {
    clearAuth();
    setUser(null);
    useCartStore.getState().resetCart();
    window.location.href = '/login';
  }

  if (user) {
    return (
      <div className="flex items-center gap-2">
        <Link
          href="/cart"
          className="relative rounded-full border border-dark/15 px-3 py-1.5 text-sm text-dark transition hover:border-lemon hover:text-leaf"
        >
          购物车
          {itemCount > 0 ? (
            <span className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-lemon px-1 text-[10px] font-bold text-white">
              {itemCount > 99 ? '99+' : itemCount}
            </span>
          ) : null}
        </Link>
        <Link
          href="/account"
          className="rounded-full border border-dark/15 px-3 py-1.5 text-sm text-dark transition hover:border-lemon hover:text-leaf"
        >
          个人中心
        </Link>
        <Link
          href="/orders"
          className="rounded-full border border-dark/15 px-3 py-1.5 text-sm text-dark transition hover:border-lemon hover:text-leaf"
        >
          订单
        </Link>
        <span className="text-sm text-dark/70">{displayName}</span>
        <button
          type="button"
          onClick={handleLogout}
          className="rounded-full border border-dark/15 px-4 py-1.5 text-sm text-dark transition hover:border-lemon hover:text-leaf"
        >
          退出
        </button>
      </div>
    );
  }

  return (
    <div className="flex items-center gap-2">
      <Link
        href="/login"
        className="rounded-full border border-dark/15 px-4 py-1.5 text-sm text-dark transition hover:border-lemon hover:text-leaf"
      >
        登录
      </Link>
      <Link
        href="/register"
        className="rounded-full bg-leaf px-4 py-1.5 text-sm text-white transition hover:opacity-90"
      >
        注册
      </Link>
    </div>
  );
}
