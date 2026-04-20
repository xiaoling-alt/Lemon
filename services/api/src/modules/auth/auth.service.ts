import { BadRequestException, Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcryptjs';
import { UsersService } from '../users/users.service';

@Injectable()
export class AuthService {
  constructor(
    private usersService: UsersService,
    private jwtService: JwtService,
  ) {}

  async register(dto: any) {
    const user = await this.usersService.create(dto);
    const token = this.generateToken(user.id);
    return { user, token };
  }

  async login(dto: any) {
    const user = await this.usersService.findByPhone(dto.phone);
    if (!user || !(await bcrypt.compare(dto.password, user.password_hash))) {
      throw new UnauthorizedException('手机号或密码错误');
    }
    const token = this.generateToken(user.id);
    return { user: this.sanitizeUser(user), token };
  }

  async validateUser(userId: number) {
    const user = await this.usersService.findById(userId);
    if (!user) throw new UnauthorizedException('用户不存在');
    return this.sanitizeUser(user);
  }

  async changePassword(userId: number, dto: { current_password?: string; new_password?: string }) {
    const cur = dto?.current_password != null ? String(dto.current_password) : '';
    const next = dto?.new_password != null ? String(dto.new_password) : '';
    if (cur.length < 6 || next.length < 6) {
      throw new BadRequestException('密码至少 6 位');
    }
    if (cur === next) {
      throw new BadRequestException('新密码不能与当前密码相同');
    }
    return this.usersService.updatePassword(userId, cur, next);
  }

  private generateToken(userId: number) {
    return this.jwtService.sign({ sub: userId });
  }

  private sanitizeUser(user: any) {
    const { password_hash, ...result } = user;
    return result;
  }
}
