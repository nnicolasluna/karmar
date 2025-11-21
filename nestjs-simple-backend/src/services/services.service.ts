import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '@/prisma/prisma.service';
import { CreateServiceDto, UpdateServiceDto } from './dto/service.dto';

@Injectable()
export class ServicesService {
    constructor(private prisma: PrismaService) { }

    async create(createServiceDto: CreateServiceDto) {
        return this.prisma.service.create({
            data: {
                name: createServiceDto.name,
                cost: createServiceDto.cost,
                description: createServiceDto.description,
                notes: createServiceDto.notes,
            },
        });
    }

    async findAll() {
        return this.prisma.service.findMany({
            orderBy: { name: 'asc' },
        });
    }

    async findOne(id: bigint) {
        const service = await this.prisma.service.findUnique({
            where: { id },
        });

        if (!service) {
            throw new NotFoundException(`Service with ID ${id} not found`);
        }

        return service;
    }

    async update(id: bigint, updateServiceDto: UpdateServiceDto) {
        await this.findOne(id); // Check if exists

        return this.prisma.service.update({
            where: { id },
            data: {
                name: updateServiceDto.name,
                cost: updateServiceDto.cost,
                description: updateServiceDto.description,
                notes: updateServiceDto.notes,
            },
        });
    }

    async remove(id: bigint) {
        await this.findOne(id); // Check if exists

        return this.prisma.service.delete({
            where: { id },
        });
    }
}
