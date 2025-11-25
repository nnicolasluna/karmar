import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '@/prisma/prisma.service';
import { CreateServiceDto, UpdateServiceDto } from './dto/service.dto';

@Injectable()
export class ServicesService {
    constructor(private prisma: PrismaService) { }

    async create(createServiceDto: CreateServiceDto) {
        const data: any = { ...createServiceDto };
        if (data.receptionDate) data.receptionDate = new Date(data.receptionDate);
        if (data.operationDate) data.operationDate = new Date(data.operationDate);
        if (data.containerTypeId) data.containerTypeId = BigInt(data.containerTypeId);
        if (data.chargeId) data.chargeId = BigInt(data.chargeId);

        const service = await this.prisma.service.create({
            data,
            include: {
                containerType: true,
                charge: true,
            }
        });

        return this.formatService(service);
    }

    async findAll() {
        const services = await this.prisma.service.findMany({
            include: {
                containerType: true,
                charge: true,
            }
        });

        return services.map(s => this.formatService(s));
    }

    async findOne(id: bigint) {
        const service = await this.prisma.service.findUnique({
            where: { id },
            include: {
                containerType: true,
                charge: true,
            }
        });

        if (!service) {
            throw new NotFoundException(`Service with ID ${id} not found`);
        }

        return this.formatService(service);
    }

    async update(id: bigint, updateServiceDto: UpdateServiceDto) {
        await this.findOne(id);

        const data: any = { ...updateServiceDto };
        if (data.receptionDate) data.receptionDate = new Date(data.receptionDate);
        if (data.operationDate) data.operationDate = new Date(data.operationDate);
        if (data.containerTypeId) data.containerTypeId = BigInt(data.containerTypeId);
        if (data.chargeId) data.chargeId = BigInt(data.chargeId);

        const service = await this.prisma.service.update({
            where: { id },
            data,
            include: {
                containerType: true,
                charge: true,
            }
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
            containerTypeId: service.containerTypeId?.toString(),
            chargeId: service.chargeId?.toString(),
            containerType: service.containerType ? { ...service.containerType, id: service.containerType.id.toString() } : null,
            charge: service.charge ? { ...service.charge, id: service.charge.id.toString() } : null,
        };
    }
}
