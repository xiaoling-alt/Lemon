import '../../core/network/api_client.dart';
import '../../core/realtime/realtime_client.dart';
import 'package:shared_preferences/shared_preferences.dart';

class AuthSession {
  AuthSession._();

  static final AuthSession instance = AuthSession._();
  static const _kToken = 'auth_token';
  static const _kUserId = 'auth_user_id';
  static const _kPhone = 'auth_phone';
  static const _kNickname = 'auth_nickname';

  String? _token;
  int? userId;
  String phone = '';
  String nickname = '';

  bool get isLoggedIn => _token != null && _token!.isNotEmpty;
  String? get token => _token;

  Future<void> restore() async {
    final prefs = await SharedPreferences.getInstance();
    final token = prefs.getString(_kToken);
    if (token == null || token.isEmpty) {
      clear();
      return;
    }
    _token = token;
    userId = prefs.getInt(_kUserId);
    phone = prefs.getString(_kPhone) ?? '';
    nickname = prefs.getString(_kNickname) ?? '';
    ApiClient.setBearerToken(token);
    RealtimeClient.instance.connect(token: token);
  }

  Future<void> setAuth({
    required String token,
    required int? userId,
    required String phone,
    required String nickname,
  }) async {
    _token = token;
    this.userId = userId;
    this.phone = phone;
    this.nickname = nickname;
    ApiClient.setBearerToken(token);
    RealtimeClient.instance.connect(token: token);
    final prefs = await SharedPreferences.getInstance();
    await prefs.setString(_kToken, token);
    if (userId != null) {
      await prefs.setInt(_kUserId, userId);
    } else {
      await prefs.remove(_kUserId);
    }
    await prefs.setString(_kPhone, phone);
    await prefs.setString(_kNickname, nickname);
  }

  Future<void> updateNickname(String nickname) async {
    this.nickname = nickname;
    final prefs = await SharedPreferences.getInstance();
    await prefs.setString(_kNickname, nickname);
  }

  Future<void> clear() async {
    _token = null;
    userId = null;
    phone = '';
    nickname = '';
    ApiClient.setBearerToken(null);
    RealtimeClient.instance.disconnect();
    final prefs = await SharedPreferences.getInstance();
    await prefs.remove(_kToken);
    await prefs.remove(_kUserId);
    await prefs.remove(_kPhone);
    await prefs.remove(_kNickname);
  }
}
