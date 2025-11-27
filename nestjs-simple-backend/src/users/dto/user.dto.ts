import { IsEmail, IsNotEmpty, IsString, MinLength, IsOptional, IsNumber } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CreateUserDto {
    @ApiProperty({ example: 'user@example.com' })
    @IsEmail()
    @IsNotEmpty()
    email: string;

    @ApiProperty({ example: 'password123' })
    @IsString()
    @MinLength(6)
    @IsNotEmpty()
    password: string;

    @ApiProperty({ example: 'John' })
    @IsString()
    @IsNotEmpty()
    name: string;

    @ApiProperty({ example: 'Doe' })
    @IsString()
    @IsNotEmpty()
    lastName: string;

    @ApiPropertyOptional({ example: 'jdoe' })
    @IsString()
    @IsOptional()
    username?: string;

    @ApiPropertyOptional({ example: 1, description: 'Role ID' })
    @IsNumber()
    @IsOptional()
    roleId?: number;

    @ApiPropertyOptional({ example: '+1234567890' })
    @IsString()
    @IsOptional()
    phone?: string;

    @ApiPropertyOptional({ example: 'Software Engineer' })
    @IsString()
    @IsOptional()
    position?: string;

    @ApiPropertyOptional({ example: '123456789' })
    @IsString()
    @IsOptional()
    identificationNumber?: string;
}

export class UpdateUserDto {
    @ApiPropertyOptional({ example: 'user@example.com' })
    @IsEmail()
    @IsOptional()
    email?: string;

    @ApiPropertyOptional({ example: 'password123' })
    @IsString()
    @MinLength(6)
    @IsOptional()
    password?: string;

    @ApiPropertyOptional({ example: 'John' })
    @IsString()
    @IsOptional()
    name?: string;

    @ApiPropertyOptional({ example: 'Doe' })
    @IsString()
    @IsOptional()
    lastName?: string;

    @ApiPropertyOptional({ example: 'jdoe' })
    @IsString()
    @IsOptional()
    username?: string;

    @ApiPropertyOptional({ example: 1, description: 'Role ID' })
    @IsNumber()
    @IsOptional()
    roleId?: number;

    @ApiPropertyOptional({ example: '+1234567890' })
    @IsString()
    @IsOptional()
    phone?: string;

    @ApiPropertyOptional({ example: 'Software Engineer' })
    @IsString()
    @IsOptional()
    position?: string;

    @ApiPropertyOptional({ example: '123456789' })
    @IsString()
    @IsOptional()
    identificationNumber?: string;
}
