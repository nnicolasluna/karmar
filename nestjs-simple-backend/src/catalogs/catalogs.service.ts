import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '@/prisma/prisma.service';
import * as DTO from './dto/catalog.dto';
import { CreateConsigneeDto, UpdateConsigneeDto } from '@/consignees/dto/consignee.dto';

@Injectable()
export class CatalogsService {
    constructor(private prisma: PrismaService) { }

    // Helper to format BigInt IDs
    private formatId(item: any) {
        if (!item) return null;
        return { ...item, id: item.id.toString() };
    }

    private formatIds(items: any[]) {
        return items.map(item => this.formatId(item));
    }

    // ========== CONSIGNEES ==========
    async createConsignee(dto: CreateConsigneeDto) {
        const item = await this.prisma.consignee.create({ data: dto });
        return this.formatId(item);
    }

    async findAllConsignees() {
        const items = await this.prisma.consignee.findMany({ orderBy: { name: 'asc' } });
        return this.formatIds(items);
    }

    async findOneConsignee(id: bigint) {
        const item = await this.prisma.consignee.findUnique({ where: { id } });
        if (!item) throw new NotFoundException(`Consignee with ID ${id} not found`);
        return this.formatId(item);
    }

    async updateConsignee(id: bigint, dto: UpdateConsigneeDto) {
        await this.findOneConsignee(id);
        const item = await this.prisma.consignee.update({ where: { id }, data: dto });
        return this.formatId(item);
    }

    async removeConsignee(id: bigint) {
        await this.findOneConsignee(id);
        await this.prisma.consignee.delete({ where: { id } });
        return { message: 'Consignee deleted successfully' };
    }



    // ========== SERVICES ==========
    async findAllServices() {
        const items = await this.prisma.service.findMany({ orderBy: { name: 'asc' } });
        return this.formatIds(items);
    }
}
