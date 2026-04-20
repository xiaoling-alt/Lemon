'use client';

import Link from 'next/link';
import { useEffect, useMemo, useState } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { ADMIN_NAV_ITEMS } from '@/lib/constants/routes';

export default function AdminShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const [role, setRole] = useState('operator');
  const currentNav = useMemo(
    () => ADMIN_NAV_ITEMS.find((item) => pathname === item.href || pathname?.startsWith(`${item.href}/`)),
    [pathname],
  );

  useEffect(() => {
    setRole(localStorage.getItem('lp_admin_role') || 'operator');
  }, []);

  function roleLabel(v: string) {
    if (v === 'admin') return '管理员';
    if (v === 'operator') return '运营';
    return '运营';
  }

  function logout() {
    localStorage.removeItem('lp_admin_token');
    localStorage.removeItem('lp_admin_role');
    document.cookie = 'lp_admin_token=; Path=/; Max-Age=0; SameSite=Lax';
    router.replace('/login');
  }

  return (
    <div className="min-h-screen bg-slate-100">
      <header className="sticky top-0 z-10 border-b border-slate-200 bg-white">
        <div className="mx-auto flex h-14 w-full max-w-7xl items-center justify-between px-4">
          <div>
            <p className="font-semibold">柠檬星球管理后台</p>
            <p className="text-xs text-slate-500">当前页面：{currentNav?.label || '管理模块'}</p>
          </div>
          <div className="flex items-center gap-2">
            <span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs text-slate-700">
              角色：{roleLabel(role)}
            </span>
            <button
              type="button"
              onClick={logout}
              className="rounded-md border border-slate-300 px-3 py-1.5 text-sm hover:bg-slate-50"
            >
              退出登录
            </button>
          </div>
        </div>
      </header>
      <div className="mx-auto grid w-full max-w-7xl grid-cols-1 gap-4 p-4 md:grid-cols-[220px_1fr]">
        <aside className="rounded-xl border border-slate-200 bg-white p-3">
          <nav className="space-y-1">
            {ADMIN_NAV_ITEMS.map((item) => {
              const active = pathname === item.href || pathname?.startsWith(`${item.href}/`);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`block rounded-md px-3 py-2 text-sm ${
                    active ? 'bg-leaf text-white' : 'text-slate-700 hover:bg-slate-100'
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>
        </aside>
        <main className="rounded-xl border border-slate-200 bg-white p-5">{children}</main>
      </div>
    </div>
  );
}
