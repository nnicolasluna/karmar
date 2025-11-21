// PROVIDERS MODULE
// ==================

// src/providers/dto/provider.dto.ts
import { IsString, IsOptional } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreateProviderDto {
    @ApiProperty() @IsString() name: string;
    @ApiProperty({ required: false }) @IsOptional() @IsString() nit?: string;
    @ApiProperty({ required: false }) @IsOptional() @IsString() contact?: string;
    @ApiProperty({ required: false }) @IsOptional() @IsString() address?: string;
}

export class UpdateProviderDto {
    @ApiProperty({ required: false }) @IsOptional() @IsString() name?: string;
    @ApiProperty({ required: false }) @IsOptional() @IsString() nit?: string;
    @ApiProperty({ required: false }) @IsOptional() @IsString() contact?: string;
    @ApiProperty({ required: false }) @IsOptional() @IsString() address?: string;
}

// CHARGES MODULE
// ==================

// src/charges/dto/charge.dto.ts
export class CreateChargeDto {
    @ApiProperty() @IsString() name: string;
    @ApiProperty({ required: false }) @IsOptional() @IsString() description?: string;
    @ApiProperty({ required: false }) @IsOptional() @IsString() notes?: string;
}

export class UpdateChargeDto {
    @ApiProperty({ required: false }) @IsOptional() @IsString() name?: string;
    @ApiProperty({ required: false }) @IsOptional() @IsString() description?: string;
    @ApiProperty({ required: false }) @IsOptional() @IsString() notes?: string;
}

// CONSIGNEES MODULE
// ==================

// src/consignees/dto/consignee.dto.ts
export class CreateConsigneeDto {
    @ApiProperty() @IsString() name: string;
    @ApiProperty({ required: false }) @IsOptional() @IsString() address?: string;
    @ApiProperty({ required: false }) @IsOptional() @IsString() phone?: string;
    @ApiProperty({ required: false }) @IsOptional() @IsString() email?: string;
    @ApiProperty({ required: false }) @IsOptional() @IsString() contact?: string;
    @ApiProperty({ required: false }) @IsOptional() @IsString() notes?: string;
}

export class UpdateConsigneeDto {
    @ApiProperty({ required: false }) @IsOptional() @IsString() name?: string;
    @ApiProperty({ required: false }) @IsOptional() @IsString() address?: string;
    @ApiProperty({ required: false }) @IsOptional() @IsString() phone?: string;
    @ApiProperty({ required: false }) @IsOptional() @IsString() email?: string;
    @ApiProperty({ required: false }) @IsOptional() @IsString() contact?: string;
    @ApiProperty({ required: false }) @IsOptional() @IsString() notes?: string;
}

// CONTAINER TYPES MODULE
// ==================

// src/container-types/dto/container-type.dto.ts
export class CreateContainerTypeDto {
    @ApiProperty() @IsString() name: string;
    @ApiProperty({ required: false }) @IsOptional() @IsString() description?: string;
    @ApiProperty({ required: false }) @IsOptional() @IsString() material?: string;
    @ApiProperty({ required: false }) @IsOptional() @IsString() dimensions?: string;
    @ApiProperty({ required: false }) @IsOptional() @IsString() notes?: string;
}

export class UpdateContainerTypeDto {
    @ApiProperty({ required: false }) @IsOptional() @IsString() name?: string;
    @ApiProperty({ required: false }) @IsOptional() @IsString() description?: string;
    @ApiProperty({ required: false }) @IsOptional() @IsString() material?: string;
    @ApiProperty({ required: false }) @IsOptional() @IsString() dimensions?: string;
    @ApiProperty({ required: false }) @IsOptional() @IsString() notes?: string;
}

/**
 * NOTA: Este archivo contiene las definiciones de DTOs.
 * Los servicios, controladores y módulos siguen el mismo patrón que Clients.
 * 
 * Copiar y adaptar el patrón de:
 * - clients.service.ts -> providers.service.ts, charges.service.ts, etc.
 * - clients.controller.ts -> providers.controller.ts, charges.controller.ts, etc.
 * - clients.module.ts -> providers.module.ts, charges.module.ts, etc.
 * 
 * Solo cambiar:
 * - Nombre del modelo: this.prisma.client -> this.prisma.provider, etc.
 * - Nombres de las clases y rutas
 */
