import { IsString, IsOptional, IsArray } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreateRoleDto {
    @ApiProperty({ example: 'Supervisor' })
    @IsString()
    name: string;

    @ApiProperty({
        example: ['dashboard', 'workings', 'clients'],
        description: 'Array de vistas permitidas',
    })
    @IsArray()
    @IsString({ each: true })
    accessPrivileges: string[];

    @ApiProperty({
        example: ['view_working', 'create_working'],
        description: 'Array de acciones permitidas',
    })
    @IsArray()
    @IsString({ each: true })
    actions: string[];
}

export class UpdateRoleDto {
    @ApiProperty({ example: 'Supervisor', required: false })
    @IsOptional()
    @IsString()
    name?: string;

    @ApiProperty({ required: false })
    @IsOptional()
    @IsArray()
    @IsString({ each: true })
    accessPrivileges?: string[];

    @ApiProperty({ required: false })
    @IsOptional()
    @IsArray()
    @IsString({ each: true })
    actions?: string[];
}
