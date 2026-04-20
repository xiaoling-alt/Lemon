# 🍋 柠檬星球 (LemonPlanet)

> 柠檬知识科普 + 柠檬商城 MVP 项目

---

## 技术栈

| 层 | 技术 |
|---|---|
| **PC 用户商城** | Next.js 14 (App Router) + TailwindCSS |
| **PC 管理后台** | React + Ant Design（规划中） |
| **App** | Flutter（规划中） |
| **后端 API** | NestJS (Node.js) |
| **数据库** | PostgreSQL 15 + Redis 7 |
| **文件存储** | MinIO (S3 兼容) |
| **鉴权** | JWT |
| **支付** | 模拟支付（MVP阶段） |

---

## 项目结构

```
Lemon/
├── apps/
│   └── fe/                         # Next.js PC 前端商城
│       ├── src/app/                # App Router 页面
│       │   ├── page.tsx            # 首页
│       │   ├── layout.tsx
│       │   └── globals.css
│       ├── package.json            # Next.js 14 + React 18 + TailwindCSS
│       ├── tailwind.config.ts
│       └── next.config.js
│
├── services/
│   └── api/                        # NestJS 后端 API
│       ├── src/
│       │   ├── main.ts
│       │   ├── app.module.ts
│       │   └── modules/
│       │       ├── auth/           # 登录/注册
│       │       ├── users/          # 用户
│       │       ├── addresses/      # 收货地址
│       │       ├── articles/       # 科普文章
│       │       ├── products/       # 商品 + SKU
│       │       ├── cart/           # 购物车
│       │       └── orders/         # 订单
│       └── package.json
│
├── infra/
│   ├── postgres/migrations/        # 数据库迁移脚本
│   └── deploy/                     # Docker 部署文件
│
├── docs/api/                       # API 文档（规划中）
│
└── README.md
```

---

## 快速启动

### 1. 启动基础设施（数据库 + Redis）

```bash
cd infra/deploy
docker-compose up -d postgres redis
```

### 2. 启动后端

```bash
cd services/api
cp .env.example .env
pnpm install
pnpm migration:run    # 执行建表 SQL
pnpm seed             # 填充测试数据
pnpm start:dev        # 启动服务 → http://localhost:3000/api/v1
```

### 3. 启动前端

```bash
cd apps/fe
pnpm install
pnpm dev              # 启动服务 → http://localhost:3001
```

---

## 测试账号

- 手机：`13800138000`
- 密码：`123456`

---

## 核心 API（14 个）

| 模块 | 接口 | 方法 | 鉴权 |
|------|------|------|------|
| 认证 | `/auth/register` | POST | ❌ |
| 认证 | `/auth/login` | POST | ❌ |
| 商品 | `/products` | GET | ❌ |
| 商品 | `/products/:id` | GET | ❌ |
| 文章 | `/articles` | GET | ❌ |
| 文章 | `/articles/:id` | GET | ❌ |
| 购物车 | `/cart` | GET | ✅ |
| 购物车 | `/cart` | POST | ✅ |
| 购物车 | `/cart/:id` | PATCH | ✅ |
| 购物车 | `/cart/:id` | DELETE | ✅ |
| 订单 | `/orders` | POST | ✅ |
| 订单 | `/orders` | GET | ✅ |
| 订单 | `/orders/:id` | GET | ✅ |
| 订单 | `/orders/:id/pay` | POST | ✅ |

---

## 开发路线（6 阶段，8 周 MVP）

- ✅ **Phase 1** — 数据库 + 后端骨架（Week 1）
- 🔄 **Phase 2** — PC 用户商城核心（Week 2~3）← 当前
- 📋 **Phase 3** — PC 管理后台（Week 4）
- 📋 **Phase 4** — PC 商城完善/科普模块（Week 5）
- 📋 **Phase 5** — App 开发（Week 6~7）
- 📋 **Phase 6** — 正式上线/支付接入（Week 8）

---

## 数据库 10 张表

`users` · `addresses` · `products` · `product_skus` · `articles` · `cart_items` · `orders` · `order_items`

---

## License

MIT © 2026 柠檬星球

---

## 生产部署

- 单机部署步骤见：`docs/deployment-production.md`
- PM2 配置：`ecosystem.config.cjs`
- Nginx 示例：`infra/deploy/nginx/lemon.conf.example`
- 免费部署步骤见：`docs/free-deploy.md`
