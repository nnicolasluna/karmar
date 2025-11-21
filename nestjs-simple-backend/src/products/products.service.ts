import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '@/prisma/prisma.service';
import { CreateProductDto, UpdateProductDto } from './dto/product.dto';

// NOTE: This service is disabled because the Product model doesn't exist in the Prisma schema.
// The Karmar system uses Working, Client, Provider, etc. models instead.
// This module should either be removed or reimplemented with the correct models.

@Injectable()
export class ProductsService {
    constructor(private prisma: PrismaService) { }

    async create(createProductDto: CreateProductDto) {
        throw new Error('Products module is not implemented. Please use the appropriate Karmar modules (Working, Client, etc.)');
    }

    async findAll(activeOnly: boolean = false) {
        throw new Error('Products module is not implemented. Please use the appropriate Karmar modules (Working, Client, etc.)');
    }

    async findOne(id: string) {
        throw new Error('Products module is not implemented. Please use the appropriate Karmar modules (Working, Client, etc.)');
    }

    async update(id: string, updateProductDto: UpdateProductDto) {
        throw new Error('Products module is not implemented. Please use the appropriate Karmar modules (Working, Client, etc.)');
    }

    async remove(id: string) {
        throw new Error('Products module is not implemented. Please use the appropriate Karmar modules (Working, Client, etc.)');
    }
}
