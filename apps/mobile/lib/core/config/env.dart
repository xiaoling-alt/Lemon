class Env {
  // 临时默认本地开发地址；真机调试请换成你电脑局域网 IP 或线上地址。
  static const String apiBaseUrl =
      String.fromEnvironment('API_BASE_URL', defaultValue: 'http://127.0.0.1:3000/api/v1');
}
