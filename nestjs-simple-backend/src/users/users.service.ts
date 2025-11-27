import { Injectable, NotFoundException, ConflictException } from '@nestjs/common';
import { PrismaService } from '@/prisma/prisma.service';
import * as bcrypt from 'bcrypt';
import { CreateUserDto, UpdateUserDto } from './dto/user.dto';

@Injectable()
export class UsersService {
    constructor(private prisma: PrismaService) { }

    private formatUser(user: any) {
        return {
            ...user,
            id: user.id.toString(),
            role: user.role ? {
                ...user.role,
                id: user.role.id.toString(),
            } : null,
            roleId: user.roleId ? user.roleId.toString() : null,
        };
    }

    async create(createUserDto: CreateUserDto) {
        const { email, password, name, lastName, roleId } = createUserDto;

        // Check if user already exists
        const existingUser = await this.prisma.userAccount.findUnique({
            where: { email },
        });

        if (existingUser) {
            throw new ConflictException('Email already registered');
        }

        // Hash password
        const hashedPassword = await bcrypt.hash(password, 10);

        // Generate username from email if not provided
        const username = createUserDto.username || email.split('@')[0];

        // Create user
        const user = await this.prisma.userAccount.create({
            data: {
                email,
                username,
                password: hashedPassword,
                name,
                lastName,
                ...(roleId && { role: { connect: { id: BigInt(roleId) } } }),
            },
            select: {
                id: true,
                email: true,
                name: true,
                lastName: true,
                role: true,
                phone: true,
                position: true,
                roleId: true,
            },
        });

        return this.formatUser(user);
    }

    async findAll() {
        const users = await this.prisma.userAccount.findMany({
            select: {
                id: true,
                email: true,
                name: true,
                lastName: true,
                role: true,
                phone: true,
                position: true,
                roleId: true,
            },
        });

        return users.map(user => this.formatUser(user));
    }

    async findOne(id: string) {
        const user = await this.prisma.userAccount.findUnique({
            where: { id: BigInt(id) },
            select: {
                id: true,
                email: true,
                name: true,
                lastName: true,
                role: true,
                phone: true,
                position: true,
                identificationNumber: true,
                roleId: true,
            },
        });

        if (!user) {
            throw new NotFoundException(`User with ID ${id} not found`);
        }

        return this.formatUser(user);
    }

    async update(id: string, updateUserDto: UpdateUserDto) {
        // Check if user exists
        await this.findOne(id);

        const { password, roleId, ...restData } = updateUserDto;

        // Hash password if provided
        const hashedPassword = password ? await bcrypt.hash(password, 10) : undefined;

        const user = await this.prisma.userAccount.update({
            where: { id: BigInt(id) },
            data: {
                ...restData,
                ...(hashedPassword && { password: hashedPassword }),
                ...(roleId !== undefined && { roleId: BigInt(roleId) }),
            },
            select: {
                id: true,
                email: true,
                name: true,
                lastName: true,
                role: true,
                phone: true,
                position: true,
                roleId: true,
            },
        });

        return this.formatUser(user);
    }

    async remove(id: string) {
        // Check if user exists
        await this.findOne(id);

        await this.prisma.userAccount.delete({
            where: { id: BigInt(id) },
        });

        return { message: 'User deleted successfully' };
    }
}
