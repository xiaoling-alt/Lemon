import {
  WebSocketGateway,
  WebSocketServer,
  OnGatewayConnection,
  OnGatewayDisconnect,
} from '@nestjs/websockets';
import type { Server, Socket } from 'socket.io';
import { JwtService } from '@nestjs/jwt';
import { Logger } from '@nestjs/common';
import { RealtimeEvent } from './realtime.types';

@WebSocketGateway({
  cors: { origin: '*', credentials: true },
  namespace: '/realtime',
})
export class RealtimeGateway implements OnGatewayConnection, OnGatewayDisconnect {
  private readonly logger = new Logger(RealtimeGateway.name);

  constructor(private jwtService: JwtService) {}

  @WebSocketServer()
  server: Server;

  async handleConnection(client: Socket) {
    const token =
      (client.handshake.auth as any)?.token
      || (client.handshake.headers?.authorization?.toString() || '').replace(/^Bearer\s+/i, '');
    if (!token) {
      client.disconnect(true);
      return;
    }
    try {
      const payload = this.jwtService.verify(token) as { sub?: number };
      const userId = Number(payload?.sub);
      if (!Number.isFinite(userId) || userId <= 0) {
        client.disconnect(true);
        return;
      }
      await client.join(this.userRoom(userId));
      client.data.userId = userId;
      client.emit('ready', { ok: true, userId });
    } catch (e) {
      this.logger.debug(`ws auth failed: ${(e as Error)?.message || e}`);
      client.disconnect(true);
    }
  }

  handleDisconnect(_client: Socket) {}

  userRoom(userId: number) {
    return `user:${userId}`;
  }

  emitToUser(userId: number, event: RealtimeEvent) {
    this.server.to(this.userRoom(userId)).emit('event', event);
  }

  emitAll(event: RealtimeEvent) {
    this.server.emit('event', event);
  }
}

