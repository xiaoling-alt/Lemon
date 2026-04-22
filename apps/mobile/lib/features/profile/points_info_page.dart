import 'package:flutter/material.dart';

class PointsInfoPage extends StatelessWidget {
  const PointsInfoPage({super.key});

  static const routeName = '/profile/points';

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('积分与会员说明')),
      body: ListView(
        padding: const EdgeInsets.all(16),
        children: [
          Text(
            '说明',
            style: Theme.of(context).textTheme.titleMedium?.copyWith(
                  fontWeight: FontWeight.w700,
                ),
          ),
          const SizedBox(height: 10),
          const Text(
            '当前 App 端的积分/成长值/签到为 MVP 演示：数据保存在本机，不同设备不同步。\n\n'
            '后续如果要与账号体系完全同步，可在后端增加会员积分与签到接口，App/PC 共用同一套数据。',
          ),
          const SizedBox(height: 16),
          Text(
            '示例规则（与 PC 端一致）',
            style: Theme.of(context).textTheme.titleMedium?.copyWith(
                  fontWeight: FontWeight.w700,
                ),
          ),
          const SizedBox(height: 10),
          const _RuleLine(text: '每日签到：+10 积分，+5 成长值'),
          const _RuleLine(text: '连续签到：会累计 streak，用于展示'),
          const _RuleLine(text: '下单/活动：后续可扩展到后端发放积分'),
        ],
      ),
    );
  }
}

class _RuleLine extends StatelessWidget {
  const _RuleLine({required this.text});

  final String text;

  @override
  Widget build(BuildContext context) {
    return Padding(
      padding: const EdgeInsets.only(bottom: 8),
      child: Row(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          const Padding(
            padding: EdgeInsets.only(top: 2),
            child: Icon(Icons.check_circle_outline, size: 18, color: Colors.green),
          ),
          const SizedBox(width: 8),
          Expanded(child: Text(text)),
        ],
      ),
    );
  }
}

