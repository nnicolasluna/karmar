import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '@/prisma/prisma.service';
import { CreateContainerTypeDto, UpdateContainerTypeDto } from './dto/container-type.dto';

@Injectable()
export class ContainerTypesService {
    constructor(private prisma: PrismaService) { }

    // Helper to format BigInt IDs
    private formatId(item: any) {
        if (!item) return null;
        return { ...item, id: item.id.toString() };
    }

    private formatIds(items: any[]) {
        return items.map(item => this.formatId(item));
    }

    async create(dto: CreateContainerTypeDto) {
        const item = await this.prisma.containerType.create({ data: dto });
        return this.formatId(item);
    }

    async findAll() {
        const items = await this.prisma.containerType.findMany({ orderBy: { name: 'asc' } });
        return this.formatIds(items);
    }

    async findOne(id: bigint) {
        const item = await this.prisma.containerType.findUnique({ where: { id } });
        if (!item) throw new NotFoundException(`Container Type with ID ${id} not found`);
        return this.formatId(item);
    }

    async update(id: bigint, dto: UpdateContainerTypeDto) {
        await this.findOne(id);
        const item = await this.prisma.containerType.update({ where: { id }, data: dto });
        return this.formatId(item);
    }

    async remove(id: bigint) {
        await this.findOne(id);
        await this.prisma.containerType.delete({ where: { id } });
        return { message: 'Container Type deleted successfully' };
    }
}
