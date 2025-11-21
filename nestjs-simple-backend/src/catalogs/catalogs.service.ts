import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '@/prisma/prisma.service';
import * as DTO from './dto/catalog.dto';
import { CreateConsigneeDto, UpdateConsigneeDto } from '@/consignees/dto/consignee.dto';

@Injectable()
export class CatalogsService {
    constructor(private prisma: PrismaService) { }

    // Helper to format BigInt IDs
    private formatId(item: any) {
        if (!item) return null;
        return { ...item, id: item.id.toString() };
    }

    private formatIds(items: any[]) {
        return items.map(item => this.formatId(item));
    }

    // ========== CONSIGNEES ==========
    async createConsignee(dto: CreateConsigneeDto) {
        const item = await this.prisma.consignee.create({ data: dto });
        return this.formatId(item);
    }

    async findAllConsignees() {
        const items = await this.prisma.consignee.findMany({ orderBy: { name: 'asc' } });
        return this.formatIds(items);
    }

    async findOneConsignee(id: bigint) {
        const item = await this.prisma.consignee.findUnique({ where: { id } });
        if (!item) throw new NotFoundException(`Consignee with ID ${id} not found`);
        return this.formatId(item);
    }

    async updateConsignee(id: bigint, dto: UpdateConsigneeDto) {
        await this.findOneConsignee(id);
        const item = await this.prisma.consignee.update({ where: { id }, data: dto });
        return this.formatId(item);
    }

    async removeConsignee(id: bigint) {
        await this.findOneConsignee(id);
        await this.prisma.consignee.delete({ where: { id } });
        return { message: 'Consignee deleted successfully' };
    }

    // ========== CONTAINER TYPES ==========
    async createContainerType(dto: DTO.CreateContainerTypeDto) {
        const item = await this.prisma.containerType.create({ data: dto });
        return this.formatId(item);
    }

    async findAllContainerTypes() {
        const items = await this.prisma.containerType.findMany({ orderBy: { name: 'asc' } });
        return this.formatIds(items);
    }

    async findOneContainerType(id: bigint) {
        const item = await this.prisma.containerType.findUnique({ where: { id } });
        if (!item) throw new NotFoundException(`Container Type with ID ${id} not found`);
        return this.formatId(item);
    }

    async updateContainerType(id: bigint, dto: DTO.UpdateContainerTypeDto) {
        await this.findOneContainerType(id);
        const item = await this.prisma.containerType.update({ where: { id }, data: dto });
        return this.formatId(item);
    }

    async removeContainerType(id: bigint) {
        await this.findOneContainerType(id);
        await this.prisma.containerType.delete({ where: { id } });
        return { message: 'Container Type deleted successfully' };
    }

    // ========== CHARGES ==========
    async createCharge(dto: DTO.CreateChargeDto) {
        const item = await this.prisma.charge.create({ data: dto });
        return this.formatId(item);
    }

    async findAllCharges() {
        const items = await this.prisma.charge.findMany({ orderBy: { name: 'asc' } });
        return this.formatIds(items);
    }

    async findOneCharge(id: bigint) {
        const item = await this.prisma.charge.findUnique({ where: { id } });
        if (!item) throw new NotFoundException(`Charge with ID ${id} not found`);
        return this.formatId(item);
    }

    async updateCharge(id: bigint, dto: DTO.UpdateChargeDto) {
        await this.findOneCharge(id);
        const item = await this.prisma.charge.update({ where: { id }, data: dto });
        return this.formatId(item);
    }

    async removeCharge(id: bigint) {
        await this.findOneCharge(id);
        await this.prisma.charge.delete({ where: { id } });
        return { message: 'Charge deleted successfully' };
    }

    // ========== TYPE PURCHASES ==========
    async createTypePurchase(dto: DTO.CreateTypePurchaseDto) {
        const data: any = { name: dto.name };
        if (dto.providerId) data.providerId = BigInt(dto.providerId);
        if (dto.categoryPurchaseId) data.categoryPurchaseId = BigInt(dto.categoryPurchaseId);

        const item = await this.prisma.typePurchase.create({
            data,
            include: { provider: true, categoryPurchase: true },
        });
        return this.formatTypePurchase(item);
    }

    async findAllTypePurchases() {
        const items = await this.prisma.typePurchase.findMany({
            include: { provider: true, categoryPurchase: true },
            orderBy: { name: 'asc' },
        });
        return items.map(i => this.formatTypePurchase(i));
    }

    async findOneTypePurchase(id: bigint) {
        const item = await this.prisma.typePurchase.findUnique({
            where: { id },
            include: { provider: true, categoryPurchase: true },
        });
        if (!item) throw new NotFoundException(`Type Purchase with ID ${id} not found`);
        return this.formatTypePurchase(item);
    }

    async updateTypePurchase(id: bigint, dto: DTO.UpdateTypePurchaseDto) {
        await this.findOneTypePurchase(id);
        const data: any = {};
        if (dto.name) data.name = dto.name;
        if (dto.providerId !== undefined) data.providerId = dto.providerId ? BigInt(dto.providerId) : null;
        if (dto.categoryPurchaseId !== undefined) data.categoryPurchaseId = dto.categoryPurchaseId ? BigInt(dto.categoryPurchaseId) : null;

        const item = await this.prisma.typePurchase.update({
            where: { id },
            data,
            include: { provider: true, categoryPurchase: true },
        });
        return this.formatTypePurchase(item);
    }

    async removeTypePurchase(id: bigint) {
        await this.findOneTypePurchase(id);
        await this.prisma.typePurchase.delete({ where: { id } });
        return { message: 'Type Purchase deleted successfully' };
    }

    private formatTypePurchase(item: any) {
        return {
            ...item,
            id: item.id.toString(),
            providerId: item.providerId?.toString(),
            categoryPurchaseId: item.categoryPurchaseId?.toString(),
            provider: item.provider ? this.formatId(item.provider) : null,
            categoryPurchase: item.categoryPurchase ? this.formatId(item.categoryPurchase) : null,
        };
    }

    // ========== TYPE SALES ==========
    async createTypeSale(dto: DTO.CreateTypeSaleDto) {
        const data: any = { name: dto.name };
        if (dto.providerId) data.providerId = BigInt(dto.providerId);
        if (dto.categorySaleId) data.categorySaleId = BigInt(dto.categorySaleId);

        const item = await this.prisma.typeSale.create({
            data,
            include: { provider: true, categorySale: true },
        });
        return this.formatTypeSale(item);
    }

    async findAllTypeSales() {
        const items = await this.prisma.typeSale.findMany({
            include: { provider: true, categorySale: true },
            orderBy: { name: 'asc' },
        });
        return items.map(i => this.formatTypeSale(i));
    }

    async findOneTypeSale(id: bigint) {
        const item = await this.prisma.typeSale.findUnique({
            where: { id },
            include: { provider: true, categorySale: true },
        });
        if (!item) throw new NotFoundException(`Type Sale with ID ${id} not found`);
        return this.formatTypeSale(item);
    }

    async updateTypeSale(id: bigint, dto: DTO.UpdateTypeSaleDto) {
        await this.findOneTypeSale(id);
        const data: any = {};
        if (dto.name) data.name = dto.name;
        if (dto.providerId !== undefined) data.providerId = dto.providerId ? BigInt(dto.providerId) : null;
        if (dto.categorySaleId !== undefined) data.categorySaleId = dto.categorySaleId ? BigInt(dto.categorySaleId) : null;

        const item = await this.prisma.typeSale.update({
            where: { id },
            data,
            include: { provider: true, categorySale: true },
        });
        return this.formatTypeSale(item);
    }

    async removeTypeSale(id: bigint) {
        await this.findOneTypeSale(id);
        await this.prisma.typeSale.delete({ where: { id } });
        return { message: 'Type Sale deleted successfully' };
    }

    private formatTypeSale(item: any) {
        return {
            ...item,
            id: item.id.toString(),
            providerId: item.providerId?.toString(),
            categorySaleId: item.categorySaleId?.toString(),
            provider: item.provider ? this.formatId(item.provider) : null,
            categorySale: item.categorySale ? this.formatId(item.categorySale) : null,
        };
    }

    // ========== CATEGORY PURCHASES ==========
    async createCategoryPurchase(dto: DTO.CreateCategoryPurchaseDto) {
        const item = await this.prisma.categoryPurchase.create({ data: dto });
        return this.formatId(item);
    }

    async findAllCategoryPurchases() {
        const items = await this.prisma.categoryPurchase.findMany({ orderBy: { name: 'asc' } });
        return this.formatIds(items);
    }

    async findOneCategoryPurchase(id: bigint) {
        const item = await this.prisma.categoryPurchase.findUnique({ where: { id } });
        if (!item) throw new NotFoundException(`Category Purchase with ID ${id} not found`);
        return this.formatId(item);
    }

    async updateCategoryPurchase(id: bigint, dto: DTO.UpdateCategoryPurchaseDto) {
        await this.findOneCategoryPurchase(id);
        const item = await this.prisma.categoryPurchase.update({ where: { id }, data: dto });
        return this.formatId(item);
    }

    async removeCategoryPurchase(id: bigint) {
        await this.findOneCategoryPurchase(id);
        await this.prisma.categoryPurchase.delete({ where: { id } });
        return { message: 'Category Purchase deleted successfully' };
    }

    // ========== CATEGORY SALES ==========
    async createCategorySale(dto: DTO.CreateCategorySaleDto) {
        const item = await this.prisma.categorySale.create({ data: dto });
        return this.formatId(item);
    }

    async findAllCategorySales() {
        const items = await this.prisma.categorySale.findMany({ orderBy: { name: 'asc' } });
        return this.formatIds(items);
    }

    async findOneCategorySale(id: bigint) {
        const item = await this.prisma.categorySale.findUnique({ where: { id } });
        if (!item) throw new NotFoundException(`Category Sale with ID ${id} not found`);
        return this.formatId(item);
    }

    async updateCategorySale(id: bigint, dto: DTO.UpdateCategorySaleDto) {
        await this.findOneCategorySale(id);
        const item = await this.prisma.categorySale.update({ where: { id }, data: dto });
        return this.formatId(item);
    }

    async removeCategorySale(id: bigint) {
        await this.findOneCategorySale(id);
        await this.prisma.categorySale.delete({ where: { id } });
        return { message: 'Category Sale deleted successfully' };
    }

    // ========== SERVICES ==========
    async findAllServices() {
        const items = await this.prisma.service.findMany({ orderBy: { name: 'asc' } });
        return this.formatIds(items);
    }
}
