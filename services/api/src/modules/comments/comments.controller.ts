import {
  Body, Controller, Get, Param, ParseIntPipe, Post, Query, Request, UseGuards,
} from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { CommentsService } from './comments.service';

@Controller('comments')
export class CommentsController {
  constructor(private commentsService: CommentsService) {}

  @Get()
  async findByEntity(
    @Query('scope') scope: string,
    @Query('entity_id') entityId: string,
  ): Promise<any> {
    return this.commentsService.findByEntity(scope, entityId);
  }

  @Post()
  @UseGuards(AuthGuard('jwt'))
  async create(@Request() req, @Body() dto: any): Promise<any> {
    return this.commentsService.create(req.user.userId, dto);
  }

  @Post(':id/like')
  @UseGuards(AuthGuard('jwt'))
  async toggleLike(@Request() req, @Param('id', ParseIntPipe) id: number): Promise<any> {
    return this.commentsService.toggleLike(req.user.userId, id);
  }
}

