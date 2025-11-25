import {
    IsString,
    IsOptional,
    IsNumber,
    IsInt,
    IsDateString,
} from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreateServiceDto {
    @ApiProperty()
    @IsString()
    name: string;

    @ApiProperty({ required: false })
    @IsOptional()
    @IsNumber()
    cost?: number;

    @ApiProperty({ required: false })
    @IsOptional()
    @IsString()
    description?: string;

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
    @IsString()
    notes?: string;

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
}

export class UpdateServiceDto {
    @ApiProperty({ required: false })
    @IsOptional()
    @IsString()
    name?: string;

    @ApiProperty({ required: false })
    @IsOptional()
    @IsNumber()
    cost?: number;

    @ApiProperty({ required: false })
    @IsOptional()
    @IsString()
    description?: string;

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
    @IsString()
    notes?: string;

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
}
