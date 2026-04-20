import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Address } from './address.entity';

@Injectable()
export class AddressesService {
  constructor(
    @InjectRepository(Address)
    private addrRepo: Repository<Address>,
  ) {}

  async findAll(userId: number) {
    return this.addrRepo.find({
      where: { user_id: userId },
      order: { is_default: 'DESC', created_at: 'DESC' },
    });
  }

  async create(userId: number, dto: any) {
    if (dto.is_default) {
      await this.addrRepo.update({ user_id: userId }, { is_default: false });
    }
    const addr = this.addrRepo.create({ user_id: userId, ...dto });
    return this.addrRepo.save(addr);
  }

  async update(userId: number, id: number, dto: any) {
    const row = await this.addrRepo.findOne({ where: { id, user_id: userId } });
    if (!row) throw new NotFoundException('地址不存在');
    if (dto.is_default) {
      await this.addrRepo.update({ user_id: userId }, { is_default: false });
    }
    const { id: _id, user_id: _uid, ...rest } = dto;
    Object.assign(row, rest);
    return this.addrRepo.save(row);
  }

  async remove(userId: number, id: number) {
    const row = await this.addrRepo.findOne({ where: { id, user_id: userId } });
    if (!row) throw new NotFoundException('地址不存在');
    await this.addrRepo.remove(row);
    return { ok: true };
  }
}
