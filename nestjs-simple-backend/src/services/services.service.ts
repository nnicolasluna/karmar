import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '@/prisma/prisma.service';
import { CreateServiceDto, UpdateServiceDto } from './dto/service.dto';

@Injectable()
export class ServicesService {
    constructor(private prisma: PrismaService) { }

    async create(createServiceDto: CreateServiceDto) {
        const service = await this.prisma.service.create({
            data: {
                name: createServiceDto.name,
                cost: createServiceDto.cost,
                description: createServiceDto.description,
                notes: createServiceDto.notes,
            },
        });

        return {
            ...service,
            id: service.id.toString(),
        };
    }

    async findAll() {
        const services = await this.prisma.service.findMany({
            orderBy: { name: 'asc' },
        });

        return services.map(s => ({
            ...s,
            id: s.id.toString(),
        }));
    }

    async findOne(id: bigint) {
        const service = await this.prisma.service.findUnique({
            where: { id },
        });

        if (!service) {
            throw new NotFoundException(`Service with ID ${id} not found`);
        }

        return {
            ...service,
            id: service.id.toString(),
        };
    }

    async update(id: bigint, updateServiceDto: UpdateServiceDto) {
        await this.findOne(id); // Check if exists

        const service = await this.prisma.service.update({
            where: { id },
            data: {
                name: updateServiceDto.name,
                cost: updateServiceDto.cost,
                description: updateServiceDto.description,
                notes: updateServiceDto.notes,
            },
        });

        return {
            ...service,
            id: service.id.toString(),
        };
    }

    async remove(id: bigint) {
        await this.findOne(id); // Check if exists

        const service = await this.prisma.service.delete({
            where: { id },
        });

        return {
            ...service,
            id: service.id.toString(),
        };
    }
}
