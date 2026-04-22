/**
 * MVP 种子数据
 * 运行: pnpm seed
 */
import 'dotenv/config';
import { DataSource } from 'typeorm';
import * as bcrypt from 'bcryptjs';

const AppDataSource = new DataSource({
  type: 'postgres',
  host: process.env.DB_HOST || 'localhost',
  port: parseInt(process.env.DB_PORT || '5432'),
  username: process.env.DB_USER || 'postgres',
  password: process.env.DB_PASSWORD || 'postgres123',
  database: process.env.DB_NAME || 'lemon_planet',
});

async function seed() {
  await AppDataSource.initialize();
  console.log('✅ 数据库连接成功');

  await AppDataSource.query('TRUNCATE TABLE users, addresses, categories, banners, articles, products, product_skus, cart_items, orders, order_items, comments, comment_likes RESTART IDENTITY CASCADE');

  // 1. 测试用户
  const passwordHash = await bcrypt.hash('123456', 10);
  const userResult = await AppDataSource.query(
    `INSERT INTO users (nickname, phone, role, password_hash, member_level, points, status)
     VALUES ('小明', '13800138000', 'admin', $1, 1, 100, 1) RETURNING id`,
    [passwordHash],
  );
  const userId = userResult[0].id;
  console.log(`✅ 测试用户: 13800138000 / 123456`);

  // 1.0 运营（只读）账号：用于验证 RBAC
  await AppDataSource.query(
    `INSERT INTO users (nickname, phone, role, password_hash, member_level, points, status)
     VALUES ('运营小王', '13900139000', 'operator', $1, 1, 50, 1)`,
    [passwordHash],
  );
  console.log(`✅ 运营账号: 13900139000 / 123456`);

  // 1.1 分类
  const categories = [
    ['鲜果', 'fresh-fruit', 'product', '🍋', 1],
    ['饮品', 'drinks', 'product', '🧃', 2],
    ['零食', 'snacks', 'product', '🍬', 3],
    ['护肤', 'skincare', 'product', '🧴', 4],
    ['百科', 'knowledge', 'article', '📘', 1],
    ['种植', 'planting', 'article', '🌱', 2],
    ['食谱', 'recipes', 'article', '🍽️', 3],
    ['营养', 'nutrition', 'article', '🥗', 4],
  ];
  for (const c of categories) {
    await AppDataSource.query(
      `INSERT INTO categories (name, slug, type, icon, sort_order, is_active)
       VALUES ($1, $2, $3, $4, $5, true)`,
      [c[0], c[1], c[2], c[3], c[4]],
    );
  }
  console.log(`✅ ${categories.length} 个分类`);

  // 1.2 Banner
  const banners = [
    [
      '安岳新果季',
      'https://images.unsplash.com/photo-1563565375-f3fdfdbefa83?w=1400&q=85',
      '/products',
      'home_top',
      1,
    ],
    [
      '首单立减 12 元',
      'https://images.unsplash.com/photo-1590502593747-42a996133562?w=1400&q=85',
      '/register',
      'home_top',
      2,
    ],
    [
      '会员周限时折扣',
      'https://images.unsplash.com/photo-1604719312566-8912e9227c6a?w=1400&q=85',
      '/products?category=鲜果',
      'home_top',
      3,
    ],
  ];
  for (const b of banners) {
    await AppDataSource.query(
      `INSERT INTO banners (title, image_url, link_url, position, sort_order, is_active, start_at)
       VALUES ($1, $2, $3, $4, $5, true, NOW())`,
      [b[0], b[1], b[2], b[3], b[4]],
    );
  }
  console.log(`✅ ${banners.length} 个首页 Banner`);

  // 2. 收货地址
  await AppDataSource.query(
    `INSERT INTO addresses (user_id, receiver, phone, province, city, district, detail, is_default)
     VALUES ($1, '小明', '13800138000', '四川省', '成都市', '双流区', '西航港街道某小区', true)`,
    [userId],
  );

  // 3. 科普文章
  const articles = [
    {
      title: '柠檬的种类有哪些？',
      category: '百科',
      cover_image: 'https://images.unsplash.com/photo-1560706889-9780f15d6a1c?w=1200&q=80',
      tags: ['柠檬', '百科', '品种'],
      content: `常见食用柠檬主要分为黄柠檬和青柠檬两大类。黄柠檬酸度柔和、香气圆润，适合泡水和烘焙；青柠檬酸感更直接，常用于饮品调味。

挑选时建议优先看三点：果皮细腻有光泽、手感紧实有弹性、同等大小下更重的那颗往往汁水更足。日常家庭使用可按场景准备：泡水和烹饪选黄柠，冷饮和调酒风味选青柠。`,
    },
    {
      title: '柠檬的种植技术与管理',
      category: '种植',
      cover_image: 'https://images.unsplash.com/photo-1590502593747-42a996133562?w=1200&q=80',
      tags: ['种植', '果园管理'],
      content: `柠檬喜温暖、光照充足的环境，不耐霜冻。种植时应选择排水性良好的壤土，避免长期积水导致烂根。

管理重点包括：春季促梢、花期保果、膨果期补钾。病虫害防治以预防为主，保持树冠通风透光，降低溃疡和炭疽风险。采收后及时分级和预冷，能明显提升果实商品性。`,
    },
    {
      title: '柠檬蜂蜜水的正确做法',
      category: '食谱',
      cover_image: 'https://images.unsplash.com/photo-1556801712-76c8eb07bbc9?w=1200&q=80',
      tags: ['食谱', '蜂蜜水'],
      content: `先用盐轻搓柠檬表皮，再用清水冲洗干净并擦干。切片后去籽，分层铺入干净密封罐，每层柠檬覆盖一层蜂蜜。

冷藏静置 24 小时后即可冲泡。建议用 40 度以下温水，避免高温破坏蜂蜜风味。日常比例可用 2~3 片柠檬 + 1 勺蜂蜜 + 300ml 水，根据酸甜偏好调整。`,
    },
    {
      title: '柠檬的营养价值与功效',
      category: '营养',
      cover_image: 'https://images.unsplash.com/photo-1611080626919-7cf5a9dbab5b?w=1200&q=80',
      tags: ['营养', '维生素C'],
      content: `柠檬富含维生素 C、柠檬酸和多种植物活性成分。适量食用有助于丰富日常膳食结构，提升饮水风味并减少含糖饮料摄入。

需要注意的是，柠檬并非“单一万能食品”。更推荐把它作为均衡饮食的一部分，搭配蔬菜、水果、优质蛋白共同摄入，长期效果更稳定。`,
    },
    {
      title: '青柠与黄柠的口感差异',
      category: '百科',
      cover_image: 'https://images.unsplash.com/photo-1621506289937-a8e4df240d0b?w=1200&q=80',
      tags: ['青柠', '黄柠', '风味'],
      content: `青柠通常香气更“尖”，酸味更干净直接，适合鸡尾酒、气泡水和泰式风味料理。黄柠香气更厚实柔和，适合蜂蜜水、烘焙和家常菜去腥提鲜。

如果你刚开始接触柠檬饮，建议先从黄柠檬入门；追求清爽刺激感时，再尝试青柠檬。`,
    },
    {
      title: '柠檬皮可以吃吗？',
      category: '百科',
      cover_image: 'https://images.unsplash.com/photo-1488459716781-31db52582fe9?w=1200&q=80',
      tags: ['食用安全', '柠檬皮'],
      content: `柠檬皮可以食用，但前提是清洗到位。建议先用流动水冲洗，再用食盐或果蔬清洗剂轻刷表面，最后擦干后使用。

柠檬皮香气主要来自精油层，适合做擦皮屑、糖渍或入烘焙配方。若担心苦味，可尽量避免切到白色海绵层。`,
    },
    {
      title: '夏季冷泡柠檬茶配方',
      category: '食谱',
      cover_image: 'https://images.unsplash.com/photo-1497534446932-c925b458314e?w=1200&q=80',
      tags: ['冷泡', '夏季饮品'],
      content: `推荐基础比例：柠檬 4~6 片 + 冷水 800ml + 少量蜂蜜。放入冷藏 4~6 小时后饮用，口感更清透。

进阶玩法可加入薄荷叶、青提或气泡水。若打算长时间冷藏，建议当天制作当天饮用，风味最佳。`,
    },
    {
      title: '柠檬红茶热饮比例指南',
      category: '食谱',
      cover_image: 'https://images.unsplash.com/photo-1571934811356-5cc061b6821f?w=1200&q=80',
      tags: ['红茶', '热饮'],
      content: `红茶与柠檬汁建议从 6:1 比例开始，先保证茶底香气，再逐步增加酸度。甜度建议分两次加，避免一次过甜。

冲泡时先萃取红茶，再降温到不烫口后加入柠檬汁，能够减少苦涩和维持清新香气。`,
    },
    {
      title: '柠檬在减脂餐中的搭配',
      category: '营养',
      cover_image: 'https://images.unsplash.com/photo-1498837167922-ddd27525d352?w=1200&q=80',
      tags: ['减脂', '健康饮食'],
      content: `柠檬适合作为“提味工具”，可用于鸡胸、鱼类、沙拉和蔬菜盘，帮助减少额外油盐和高糖酱料的使用。

实操建议：用柠檬汁 + 黑胡椒 + 少量橄榄油做轻酱汁，味道明亮且负担更低。`,
    },
    {
      title: '维C摄入与日常饮食建议',
      category: '营养',
      cover_image: 'https://images.unsplash.com/photo-1490645935967-10de6ba17061?w=1200&q=80',
      tags: ['维C', '饮食建议'],
      content: `维生素 C 的摄入更强调“稳定、分散、长期”。柠檬是不错来源，但并非唯一来源，建议同时搭配彩椒、猕猴桃、西兰花等食材。

如果你想提升每日水果摄入量，可以把柠檬作为风味入口，帮助形成更容易坚持的饮食习惯。`,
    },
    {
      title: '柠檬采后保鲜与储存方法',
      category: '种植',
      cover_image: 'https://images.unsplash.com/photo-1619566636858-adf3ef46400b?w=1200&q=80',
      tags: ['保鲜', '储存'],
      content: `短期储存可放阴凉通风处，避免暴晒和潮湿。若需要延长保鲜，建议放入冰箱冷藏，并保持干燥。

柠檬不建议与会释放大量乙烯的水果长期混放，以免加速老化。切开的柠檬请密封冷藏并尽快使用。`,
    },
    {
      title: '家庭阳台盆栽柠檬技巧',
      category: '种植',
      cover_image: 'https://images.unsplash.com/photo-1464965911861-746a04b4bca6?w=1200&q=80',
      tags: ['阳台种植', '盆栽'],
      content: `阳台盆栽建议选通风、日照 6 小时以上的位置。花盆要有排水孔，基质以疏松透气为主。

春秋可少量多次追肥，夏季高温注意遮阴和补水。修剪以疏枝为主，保持树形开张有助于开花结果。`,
    },
    {
      title: '如何挑选新鲜柠檬',
      category: '百科',
      cover_image: 'https://images.unsplash.com/photo-1550258987-190a2d41a8ba?w=1200&q=80',
      tags: ['选购', '新鲜度'],
      content: `选购时先看外观：颜色自然均匀、表皮细腻有油光、无明显软塌。再看手感：同样大小下更重者通常汁水更多。

购买后可按用途分开存放：近期食用放常温，1 周以上建议冷藏。`,
    },
    {
      title: '柠檬饮品常见误区',
      category: '营养',
      cover_image: 'https://images.unsplash.com/photo-1556679343-c7306c1976bc?w=1200&q=80',
      tags: ['误区', '饮品'],
      content: `常见误区包括：空腹大量饮用高酸饮、用大量糖掩盖酸味、把柠檬水当作唯一补水来源。正确做法是适量、低糖、均衡搭配。

如果胃部敏感人群饮用后不适，建议降低浓度、餐后饮用，必要时咨询医生。`,
    },
    {
      title: '柠檬与海鲜去腥搭配技巧',
      category: '食谱',
      cover_image: 'https://images.unsplash.com/photo-1519708227418-c8fd9a32b7a2?w=1200&q=80',
      tags: ['食谱', '海鲜', '去腥'],
      content: `柠檬和海鲜是经典搭配。去腥核心在于“少量多次”：先在处理阶段加少量柠檬汁，再在出锅后补香，层次更自然。

白肉鱼和虾类建议搭配黄柠檬，香气更温和；贝类和油脂更高的鱼可加入少量青柠提亮。`,
    },
    {
      title: '柠檬酱的家庭做法',
      category: '食谱',
      cover_image: 'https://images.unsplash.com/photo-1470337458703-46ad1756a187?w=1200&q=80',
      tags: ['食谱', '果酱', '烘焙'],
      content: `家庭版柠檬酱可用柠檬汁、皮屑、鸡蛋、黄油和糖制作，关键是全程小火并持续搅拌，防止结块。

做好的柠檬酱可用于吐司、酸奶、蛋糕夹层，冷藏后风味更集中。建议一周内食用完毕。`,
    },
    {
      title: '不同季节的柠檬饮用建议',
      category: '营养',
      cover_image: 'https://images.unsplash.com/photo-1464306076886-da185f6a9d05?w=1200&q=80',
      tags: ['营养', '季节', '饮用建议'],
      content: `夏季更适合低糖冷泡与气泡水组合，补水同时提升口感；秋冬可选择温热红茶柠檬饮，减少寒凉刺激。

全年通用原则是控制糖分和酸度，根据身体状态调整浓度，不盲目追求“越酸越好”。`,
    },
    {
      title: '柠檬精油香气从哪里来',
      category: '百科',
      cover_image: 'https://picsum.photos/seed/lemon-essential-oil/1200/680',
      tags: ['百科', '精油', '香气'],
      content: `柠檬香气主要来自果皮中的挥发性芳香成分，刨皮时能明显闻到清新香味。不同品种的香型差异也来自这些成分比例。

料理中常用“擦皮屑”强化香气，但要避开白色海绵层，避免苦味影响整体口感。`,
    },
    {
      title: '柠檬树常见病虫害识别',
      category: '种植',
      cover_image: 'https://images.unsplash.com/photo-1464226184884-fa280b87c399?w=1200&q=80',
      tags: ['种植', '病虫害'],
      content: `家庭种植常见问题有蚜虫、红蜘蛛和叶片斑点。早期识别很重要：叶面卷曲、发黄、粘液增多都要及时检查。

处理建议优先从通风、光照和浇水管理入手，再配合温和药剂，避免一次性重药影响植株状态。`,
    },
    {
      title: '柠檬切片后如何保鲜',
      category: '百科',
      cover_image: 'https://images.unsplash.com/photo-1559827260-dc66d52bef19?w=1200&q=80',
      tags: ['百科', '保鲜', '厨房技巧'],
      content: `柠檬切片后最怕风干和串味。建议装入密封盒冷藏，或用保鲜膜包裹后尽快使用。

如果用于泡水，可提前分装冷冻成小份，使用时直接取出放入杯中，方便且能减少浪费。`,
    },
    {
      title: '健身人群如何用好柠檬',
      category: '营养',
      cover_image: 'https://images.unsplash.com/photo-1517836357463-d25dfeac3438?w=1200&q=80',
      tags: ['营养', '健身', '补水'],
      content: `健身场景下，柠檬更多是“提升饮水意愿”的工具。训练前后用低糖柠檬水可改善口感，帮助补水习惯建立。

注意不要把柠檬饮当作能量补给替代品，运动后仍需根据强度补充碳水与蛋白。`,
    },
    {
      title: '柠檬在烘焙中的风味应用',
      category: '食谱',
      cover_image: 'https://images.unsplash.com/photo-1509440159596-0249088772ff?w=1200&q=80',
      tags: ['食谱', '烘焙', '风味'],
      content: `在烘焙中，柠檬汁主要提供酸度平衡，柠檬皮屑负责香气表达。两者搭配能让奶香、蛋香更清爽不腻。

入门可从柠檬磅蛋糕、柠檬玛德琳开始，控制好酸甜比例就能明显提升成品层次。`,
    },
    {
      title: '从果园到餐桌：柠檬供应链流程',
      category: '百科',
      cover_image: 'https://images.unsplash.com/photo-1472396961693-142e6e269027?w=1200&q=80',
      tags: ['百科', '供应链', '品质'],
      content: `一颗柠檬从采摘到到达消费者手中，通常经历分级、预冷、包装、运输和终端分发。每个环节都影响最终口感。

看似简单的鲜果，背后其实是完整的供应链管理。标准化越高，消费者拿到的品质越稳定。`,
    },
  ];
  for (const a of articles) {
    const categoryAddon: Record<string, { tips: string; pitfalls: string; summary: string }> = {
      百科: {
        tips: '建议先根据使用场景选品：日常泡水优先黄柠檬，冷饮与调味可优先青柠檬。购买时关注果皮完整度、手感弹性与果重。',
        pitfalls: '不要只看颜色判断新鲜度，也不要长期将柠檬和会释放大量乙烯的水果混放，容易加速老化。',
        summary: '掌握品种差异与选购标准后，能明显提升日常使用体验。',
      },
      食谱: {
        tips: '操作上尽量控制水温与浸泡时间，先做基础比例，再按个人口味微调酸甜度，风味会更稳定。',
        pitfalls: '常见问题是一次加糖过多、浸泡过久导致苦涩、或者高温冲泡影响口感层次。',
        summary: '遵循“少量多次调整”的原则，更容易做出适合自己的柠檬饮品。',
      },
      营养: {
        tips: '把柠檬放进均衡饮食中，和蔬果、蛋白质、全谷物搭配，效果比单一依赖某种饮品更稳定。',
        pitfalls: '不建议空腹大量饮用高酸饮品；胃部敏感人群建议降低浓度并尽量餐后饮用。',
        summary: '柠檬是健康饮食的加分项，而不是替代日常饮食结构的“万能方案”。',
      },
      种植: {
        tips: '家庭种植要优先保证光照、通风和排水，花果期适度追肥，能提升坐果率与果实品质。',
        pitfalls: '过度浇水、盆土长期潮湿、忽略修剪通风，是家庭盆栽常见失败原因。',
        summary: '把握“环境先行、管理跟上”的节奏，柠檬种植会更稳更省心。',
      },
    };
    const addon = categoryAddon[a.category] || {
      tips: '建议结合你的实际场景灵活应用内容中的方法。',
      pitfalls: '避免一次性改动太多变量，容易影响判断效果。',
      summary: '循序渐进地实践，通常能获得更稳定结果。',
    };
    const enrichedContent = `${a.content}

【实用建议】
${addon.tips}

【常见误区】
${addon.pitfalls}

【总结】
${addon.summary}`;

    await AppDataSource.query(
      `INSERT INTO articles (title, category, content, cover_image, tags, is_published, published_at)
       VALUES ($1, $2, $3, $4, $5, true, NOW())`,
      [a.title, a.category, enrichedContent, a.cover_image, a.tags],
    );
  }
  console.log(`✅ ${articles.length} 篇科普文章`);

  // 4. 商品（封面与组图均为分类相关的实拍风格图，避免随机占位图与商品不符）
  const IMG = {
    fruit: {
      anyuanCover: 'https://images.unsplash.com/photo-1563565375-f3fdfdbefa83?w=800&q=80',
      yunnanCover: 'https://images.unsplash.com/photo-1590502593747-42a996133562?w=800&q=80',
      hainanCover: 'https://images.unsplash.com/photo-1513553404607-988bf2703777?w=800&q=80',
      guangxiCover: 'https://images.unsplash.com/photo-1604719312566-8912e9227c6a?w=800&q=80',
      lemon1: 'https://images.unsplash.com/photo-1590502593747-42a996133562?w=800&q=80',
      lemon2: 'https://images.unsplash.com/photo-1563565375-f3fdfdbefa83?w=800&q=80',
      lemon3: 'https://images.unsplash.com/photo-1513553404607-988bf2703777?w=800&q=80',
      lemon4: 'https://images.unsplash.com/photo-1604719312566-8912e9227c6a?w=800&q=80',
      lemon5: 'https://images.unsplash.com/photo-1590502593747-42a996133562?w=800&q=80',
    },
    drink: {
      cover: 'https://images.unsplash.com/photo-1556679343-c7306c1976bc?w=800&q=80',
      g2: 'https://images.unsplash.com/photo-1470337458703-46ad1756a187?w=800&q=80',
      g3: 'https://images.unsplash.com/photo-1497534446932-c925b458314e?w=800&q=80',
      g4: 'https://images.unsplash.com/photo-1571934811356-5cc061b6821f?w=800&q=80',
      g5: 'https://images.unsplash.com/photo-1519708227418-c8fd9a32b7a2?w=800&q=80',
    },
    snack: {
      cover: 'https://images.unsplash.com/photo-1599490659213-e2b9527bd087?w=800&q=80',
      g2: 'https://images.unsplash.com/photo-1582058091505-f87a2e55a40f?w=800&q=80',
      g3: 'https://images.unsplash.com/photo-1621939514649-280e2ee25f60?w=800&q=80',
      g4: 'https://images.unsplash.com/photo-1558961363-fa8fdf82db35?w=800&q=80',
      g5: 'https://images.unsplash.com/photo-1599490659213-e2b9527bd087?w=800&q=80',
    },
    beauty: {
      cover: 'https://images.unsplash.com/photo-1556228578-0d85b1a4d571?w=800&q=80',
      g2: 'https://images.unsplash.com/photo-1620916566398-39f1143ab7be?w=800&q=80',
      g3: 'https://images.unsplash.com/photo-1617897903246-719242758050?w=800&q=80',
      g4: 'https://images.unsplash.com/photo-1522335789203-aabd1fc54bc9?w=800&q=80',
      g5: 'https://images.unsplash.com/photo-1556228720-195a672e8a03?w=800&q=80',
    },
  };

  const products: {
    name: string;
    category: string;
    description: string;
    cover_image: string;
    images: string[];
  }[] = [
    {
      name: '四川安岳黄柠檬',
      category: '鲜果',
      description: '正宗安岳柠檬，皮薄多汁，香气浓郁',
      cover_image: IMG.fruit.anyuanCover,
      images: [IMG.fruit.lemon1, IMG.fruit.lemon2, IMG.fruit.lemon3, IMG.fruit.lemon4, IMG.fruit.lemon5],
    },
    {
      name: '云南青柠檬',
      category: '鲜果',
      description: '云南特产青柠檬，酸度更高，适合饮品',
      cover_image: IMG.fruit.yunnanCover,
      images: [IMG.fruit.lemon2, IMG.fruit.lemon1, IMG.fruit.lemon5, IMG.fruit.lemon3, IMG.fruit.lemon4],
    },
    {
      name: '海南香水柠檬',
      category: '鲜果',
      description: '果皮清香，香气浓郁，适合做冷泡饮',
      cover_image: IMG.fruit.hainanCover,
      images: [IMG.fruit.lemon3, IMG.fruit.lemon4, IMG.fruit.anyuanCover, IMG.fruit.lemon1, IMG.fruit.lemon2],
    },
    {
      name: '广西无籽柠檬',
      category: '鲜果',
      description: '籽少汁足，切片冲泡更省心',
      cover_image: IMG.fruit.guangxiCover,
      images: [
        IMG.fruit.anyuanCover,
        IMG.fruit.lemon1,
        IMG.fruit.lemon2,
        IMG.fruit.lemon3,
        IMG.fruit.lemon4,
      ],
    },
    {
      name: '柠檬蜂蜜饮品',
      category: '饮品',
      description: '独立包装，蜂蜜柠檬水，开盖即饮',
      cover_image: IMG.drink.cover,
      images: [IMG.drink.g2, IMG.drink.g3, IMG.drink.g4, IMG.drink.g5, IMG.drink.g2],
    },
    {
      name: '柠檬红茶包',
      category: '饮品',
      description: '柠檬红茶三角茶包，冷泡热泡皆宜',
      cover_image: IMG.drink.g2,
      images: [IMG.drink.cover, IMG.drink.g3, IMG.drink.g4, IMG.drink.g5, IMG.drink.g2],
    },
    {
      name: '柠檬苏打气泡饮',
      category: '饮品',
      description: '低糖清爽，冰镇后口感更佳',
      cover_image: IMG.drink.g3,
      images: [IMG.drink.g2, IMG.drink.cover, IMG.drink.g4, IMG.drink.g5, IMG.drink.g3],
    },
    {
      name: '柠檬姜茶冲饮',
      category: '饮品',
      description: '姜香与柠檬酸香结合，暖饮推荐',
      cover_image: IMG.drink.g4,
      images: [IMG.drink.g3, IMG.drink.g2, IMG.drink.cover, IMG.drink.g5, IMG.drink.g4],
    },
    {
      name: '柠檬冻干片',
      category: '零食',
      description: 'FD冻干技术，锁住柠檬原味',
      cover_image: IMG.snack.cover,
      images: [IMG.snack.g2, IMG.snack.g3, IMG.snack.g4, IMG.snack.g5, IMG.snack.g2],
    },
    {
      name: '柠檬夹心软糖',
      category: '零食',
      description: '酸甜平衡，休闲追剧小零食',
      cover_image: IMG.snack.g2,
      images: [IMG.snack.cover, IMG.snack.g3, IMG.snack.g4, IMG.snack.g5, IMG.snack.g3],
    },
    {
      name: '柠檬果脯条',
      category: '零食',
      description: '果香浓郁，独立小包装便携',
      cover_image: IMG.snack.g3,
      images: [IMG.snack.g2, IMG.snack.cover, IMG.snack.g4, IMG.snack.g5, IMG.snack.g4],
    },
    {
      name: '柠檬护肤面膜',
      category: '护肤',
      description: '柠檬精华面膜，补水美白提亮',
      cover_image: IMG.beauty.cover,
      images: [IMG.beauty.g2, IMG.beauty.g3, IMG.beauty.g4, IMG.beauty.g5, IMG.beauty.g2],
    },
    {
      name: '柠檬净澈洁面乳',
      category: '护肤',
      description: '温和清洁，洗后清爽不紧绷',
      cover_image: IMG.beauty.g2,
      images: [IMG.beauty.cover, IMG.beauty.g3, IMG.beauty.g4, IMG.beauty.g5, IMG.beauty.g3],
    },
    {
      name: '柠檬焕亮身体乳',
      category: '护肤',
      description: '轻薄好吸收，日常保湿提亮肤感',
      cover_image: IMG.beauty.g3,
      images: [IMG.beauty.g2, IMG.beauty.cover, IMG.beauty.g4, IMG.beauty.g5, IMG.beauty.g4],
    },
  ];

  const productIds: number[] = [];
  for (const p of products) {
    const result = await AppDataSource.query(
      `INSERT INTO products (name, category, description, tags, cover_image, images, sales_count, rating, is_active)
       VALUES ($1, $2, $3, $4, $5, $6, 0, 4.8, true) RETURNING id`,
      [p.name, p.category, p.description, ['柠檬', p.category], p.cover_image, p.images],
    );
    productIds.push(result[0].id);
  }
  console.log(`✅ ${products.length} 个商品`);

  // 5. SKU
  function getSkuConfigs(product: (typeof products)[number]) {
    if (product.category === '鲜果') {
      const originByName: Record<string, string> = {
        四川安岳黄柠檬: '四川',
        云南青柠檬: '云南',
        海南香水柠檬: '海南',
        广西无籽柠檬: '广西',
      };
      const origin = originByName[product.name] ?? '四川';
      return [
        ['3斤装', 22.8, 18.8, { weight: '3斤', origin }],
        ['5斤装', 34.8, 27.8, { weight: '5斤', origin }],
      ];
    }
    if (product.category === '饮品') {
      return [
        ['10包/盒', 32.9, 26.9, { pack: '10包', scene: '即饮' }],
        ['30包/盒', 86.9, 72.9, { pack: '30包', scene: '囤货' }],
      ];
    }
    if (product.category === '零食') {
      return [
        ['罐装30g', 21.9, 17.9, { size: '30g', scene: '便携' }],
        ['罐装60g', 38.9, 31.9, { size: '60g', scene: '家庭' }],
      ];
    }
    return [
      ['5片装', 45.9, 36.9, { pieces: '5', scene: '试用' }],
      ['10片装', 82.9, 68.9, { pieces: '10', scene: '周期护理' }],
    ];
  }

  for (let i = 0; i < productIds.length; i++) {
    const productId = productIds[i];
    const product = products[i];
    const skuConfigs = getSkuConfigs(product);

    for (const cfg of skuConfigs) {
      await AppDataSource.query(
        `INSERT INTO product_skus (product_id, name, price, sale_price, stock, specs, is_active)
         VALUES ($1, $2, $3, $4, 999, $5, true)`,
        [productId, cfg[0], cfg[1], cfg[2], cfg[3]],
      );
    }
  }
  console.log(`✅ ${productIds.length * 2} 个 SKU`);

  await AppDataSource.destroy();
  console.log('\n🎉 种子数据初始化完成！');
}

seed().catch(console.error);
