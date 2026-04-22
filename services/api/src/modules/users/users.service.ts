import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import * as bcrypt from 'bcryptjs';
import { User } from './user.entity';
import { Address } from '../addresses/address.entity';
import { Order } from '../orders/order.entity';
import { RealtimeGateway } from '../realtime/realtime.gateway';

@Injectable()
export class UsersService {
  constructor(
    @InjectRepository(User)
    private userRepo: Repository<User>,
    @InjectRepository(Address)
    private addressRepo: Repository<Address>,
    @InjectRepository(Order)
    private orderRepo: Repository<Order>,
    private realtime: RealtimeGateway,
  ) {}

  async create(dto: any): Promise<User> {
    const password_hash = await bcrypt.hash(dto.password, 10);
    const user: User = this.userRepo.create({ ...dto, password_hash } as User);
    return this.userRepo.save(user);
  }

  async findById(id: number): Promise<User | null> {
    return this.userRepo.findOne({ where: { id } });
  }

  async findByPhone(phone: string): Promise<User | null> {
    return this.userRepo.findOne({ where: { phone } });
  }

  async updatePassword(userId: number, currentPassword: string, newPassword: string) {
    const user = await this.findById(userId);
    if (!user) throw new NotFoundException('用户不存在');
    const ok = await bcrypt.compare(currentPassword, user.password_hash);
    if (!ok) throw new BadRequestException('当前密码错误');
    user.password_hash = await bcrypt.hash(newPassword, 10);
    await this.userRepo.save(user);
    return { ok: true };
  }

  async updateProfile(userId: number, dto: { nickname?: string }) {
    const user = await this.findById(userId);
    if (!user) throw new NotFoundException('用户不存在');
    const nickname = dto?.nickname != null ? String(dto.nickname).trim() : '';
    if (!nickname) {
      throw new BadRequestException('昵称不能为空');
    }
    if (nickname.length > 50) {
      throw new BadRequestException('昵称最多 50 个字符');
    }
    user.nickname = nickname;
    const saved = await this.userRepo.save(user);
    const { password_hash, ...safeUser } = saved;
    this.realtime.emitToUser(userId, { type: 'profile.updated', ts: Date.now() });
    return safeUser;
  }

  async findAllForAdmin() {
    const users = await this.userRepo.find({
      order: { created_at: 'DESC' },
      take: 200,
    });

    const withOrderCount = await Promise.all(
      users.map(async (u) => {
        const orders = await this.orderRepo.count({ where: { user_id: u.id } });
        return {
          id: u.id,
          nickname: u.nickname,
          phone: u.phone,
          role: u.role,
          member_level: u.member_level,
          points: u.points,
          status: u.status,
          created_at: u.created_at,
          orders,
        };
      }),
    );

    return withOrderCount;
  }

  async findDetailForAdmin(userId: number) {
    const user = await this.findById(userId);
    if (!user) throw new NotFoundException('用户不存在');

    const addresses = await this.addressRepo.find({
      where: { user_id: userId },
      order: { is_default: 'DESC', id: 'DESC' },
    });
    const orders = await this.orderRepo.find({
      where: { user_id: userId },
      order: { created_at: 'DESC' },
      take: 20,
    });

    const { password_hash, ...safeUser } = user;
    return { user: safeUser, addresses, orders };
  }
}
