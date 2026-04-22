import 'package:shared_preferences/shared_preferences.dart';

class CheckInResult {
  CheckInResult({
    required this.success,
    required this.message,
    required this.meta,
  });

  final bool success;
  final String message;
  final MemberMeta meta;
}

class MemberMeta {
  MemberMeta({
    required this.points,
    required this.growth,
    required this.checkInStreak,
    required this.lastCheckInDate,
  });

  final int points;
  final int growth;
  final int checkInStreak;
  final String lastCheckInDate; // yyyy-MM-dd

  static const _kPoints = 'member_points';
  static const _kGrowth = 'member_growth';
  static const _kStreak = 'member_checkin_streak';
  static const _kLastDate = 'member_last_checkin_date';

  static MemberMeta empty() => MemberMeta(
        points: 0,
        growth: 0,
        checkInStreak: 0,
        lastCheckInDate: '',
      );

  static Future<MemberMeta> load() async {
    final prefs = await SharedPreferences.getInstance();
    return MemberMeta(
      points: prefs.getInt(_kPoints) ?? 0,
      growth: prefs.getInt(_kGrowth) ?? 0,
      checkInStreak: prefs.getInt(_kStreak) ?? 0,
      lastCheckInDate: prefs.getString(_kLastDate) ?? '',
    );
  }

  static Future<void> save(MemberMeta meta) async {
    final prefs = await SharedPreferences.getInstance();
    await prefs.setInt(_kPoints, meta.points);
    await prefs.setInt(_kGrowth, meta.growth);
    await prefs.setInt(_kStreak, meta.checkInStreak);
    await prefs.setString(_kLastDate, meta.lastCheckInDate);
  }

  static String today() {
    final d = DateTime.now();
    return '${d.year}-${d.month.toString().padLeft(2, '0')}-${d.day.toString().padLeft(2, '0')}';
  }

  static Future<CheckInResult> checkIn() async {
    final meta = await load();
    final t = today();
    if (meta.lastCheckInDate == t) {
      return CheckInResult(success: false, message: '今日已签到', meta: meta);
    }
    int nextStreak = 1;
    if (meta.lastCheckInDate.isNotEmpty) {
      final last = DateTime.tryParse(meta.lastCheckInDate);
      if (last != null) {
        final yesterday = DateTime.now().subtract(const Duration(days: 1));
        final y =
            '${yesterday.year}-${yesterday.month.toString().padLeft(2, '0')}-${yesterday.day.toString().padLeft(2, '0')}';
        if (meta.lastCheckInDate == y) {
          nextStreak = meta.checkInStreak + 1;
        }
      }
    }
    final next = MemberMeta(
      points: meta.points + 10,
      growth: meta.growth + 5,
      checkInStreak: nextStreak,
      lastCheckInDate: t,
    );
    await save(next);
    return CheckInResult(
      success: true,
      message: '签到成功：+10 积分，+5 成长值',
      meta: next,
    );
  }
}

