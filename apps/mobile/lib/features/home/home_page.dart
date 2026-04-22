import 'package:flutter/material.dart';

import '../articles/articles_page.dart';
import '../auth/login_page.dart';
import '../cart/cart_page.dart';
import '../auth/auth_session.dart';
import '../profile/profile_page.dart';
import '../products/products_page.dart';

class HomePage extends StatelessWidget {
  const HomePage({super.key});

  static const routeName = '/';

  @override
  Widget build(BuildContext context) {
    final theme = Theme.of(context);
    return Scaffold(
      appBar: AppBar(title: const Text('Lemon Planet')),
      body: ListView(
        padding: const EdgeInsets.all(16),
        children: [
          Container(
            padding: const EdgeInsets.all(16),
            decoration: BoxDecoration(
              borderRadius: BorderRadius.circular(16),
              gradient: const LinearGradient(
                colors: [Color(0xFFB6D36D), Color(0xFF8DB64B)],
                begin: Alignment.topLeft,
                end: Alignment.bottomRight,
              ),
            ),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text(
                  '商城移动端（Phase 5）',
                  style: theme.textTheme.headlineSmall?.copyWith(
                    color: Colors.white,
                    fontWeight: FontWeight.w700,
                  ),
                ),
                const SizedBox(height: 10),
                const Text(
                  '已完成：项目骨架 + 商品列表 + 搜索筛选 + 分页加载',
                  style: TextStyle(color: Colors.white),
                ),
                const SizedBox(height: 14),
                FilledButton.icon(
                  style: FilledButton.styleFrom(
                    backgroundColor: Colors.white,
                    foregroundColor: const Color(0xFF476A1A),
                  ),
                  onPressed: () =>
                      Navigator.pushNamed(context, ProductsPage.routeName),
                  icon: const Icon(Icons.storefront_outlined),
                  label: const Text('进入商品列表'),
                ),
              ],
            ),
          ),
          const SizedBox(height: 16),
          const Row(
            children: [
              Expanded(
                child: _StatCard(
                  title: '阶段进度',
                  value: '2 / 6',
                  subtitle: '已完成核心浏览',
                  icon: Icons.flag_outlined,
                ),
              ),
              SizedBox(width: 10),
              Expanded(
                child: _StatCard(
                  title: '接口联通',
                  value: '100%',
                  subtitle: '复用 Phase 1 API',
                  icon: Icons.hub_outlined,
                ),
              ),
            ],
          ),
          const SizedBox(height: 18),
          Text('快捷入口', style: theme.textTheme.titleMedium),
          const SizedBox(height: 10),
          _FeatureTile(
            title: '商品浏览',
            desc: '商品列表、详情、搜索筛选与分页加载',
            icon: Icons.shopping_bag_outlined,
            actionText: '去逛逛',
            onTap: () => Navigator.pushNamed(context, ProductsPage.routeName),
          ),
          const SizedBox(height: 10),
          _FeatureTile(
            title: '购物车与下单',
            desc: '支持加购、改数量、下单与模拟支付',
            icon: Icons.shopping_cart_checkout_outlined,
            actionText: '去购物车',
            onTap: () => Navigator.pushNamed(
              context,
              AuthSession.instance.isLoggedIn ? CartPage.routeName : LoginPage.routeName,
            ),
          ),
          const SizedBox(height: 10),
          _FeatureTile(
            title: '登录与个人中心',
            desc: '登录注册、个人资料、地址与订单入口',
            icon: Icons.person_outline,
            actionText: '去查看',
            onTap: () => Navigator.pushNamed(context, ProfilePage.routeName),
          ),
          const SizedBox(height: 10),
          _FeatureTile(
            title: '科普文章',
            desc: '浏览知识科普内容，支持分页与详情阅读',
            icon: Icons.auto_stories_outlined,
            actionText: '去阅读',
            onTap: () => Navigator.pushNamed(context, ArticlesPage.routeName),
          ),
          const SizedBox(height: 18),
          Text('本周开发目标', style: theme.textTheme.titleMedium),
          const SizedBox(height: 8),
          const _TodoLine(text: '完善个人中心与地址管理（进行中）'),
          const _TodoLine(text: '完善文章详情阅读体验（进行中）'),
          const _TodoLine(text: '双端打包与发布配置（待开始）'),
        ],
      ),
    );
  }
}

class _StatCard extends StatelessWidget {
  const _StatCard({
    required this.title,
    required this.value,
    required this.subtitle,
    required this.icon,
  });

  final String title;
  final String value;
  final String subtitle;
  final IconData icon;

  @override
  Widget build(BuildContext context) {
    return Container(
      padding: const EdgeInsets.all(12),
      decoration: BoxDecoration(
        borderRadius: BorderRadius.circular(12),
        border: Border.all(color: Colors.black12),
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Icon(icon, size: 18),
          const SizedBox(height: 8),
          Text(title, style: Theme.of(context).textTheme.bodySmall),
          const SizedBox(height: 4),
          Text(
            value,
            style: Theme.of(context).textTheme.titleLarge?.copyWith(
                  fontWeight: FontWeight.w700,
                ),
          ),
          const SizedBox(height: 4),
          Text(subtitle, style: Theme.of(context).textTheme.bodySmall),
        ],
      ),
    );
  }
}

class _FeatureTile extends StatelessWidget {
  const _FeatureTile({
    required this.title,
    required this.desc,
    required this.icon,
    required this.actionText,
    required this.onTap,
  });

  final String title;
  final String desc;
  final IconData icon;
  final String actionText;
  final VoidCallback onTap;

  @override
  Widget build(BuildContext context) {
    return Card(
      margin: EdgeInsets.zero,
      child: ListTile(
        contentPadding: const EdgeInsets.symmetric(horizontal: 14, vertical: 8),
        leading: Icon(icon),
        title: Text(title),
        subtitle: Text(desc),
        trailing: FilledButton.tonal(
          onPressed: onTap,
          child: Text(actionText),
        ),
      ),
    );
  }
}

class _TodoLine extends StatelessWidget {
  const _TodoLine({required this.text});

  final String text;

  @override
  Widget build(BuildContext context) {
    return Padding(
      padding: const EdgeInsets.only(bottom: 6),
      child: Row(
        children: [
          const Icon(Icons.check_circle_outline, size: 18, color: Colors.green),
          const SizedBox(width: 8),
          Expanded(child: Text(text)),
        ],
      ),
    );
  }
}
