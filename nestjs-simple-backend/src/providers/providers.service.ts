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
                products: {
                    select: {
                        id: true,
                        name: true,
                        cost: true,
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

        const productsCount = await this.prisma.product.count({
            where: { providerId: id },
        });

        if (productsCount > 0) {
            throw new Error(`Cannot delete provider with ${productsCount} associated products`);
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
            products: provider.products?.map((p: any) => ({
                ...p,
                id: p.id.toString(),
            })),
        };
    }
}
