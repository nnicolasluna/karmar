import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '@/prisma/prisma.service';
import { CreateServiceDto, UpdateServiceDto } from './dto/service.dto';

@Injectable()
export class ServicesService {
    constructor(private prisma: PrismaService) { }

    async create(createServiceDto: CreateServiceDto) {
        const data: any = { ...createServiceDto };
        
        const service = await this.prisma.service.create({
            data,
        });

        return this.formatService(service);
    }

    async findAll() {
        const services = await this.prisma.service.findMany();

        return services.map(s => this.formatService(s));
    }

    async findOne(id: bigint) {
        const service = await this.prisma.service.findUnique({
            where: { id },
        });

        if (!service) {
            throw new NotFoundException(`Service with ID ${id} not found`);
        }

        return this.formatService(service);
    }

    async update(id: bigint, updateServiceDto: UpdateServiceDto) {
        await this.findOne(id);

        const data: any = { ...updateServiceDto };

        const service = await this.prisma.service.update({
            where: { id },
            data,
        });

        return this.formatService(service);
    }

    async remove(id: bigint) {
        await this.findOne(id);
        await this.prisma.service.delete({
            where: { id },
        });
        return { message: 'Service deleted successfully' };
    }

    private formatService(service: any) {
        return {
            ...service,
            id: service.id.toString(),
        };
    }
}
