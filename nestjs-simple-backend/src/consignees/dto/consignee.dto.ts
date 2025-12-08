import { IsString, IsEmail, IsOptional, ValidateIf } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CreateConsigneeDto {
    @ApiProperty({ example: 'Almacén Central' })
    @IsString()
    name: string;

    @ApiPropertyOptional({ example: 'Av. del Puerto 456' })
    @IsOptional()
    @IsString()
    address?: string;

    @ApiPropertyOptional({ example: '+591 44444001' })
    @IsOptional()
    @IsString()
    phone?: string;

    @ApiPropertyOptional({ example: 'almacen@central.com' })
    @IsOptional()
    @ValidateIf((o) => o.email && o.email !== '')
    @IsEmail()
    email?: string;

    @ApiPropertyOptional({ example: 'José Pérez' })
    @IsOptional()
    @IsString()
    contact?: string;

    @ApiPropertyOptional({ example: 'Notas adicionales' })
    @IsOptional()
    @IsString()
    notes?: string;

    @ApiPropertyOptional()
    @IsOptional()
    @IsString()
    companyName?: string;

    @ApiPropertyOptional()
    @IsOptional()
    @IsString()
    village?: string;

    @ApiPropertyOptional()
    @IsOptional()
    @IsString()
    city?: string;

    @ApiPropertyOptional()
    @IsOptional()
    @IsString()
    saleType?: string;

    @ApiPropertyOptional()
    @IsOptional()
    @IsString()
    turn?: string;

    @ApiPropertyOptional()
    @IsOptional()
    @IsString()
    nitRuc?: string;

    @ApiPropertyOptional()
    @IsOptional()
    @IsString()
    economicActivity?: string;
}


export class UpdateConsigneeDto {
    @ApiPropertyOptional()
    @IsOptional()
    @IsString()
    name?: string;

    @ApiPropertyOptional()
    @IsOptional()
    @IsString()
    address?: string;

    @ApiPropertyOptional()
    @IsOptional()
    @IsString()
    phone?: string;

    @ApiPropertyOptional()
    @IsOptional()
    @ValidateIf((o) => o.email && o.email !== '')
    @IsEmail()
    email?: string;

    @ApiPropertyOptional()
    @IsOptional()
    @IsString()
    contact?: string;

    @ApiPropertyOptional()
    @IsOptional()
    @IsString()
    notes?: string;

    @ApiPropertyOptional()
    @IsOptional()
    @IsString()
    companyName?: string;

    @ApiPropertyOptional()
    @IsOptional()
    @IsString()
    village?: string;

    @ApiPropertyOptional()
    @IsOptional()
    @IsString()
    city?: string;

    @ApiPropertyOptional()
    @IsOptional()
    @IsString()
    saleType?: string;

    @ApiPropertyOptional()
    @IsOptional()
    @IsString()
    turn?: string;

    @ApiPropertyOptional()
    @IsOptional()
    @IsString()
    economicActivity?: string;
}

