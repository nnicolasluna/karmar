import {
    Controller,
    Get,
    Post,
    Body,
    Patch,
    Param,
    Delete,
    UseGuards,
    ParseIntPipe,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { CatalogsService } from './catalogs.service';
import * as DTO from './dto/catalog.dto';
import { JwtAuthGuard } from '@/auth/guards/jwt-auth.guard';

@ApiTags('Catalogs')
@Controller('catalogs')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
export class CatalogsController {
    constructor(private readonly catalogsService: CatalogsService) { }

    // ========== CONTAINER TYPES ==========
    @Post('container-types')
    @ApiOperation({ summary: 'Create container type' })
    createContainerType(@Body() dto: DTO.CreateContainerTypeDto) {
        return this.catalogsService.createContainerType(dto);
    }

    @Get('container-types')
    @ApiOperation({ summary: 'Get all container types' })
    findAllContainerTypes() {
        return this.catalogsService.findAllContainerTypes();
    }

    @Get('container-types/:id')
    @ApiOperation({ summary: 'Get container type by ID' })
    findOneContainerType(@Param('id', ParseIntPipe) id: number) {
        return this.catalogsService.findOneContainerType(BigInt(id));
    }

    @Patch('container-types/:id')
    @ApiOperation({ summary: 'Update container type' })
    updateContainerType(@Param('id', ParseIntPipe) id: number, @Body() dto: DTO.UpdateContainerTypeDto) {
        return this.catalogsService.updateContainerType(BigInt(id), dto);
    }

    @Delete('container-types/:id')
    @ApiOperation({ summary: 'Delete container type' })
    removeContainerType(@Param('id', ParseIntPipe) id: number) {
        return this.catalogsService.removeContainerType(BigInt(id));
    }

    // ========== CHARGES ==========
    @Post('charges')
    @ApiOperation({ summary: 'Create charge' })
    createCharge(@Body() dto: DTO.CreateChargeDto) {
        return this.catalogsService.createCharge(dto);
    }

    @Get('charges')
    @ApiOperation({ summary: 'Get all charges' })
    findAllCharges() {
        return this.catalogsService.findAllCharges();
    }

    @Get('charges/:id')
    @ApiOperation({ summary: 'Get charge by ID' })
    findOneCharge(@Param('id', ParseIntPipe) id: number) {
        return this.catalogsService.findOneCharge(BigInt(id));
    }

    @Patch('charges/:id')
    @ApiOperation({ summary: 'Update charge' })
    updateCharge(@Param('id', ParseIntPipe) id: number, @Body() dto: DTO.UpdateChargeDto) {
        return this.catalogsService.updateCharge(BigInt(id), dto);
    }

    @Delete('charges/:id')
    @ApiOperation({ summary: 'Delete charge' })
    removeCharge(@Param('id', ParseIntPipe) id: number) {
        return this.catalogsService.removeCharge(BigInt(id));
    }

    // ========== TYPE PURCHASES ==========
    @Post('type-purchases')
    @ApiOperation({ summary: 'Create type purchase' })
    createTypePurchase(@Body() dto: DTO.CreateTypePurchaseDto) {
        return this.catalogsService.createTypePurchase(dto);
    }

    @Get('type-purchases')
    @ApiOperation({ summary: 'Get all type purchases' })
    findAllTypePurchases() {
        return this.catalogsService.findAllTypePurchases();
    }

    @Get('type-purchases/:id')
    @ApiOperation({ summary: 'Get type purchase by ID' })
    findOneTypePurchase(@Param('id', ParseIntPipe) id: number) {
        return this.catalogsService.findOneTypePurchase(BigInt(id));
    }

    @Patch('type-purchases/:id')
    @ApiOperation({ summary: 'Update type purchase' })
    updateTypePurchase(@Param('id', ParseIntPipe) id: number, @Body() dto: DTO.UpdateTypePurchaseDto) {
        return this.catalogsService.updateTypePurchase(BigInt(id), dto);
    }

    @Delete('type-purchases/:id')
    @ApiOperation({ summary: 'Delete type purchase' })
    removeTypePurchase(@Param('id', ParseIntPipe) id: number) {
        return this.catalogsService.removeTypePurchase(BigInt(id));
    }

    // ========== TYPE SALES ==========
    @Post('type-sales')
    @ApiOperation({ summary: 'Create type sale' })
    createTypeSale(@Body() dto: DTO.CreateTypeSaleDto) {
        return this.catalogsService.createTypeSale(dto);
    }

    @Get('type-sales')
    @ApiOperation({ summary: 'Get all type sales' })
    findAllTypeSales() {
        return this.catalogsService.findAllTypeSales();
    }

    @Get('type-sales/:id')
    @ApiOperation({ summary: 'Get type sale by ID' })
    findOneTypeSale(@Param('id', ParseIntPipe) id: number) {
        return this.catalogsService.findOneTypeSale(BigInt(id));
    }

    @Patch('type-sales/:id')
    @ApiOperation({ summary: 'Update type sale' })
    updateTypeSale(@Param('id', ParseIntPipe) id: number, @Body() dto: DTO.UpdateTypeSaleDto) {
        return this.catalogsService.updateTypeSale(BigInt(id), dto);
    }

    @Delete('type-sales/:id')
    @ApiOperation({ summary: 'Delete type sale' })
    removeTypeSale(@Param('id', ParseIntPipe) id: number) {
        return this.catalogsService.removeTypeSale(BigInt(id));
    }

    // ========== CATEGORY PURCHASES ==========
    @Post('category-purchases')
    @ApiOperation({ summary: 'Create category purchase' })
    createCategoryPurchase(@Body() dto: DTO.CreateCategoryPurchaseDto) {
        return this.catalogsService.createCategoryPurchase(dto);
    }

    @Get('category-purchases')
    @ApiOperation({ summary: 'Get all category purchases' })
    findAllCategoryPurchases() {
        return this.catalogsService.findAllCategoryPurchases();
    }

    @Get('category-purchases/:id')
    @ApiOperation({ summary: 'Get category purchase by ID' })
    findOneCategoryPurchase(@Param('id', ParseIntPipe) id: number) {
        return this.catalogsService.findOneCategoryPurchase(BigInt(id));
    }

    @Patch('category-purchases/:id')
    @ApiOperation({ summary: 'Update category purchase' })
    updateCategoryPurchase(@Param('id', ParseIntPipe) id: number, @Body() dto: DTO.UpdateCategoryPurchaseDto) {
        return this.catalogsService.updateCategoryPurchase(BigInt(id), dto);
    }

    @Delete('category-purchases/:id')
    @ApiOperation({ summary: 'Delete category purchase' })
    removeCategoryPurchase(@Param('id', ParseIntPipe) id: number) {
        return this.catalogsService.removeCategoryPurchase(BigInt(id));
    }

    // ========== CATEGORY SALES ==========
    @Post('category-sales')
    @ApiOperation({ summary: 'Create category sale' })
    createCategorySale(@Body() dto: DTO.CreateCategorySaleDto) {
        return this.catalogsService.createCategorySale(dto);
    }

    @Get('category-sales')
    @ApiOperation({ summary: 'Get all category sales' })
    findAllCategorySales() {
        return this.catalogsService.findAllCategorySales();
    }

    @Get('category-sales/:id')
    @ApiOperation({ summary: 'Get category sale by ID' })
    findOneCategorySale(@Param('id', ParseIntPipe) id: number) {
        return this.catalogsService.findOneCategorySale(BigInt(id));
    }

    @Patch('category-sales/:id')
    @ApiOperation({ summary: 'Update category sale' })
    updateCategorySale(@Param('id', ParseIntPipe) id: number, @Body() dto: DTO.UpdateCategorySaleDto) {
        return this.catalogsService.updateCategorySale(BigInt(id), dto);
    }

    @Delete('category-sales/:id')
    @ApiOperation({ summary: 'Delete category sale' })
    removeCategorySale(@Param('id', ParseIntPipe) id: number) {
        return this.catalogsService.removeCategorySale(BigInt(id));
    }

    // ========== SERVICES ==========
    @Get('services')
    @ApiOperation({ summary: 'Get all services' })
    findAllServices() {
        return this.catalogsService.findAllServices();
    }
}
