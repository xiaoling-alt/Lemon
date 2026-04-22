import 'dart:convert';

import 'package:http/http.dart' as http;

import '../config/env.dart';

class ApiClient {
  ApiClient({http.Client? client}) : _client = client ?? http.Client();

  final http.Client _client;
  static String? _bearerToken;

  static void setBearerToken(String? token) {
    _bearerToken = token;
  }

  Uri _uri(String path, [Map<String, String>? query]) {
    final normalizedPath = path.startsWith('/') ? path.substring(1) : path;
    final base = Uri.parse(Env.apiBaseUrl);
    return base.replace(
      path: '${base.path.replaceFirst(RegExp(r'/$'), '')}/$normalizedPath',
      queryParameters: query,
    );
  }

  Map<String, String> _headers([Map<String, String>? headers]) {
    return {
      'Content-Type': 'application/json',
      if (_bearerToken != null && _bearerToken!.isNotEmpty)
        'Authorization': 'Bearer $_bearerToken',
      ...?headers,
    };
  }

  Future<dynamic> requestJson(
    String method,
    String path, {
    Map<String, String>? query,
    Map<String, String>? headers,
    Object? body,
  }) async {
    final request = http.Request(method, _uri(path, query))
      ..headers.addAll(_headers(headers));
    if (body != null) {
      request.body = jsonEncode(body);
    }
    final response = await _client.send(request);
    final raw = await response.stream.bytesToString();
    if (response.statusCode < 200 || response.statusCode >= 300) {
      throw ApiException(
        statusCode: response.statusCode,
        message: _extractMessage(raw) ?? 'Request failed: ${response.statusCode}',
      );
    }
    if (raw.isEmpty) return null;
    return jsonDecode(raw);
  }

  Future<Map<String, dynamic>> getJson(
    String path, {
    Map<String, String>? query,
    Map<String, String>? headers,
  }) async {
    final decoded = await requestJson(
      'GET',
      path,
      query: query,
      headers: headers,
    );
    if (decoded is! Map<String, dynamic>) {
      throw const ApiException(statusCode: 500, message: 'Unexpected payload.');
    }
    return decoded;
  }

  Future<List<dynamic>> getList(
    String path, {
    Map<String, String>? query,
    Map<String, String>? headers,
  }) async {
    final decoded = await requestJson('GET', path, query: query, headers: headers);
    if (decoded is! List<dynamic>) {
      throw const ApiException(statusCode: 500, message: 'Unexpected payload.');
    }
    return decoded;
  }

  Future<Map<String, dynamic>> postJson(String path, {Object? body}) async {
    final decoded = await requestJson('POST', path, body: body);
    if (decoded is! Map<String, dynamic>) {
      throw const ApiException(statusCode: 500, message: 'Unexpected payload.');
    }
    return decoded;
  }

  Future<Map<String, dynamic>> patchJson(String path, {Object? body}) async {
    final decoded = await requestJson('PATCH', path, body: body);
    if (decoded is! Map<String, dynamic>) {
      throw const ApiException(statusCode: 500, message: 'Unexpected payload.');
    }
    return decoded;
  }

  Future<void> delete(String path) async {
    await requestJson('DELETE', path);
  }

  String? _extractMessage(String raw) {
    try {
      final decoded = jsonDecode(raw);
      if (decoded is Map<String, dynamic>) {
        final m = decoded['message'];
        if (m is String && m.isNotEmpty) return m;
      }
    } catch (_) {
      return null;
    }
    return null;
  }
}

class ApiException implements Exception {
  const ApiException({
    required this.statusCode,
    required this.message,
  });

  final int statusCode;
  final String message;

  @override
  String toString() => 'ApiException($statusCode): $message';
}
