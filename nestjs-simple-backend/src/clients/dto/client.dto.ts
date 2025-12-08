import { IsString, IsEmail, IsOptional } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreateClientDto {
    @ApiProperty({ example: 'Importadora ABC' })
    @IsString()
    name: string;

    @ApiProperty({ example: 'Bolivia', required: false })
    @IsOptional()
    @IsString()
    country?: string;

    @ApiProperty({ example: 'Roberto Gómez', required: false })
    @IsOptional()
    @IsString()
    contact?: string;

    @ApiProperty({ example: '+591 70000001', required: false })
    @IsOptional()
    @IsString()
    phone?: string;

    @ApiProperty({ example: 'contacto@importadoraabc.com', required: false })
    @IsOptional()
    @IsEmail()
    email?: string;
    
    @ApiProperty({ required: false })
    @IsOptional()
    @IsString()
    companyName?: string;

    @ApiProperty({ required: false })
    @IsOptional()
    @IsString()
    address?: string;

    @ApiProperty({ required: false })
    @IsOptional()
    @IsString()
    village?: string;

    @ApiProperty({ required: false })
    @IsOptional()
    @IsString()
    city?: string;

    @ApiProperty({ required: false })
    @IsOptional()
    @IsString()
    saleType?: string;

    @ApiProperty({ required: false })
    @IsOptional()
    @IsString()
    nitRuc?: string;

    @ApiProperty({ required: false })
    @IsOptional()
    @IsString()
    turn?: string;

    @ApiProperty({ required: false })
    @IsOptional()
    @IsString()
    economicActivity?: string;
}

export class UpdateClientDto {
    @ApiProperty({ required: false })
    @IsOptional()
    @IsString()
    name?: string;

    @ApiProperty({ required: false })
    @IsOptional()
    @IsString()
    country?: string;

    @ApiProperty({ required: false })
    @IsOptional()
    @IsString()
    contact?: string;

    @ApiProperty({ required: false })
    @IsOptional()
    @IsString()
    phone?: string;

    @ApiProperty({ required: false })
    @IsOptional()
    @IsEmail()
    email?: string;

    @ApiProperty({ required: false })
    @IsOptional()
    @IsString()
    companyName?: string;

    @ApiProperty({ required: false })
    @IsOptional()
    @IsString()
    address?: string;

    @ApiProperty({ required: false })
    @IsOptional()
    @IsString()
    village?: string;

    @ApiProperty({ required: false })
    @IsOptional()
    @IsString()
    city?: string;

    @ApiProperty({ required: false })
    @IsOptional()
    @IsString()
    saleType?: string;

    @ApiProperty({ required: false })
    @IsOptional()
    @IsString()
    turn?: string;

    @ApiProperty({ required: false })
    @IsOptional()
    @IsString()
    economicActivity?: string;
}
