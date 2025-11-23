import {
    IsString,
    IsOptional,
    IsInt,
    IsNumber,
    IsDateString,
    ValidateNested,
    IsObject,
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
    @IsString()
    turn?: string;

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
    @IsInt()
    serviceId?: number;

    @ApiProperty({ required: false })
    @IsOptional()
    @IsInt()
    containerTypeId?: number;

    @ApiProperty({ required: false })
    @IsOptional()
    @IsString()
    blBooking?: string;

    @ApiProperty({ required: false })
    @IsOptional()
    @IsInt()
    quantity?: number;

    @ApiProperty({ required: false })
    @IsOptional()
    @IsInt()
    chargeId?: number;

    @ApiProperty({ required: false })
    @IsOptional()
    @IsNumber()
    weight?: number;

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

    @ApiProperty({ required: false })
    @IsOptional()
    @IsString()
    storage?: string;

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
    @IsString()
    turn?: string;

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
    @IsInt()
    serviceId?: number;

    @ApiProperty({ required: false })
    @IsOptional()
    @IsInt()
    containerTypeId?: number;

    @ApiProperty({ required: false })
    @IsOptional()
    @IsString()
    blBooking?: string;

    @ApiProperty({ required: false })
    @IsOptional()
    @IsInt()
    quantity?: number;

    @ApiProperty({ required: false })
    @IsOptional()
    @IsInt()
    chargeId?: number;

    @ApiProperty({ required: false })
    @IsOptional()
    @IsNumber()
    weight?: number;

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

    @ApiProperty({ required: false })
    @IsOptional()
    @IsString()
    storage?: string;

    @ApiProperty({ required: false })
    @IsOptional()
    @IsString()
    state?: string;

    @ApiProperty({ required: false })
    @IsOptional()
    @IsInt()
    invoiceId?: number;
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

export class CreateWorkingSaleDto {
    @ApiProperty()
    @IsInt()
    workingId: number;

    @ApiProperty({ required: false })
    @IsOptional()
    @IsInt()
    serviceId?: number;

    @ApiProperty({ required: false })
    @IsOptional()
    @IsString()
    type?: string;

    @ApiProperty({ required: false })
    @IsOptional()
    @IsString()
    category?: string;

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
    saleOrderDate?: string;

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

export class UpdateWorkingSaleDto {
    @ApiProperty({ required: false })
    @IsOptional()
    @IsInt()
    serviceId?: number;

    @ApiProperty({ required: false })
    @IsOptional()
    @IsString()
    type?: string;

    @ApiProperty({ required: false })
    @IsOptional()
    @IsString()
    category?: string;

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
    @IsDateString()
    saleOrderDate?: string;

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
