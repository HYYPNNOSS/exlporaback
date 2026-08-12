import { Controller, Get, Post, Body, Param, Query, UseGuards, Req } from '@nestjs/common';
import { ConversationsService } from './conversations.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

@Controller('conversations')
@UseGuards(JwtAuthGuard)
export class ConversationsController {
  constructor(private readonly conversationsService: ConversationsService) {}

  @Post()
  async findOrCreate(@Body() body: { otherUserId: string }, @Req() req: any) {
    return this.conversationsService.findOrCreate(req.user.id, body.otherUserId);
  }

  @Get()
  async findAll(@Req() req: any) {
    return this.conversationsService.findAll(req.user.id);
  }

  @Get(':id/messages')
  async getMessages(
    @Param('id') id: string,
    @Query('page') page: string,
    @Req() req: any,
  ) {
    return this.conversationsService.getMessages(id, req.user.id, parseInt(page) || 1);
  }

  @Post(':id/messages')
  async sendMessage(
    @Param('id') id: string,
    @Body() body: { content: string },
    @Req() req: any,
  ) {
    return this.conversationsService.sendMessage(id, req.user.id, body.content);
  }
}
