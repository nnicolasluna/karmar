import { IsNotEmpty, IsString, IsNumber, IsOptional, Min, IsInt } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CreateProductDto {
    @ApiProperty({ example: 'Laptop HP' })
    @IsString()
    @IsNotEmpty()
    name: string;

    @ApiPropertyOptional({ example: 'High-performance laptop for developers' })
    @IsString()
    @IsOptional()
    description?: string;

    @ApiPropertyOptional({ example: 999.99 })
    @IsNumber()
    @Min(0)
    @IsOptional()
    cost?: number;

    @ApiPropertyOptional({ example: 'Material' })
    @IsString()
    @IsOptional()
    type?: string;

    @ApiPropertyOptional({ example: 1 })
    @IsInt()
    @IsOptional()
    providerId?: number;
}

export class UpdateProductDto {
    @ApiPropertyOptional({ example: 'Laptop HP' })
    @IsString()
    @IsOptional()
    name?: string;

    @ApiPropertyOptional({ example: 'High-performance laptop for developers' })
    @IsString()
    @IsOptional()
    description?: string;

    @ApiPropertyOptional({ example: 999.99 })
    @IsNumber()
    @Min(0)
    @IsOptional()
    cost?: number;

    @ApiPropertyOptional({ example: 'Material' })
    @IsString()
    @IsOptional()
    type?: string;

    @ApiPropertyOptional({ example: 1 })
    @IsInt()
    @IsOptional()
    providerId?: number;
}
