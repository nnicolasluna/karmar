
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
    console.log('--- Debugging Roles ---');

    try {
        // 1. List all roles
        console.log('1. Listing all roles...');
        const roles = await prisma.role.findMany({
            include: {
                _count: {
                    select: { users: true },
                },
            },
        });
        console.log(`Found ${roles.length} roles.`);
        roles.forEach(role => {
            console.log(`- Role: ${role.name} (ID: ${role.id})`);
            console.log(`  Privileges: ${role.accessPrivileges}`);
            console.log(`  Actions: ${role.actions}`);
            console.log(`  Users count: ${role._count.users}`);
        });

        // 2. Check User Permissions (simulate finding a user)
        console.log('\n2. Checking Users...');
        const users = await prisma.userAccount.findMany({
            include: { role: true },
            take: 5
        });
        users.forEach(user => {
            console.log(`- User: ${user.email} (Role: ${user.role?.name})`);
        });

    } catch (error) {
        console.error('Error during debug:', error);
    } finally {
        await prisma.$disconnect();
    }
}

main();
