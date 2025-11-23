import { IsString, IsOptional } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CreateContainerTypeDto {
    @ApiProperty({ example: '20ft Standard' })
    @IsString()
    name: string;

    @ApiPropertyOptional({ example: 'Container estándar de 20 pies' })
    @IsString()
    @IsOptional()
    description?: string;

    @ApiPropertyOptional({ example: 'Acero' })
    @IsString()
    @IsOptional()
    material?: string;

    @ApiPropertyOptional({ example: '20x8x8.5 ft' })
    @IsString()
    @IsOptional()
    dimensions?: string;

    @ApiPropertyOptional({ example: 'Notas adicionales' })
    @IsString()
    @IsOptional()
    notes?: string;
}

export class UpdateContainerTypeDto {
    @ApiPropertyOptional()
    @IsString()
    @IsOptional()
    name?: string;

    @ApiPropertyOptional()
    @IsString()
    @IsOptional()
    description?: string;

    @ApiPropertyOptional()
    @IsString()
    @IsOptional()
    material?: string;

    @ApiPropertyOptional()
    @IsString()
    @IsOptional()
    dimensions?: string;

    @ApiPropertyOptional()
    @IsString()
    @IsOptional()
    notes?: string;
}
