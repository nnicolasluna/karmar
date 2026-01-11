import {
    IsString,
    IsOptional,
    IsInt,
    IsNumber,
    IsDateString,
    ValidateNested,
    IsObject,
    IsArray,
} from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';

class WorkingAdditionalDataDto {
    @ApiProperty({ required: false })
    @IsOptional()
    @IsDateString()
    epiTranslateDate?: string;

    @ApiProperty({ required: false })
    @IsOptional()
    @IsDateString()
    emptyReturn?: string;

    @ApiProperty({ required: false })
    @IsOptional()
    @IsDateString()
    paidGate?: string;

    @ApiProperty({ required: false })
    @IsOptional()
    @IsDateString()
    demurrage?: string;
}

export class CreateWorkingSaleDto {
    @ApiProperty({ required: false })
    @IsOptional()
    @IsInt()
    id?: number; // Optional for new sales

    @ApiProperty({ required: false }) // Optional because it might be inferred from parent
    @IsOptional()
    @IsInt()
    workingId?: number;

    @ApiProperty({ required: false })
    @IsOptional()
    @IsInt()
    serviceId?: number;



    @ApiProperty()
    @IsNumber()
    netValue: number;

    @ApiProperty({ required: false })
    @IsOptional()
    @IsString()
    state?: string;

    @ApiProperty({ required: false })
    @IsOptional()
    @IsString()
    notes?: string;



    @ApiProperty({ required: false })
    @IsOptional()
    @IsInt()
    clientId?: number;

    @ApiProperty({ required: false, description: 'Tipo de venta' })
    @IsOptional()
    @IsString()
    type?: string;

    @ApiProperty({ required: false, description: 'Categoría de venta' })
    @IsOptional()
    @IsString()
    category?: string;

    @ApiProperty()
    @IsNumber()
    iva: number;

    @ApiProperty()
    @IsNumber()
    grossValue: number;

    // Operational fields
    @ApiProperty({ required: false })
    @IsOptional()
    @IsNumber()
    weight?: number;

    @ApiProperty({ required: false })
    @IsOptional()
    @IsString()
    turn?: string;

    @ApiProperty({ required: false })
    @IsOptional()
    @IsInt()
    quantity?: number;

    @ApiProperty({ required: false })
    @IsOptional()
    @IsString()
    brandContainer?: string;

    @ApiProperty({ required: false })
    @IsOptional()
    @IsDateString()
    receptionDate?: string;

    @ApiProperty({ required: false })
    @IsOptional()
    @IsDateString()
    operationDate?: string;

    @ApiProperty({ required: false, description: 'Fecha de orden de venta' })
    @IsOptional()
    @IsDateString()
    saleOrderDate?: string;

    @ApiProperty({ required: false })
    @IsOptional()
    @IsString()
    storage?: string;

    @ApiProperty({ required: false })
    @IsOptional()
    @IsInt()
    containerTypeId?: number;

    @ApiProperty({ required: false })
    @IsOptional()
    @IsInt()
    chargeId?: number;

    @ApiProperty({ required: false })
    @IsOptional()
    @IsNumber()
    storageCostDay?: number;

    @ApiProperty({ required: false })
    @IsOptional()
    @IsNumber()
    totalStorageCost?: number;
}

export class UpdateWorkingSaleDto {
    @ApiProperty({ required: false })
    @IsOptional()
    @IsInt()
    serviceId?: number;



    @ApiProperty({ required: false })
    @IsOptional()
    @IsNumber()
    netValue?: number;

    @ApiProperty({ required: false })
    @IsOptional()
    @IsString()
    state?: string;

    @ApiProperty({ required: false })
    @IsOptional()
    @IsString()
    notes?: string;



    @ApiProperty({ required: false })
    @IsOptional()
    @IsInt()
    clientId?: number;

    @ApiProperty({ required: false, description: 'Tipo de venta' })
    @IsOptional()
    @IsString()
    type?: string;

    @ApiProperty({ required: false, description: 'Categoría de venta' })
    @IsOptional()
    @IsString()
    category?: string;

    @ApiProperty({ required: false })
    @IsOptional()
    @IsNumber()
    iva?: number;

    @ApiProperty({ required: false })
    @IsOptional()
    @IsNumber()
    grossValue?: number;

    // Operational fields
    @ApiProperty({ required: false })
    @IsOptional()
    @IsNumber()
    weight?: number;

    @ApiProperty({ required: false })
    @IsOptional()
    @IsString()
    turn?: string;

    @ApiProperty({ required: false })
    @IsOptional()
    @IsInt()
    quantity?: number;

    @ApiProperty({ required: false })
    @IsOptional()
    @IsString()
    brandContainer?: string;

    @ApiProperty({ required: false })
    @IsOptional()
    @IsDateString()
    receptionDate?: string;

    @ApiProperty({ required: false })
    @IsOptional()
    @IsDateString()
    operationDate?: string;

    @ApiProperty({ required: false, description: 'Fecha de orden de venta' })
    @IsOptional()
    @IsDateString()
    saleOrderDate?: string;

    @ApiProperty({ required: false })
    @IsOptional()
    @IsString()
    storage?: string;

    @ApiProperty({ required: false })
    @IsOptional()
    @IsInt()
    containerTypeId?: number;

    @ApiProperty({ required: false })
    @IsOptional()
    @IsInt()
    chargeId?: number;

    @ApiProperty({ required: false })
    @IsOptional()
    @IsNumber()
    storageCostDay?: number;

    @ApiProperty({ required: false })
    @IsOptional()
    @IsNumber()
    totalStorageCost?: number;
}

export class CreateWorkingDto {
    @ApiProperty({ required: false })
    @IsOptional()
    @IsString()
    workingNumber?: string;

    @ApiProperty({ required: false })
    @IsOptional()
    @IsString()
    ship?: string;

    @ApiProperty({ required: false })
    @IsOptional()
    @IsInt()
    clientId?: number;

    @ApiProperty({ required: false })
    @IsOptional()
    @IsInt()
    consigneeId?: number;

    @ApiProperty({ required: false })
    @IsOptional()
    @IsString()
    destiny?: string;

    @ApiProperty({ required: false })
    @IsOptional()
    @IsString()
    blBooking?: string;

    @ApiProperty({ required: false, enum: ['CREADO', 'EN_PROCESO', 'OBSERVADO', 'FINALIZADO', 'CANCELADO'] })
    @IsOptional()
    @IsString()
    state?: string;

    @ApiProperty({ required: false })
    @IsOptional()
    @IsInt()
    invoiceId?: number;

    @ApiProperty({ required: false, type: WorkingAdditionalDataDto })
    @IsOptional()
    @IsObject()
    @ValidateNested()
    @Type(() => WorkingAdditionalDataDto)
    additionalData?: WorkingAdditionalDataDto;

    @ApiProperty({ required: false, type: [CreateWorkingSaleDto] })
    @IsOptional()
    @IsArray()
    @ValidateNested({ each: true })
    @Type(() => CreateWorkingSaleDto)
    workingSales?: CreateWorkingSaleDto[];
}

export class UpdateWorkingDto {
    @ApiProperty({ required: false })
    @IsOptional()
    @IsString()
    workingNumber?: string;

    @ApiProperty({ required: false })
    @IsOptional()
    @IsString()
    ship?: string;

    @ApiProperty({ required: false })
    @IsOptional()
    @IsInt()
    clientId?: number;

    @ApiProperty({ required: false })
    @IsOptional()
    @IsInt()
    consigneeId?: number;

    @ApiProperty({ required: false })
    @IsOptional()
    @IsString()
    destiny?: string;

    @ApiProperty({ required: false })
    @IsOptional()
    @IsString()
    blBooking?: string;

    @ApiProperty({ required: false })
    @IsOptional()
    @IsString()
    state?: string;

    @ApiProperty({ required: false })
    @IsOptional()
    @IsInt()
    invoiceId?: number;

    @ApiProperty({ required: false, type: [CreateWorkingSaleDto] }) // Use Create DTO for updates to handle new/existing mix or separate? Usually Update DTO is for partial. But for nested list, it's complex. Let's assume we replace or update.
    @IsOptional()
    @IsArray()
    @ValidateNested({ each: true })
    @Type(() => CreateWorkingSaleDto) // Using Create for simplicity in this refactor, or should we use Update?
    workingSales?: CreateWorkingSaleDto[];
}

export class CreateWorkingPurchaseDto {
    @ApiProperty()
    @IsInt()
    workingId: number;

    @ApiProperty()
    @IsInt()
    productId: number;

    @ApiProperty()
    @IsNumber()
    netValue: number;

    @ApiProperty({ required: false })
    @IsOptional()
    @IsString()
    state?: string;

    @ApiProperty({ required: false })
    @IsOptional()
    @IsString()
    notes?: string;

    @ApiProperty({ required: false })
    @IsOptional()
    @IsDateString()
    purchaseOrderDate?: string;

    @ApiProperty({ required: false })
    @IsOptional()
    @IsString()
    invoiceNumber?: string;

    @ApiProperty({ required: false })
    @IsOptional()
    @IsInt()
    clientId?: number;

    @ApiProperty()
    @IsNumber()
    iva: number;

    @ApiProperty()
    @IsNumber()
    grossValue: number;
}

export class UpdateWorkingPurchaseDto {
    @ApiProperty({ required: false })
    @IsOptional()
    @IsInt()
    productId?: number;

    @ApiProperty({ required: false })
    @IsOptional()
    @IsNumber()
    netValue?: number;

    @ApiProperty({ required: false })
    @IsOptional()
    @IsString()
    state?: string;

    @ApiProperty({ required: false })
    @IsOptional()
    @IsString()
    notes?: string;

    @ApiProperty({ required: false })
    @IsOptional()
    @IsString()
    invoiceNumber?: string;

    @ApiProperty({ required: false })
    @IsOptional()
    @IsDateString()
    purchaseOrderDate?: string;

    @ApiProperty({ required: false })
    @IsOptional()
    @IsInt()
    clientId?: number;

    @ApiProperty({ required: false })
    @IsOptional()
    @IsNumber()
    iva?: number;

    @ApiProperty({ required: false })
    @IsOptional()
    @IsNumber()
    grossValue?: number;
}
