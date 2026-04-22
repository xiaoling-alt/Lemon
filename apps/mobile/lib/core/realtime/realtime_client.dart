import 'dart:async';

import 'package:socket_io_client/socket_io_client.dart' as io;

import '../config/env.dart';

class RealtimeEvent {
  RealtimeEvent({required this.type, required this.ts, this.payload});

  final String type;
  final int ts;
  final Map<String, dynamic>? payload;

  factory RealtimeEvent.fromJson(Map<String, dynamic> json) {
    return RealtimeEvent(
      type: json['type']?.toString() ?? '',
      ts: (json['ts'] is num) ? (json['ts'] as num).toInt() : 0,
      payload: json['payload'] is Map<String, dynamic>
          ? (json['payload'] as Map<String, dynamic>)
          : null,
    );
  }
}

class RealtimeClient {
  RealtimeClient._();

  static final RealtimeClient instance = RealtimeClient._();

  io.Socket? _socket;
  final StreamController<RealtimeEvent> _events =
      StreamController<RealtimeEvent>.broadcast();

  Stream<RealtimeEvent> get events => _events.stream;

  String _resolveWsBase() {
    final base = Uri.parse(Env.apiBaseUrl);
    // http://host:3000/api/v1 -> http://host:3000
    return base.replace(path: '').toString().replaceAll(RegExp(r'/$'), '');
  }

  void connect({required String token}) {
    if (token.isEmpty) return;
    disconnect();
    final socket = io.io(
      '${_resolveWsBase()}/realtime',
      io.OptionBuilder()
          .setTransports(['websocket'])
          .enableReconnection()
          .setAuth({'token': token})
          .build(),
    );
    _socket = socket;

    socket.on('event', (data) {
      if (data is Map) {
        final json = Map<String, dynamic>.from(data);
        _events.add(RealtimeEvent.fromJson(json));
      }
    });
  }

  void disconnect() {
    _socket?.dispose();
    _socket = null;
  }
}

