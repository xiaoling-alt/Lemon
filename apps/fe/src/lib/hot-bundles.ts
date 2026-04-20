/**
 * 热销组合：与 services/api seed 中的商品名称、SKU 规格名一致，便于运行时解析。
 * 计价：加购后未改组合内 SKU/数量 → 按活动价（组合价）；若改数量或删除其中商品 → 按原价。
 */
export type HotBundleLine = {
  productName: string;
  /** 与库中 product_skus.name 一致；省略则取该商品第一个上架 SKU */
  skuName?: string;
  quantity: number;
};

export type HotBundle = {
  id: string;
  name: string;
  desc: string;
  badge: string;
  /** 与 seed 中对应 SKU 的 sale_price / price 合计一致，避免与购物车不一致 */
  headlinePrice: string;
  headlineOrigin: string;
  lines: HotBundleLine[];
};

export const HOT_BUNDLES: HotBundle[] = [
  {
    id: 'drink-week',
    name: '7天轻饮组合',
    desc: '鲜果 + 蜂蜜饮 + 红茶包，一周清爽搭配',
    badge: '本周爆款',
    headlinePrice: '72.6',
    headlineOrigin: '88.6',
    lines: [
      { productName: '四川安岳黄柠檬', skuName: '3斤装', quantity: 1 },
      { productName: '柠檬蜂蜜饮品', skuName: '10包/盒', quantity: 1 },
      { productName: '柠檬红茶包', skuName: '10包/盒', quantity: 1 },
    ],
  },
  {
    id: 'family-stock',
    name: '家庭囤货装',
    desc: '双份安岳黄柠檬 + 云南青柠，适合全家共享',
    badge: '省心囤货',
    headlinePrice: '55.6',
    headlineOrigin: '69.6',
    lines: [
      { productName: '四川安岳黄柠檬', skuName: '5斤装', quantity: 1 },
      { productName: '云南青柠檬', skuName: '5斤装', quantity: 1 },
    ],
  },
  {
    id: 'office-energy',
    name: '办公室活力包',
    desc: '蜂蜜饮 + 红茶 + 气泡饮，下午茶随手冲',
    badge: '高复购',
    headlinePrice: '80.7',
    headlineOrigin: '98.7',
    lines: [
      { productName: '柠檬蜂蜜饮品', skuName: '10包/盒', quantity: 1 },
      { productName: '柠檬红茶包', skuName: '10包/盒', quantity: 1 },
      { productName: '柠檬苏打气泡饮', skuName: '10包/盒', quantity: 1 },
    ],
  },
  {
    id: 'ginger-warm',
    name: '暖饮姜茶套组',
    desc: '姜茶冲饮 + 蜂蜜饮，暖胃不甜腻',
    badge: '秋冬推荐',
    headlinePrice: '53.8',
    headlineOrigin: '65.8',
    lines: [
      { productName: '柠檬姜茶冲饮', skuName: '10包/盒', quantity: 1 },
      { productName: '柠檬蜂蜜饮品', skuName: '10包/盒', quantity: 1 },
    ],
  },
  {
    id: 'snack-duo',
    name: '零食双拼',
    desc: '冻干片 + 软糖，酸甜都有',
    badge: '追剧必备',
    headlinePrice: '35.8',
    headlineOrigin: '43.8',
    lines: [
      { productName: '柠檬冻干片', skuName: '罐装30g', quantity: 1 },
      { productName: '柠檬夹心软糖', skuName: '罐装30g', quantity: 1 },
    ],
  },
  {
    id: 'skincare-basic',
    name: '护肤入门组合',
    desc: '面膜 + 洁面乳，清洁补水一步到',
    badge: '个护精选',
    headlinePrice: '73.8',
    headlineOrigin: '91.8',
    lines: [
      { productName: '柠檬护肤面膜', skuName: '5片装', quantity: 1 },
      { productName: '柠檬净澈洁面乳', skuName: '5片装', quantity: 1 },
    ],
  },
  {
    id: 'fresh-twin',
    name: '鲜果双拼尝鲜',
    desc: '香水柠檬 + 无籽柠檬，各 3 斤装',
    badge: '产地直发',
    headlinePrice: '37.6',
    headlineOrigin: '45.6',
    lines: [
      { productName: '海南香水柠檬', skuName: '3斤装', quantity: 1 },
      { productName: '广西无籽柠檬', skuName: '3斤装', quantity: 1 },
    ],
  },
  {
    id: 'body-care',
    name: '身体护理套',
    desc: '身体乳 + 面膜，换季保湿',
    badge: '组合省',
    headlinePrice: '73.8',
    headlineOrigin: '91.8',
    lines: [
      { productName: '柠檬焕亮身体乳', skuName: '5片装', quantity: 1 },
      { productName: '柠檬护肤面膜', skuName: '5片装', quantity: 1 },
    ],
  },
];
