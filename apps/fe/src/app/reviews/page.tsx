import Link from 'next/link';
import { UserTestimonialCard } from '@/components/user-testimonial-card';
import { USER_TESTIMONIALS } from '@/lib/user-testimonials';

export const metadata = {
  title: '用户口碑与评价 | 柠檬星球',
  description: '真实用户购买反馈与评价，选购更安心。',
};

export default function ReviewsPage() {
  return (
    <main className="relative min-h-screen overflow-hidden bg-cream text-dark">
      <div className="pointer-events-none absolute -right-24 top-20 h-56 w-56 rounded-full bg-lemon/20 blur-3xl" />
      <div className="pointer-events-none absolute -left-16 bottom-24 h-48 w-48 rounded-full bg-leaf/10 blur-3xl" />

      <div className="relative mx-auto w-full max-w-7xl px-6 py-10">
        <div className="mb-10 flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <Link
              href="/"
              className="inline-flex w-fit items-center gap-2 rounded-full border-2 border-leaf bg-white px-5 py-2.5 text-sm font-semibold text-leaf shadow-md shadow-leaf/15 transition hover:bg-leaf hover:text-white"
            >
              ← 返回首页
            </Link>
            <p className="mb-2 mt-8 text-xs font-semibold tracking-[0.2em] text-leaf">CUSTOMER VOICES</p>
            <h1 className="font-display text-3xl font-bold md:text-4xl">用户评论</h1>
            <p className="mt-3 max-w-2xl text-sm text-dark/60 md:text-base">
              以下为平台用户真实购买与体验反馈（示例展示）。评分与「买过」信息仅供选购参考，具体以订单与商品页为准。
            </p>
          </div>
        </div>

        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {USER_TESTIMONIALS.map((item) => (
            <UserTestimonialCard key={item.id} item={item} asLink />
          ))}
        </div>

        <p className="mt-12 text-center text-xs text-dark/45">
          更多评价持续更新中。如对商品有疑问，欢迎联系在线客服。
        </p>
      </div>
    </main>
  );
}
