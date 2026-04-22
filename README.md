# 🍋 柠檬星球 (LemonPlanet)

> 柠檬知识科普 + 柠檬商城的全栈 MVP（PC + App + API + 实时同步）

---

## 当前完成度（2026-04）

### 已完成

- PC 商城主链路：登录注册、商品列表/详情、购物车、下单、订单、个人中心
- App（Flutter）主链路：登录注册、首页、商品列表/详情、购物车、下单、订单、个人中心
- 地址管理完整闭环：列表 / 新增 / 编辑 / 删除 / 设默认地址，并接入下单流程
- 科普文章模块：列表、详情、分页、刷新（PC + App）
- 评论模块后端化：支持通用实体评论（`product` / `article` / `service`）、回复、点赞
- 实时同步（Socket.IO）：购物车、订单、地址、个人资料、评论跨端同步

### 进行中 / 待完善

- 管理后台功能页（`apps/admin`）仍在完善中
- 评论审核、举报、敏感词等治理能力尚未接入
- 支付、物流、消息通知为后续增强项

---

## 技术栈

| 层 | 技术 |
|---|---|
| PC 用户商城 | Next.js 14 (App Router) + TailwindCSS |
| App 客户端 | Flutter 3.x |
| 后端 API | NestJS + TypeORM + PostgreSQL |
| 实时通信 | Socket.IO（NestJS Gateway / web + flutter client） |
| 鉴权 | JWT |
| 包管理 | pnpm（monorepo） |

---

## 项目结构

```text
Lemon/
├── apps/
│   ├── fe/                # Next.js PC 商城（3001）
│   ├── admin/             # Next.js 管理端（3002，持续建设）
│   └── mobile/            # Flutter App
├── services/
│   └── api/               # NestJS API（3000）
├── infra/
│   ├── deploy/            # docker / nginx / deploy 脚本
│   └── postgres/migrations
├── docs/
└── README.md
```

---

## 快速启动（本地联调）

### 1) 安装依赖

```bash
pnpm install
```

### 2) 启动基础设施（PostgreSQL / Redis）

```bash
cd infra/deploy
docker-compose up -d postgres redis
```

### 3) 启动后端 API（3000）

```bash
cd ../../services/api
pnpm migration:run
pnpm seed
pnpm start:dev
```

API 基础地址：`http://localhost:3000/api/v1`

### 4) 启动 PC 商城（3001）

```bash
cd ../../apps/fe
pnpm dev
```

访问：`http://localhost:3001`

### 5) 启动 App（Flutter）

```bash
cd ../mobile
flutter pub get
```

- Android 模拟器运行：

```bash
flutter run -d emulator-5554 --dart-define=API_BASE_URL=http://10.0.2.2:3000/api/v1
```

- Web 调试运行：

```bash
flutter run -d chrome --dart-define=API_BASE_URL=http://127.0.0.1:3000/api/v1
```

> Windows 首次跑 Android 如遇插件构建报错，请先开启“开发者模式（Developer Mode）”以支持 symlink。

---

## 测试账号

- 手机号：`13800138000`
- 密码：`123456`

---

## 主要模块（API）

- 认证：注册 / 登录 / 修改资料 / 修改密码
- 用户：个人信息
- 商品：列表 / 详情 / SKU
- 文章：列表 / 详情
- 地址：CRUD / 默认地址
- 购物车：增删改查 / 清空 / 套餐
- 订单：创建 / 列表 / 详情 / 模拟支付 / 取消
- 评论：列表 / 发表评论 / 回复 / 点赞（通用实体）
- 实时事件：`cart.updated`、`orders.updated`、`addresses.updated`、`profile.updated`、`comments.updated`

---

## 里程碑状态

- ✅ Phase 1：数据库与后端骨架
- ✅ Phase 2：PC 商城核心交易链路
- ✅ Phase 4：科普内容模块（PC + App）
- ✅ Phase 5：App 主链路与个人中心闭环
- ✅ 实时同步基础能力（WebSocket）
- 🔄 Phase 3：管理后台深化
- 📋 Phase 6：上线与生产化增强

---

## 生产部署

- 单机部署：`docs/deployment-production.md`
- PM2 配置：`ecosystem.config.cjs`
- Nginx 示例：`infra/deploy/nginx/lemon.conf.example`
- 免费部署参考：`docs/free-deploy.md`

---

## License

MIT © 2026 柠檬星球
