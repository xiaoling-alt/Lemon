/** 会员等级定义（前端展示与进度计算；积分/成长值来自本地演示存储） */

export type MemberTierId = 'seed' | 'fresh' | 'gold' | 'diamond';

export type MemberTierDef = {
  id: MemberTierId;
  name: string;
  /** 达到该等级所需的最低成长值（累计） */
  minGrowth: number;
  accent: string;
  badgeClass: string;
  benefits: string[];
};

export const MEMBER_TIERS: MemberTierDef[] = [
  {
    id: 'seed',
    name: '柠檬萌新',
    minGrowth: 0,
    accent: 'from-slate-400 to-slate-600',
    badgeClass: 'bg-slate-100 text-slate-700 ring-slate-200',
    benefits: ['生日当月积分双倍（演示）', '新品上架短信提醒（演示）'],
  },
  {
    id: 'fresh',
    name: '柠檬酸爽',
    minGrowth: 500,
    accent: 'from-emerald-400 to-teal-600',
    badgeClass: 'bg-emerald-50 text-emerald-800 ring-emerald-200',
    benefits: ['单笔满额返积分加成 +10%', '专属客服队列优先接入（演示）'],
  },
  {
    id: 'gold',
    name: '柠檬黄金',
    minGrowth: 2000,
    accent: 'from-amber-400 to-orange-500',
    badgeClass: 'bg-amber-50 text-amber-900 ring-amber-200',
    benefits: ['每月专属优惠券礼包', '坏果理赔审核加速（演示）'],
  },
  {
    id: 'diamond',
    name: '柠檬钻石',
    minGrowth: 5000,
    accent: 'from-violet-500 to-indigo-600',
    badgeClass: 'bg-violet-50 text-violet-900 ring-violet-200',
    benefits: ['大额兑换优先库存', '线下果园探访活动抽签资格（演示）'],
  },
];

export function tierFromGrowth(growth: number): MemberTierDef {
  let current = MEMBER_TIERS[0];
  for (const t of MEMBER_TIERS) {
    if (growth >= t.minGrowth) current = t;
  }
  return current;
}

export function nextTierProgress(growth: number): {
  current: MemberTierDef;
  next: MemberTierDef | null;
  progress: number; // 0–100 within current segment
  pointsToNext: number;
} {
  const current = tierFromGrowth(growth);
  const idx = MEMBER_TIERS.findIndex((t) => t.id === current.id);
  const next = idx < MEMBER_TIERS.length - 1 ? MEMBER_TIERS[idx + 1] : null;
  if (!next) {
    return { current, next: null, progress: 100, pointsToNext: 0 };
  }
  const span = next.minGrowth - current.minGrowth;
  const inSegment = growth - current.minGrowth;
  const progress = span > 0 ? Math.min(100, Math.round((inSegment / span) * 100)) : 100;
  return {
    current,
    next,
    progress,
    pointsToNext: Math.max(0, next.minGrowth - growth),
  };
}
