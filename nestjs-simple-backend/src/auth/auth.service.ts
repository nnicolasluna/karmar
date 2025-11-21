import { Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';
import { PrismaService } from '@/prisma/prisma.service';
import { LoginDto, RegisterDto } from './dto/auth.dto';

@Injectable()
export class AuthService {
    constructor(
        private prisma: PrismaService,
        private jwtService: JwtService,
    ) { }

    async register(registerDto: RegisterDto) {
        // Check if user exists
        const existingUser = await this.prisma.userAccount.findUnique({
            where: { email: registerDto.email },
        });

        if (existingUser) {
            throw new UnauthorizedException('Email already registered');
        }

        // Hash password
        const hashedPassword = await bcrypt.hash(registerDto.password, 10);

        // Create user with default role (Operador = 4)
        const user = await this.prisma.userAccount.create({
            data: {
                email: registerDto.email,
                password: hashedPassword,
                name: registerDto.name,
                lastName: registerDto.lastName || '',
                roleId: BigInt(4), // Default to Operador
            },
            include: {
                role: true,
            },
        });

        // Generate JWT
        const payload = {
            sub: user.id.toString(),
            email: user.email,
            roleId: user.roleId?.toString(),
            roleName: user.role?.name,
        };

        const access_token = this.jwtService.sign(payload);

        // Remove password from response
        const { password, ...userWithoutPassword } = user;

        return {
            access_token,
            user: {
                ...userWithoutPassword,
                role: user.role
                    ? {
                        ...user.role,
                        accessPrivileges: JSON.parse(user.role.accessPrivileges || '[]'),
                        actions: JSON.parse(user.role.actions || '[]'),
                    }
                    : null,
            },
        };
    }

    async login(loginDto: LoginDto) {
        // Find user with role
        const user = await this.prisma.userAccount.findUnique({
            where: { email: loginDto.email },
            include: {
                role: true,
            },
        });

        if (!user) {
            throw new UnauthorizedException('Invalid credentials');
        }

        // Verify password
        const isPasswordValid = await bcrypt.compare(
            loginDto.password,
            user.password,
        );

        if (!isPasswordValid) {
            throw new UnauthorizedException('Invalid credentials');
        }

        // Generate JWT
        const payload = {
            sub: user.id.toString(),
            email: user.email,
            roleId: user.roleId?.toString(),
            roleName: user.role?.name,
        };

        const access_token = this.jwtService.sign(payload);

        // Remove password from response
        const { password, ...userWithoutPassword } = user;

        return {
            access_token,
            user: {
                ...userWithoutPassword,
                id: user.id.toString(),
                roleId: user.roleId?.toString(),
                role: user.role
                    ? {
                        ...user.role,
                        id: user.role.id.toString(),
                        accessPrivileges: JSON.parse(user.role.accessPrivileges || '[]'),
                        actions: JSON.parse(user.role.actions || '[]'),
                    }
                    : null,
            },
        };
    }

    async getProfile(userId: bigint) {
        const user = await this.prisma.userAccount.findUnique({
            where: { id: userId },
            include: {
                role: true,
            },
        });

        if (!user) {
            throw new UnauthorizedException('User not found');
        }

        const { password, ...userWithoutPassword } = user;

        return {
            ...userWithoutPassword,
            id: user.id.toString(),
            roleId: user.roleId?.toString(),
            role: user.role
                ? {
                    ...user.role,
                    id: user.role.id.toString(),
                    accessPrivileges: JSON.parse(user.role.accessPrivileges || '[]'),
                    actions: JSON.parse(user.role.actions || '[]'),
                }
                : null,
        };
    }
}
