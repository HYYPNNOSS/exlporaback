import {
  WebSocketGateway,
  SubscribeMessage,
  MessageBody,
  ConnectedSocket,
  WebSocketServer,
  OnGatewayConnection,
  OnGatewayDisconnect,
} from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';
import { Logger } from '@nestjs/common';

@WebSocketGateway({
  cors: {
    origin: '*',
  },
})
export class WebsocketGateway implements OnGatewayConnection, OnGatewayDisconnect {
  @WebSocketServer()
  server: Server;

  private logger = new Logger('WebsocketGateway');

  handleConnection(client: Socket) {
    this.logger.log(`Client connected: ${client.id}`);
    // Emit initial mock update for MVP
    client.emit('location_update', { message: 'Connected to Explora Realtime Map' });
  }

  handleDisconnect(client: Socket) {
    this.logger.log(`Client disconnected: ${client.id}`);
  }

  @SubscribeMessage('send_message')
  handleMessage(
    @MessageBody() payload: { text: string; conversationId: string },
    @ConnectedSocket() client: Socket,
  ) {
    this.logger.log(`Message received: ${payload.text}`);
    // Broadcast the message back (MVP Chat logic)
    this.server.emit('receive_message', {
      ...payload,
      senderId: client.id,
      timestamp: new Date().toISOString(),
    });
    return { status: 'success' };
  }

  @SubscribeMessage('update_status')
  handleStatusUpdate(
    @MessageBody() payload: { userId: string; status: string; lat: number; lng: number },
  ) {
    // Broadcast status/location update to all clients
    this.server.emit('status_updated', payload);
  }
}
