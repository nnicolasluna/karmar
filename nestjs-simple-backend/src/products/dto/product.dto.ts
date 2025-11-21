import { IsNotEmpty, IsString, IsNumber, IsInt, IsBoolean, IsOptional, Min } from 'class-validator';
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

    @ApiProperty({ example: 999.99 })
    @IsNumber()
    @Min(0)
    @IsNotEmpty()
    price: number;

    @ApiPropertyOptional({ example: 10 })
    @IsInt()
    @Min(0)
    @IsOptional()
    stock?: number;

    @ApiPropertyOptional({ example: true })
    @IsBoolean()
    @IsOptional()
    active?: boolean;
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
    price?: number;

    @ApiPropertyOptional({ example: 10 })
    @IsInt()
    @Min(0)
    @IsOptional()
    stock?: number;

    @ApiPropertyOptional({ example: true })
    @IsBoolean()
    @IsOptional()
    active?: boolean;
}
