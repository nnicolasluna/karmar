import { IsString, IsOptional, IsNumber } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CreateChargeDto {
    @ApiProperty({ example: 'Transporte' })
    @IsString()
    name: string;

    @ApiPropertyOptional({ example: 'Cargo por transporte terrestre' })
    @IsString()
    @IsOptional()
    description?: string;

    @ApiPropertyOptional({ example: 'Notas adicionales' })
    @IsString()
    @IsOptional()
    notes?: string;
}

export class UpdateChargeDto {
    @ApiPropertyOptional()
    @IsString()
    @IsOptional()
    name?: string;

    @ApiPropertyOptional()
    @IsString()
    @IsOptional()
    description?: string;

}
