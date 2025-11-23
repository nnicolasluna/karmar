import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '@/prisma/prisma.service';
import { CreateProductDto, UpdateProductDto } from './dto/product.dto';

@Injectable()
export class ProductsService {
    constructor(private prisma: PrismaService) { }

    async create(createProductDto: CreateProductDto) {
        const { providerId, ...data } = createProductDto;
        const product = await this.prisma.product.create({
            data: {
                ...data,
                provider: providerId ? { connect: { id: BigInt(providerId) } } : undefined,
            },
            include: {
                provider: true,
            }
        });

        return {
            ...product,
            id: product.id.toString(),
            providerId: product.providerId?.toString(),
            provider: product.provider ? { ...product.provider, id: product.provider.id.toString() } : null
        };
    }

    async findAll(activeOnly: boolean = false, providerId?: string) {
        const where: any = {};
        if (providerId) {
            where.providerId = BigInt(providerId);
        }

        const products = await this.prisma.product.findMany({
            where,
            include: {
                provider: true,
            },
            orderBy: {
                id: 'desc',
            }
        });

        return products.map(p => ({
            ...p,
            id: p.id.toString(),
            providerId: p.providerId?.toString(),
            provider: p.provider ? { ...p.provider, id: p.provider.id.toString() } : null
        }));
    }

    async findOne(id: string) {
        const product = await this.prisma.product.findUnique({
            where: { id: BigInt(id) },
            include: {
                provider: true,
            }
        });
        if (!product) {
            throw new NotFoundException(`Product with ID ${id} not found`);
        }
        return product;
    }

    async update(id: string, updateProductDto: UpdateProductDto) {
        const { providerId, ...data } = updateProductDto;
        try {
            const product = await this.prisma.product.update({
                where: { id: BigInt(id) },
                data: {
                    ...data,
                    provider: providerId ? { connect: { id: BigInt(providerId) } } : undefined,
                },
                include: {
                    provider: true,
                }
            });

            return {
                ...product,
                id: product.id.toString(),
                providerId: product.providerId?.toString(),
                provider: product.provider ? { ...product.provider, id: product.provider.id.toString() } : null
            };
        } catch (error) {
            throw new NotFoundException(`Product with ID ${id} not found`);
        }
    }

    async remove(id: string) {
        try {
            return await this.prisma.product.delete({
                where: { id: BigInt(id) },
            });
        } catch (error) {
            throw new NotFoundException(`Product with ID ${id} not found`);
        }
    }
}
