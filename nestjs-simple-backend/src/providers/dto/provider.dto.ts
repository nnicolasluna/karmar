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
}
