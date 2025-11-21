import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '@/prisma/prisma.service';
import { CreateClientDto, UpdateClientDto } from './dto/client.dto';

@Injectable()
export class ClientsService {
    constructor(private prisma: PrismaService) { }

    async create(createClientDto: CreateClientDto) {
        const client = await this.prisma.client.create({
            data: createClientDto,
        });
        return this.formatClient(client);
    }

    async findAll() {
        const clients = await this.prisma.client.findMany({
            orderBy: { name: 'asc' },
        });
        return clients.map(c => this.formatClient(c));
    }

    async findOne(id: bigint) {
        const client = await this.prisma.client.findUnique({
            where: { id },
            include: {
                workings: {
                    select: {
                        id: true,
                        ship: true,
                        operationDate: true,
                        profitLoss: true,
                    },
                    take: 10,
                    orderBy: { operationDate: 'desc' },
                },
            },
        });

        if (!client) {
            throw new NotFoundException(`Client with ID ${id} not found`);
        }

        return this.formatClient(client);
    }

    async update(id: bigint, updateClientDto: UpdateClientDto) {
        await this.findOne(id);
        const client = await this.prisma.client.update({
            where: { id },
            data: updateClientDto,
        });
        return this.formatClient(client);
    }

    async remove(id: bigint) {
        await this.findOne(id);

        const workingsCount = await this.prisma.working.count({
            where: { clientId: id },
        });

        if (workingsCount > 0) {
            throw new Error(`Cannot delete client with ${workingsCount} workings`);
        }

        await this.prisma.client.delete({
            where: { id },
        });

        return { message: 'Client deleted successfully' };
    }

    private formatClient(client: any) {
        return {
            ...client,
            id: client.id.toString(),
            workings: client.workings?.map((w: any) => ({
                ...w,
                id: w.id.toString(),
            })),
        };
    }
}
