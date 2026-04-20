# Lemon 生产部署指南（单机版）

本指南适用于以下架构：

- `www.example.com` -> `apps/fe`（3001）
- `admin.example.com` -> `apps/admin`（3002）
- `api.example.com` -> `services/api`（3000）

由 Nginx 统一接入，PM2 守护 Node 进程。

## 1. 服务器准备

以 Ubuntu 22.04 为例，安装基础依赖：

```bash
sudo apt update
sudo apt install -y nginx postgresql postgresql-contrib certbot python3-certbot-nginx
curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
sudo apt install -y nodejs
sudo npm i -g pnpm pm2
```

## 2. 拉取代码与安装依赖

```bash
git clone <your_repo_url> Lemon
cd Lemon
pnpm install --frozen-lockfile
```

## 3. 配置生产环境变量

```bash
cp services/api/.env.production.example services/api/.env
cp apps/fe/.env.production.example apps/fe/.env.production
cp apps/admin/.env.production.example apps/admin/.env.production
```

然后编辑上面 3 个文件，替换为你的真实域名与密码。

## 4. 初始化数据库

确保 Postgres 已创建 `lemon_planet_prod` 数据库，并让 API 的 `DB_*` 指向它。

执行迁移与种子（首次部署建议执行）：

```bash
pnpm --filter @lemon-planet/api migration:run
pnpm --filter @lemon-planet/api seed
```

## 5. 构建项目

```bash
pnpm build
```

## 6. PM2 启动服务

使用根目录的 `ecosystem.config.cjs`：

```bash
pm2 start ecosystem.config.cjs
pm2 status
pm2 save
pm2 startup
```

## 7. 配置 Nginx

1) 复制模板：

```bash
sudo cp infra/deploy/nginx/lemon.conf.example /etc/nginx/sites-available/lemon.conf
```

2) 编辑域名（把 `example.com` 替换成你的域名）

3) 启用配置并重载：

```bash
sudo ln -s /etc/nginx/sites-available/lemon.conf /etc/nginx/sites-enabled/lemon.conf
sudo nginx -t
sudo systemctl reload nginx
```

## 8. 申请 HTTPS 证书

```bash
sudo certbot --nginx -d www.example.com -d admin.example.com -d api.example.com
```

证书自动续期检查：

```bash
sudo certbot renew --dry-run
```

## 9. 发布与回滚建议

发布流程：

1. `git pull`
2. `pnpm install --frozen-lockfile`
3. `pnpm build`
4. `pm2 restart ecosystem.config.cjs`

回滚方式：

- 回到上一版本 commit 后重复发布流程

## 10. 验收清单

- `https://www.example.com` 正常访问
- `https://admin.example.com` 可登录并管理数据
- `https://api.example.com/api/v1/...` 接口可达
- 前台和后台均请求到线上 API（无 localhost）
- `pm2 status` 全部 online
- `sudo nginx -t` 通过
