export type UserTestimonial = {
  /** 详情页路由 /reviews/[id] */
  id: string;
  name: string;
  text: string;
  rating: number;
  tag: string;
  bought: string;
  avatar: string;
  avatarClass: string;
  /** 展示用日期 */
  date?: string;
};

/** 首页「用户口碑」仅展示前 3 条 */
export const USER_TESTIMONIALS: UserTestimonial[] = [
  {
    id: 'rev-1',
    name: '苏州·林女士',
    text: '果子很新鲜，皮薄汁多，做蜂蜜柠檬真的很香。',
    rating: 5,
    tag: '鲜果回购',
    bought: '四川安岳黄柠檬 · 3斤装',
    avatar: '林',
    avatarClass: 'from-emerald-400 to-teal-600',
    date: '2026-03-12',
  },
  {
    id: 'rev-2',
    name: '广州·陈先生',
    text: '下单第二天就收到了，包装完整，适合长期回购。',
    rating: 5,
    tag: '物流体验',
    bought: '柠檬蜂蜜饮品 · 10包/盒',
    avatar: '陈',
    avatarClass: 'from-amber-400 to-orange-500',
    date: '2026-03-08',
  },
  {
    id: 'rev-3',
    name: '杭州·赵同学',
    text: '科普内容很实用，边买边学，体验比普通商城好。',
    rating: 5,
    tag: '内容与选购',
    bought: '柠檬红茶包 · 10包/盒',
    avatar: '赵',
    avatarClass: 'from-sky-400 to-indigo-500',
    date: '2026-02-26',
  },
  {
    id: 'rev-4',
    name: '成都·周女士',
    text: '广西无籽柠檬切片泡水很方便，家人都说酸甜刚好，会再买的。',
    rating: 5,
    tag: '鲜果回购',
    bought: '广西无籽柠檬 · 5斤装',
    avatar: '周',
    avatarClass: 'from-rose-400 to-pink-600',
    date: '2026-03-15',
  },
  {
    id: 'rev-5',
    name: '深圳·吴先生',
    text: '冻干片脆香，办公室当零食很合适，小包装不浪费。',
    rating: 5,
    tag: '零食好评',
    bought: '柠檬冻干片 · 罐装60g',
    avatar: '吴',
    avatarClass: 'from-violet-400 to-purple-600',
    date: '2026-03-10',
  },
  {
    id: 'rev-6',
    name: '武汉·郑女士',
    text: '面膜补水不错，柠檬味很清新，没有刺鼻香精感。',
    rating: 4,
    tag: '护肤体验',
    bought: '柠檬护肤面膜 · 5片装',
    avatar: '郑',
    avatarClass: 'from-cyan-400 to-blue-600',
    date: '2026-03-05',
  },
];

export const USER_TESTIMONIALS_HOME = USER_TESTIMONIALS.slice(0, 3);

export function getTestimonialById(id: string): UserTestimonial | undefined {
  return USER_TESTIMONIALS.find((t) => t.id === id);
}
