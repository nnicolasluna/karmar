import { Injectable, UnauthorizedException, Logger } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';
import { PrismaService } from '@/prisma/prisma.service';
import { LoginDto, RegisterDto } from './dto/auth.dto';


@Injectable()
export class AuthService {
    private readonly logger = new Logger(AuthService.name);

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

        // Generate username from email if not provided
        const username = registerDto.username || registerDto.email.split('@')[0];

        // Create user with default role (Operador = 4)
        const user = await this.prisma.userAccount.create({
            data: {
                email: registerDto.email,
                username,
                password: hashedPassword,
                name: registerDto.name,
                lastName: registerDto.lastName || '',
                role: { connect: { id: 4n } }, // Connect to Operador role
            },
            include: {
                role: true,
            },
        }) as any; // Type assertion needed for included relations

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
        // Find user with role - try by email OR username
        let user: any = await this.prisma.userAccount.findUnique({
            where: { email: loginDto.email },
            include: {
                role: true,
            },
        });

        // If not found by email, try by username
        if (!user) {
            user = await this.prisma.userAccount.findUnique({
                where: { username: loginDto.email },
                include: {
                    role: true,
                },
            });
        }

        if (!user) {
            throw new UnauthorizedException('Invalid credentials');
        }

        // Verify password
        const isPasswordValid = await bcrypt.compare(
            loginDto.password,
            user.password,
        );

        if (!isPasswordValid) {
            // Increment failed login attempts
            const currentAttempts = (user['failedLoginAttempts'] || 0) + 1;
            
            await this.prisma.userAccount.update({
                where: { id: user.id },
                data: {
                    failedLoginAttempts: currentAttempts,
                    lastFailedLoginAt: new Date(),
                } as any, // Cast to any to avoid TS errors
            });
            
            throw new UnauthorizedException('Invalid credentials');
        }

        // Reset failed login attempts on successful login
        await this.prisma.userAccount.update({
            where: { id: user.id },
            data: {
                failedLoginAttempts: 0,
                lastFailedLoginAt: null,
            } as any, // Cast to any to avoid TS errors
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
