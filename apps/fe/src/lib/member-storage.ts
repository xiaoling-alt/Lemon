/**
 * 个人中心「会员」演示数据：积分、成长值、签到（仅存 localStorage，可与后端对齐后替换）
 */

export type MemberMeta = {
  points: number;
  growth: number;
  lastCheckInDate: string | null;
  checkInStreak: number;
};

const KEY = 'lemon_member_meta';

const defaultMeta: MemberMeta = {
  points: 0,
  growth: 0,
  lastCheckInDate: null,
  checkInStreak: 0,
};

function todayStr(): string {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

function yesterdayStr(): string {
  const d = new Date();
  d.setDate(d.getDate() - 1);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

export function loadMemberMeta(): MemberMeta {
  if (typeof window === 'undefined') return { ...defaultMeta };
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return { ...defaultMeta };
    const o = JSON.parse(raw) as Partial<MemberMeta>;
    return {
      points: typeof o.points === 'number' && o.points >= 0 ? o.points : 0,
      growth: typeof o.growth === 'number' && o.growth >= 0 ? o.growth : 0,
      lastCheckInDate: typeof o.lastCheckInDate === 'string' ? o.lastCheckInDate : null,
      checkInStreak: typeof o.checkInStreak === 'number' && o.checkInStreak >= 0 ? o.checkInStreak : 0,
    };
  } catch {
    return { ...defaultMeta };
  }
}

export function saveMemberMeta(m: MemberMeta): void {
  localStorage.setItem(KEY, JSON.stringify(m));
}

/** 每日可领：积分 +5，成长值 +10；连续签到 streak 递增 */
export function performCheckIn(): { success: boolean; message: string; meta: MemberMeta } {
  const meta = loadMemberMeta();
  const today = todayStr();

  if (meta.lastCheckInDate === today) {
    return { success: false, message: '今日已签到，明天再来吧～', meta };
  }

  let streak = 1;
  if (meta.lastCheckInDate === yesterdayStr()) {
    streak = meta.checkInStreak + 1;
  }

  const bonus = streak >= 7 ? 15 : 5;
  const growthBonus = streak >= 7 ? 20 : 10;

  const next: MemberMeta = {
    points: meta.points + bonus,
    growth: meta.growth + growthBonus,
    lastCheckInDate: today,
    checkInStreak: streak,
  };
  saveMemberMeta(next);

  const msg =
    streak >= 7
      ? `连续签到 ${streak} 天！获得积分 +${bonus}、成长值 +${growthBonus}（满 7 天有加赠）`
      : `签到成功！获得积分 +${bonus}、成长值 +${growthBonus}，已连续 ${streak} 天`;

  return { success: true, message: msg, meta: next };
}
