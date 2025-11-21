import { IsString, IsOptional, IsNumber } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

// Container Type DTOs
export class CreateContainerTypeDto {
    @ApiProperty({ example: '20ft Standard' })
    @IsString()
    name: string;

    @ApiPropertyOptional({ example: 'Container estándar de 20 pies' })
    @IsString()
    @IsOptional()
    description?: string;

    @ApiPropertyOptional({ example: 'Acero' })
    @IsString()
    @IsOptional()
    material?: string;

    @ApiPropertyOptional({ example: '20x8x8.5 ft' })
    @IsString()
    @IsOptional()
    dimensions?: string;

    @ApiPropertyOptional({ example: 'Notas adicionales' })
    @IsString()
    @IsOptional()
    notes?: string;
}

export class UpdateContainerTypeDto {
    @ApiPropertyOptional()
    @IsString()
    @IsOptional()
    name?: string;

    @ApiPropertyOptional()
    @IsString()
    @IsOptional()
    description?: string;

    @ApiPropertyOptional()
    @IsString()
    @IsOptional()
    material?: string;

    @ApiPropertyOptional()
    @IsString()
    @IsOptional()
    dimensions?: string;

    @ApiPropertyOptional()
    @IsString()
    @IsOptional()
    notes?: string;
}

// Charge DTOs
export class CreateChargeDto {
    @ApiProperty({ example: 'Transporte' })
    @IsString()
    name: string;

    @ApiPropertyOptional({ example: 'Cargo por transporte terrestre' })
    @IsString()
    @IsOptional()
    description?: string;

    @ApiPropertyOptional({ example: 'Notas adicionales' })
    @IsString()
    @IsOptional()
    notes?: string;
}

export class UpdateChargeDto {
    @ApiPropertyOptional()
    @IsString()
    @IsOptional()
    name?: string;

    @ApiPropertyOptional()
    @IsString()
    @IsOptional()
    description?: string;

    @ApiPropertyOptional()
    @IsString()
    @IsOptional()
    notes?: string;
}

// Type Purchase DTOs
export class CreateTypePurchaseDto {
    @ApiProperty({ example: 'Transporte Marítimo' })
    @IsString()
    name: string;

    @ApiPropertyOptional({ example: 1 })
    @IsNumber()
    @IsOptional()
    providerId?: number;

    @ApiPropertyOptional({ example: 1 })
    @IsNumber()
    @IsOptional()
    categoryPurchaseId?: number;
}

export class UpdateTypePurchaseDto {
    @ApiPropertyOptional()
    @IsString()
    @IsOptional()
    name?: string;

    @ApiPropertyOptional()
    @IsNumber()
    @IsOptional()
    providerId?: number;

    @ApiPropertyOptional()
    @IsNumber()
    @IsOptional()
    categoryPurchaseId?: number;
}

// Type Sale DTOs
export class CreateTypeSaleDto {
    @ApiProperty({ example: 'Servicio de Almacenaje' })
    @IsString()
    name: string;

    @ApiPropertyOptional({ example: 1 })
    @IsNumber()
    @IsOptional()
    providerId?: number;

    @ApiPropertyOptional({ example: 1 })
    @IsNumber()
    @IsOptional()
    categorySaleId?: number;
}

export class UpdateTypeSaleDto {
    @ApiPropertyOptional()
    @IsString()
    @IsOptional()
    name?: string;

    @ApiPropertyOptional()
    @IsNumber()
    @IsOptional()
    providerId?: number;

    @ApiPropertyOptional()
    @IsNumber()
    @IsOptional()
    categorySaleId?: number;
}

// Category Purchase DTOs  
export class CreateCategoryPurchaseDto {
    @ApiProperty({ example: 'Servicios Portuarios' })
    @IsString()
    name: string;

    @ApiPropertyOptional({ example: '5101-001' })
    @IsString()
    @IsOptional()
    accountingAccount?: string;
}

export class UpdateCategoryPurchaseDto {
    @ApiPropertyOptional()
    @IsString()
    @IsOptional()
    name?: string;

    @ApiPropertyOptional()
    @IsString()
    @IsOptional()
    accountingAccount?: string;
}

// Category Sale DTOs
export class CreateCategorySaleDto {
    @ApiProperty({ example: 'Servicios de Logística' })
    @IsString()
    name: string;

    @ApiPropertyOptional({ example: '4101-001' })
    @IsString()
    @IsOptional()
    accountingAccount?: string;
}

export class UpdateCategorySaleDto {
    @ApiPropertyOptional()
    @IsString()
    @IsOptional()
    name?: string;

    @ApiPropertyOptional()
    @IsString()
    @IsOptional()
    accountingAccount?: string;
}
