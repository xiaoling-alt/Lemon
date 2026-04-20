import {
  Controller, Get, Param, Query, ParseIntPipe, Post, Body, Patch, Delete, UseGuards,
} from '@nestjs/common';
import { ArticlesService } from './articles.service';
import { AuthGuard } from '@nestjs/passport';
import { Roles } from '../auth/roles.decorator';
import { RolesGuard } from '../auth/roles.guard';

@Controller('articles')
export class ArticlesController {
  constructor(private articlesService: ArticlesService) {}

  @Get()
  async findAll(
    @Query('category') category?: string,
    @Query('page') page?: string,
    @Query('pageSize') pageSize?: string,
    @Query('includeUnpublished') includeUnpublished?: string,
    @Query('sort') sort?: string,
  ) {
    return this.articlesService.findAll(
      category,
      page ? parseInt(page, 10) || 1 : 1,
      pageSize ? parseInt(pageSize, 10) || 10 : 10,
      includeUnpublished === 'true',
      sort === 'hot' ? 'hot' : 'latest',
    );
  }

  @Get(':id')
  async findOne(@Param('id', ParseIntPipe) id: number, @Query('includeUnpublished') includeUnpublished?: string) {
    return this.articlesService.findOne(id, includeUnpublished === 'true');
  }

  @Post(':id/view')
  async increaseViews(@Param('id', ParseIntPipe) id: number) {
    return this.articlesService.increaseViews(id);
  }

  @Post()
  @UseGuards(AuthGuard('jwt'), RolesGuard)
  @Roles('admin')
  async create(@Body() dto: any) {
    return this.articlesService.create(dto);
  }

  @Patch(':id')
  @UseGuards(AuthGuard('jwt'), RolesGuard)
  @Roles('admin')
  async update(@Param('id', ParseIntPipe) id: number, @Body() dto: any) {
    return this.articlesService.update(id, dto);
  }

  @Delete(':id')
  @UseGuards(AuthGuard('jwt'), RolesGuard)
  @Roles('admin')
  async remove(@Param('id', ParseIntPipe) id: number) {
    return this.articlesService.remove(id);
  }
}
