import Link from 'next/link';

export default function AccountLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-cream text-dark">
      <header className="border-b border-dark/10 bg-white">
        <div className="mx-auto flex max-w-5xl flex-col gap-4 px-6 py-4 md:flex-row md:flex-wrap md:items-center md:justify-between">
          <div>
            <p className="text-xs font-semibold tracking-wide text-leaf">ACCOUNT · 会员中心</p>
            <h1 className="text-xl font-display font-bold">个人中心</h1>
          </div>
          <nav className="flex flex-wrap items-center gap-2 text-sm" aria-label="个人中心导航">
            <Link href="/" className="rounded-full border border-dark/15 px-3 py-1.5 hover:border-leaf hover:text-leaf">
              首页
            </Link>
            <Link href="/account" className="rounded-full border border-dark/15 px-3 py-1.5 hover:border-leaf hover:text-leaf">
              总览
            </Link>
            <Link href="/service/points" className="rounded-full border border-dark/15 px-3 py-1.5 hover:border-leaf hover:text-leaf">
              积分规则
            </Link>
            <Link href="/account/addresses" className="rounded-full border border-dark/15 px-3 py-1.5 hover:border-leaf hover:text-leaf">
              收货地址
            </Link>
            <Link href="/account/password" className="rounded-full border border-dark/15 px-3 py-1.5 hover:border-leaf hover:text-leaf">
              修改密码
            </Link>
            <Link href="/orders" className="rounded-full border border-dark/15 px-3 py-1.5 hover:border-leaf hover:text-leaf">
              我的订单
            </Link>
          </nav>
        </div>
      </header>
      <div className="mx-auto max-w-5xl px-6 py-8">{children}</div>
    </div>
  );
}
