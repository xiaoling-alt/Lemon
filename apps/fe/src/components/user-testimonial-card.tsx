import Link from 'next/link';
import type { UserTestimonial } from '@/lib/user-testimonials';
import TestimonialPublisherBar, { type PublisherReplyMode } from '@/components/testimonial-publisher-bar';

type Props = {
  item: UserTestimonial;
  /** 可点击进入 /reviews/[id] 详情 */
  asLink?: boolean;
  /** 为发布者显示点赞与回复（需有 item.id） */
  showPublisherBar?: boolean;
  /** 列表页用 inline；详情页用 anchor-same 跳到下方表单 */
  publisherReplyMode?: PublisherReplyMode;
};

export function UserTestimonialCard({
  item,
  asLink,
  showPublisherBar = true,
  publisherReplyMode = 'inline',
}: Props) {
  const main = (
    <>
      <span
        className="pointer-events-none absolute right-4 top-3 font-display text-5xl leading-none text-leaf/10 transition group-hover:text-leaf/15"
        aria-hidden
      >
        “
      </span>
      <div className="relative flex items-start gap-3">
        <div
          className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br text-sm font-bold text-white shadow-inner ${item.avatarClass}`}
          aria-hidden
        >
          {item.avatar}
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-full bg-leaf/10 px-2.5 py-0.5 text-[11px] font-semibold text-leaf">{item.tag}</span>
            <span className="inline-flex text-amber-400" title={`${item.rating} 星`}>
              {Array.from({ length: 5 }).map((_, i) => (
                <span key={i}>{i < item.rating ? '★' : '☆'}</span>
              ))}
            </span>
            {item.date ? (
              <span className="text-[11px] text-dark/40">{item.date}</span>
            ) : null}
          </div>
          <p className="mt-3 text-sm leading-7 text-dark/75">{item.text}</p>
        </div>
      </div>
      <p className="mt-4 rounded-xl border border-dark/8 bg-cream/80 px-3 py-2 text-xs text-dark/50">
        <span className="font-medium text-dark/60">买过：</span>
        {item.bought}
      </p>
      <footer className="mt-4 flex items-center justify-between gap-2 border-t border-dark/8 pt-4">
        <span className="text-sm font-semibold text-leaf">{item.name}</span>
        <span className="rounded-md bg-emerald-50 px-2 py-0.5 text-[10px] font-medium text-emerald-700">已验真评</span>
      </footer>
      {asLink ? (
        <p className="mt-3 text-center text-xs font-medium text-leaf/80 group-hover:text-leaf">点击查看详情 · 点评与回复</p>
      ) : null}
    </>
  );

  const publisher =
    showPublisherBar && item.id ? (
      <div className="border-t border-dark/8 bg-cream/40 px-4 py-3">
        <TestimonialPublisherBar reviewId={item.id} replyMode={publisherReplyMode} />
      </div>
    ) : null;

  if (asLink && item.id) {
    return (
      <div className="group relative flex h-full flex-col overflow-hidden rounded-2xl border border-dark/10 bg-white shadow-md shadow-dark/5 ring-1 ring-dark/5 transition hover:-translate-y-0.5 hover:border-leaf/25 hover:shadow-lg hover:shadow-leaf/10">
        <Link
          href={`/reviews/${item.id}`}
          className="block flex-1 p-6 pb-3 outline-none ring-offset-2 transition focus-visible:ring-2 focus-visible:ring-leaf"
        >
          {main}
        </Link>
        {publisher}
      </div>
    );
  }

  return (
    <div className="group relative flex h-full flex-col overflow-hidden rounded-2xl border border-dark/10 bg-white shadow-md shadow-dark/5 ring-1 ring-dark/5 transition hover:-translate-y-0.5 hover:border-leaf/25 hover:shadow-lg hover:shadow-leaf/10">
      <div className="relative p-6">{main}</div>
      {publisher}
    </div>
  );
}
