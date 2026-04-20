import Link from 'next/link';

export default function NotFound() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-100 p-4">
      <section className="w-full max-w-md rounded-xl border border-slate-200 bg-white p-6 text-center">
        <h1 className="text-2xl font-semibold text-slate-900">页面不存在</h1>
        <p className="mt-2 text-sm text-slate-600">你访问的页面已删除或路径错误。</p>
        <Link href="/" className="mt-5 inline-block rounded-md bg-leaf px-4 py-2 text-sm font-semibold text-white">
          返回仪表盘
        </Link>
      </section>
    </main>
  );
}
