import { notFound } from 'next/navigation';
import ReviewDetailClient from '@/app/reviews/[id]/review-detail-client';
import { getTestimonialById } from '@/lib/user-testimonials';

type Props = { params: { id: string } };

export function generateMetadata({ params }: Props) {
  const t = getTestimonialById(params.id);
  if (!t) return { title: '评价未找到 | 柠檬星球' };
  return {
    title: `${t.name} 的评价详情 | 柠檬星球`,
    description: `查看并参与点评：${t.text.slice(0, 80)}`,
  };
}

export default function ReviewDetailPage({ params }: Props) {
  const t = getTestimonialById(params.id);
  if (!t) notFound();

  return (
    <main className="relative min-h-screen overflow-hidden bg-cream text-dark">
      <div className="pointer-events-none absolute -right-24 top-20 h-56 w-56 rounded-full bg-lemon/20 blur-3xl" />
      <div className="pointer-events-none absolute -left-16 bottom-24 h-48 w-48 rounded-full bg-leaf/10 blur-3xl" />
      <ReviewDetailClient testimonial={t} />
    </main>
  );
}
