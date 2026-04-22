import 'package:flutter/material.dart';

import '../articles/articles_page.dart';
import '../auth/auth_session.dart';
import '../auth/login_page.dart';
import '../cart/cart_page.dart';
import 'addresses_page.dart';
import 'member_meta.dart';
import 'nickname_page.dart';
import 'password_page.dart';
import 'points_info_page.dart';
import 'reviews_page.dart';
import '../../core/realtime/realtime_client.dart';
import 'dart:async';

class ProfilePage extends StatefulWidget {
  const ProfilePage({super.key});

  static const routeName = '/profile';

  @override
  State<ProfilePage> createState() => _ProfilePageState();
}

class _ProfilePageState extends State<ProfilePage> {
  MemberMeta _meta = MemberMeta.empty();
  bool _loadingMeta = true;
  String? _checkInMsg;
  StreamSubscription<RealtimeEvent>? _rtSub;

  @override
  void initState() {
    super.initState();
    _loadMeta();
    _rtSub = RealtimeClient.instance.events.listen((evt) {
      if (!mounted) return;
      if (evt.type == 'profile.updated') {
        setState(() {});
      }
    });
  }

  @override
  void dispose() {
    _rtSub?.cancel();
    super.dispose();
  }

  Future<void> _loadMeta() async {
    final m = await MemberMeta.load();
    if (!mounted) return;
    setState(() {
      _meta = m;
      _loadingMeta = false;
    });
  }

  Future<void> _checkIn() async {
    final r = await MemberMeta.checkIn();
    if (!mounted) return;
    setState(() {
      _meta = r.meta;
      _checkInMsg = r.message;
    });
    if (r.success) {
      Future.delayed(const Duration(seconds: 3), () {
        if (!mounted) return;
        setState(() => _checkInMsg = null);
      });
    }
  }

  Future<bool> _ensureLogin() async {
    if (AuthSession.instance.isLoggedIn) return true;
    await Navigator.pushNamed(context, LoginPage.routeName);
    if (mounted) setState(() {});
    return AuthSession.instance.isLoggedIn;
  }

  @override
  Widget build(BuildContext context) {
    final session = AuthSession.instance;
    final isLoggedIn = session.isLoggedIn;
    final nickname = session.nickname.trim();
    final phone = session.phone.trim();
    final today = MemberMeta.today();
    final alreadyChecked = _meta.lastCheckInDate == today;

    return Scaffold(
      appBar: AppBar(title: const Text('个人中心')),
      body: ListView(
        padding: const EdgeInsets.all(16),
        children: [
          Container(
            padding: const EdgeInsets.all(16),
            decoration: BoxDecoration(
              borderRadius: BorderRadius.circular(16),
              gradient: const LinearGradient(
                colors: [Color(0xFFDAEDB1), Color(0xFFBBD977)],
                begin: Alignment.topLeft,
                end: Alignment.bottomRight,
              ),
            ),
            child: Row(
              children: [
                const CircleAvatar(
                  radius: 28,
                  child: Icon(Icons.person_outline),
                ),
                const SizedBox(width: 12),
                Expanded(
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Text(
                        isLoggedIn
                            ? (nickname.isEmpty ? '柠檬用户' : nickname)
                            : '未登录用户',
                        style: Theme.of(context).textTheme.titleMedium?.copyWith(
                              fontWeight: FontWeight.w700,
                            ),
                      ),
                      const SizedBox(height: 4),
                      Text(
                        isLoggedIn
                            ? (phone.isEmpty ? '未绑定手机号' : phone)
                            : '登录后可查看订单、管理地址',
                      ),
                      const SizedBox(height: 10),
                      Wrap(
                        spacing: 10,
                        runSpacing: 8,
                        children: [
                          Chip(
                            label: Text(_loadingMeta ? '积分：—' : '积分：${_meta.points}'),
                            visualDensity: VisualDensity.compact,
                          ),
                          Chip(
                            label: Text(_loadingMeta ? '成长值：—' : '成长值：${_meta.growth}'),
                            visualDensity: VisualDensity.compact,
                          ),
                          Chip(
                            label: Text(_loadingMeta ? '连签：—' : '连签：${_meta.checkInStreak} 天'),
                            visualDensity: VisualDensity.compact,
                          ),
                        ],
                      ),
                    ],
                  ),
                ),
                FilledButton(
                  onPressed: !isLoggedIn
                      ? () async {
                          await Navigator.pushNamed(context, LoginPage.routeName);
                          if (!mounted) return;
                          setState(() {});
                        }
                      : (alreadyChecked ? null : _checkIn),
                  child: Text(!isLoggedIn ? '去登录' : (alreadyChecked ? '已签到' : '签到')),
                ),
              ],
            ),
          ),
          if (_checkInMsg != null) ...[
            const SizedBox(height: 10),
            Text(
              _checkInMsg!,
              style: Theme.of(context).textTheme.bodySmall,
            ),
          ],
          const SizedBox(height: 14),
          _ProfileEntry(
            icon: Icons.person_outline,
            title: '修改昵称',
            desc: '更新个人展示昵称',
            onTap: () async {
              final ok = await _ensureLogin();
              if (!ok || !context.mounted) return;
              final changed = await Navigator.pushNamed(context, NicknamePage.routeName);
              if (changed == true && mounted) setState(() {});
            },
          ),
          const SizedBox(height: 10),
          _ProfileEntry(
            icon: Icons.lock_reset_outlined,
            title: '修改密码',
            desc: '验证原密码后设置新密码',
            onTap: () async {
              final ok = await _ensureLogin();
              if (!ok || !context.mounted) return;
              Navigator.pushNamed(context, PasswordPage.routeName);
            },
          ),
          const SizedBox(height: 10),
          _ProfileEntry(
            icon: Icons.receipt_long_outlined,
            title: '我的订单',
            desc: '查看订单状态与支付结果',
            onTap: () async {
              final ok = await _ensureLogin();
              if (!ok || !context.mounted) return;
              Navigator.pushNamed(
                context,
                CartPage.routeName,
                arguments: const {'initialTab': 1},
              );
            },
          ),
          const SizedBox(height: 10),
          _ProfileEntry(
            icon: Icons.location_on_outlined,
            title: '收货地址',
            desc: '新增、编辑、删除与默认地址',
            onTap: () async {
              final ok = await _ensureLogin();
              if (!ok || !context.mounted) return;
              Navigator.pushNamed(context, AddressesPage.routeName);
            },
          ),
          const SizedBox(height: 10),
          _ProfileEntry(
            icon: Icons.shopping_cart_outlined,
            title: '购物车',
            desc: '去结算与下单',
            onTap: () => Navigator.pushNamed(context, CartPage.routeName),
          ),
          const SizedBox(height: 10),
          _ProfileEntry(
            icon: Icons.auto_stories_outlined,
            title: '科普文章',
            desc: '浏览柠檬知识文章',
            onTap: () => Navigator.pushNamed(context, ArticlesPage.routeName),
          ),
          const SizedBox(height: 10),
          _ProfileEntry(
            icon: Icons.card_giftcard_outlined,
            title: '积分与会员说明',
            desc: '规则、兑换与等级权益（说明页）',
            onTap: () => Navigator.pushNamed(context, PointsInfoPage.routeName),
          ),
          const SizedBox(height: 10),
          _ProfileEntry(
            icon: Icons.chat_bubble_outline,
            title: '用户口碑',
            desc: '看看大家怎么说（占位页）',
            onTap: () => Navigator.pushNamed(context, ReviewsPage.routeName),
          ),
          const SizedBox(height: 16),
          OutlinedButton.icon(
            onPressed: !isLoggedIn
                ? null
                : () async {
                    await AuthSession.instance.clear();
                    if (!context.mounted) return;
                    ScaffoldMessenger.of(context).showSnackBar(
                      const SnackBar(content: Text('已退出登录')),
                    );
                    Navigator.popUntil(context, (route) => route.isFirst);
                  },
            icon: const Icon(Icons.logout),
            label: const Text('退出登录'),
          ),
        ],
      ),
    );
  }
}

class _ProfileEntry extends StatelessWidget {
  const _ProfileEntry({
    required this.icon,
    required this.title,
    required this.desc,
    required this.onTap,
  });

  final IconData icon;
  final String title;
  final String desc;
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
        trailing: const Icon(Icons.chevron_right),
        onTap: onTap,
      ),
    );
  }
}
