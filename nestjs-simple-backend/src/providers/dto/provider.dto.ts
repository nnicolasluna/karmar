import { IsString, IsOptional } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CreateProviderDto {
    @ApiProperty({ example: 'Proveedor ABC' })
    @IsString()
    name: string;

    @ApiPropertyOptional({ example: '123456789-0' })
    @IsString()
    @IsOptional()
    nit?: string;

    @ApiPropertyOptional({ example: 'Juan Pérez' })
    @IsString()
    @IsOptional()
    contact?: string;

    @ApiPropertyOptional({ example: 'Calle 123 #45-67' })
    @IsString()
    @IsOptional()
    address?: string;

    @ApiPropertyOptional()
    @IsString()
    @IsOptional()
    companyName?: string;

    @ApiPropertyOptional()
    @IsString()
    @IsOptional()
    village?: string;

    @ApiPropertyOptional()
    @IsString()
    @IsOptional()
    city?: string;

    @ApiPropertyOptional()
    @IsString()
    @IsOptional()
    saleType?: string;

    @ApiPropertyOptional()
    @IsString()
    @IsOptional()
    email?: string;

    @ApiPropertyOptional()
    @IsString()
    @IsOptional()
    phone?: string;

    @ApiPropertyOptional()
    @IsString()
    @IsOptional()
    turn?: string;

    @ApiPropertyOptional()
    @IsString()
    @IsOptional()
    economicActivity?: string;
}

export class UpdateProviderDto {
    @ApiPropertyOptional({ example: 'Proveedor ABC' })
    @IsString()
    @IsOptional()
    name?: string;

    @ApiPropertyOptional({ example: '123456789-0' })
    @IsString()
    @IsOptional()
    nit?: string;

    @ApiPropertyOptional({ example: 'Juan Pérez' })
    @IsString()
    @IsOptional()
    contact?: string;

    @ApiPropertyOptional({ example: 'Calle 123 #45-67' })
    @IsString()
    @IsOptional()
    address?: string;

    @ApiPropertyOptional()
    @IsString()
    @IsOptional()
    companyName?: string;

    @ApiPropertyOptional()
    @IsString()
    @IsOptional()
    village?: string;

    @ApiPropertyOptional()
    @IsString()
    @IsOptional()
    city?: string;

    @ApiPropertyOptional()
    @IsString()
    @IsOptional()
    saleType?: string;

    @ApiPropertyOptional()
    @IsString()
    @IsOptional()
    email?: string;

    @ApiPropertyOptional()
    @IsString()
    @IsOptional()
    phone?: string;

    @ApiPropertyOptional()
    @IsString()
    @IsOptional()
    turn?: string;

    @ApiPropertyOptional()
    @IsString()
    @IsOptional()
    economicActivity?: string;
}
