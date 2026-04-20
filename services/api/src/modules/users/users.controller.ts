import { Controller, Get, Param, ParseIntPipe, UseGuards } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { UsersService } from './users.service';
import { Roles } from '../auth/roles.decorator';
import { RolesGuard } from '../auth/roles.guard';

@Controller('users')
@UseGuards(AuthGuard('jwt'))
export class UsersController {
  constructor(private usersService: UsersService) {}

  @Get()
  @UseGuards(RolesGuard)
  @Roles('admin', 'operator')
  async findAll() {
    return this.usersService.findAllForAdmin();
  }

  @Get(':id')
  @UseGuards(RolesGuard)
  @Roles('admin', 'operator')
  async findOne(@Param('id', ParseIntPipe) id: number) {
    return this.usersService.findDetailForAdmin(id);
  }
}
