import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '@/prisma/prisma.service';
import { CreateChargeDto, UpdateChargeDto } from './dto/charge.dto';

@Injectable()
export class ChargesService {
    constructor(private prisma: PrismaService) { }

    // Helper to format BigInt IDs
    private formatId(item: any) {
        if (!item) return null;
        return { ...item, id: item.id.toString() };
    }

    private formatIds(items: any[]) {
        return items.map(item => this.formatId(item));
    }

    async create(dto: CreateChargeDto) {
        const item = await this.prisma.charge.create({ data: dto });
        return this.formatId(item);
    }

    async findAll() {
        const items = await this.prisma.charge.findMany({ orderBy: { name: 'asc' } });
        return this.formatIds(items);
    }

    async findOne(id: bigint) {
        const item = await this.prisma.charge.findUnique({ where: { id } });
        if (!item) throw new NotFoundException(`Charge with ID ${id} not found`);
        return this.formatId(item);
    }

    async update(id: bigint, dto: UpdateChargeDto) {
        await this.findOne(id);
        const item = await this.prisma.charge.update({ where: { id }, data: dto });
        return this.formatId(item);
    }

    async remove(id: bigint) {
        await this.findOne(id);
        await this.prisma.charge.delete({ where: { id } });
        return { message: 'Charge deleted successfully' };
    }
}
