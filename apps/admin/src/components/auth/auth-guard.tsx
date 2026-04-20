'use client';

import { usePathname, useRouter } from 'next/navigation';
import { useEffect } from 'react';

export default function AuthGuard({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    const token = localStorage.getItem('lp_admin_token');
    if (!token) {
      router.replace(`/login?returnUrl=${encodeURIComponent(pathname || '/')}`);
    }
  }, [pathname, router]);

  return <>{children}</>;
}
