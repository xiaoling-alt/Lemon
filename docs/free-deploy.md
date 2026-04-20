# Lemon 免费部署清单（Vercel + Render + Neon）

本方案适合无预算阶段，目标是快速拿到 3 个可访问链接：

- 前台（`apps/fe`）-> Vercel
- 后台（`apps/admin`）-> Vercel
- API（`services/api`）-> Render
- PostgreSQL -> Neon

## 1. 准备 Neon 数据库

1. 注册并登录 [Neon](https://neon.tech/)
2. 新建 Project
3. 记录连接参数：`host`、`database`、`user`、`password`、`port(5432)`

## 2. 部署 API 到 Render

1. 登录 [Render](https://render.com/)
2. 选择 **New +** -> **Blueprint**
3. 连接本仓库并选择 `render.yaml`
4. 在 Render 页面补全这些密钥型变量（`sync: false` 的项）：
   - `DB_HOST`
   - `DB_USER`
   - `DB_PASSWORD`
   - `DB_NAME`
   - `JWT_SECRET`
   - （可选）`REDIS_HOST` / `REDIS_PORT`

> 默认已开启 `DB_SSL=true` 和 `DB_SSL_REJECT_UNAUTHORIZED=false`，适配 Neon 常见连接方式。

部署完成后记录 API 地址，例如：

`https://lemon-api.onrender.com`

## 3. 部署前台到 Vercel

1. 登录 [Vercel](https://vercel.com/)
2. New Project -> 导入本仓库
3. Root Directory 选择：`apps/fe`
4. Environment Variables：
   - `NEXT_PUBLIC_API_BASE_URL=https://<你的 render api 域名>/api/v1`
5. 点击 Deploy

## 4. 部署后台到 Vercel

1. 在 Vercel 再创建一个项目（同仓库）
2. Root Directory 选择：`apps/admin`
3. Environment Variables：
   - `NEXT_PUBLIC_API_BASE_URL=https://<你的 render api 域名>/api/v1`
4. 点击 Deploy

## 5. 首次验收

- 前台首页可打开
- 前台商品/文章可加载
- 后台登录可用
- 后台商品、订单、文章页面可请求数据

## 6. 常见问题

- **Render 冷启动慢**：免费层会休眠，首次请求可能要几十秒。
- **Vercel 还在请求 localhost**：确认已设置 `NEXT_PUBLIC_API_BASE_URL` 并重新部署。
- **Neon 连接报 SSL 错误**：检查 Render 变量 `DB_SSL=true`、`DB_SSL_REJECT_UNAUTHORIZED=false`。
