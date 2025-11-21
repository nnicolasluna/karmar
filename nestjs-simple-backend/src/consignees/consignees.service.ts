import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '@/prisma/prisma.service';
import { CreateConsigneeDto, UpdateConsigneeDto } from './dto/consignee.dto';

@Injectable()
export class ConsigneesService {
    constructor(private prisma: PrismaService) { }

    async create(createConsigneeDto: CreateConsigneeDto) {
        const consignee = await this.prisma.consignee.create({
            data: createConsigneeDto,
        });
        return this.formatConsignee(consignee);
    }

    async findAll() {
        const consignees = await this.prisma.consignee.findMany({
            orderBy: { name: 'asc' },
        });
        return consignees.map(c => this.formatConsignee(c));
    }

    async findOne(id: bigint) {
        const consignee = await this.prisma.consignee.findUnique({
            where: { id },
            include: {
                workings: {
                    select: {
                        id: true,
                        workingNumber: true,
                        ship: true,
                        operationDate: true,
                    },
                    take: 10,
                    orderBy: { operationDate: 'desc' },
                },
            },
        });

        if (!consignee) {
            throw new NotFoundException(`Consignee with ID ${id} not found`);
        }

        return this.formatConsignee(consignee);
    }

    async update(id: bigint, updateConsigneeDto: UpdateConsigneeDto) {
        await this.findOne(id);
        const consignee = await this.prisma.consignee.update({
            where: { id },
            data: updateConsigneeDto,
        });
        return this.formatConsignee(consignee);
    }

    async remove(id: bigint) {
        await this.findOne(id);

        const workingsCount = await this.prisma.working.count({
            where: { consigneeId: id },
        });

        if (workingsCount > 0) {
            throw new Error(`Cannot delete consignee with ${workingsCount} workings`);
        }

        await this.prisma.consignee.delete({
            where: { id },
        });

        return { message: 'Consignee deleted successfully' };
    }

    private formatConsignee(consignee: any) {
        return {
            ...consignee,
            id: consignee.id.toString(),
            workings: consignee.workings?.map((w: any) => ({
                ...w,
                id: w.id.toString(),
            })),
        };
    }
}
