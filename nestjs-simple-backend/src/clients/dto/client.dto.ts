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
}
