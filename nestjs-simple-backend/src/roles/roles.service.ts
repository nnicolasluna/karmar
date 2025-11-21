import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '@/prisma/prisma.service';
import { CreateRoleDto, UpdateRoleDto } from './dto/role.dto';

@Injectable()
export class RolesService {
    constructor(private prisma: PrismaService) { }

    async create(createRoleDto: CreateRoleDto) {
        try {
            const role = await this.prisma.role.create({
                data: {
                    name: createRoleDto.name,
                    accessPrivileges: JSON.stringify(createRoleDto.accessPrivileges),
                    actions: JSON.stringify(createRoleDto.actions),
                },
            });
            return this.formatRole(role);
        } catch (error) {
            if (error.code === 'P2002') {
                throw new Error('Ya existe un rol con ese nombre');
            }
            throw error;
        }
    }

    async findAll() {
        const roles = await this.prisma.role.findMany({
            include: {
                _count: {
                    select: { users: true },
                },
            },
        });

        return roles.map(role => this.formatRole(role));
    }

    async findOne(id: bigint) {
        const role = await this.prisma.role.findUnique({
            where: { id },
            include: {
                users: {
                    select: {
                        id: true,
                        name: true,
                        lastName: true,
                        email: true,
                    },
                },
            },
        });

        if (!role) {
            throw new NotFoundException(`Role with ID ${id} not found`);
        }

        return {
            ...this.formatRole(role),
            users: role.users.map(u => ({
                ...u,
                id: u.id.toString(),
            })),
        };
    }

    async update(id: bigint, updateRoleDto: UpdateRoleDto) {
        await this.findOne(id);

        const data: any = {};
        if (updateRoleDto.name) data.name = updateRoleDto.name;
        if (updateRoleDto.accessPrivileges) {
            data.accessPrivileges = JSON.stringify(updateRoleDto.accessPrivileges);
        }
        if (updateRoleDto.actions) {
            data.actions = JSON.stringify(updateRoleDto.actions);
        }

        const role = await this.prisma.role.update({
            where: { id },
            data,
        });

        return this.formatRole(role);
    }

    async remove(id: bigint) {
        await this.findOne(id);

        // Verificar que no haya usuarios con este rol
        const usersCount = await this.prisma.userAccount.count({
            where: { roleId: id },
        });

        if (usersCount > 0) {
            throw new Error(
                `Cannot delete role with ${usersCount} users assigned`,
            );
        }

        await this.prisma.role.delete({
            where: { id },
        });

        return { message: 'Role deleted successfully' };
    }

    // Métodos de verificación de permisos
    async hasView(userId: bigint, view: string): Promise<boolean> {
        const user = await this.prisma.userAccount.findUnique({
            where: { id: userId },
            include: { role: true },
        });

        if (!user || !user.role) return false;

        const privileges = JSON.parse(user.role.accessPrivileges || '[]');
        return privileges.includes(view);
    }

    async hasAction(userId: bigint, action: string): Promise<boolean> {
        const user = await this.prisma.userAccount.findUnique({
            where: { id: userId },
            include: { role: true },
        });

        if (!user || !user.role) return false;

        const actions = JSON.parse(user.role.actions || '[]');
        return actions.includes('*') || actions.includes(action);
    }

    private formatRole(role: any) {
        try {
            let accessPrivileges = [];
            let actions = [];

            if (typeof role.accessPrivileges === 'string') {
                try {
                    accessPrivileges = JSON.parse(role.accessPrivileges || '[]');
                } catch (e) {
                    console.warn(`Failed to parse accessPrivileges for role ${role.id}`, e);
                }
            } else if (Array.isArray(role.accessPrivileges)) {
                accessPrivileges = role.accessPrivileges;
            }

            if (typeof role.actions === 'string') {
                try {
                    actions = JSON.parse(role.actions || '[]');
                } catch (e) {
                    console.warn(`Failed to parse actions for role ${role.id}`, e);
                }
            } else if (Array.isArray(role.actions)) {
                actions = role.actions;
            }

            return {
                ...role,
                id: role.id.toString(),
                accessPrivileges,
                actions,
            };
        } catch (error) {
            console.error(`Error formatting role ${role.id}:`, error);
            // Fallback to safe defaults
            return {
                ...role,
                id: role.id.toString(),
                accessPrivileges: [],
                actions: [],
            };
        }
    }
}
