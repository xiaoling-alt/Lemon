'use client';

import { type FormEvent, useState } from 'react';
import { useRouter } from 'next/navigation';

type Props = {
  className?: string;
  placeholder?: string;
};

export default function SiteSearchForm({
  className = '',
  placeholder = '搜索商品名称或描述…',
}: Props) {
  const router = useRouter();
  const [q, setQ] = useState('');

  function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const t = q.trim();
    if (!t) {
      router.push('/products');
      return;
    }
    router.push(`/products?q=${encodeURIComponent(t)}`);
  }

  return (
    <form
      onSubmit={onSubmit}
      className={`flex min-w-0 items-center gap-2 rounded-full border border-dark/15 bg-white px-1 py-1 pl-3 shadow-sm focus-within:border-leaf ${className}`}
      role="search"
    >
      <input
        name="q"
        value={q}
        onChange={(e) => setQ(e.target.value)}
        placeholder={placeholder}
        autoComplete="off"
        className="min-w-0 flex-1 border-0 bg-transparent py-2 text-sm text-dark outline-none placeholder:text-dark/40"
        aria-label="搜索商品"
      />
      <button
        type="submit"
        className="shrink-0 rounded-full bg-leaf px-4 py-2 text-sm font-semibold text-white transition hover:opacity-90"
      >
        搜索
      </button>
    </form>
  );
}
