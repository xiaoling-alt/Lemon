import '../../core/network/api_client.dart';
import 'auth_session.dart';

class AuthRepository {
  AuthRepository({ApiClient? client}) : _client = client ?? ApiClient();

  final ApiClient _client;

  Future<void> login({
    required String phone,
    required String password,
  }) async {
    final payload = await _client.postJson(
      '/auth/login',
      body: {
        'phone': phone,
        'password': password,
      },
    );
    await _saveSession(payload);
  }

  Future<void> register({
    required String phone,
    required String password,
    required String nickname,
  }) async {
    final payload = await _client.postJson(
      '/auth/register',
      body: {
        'phone': phone,
        'password': password,
        'nickname': nickname,
      },
    );
    await _saveSession(payload);
  }

  Future<void> changePassword({
    required String currentPassword,
    required String newPassword,
  }) async {
    await _client.patchJson(
      '/auth/password',
      body: {
        'current_password': currentPassword,
        'new_password': newPassword,
      },
    );
  }

  Future<void> updateNickname({required String nickname}) async {
    final payload = await _client.patchJson(
      '/auth/profile',
      body: {'nickname': nickname},
    );
    final nextNickname = payload['nickname']?.toString() ?? nickname;
    await AuthSession.instance.updateNickname(nextNickname);
  }

  Future<void> _saveSession(Map<String, dynamic> payload) async {
    final token = payload['token']?.toString() ?? '';
    final user = payload['user'] as Map<String, dynamic>? ?? const {};
    if (token.isEmpty) {
      throw Exception('登录成功但未返回 token');
    }
    int? parseUserId(dynamic value) {
      if (value == null) return null;
      if (value is num) return value.toInt();
      if (value is String) return int.tryParse(value);
      return null;
    }
    await AuthSession.instance.setAuth(
      token: token,
      userId: parseUserId(user['id']),
      phone: user['phone']?.toString() ?? '',
      nickname: user['nickname']?.toString() ?? '',
    );
  }
}
