import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '@/prisma/prisma.service';
import { CreateProviderDto, UpdateProviderDto } from './dto/provider.dto';

@Injectable()
export class ProvidersService {
    constructor(private prisma: PrismaService) { }

    async create(createProviderDto: CreateProviderDto) {
        const provider = await this.prisma.provider.create({
            data: createProviderDto,
        });
        return this.formatProvider(provider);
    }

    async findAll() {
        const providers = await this.prisma.provider.findMany({
            orderBy: { name: 'asc' },
        });
        return providers.map(p => this.formatProvider(p));
    }

    async findOne(id: bigint) {
        const provider = await this.prisma.provider.findUnique({
            where: { id },
            include: {
                typePurchases: {
                    select: {
                        id: true,
                        name: true,
                    },
                    take: 10,
                },
                typeSales: {
                    select: {
                        id: true,
                        name: true,
                    },
                    take: 10,
                },
            },
        });

        if (!provider) {
            throw new NotFoundException(`Provider with ID ${id} not found`);
        }

        return this.formatProvider(provider);
    }

    async update(id: bigint, updateProviderDto: UpdateProviderDto) {
        await this.findOne(id);
        const provider = await this.prisma.provider.update({
            where: { id },
            data: updateProviderDto,
        });
        return this.formatProvider(provider);
    }

    async remove(id: bigint) {
        await this.findOne(id);

        const typePurchasesCount = await this.prisma.typePurchase.count({
            where: { providerId: id },
        });
        const typeSalesCount = await this.prisma.typeSale.count({
            where: { providerId: id },
        });

        if (typePurchasesCount > 0 || typeSalesCount > 0) {
            throw new Error(`Cannot delete provider with ${typePurchasesCount + typeSalesCount} associated types`);
        }

        await this.prisma.provider.delete({
            where: { id },
        });

        return { message: 'Provider deleted successfully' };
    }

    private formatProvider(provider: any) {
        return {
            ...provider,
            id: provider.id.toString(),
            typePurchases: provider.typePurchases?.map((tp: any) => ({
                ...tp,
                id: tp.id.toString(),
            })),
            typeSales: provider.typeSales?.map((ts: any) => ({
                ...ts,
                id: ts.id.toString(),
            })),
        };
    }
}
