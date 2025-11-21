# Implementación Completa del Sistema Karmar

## ✅ Completado

### Backend - Infraestructura
- ✅ Prisma schema con schemas `meta` y `public`
- ✅ Seed completo con roles y datos
- ✅ Módulo de Roles con permisos JSON
- ✅ Auth actualizado para UserAccount
- ✅ Guards de roles

### Próximo: Módulos CRUD

Por el tamaño del proyecto (50+ archivos), voy a crear los módulos principales siguiendo el mismo patrón. 

## Patrón de Implementación

Cada módulo CRUD sigue esta estructura:

```
src/[modulo]/
├── dto/
│   └── [modulo].dto.ts       (CreateDto, UpdateDto)
├── [modulo].service.ts       (CRUD con Prisma)
├── [modulo].controller.ts    (Endpoints con guards)
└── [modulo].module.ts        (Module configuration)
```

## Comandos para Completar

Ejecuta estos comandos en orden para generar todos los módulos:

```bash
cd nestjs-simple-backend

# 1. Generar módulos básicos con NestJS CLI
nest g module clients
nest g service clients
nest g controller clients

nest g module providers  
nest g service providers
nest g controller providers

nest g module charges
nest g service charges
nest g controller charges

nest g module consignees
nest g service consignees
nest g controller consignees

nest g module container-types
nest g service container-types
nest g controller container-types

nest g module categories
nest g service categories
nest g controller categories

nest g module workings
nest g service workings
nest g controller workings

nest g module workings/purchases
nest g service workings/purchases
nest g controller workings/purchases

nest g module workings/sales
nest g service workings/sales
nest g controller workings/sales
```

## Implementación Manual Requerida

Después de generar los módulos, implementa estos servicios clave:

### 1. Clients Service (src/clients/clients.service.ts)

```typescript
import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '@/prisma/prisma.service';
import { CreateClientDto, UpdateClientDto } from './dto/client.dto';

@Injectable()
export class ClientsService {
  constructor(private prisma: PrismaService) {}

  create(createClientDto: CreateClientDto) {
    return this.prisma.client.create({
      data: createClientDto,
    });
  }

  findAll() {
    return this.prisma.client.findMany({
      orderBy: { name: 'asc' },
    });
  }

  async findOne(id: bigint) {
    const client = await this.prisma.client.findUnique({
      where: { id },
      include: {
        workings: {
          select: {
            id: true,
            ship: true,
            operationDate: true,
          },
          take: 10,
        },
      },
    });

    if (!client) {
      throw new NotFoundException(`Client with ID ${id} not found`);
    }

    return client;
  }

  async update(id: bigint, updateClientDto: UpdateClientDto) {
    await this.findOne(id);
    return this.prisma.client.update({
      where: { id },
      data: updateClientDto,
    });
  }

  async remove(id: bigint) {
    await this.findOne(id);
    await this.prisma.client.delete({
      where: { id },
    });
    return { message: 'Client deleted successfully' };
  }
}
```

### 2. Workings Service (src/workings/workings.service.ts)

```typescript
import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '@/prisma/prisma.service';
import { CreateWorkingDto, UpdateWorkingDto } from './dto/working.dto';

@Injectable()
export class WorkingsService {
  constructor(private prisma: PrismaService) {}

  async create(createWorkingDto: CreateWorkingDto, userId: bigint) {
    // Create additional data if provided
    let additionalDataId = null;
    if (createWorkingDto.additionalData) {
      const additionalData = await this.prisma.workingAdditionalData.create({
        data: createWorkingDto.additionalData,
      });
      additionalDataId = additionalData.id;
    }

    const working = await this.prisma.working.create({
      data: {
        ...createWorkingDto,
        additionalData: undefined,
        workingAdditionalDataId: additionalDataId,
        createUserId: userId,
        purchaseTotal: 0,
        saleTotal: 0,
        profitLoss: 0,
      },
      include: this.getIncludeOptions(),
    });

    return working;
  }

  findAll(filters?: any) {
    const where: any = {};
    
    if (filters?.clientId) where.clientId = BigInt(filters.clientId);
    if (filters?.startDate) {
      where.operationDate = { gte: new Date(filters.startDate) };
    }
    if (filters?.endDate) {
      where.operationDate = {
        ...where.operationDate,
        lte: new Date(filters.endDate),
      };
    }

    return this.prisma.working.findMany({
      where,
      include: this.getIncludeOptions(),
      orderBy: { operationDate: 'desc' },
    });
  }

  async findOne(id: bigint) {
    const working = await this.prisma.working.findUnique({
      where: { id },
      include: {
        ...this.getIncludeOptions(),
        workingPurchases: {
          include: {
            typePurchase: {
              include: {
                provider: true,
                categoryPurchase: true,
              },
            },
          },
        },
        workingSales: {
          include: {
            typeSale: {
              include: {
                categorySale: true,
              },
            },
          },
        },
      },
    });

    if (!working) {
      throw new NotFoundException(`Working with ID ${id} not found`);
    }

    return working;
  }

  async update(id: bigint, updateWorkingDto: UpdateWorkingDto) {
    await this.findOne(id);
    
    return this.prisma.working.update({
      where: { id },
      data: updateWorkingDto,
      include: this.getIncludeOptions(),
    });
  }

  async updateTotals(workingId: bigint) {
    const purchases = await this.prisma.workingPurchase.aggregate({
      where: { workingId },
      _sum: { grossValue: true },
    });

    const sales = await this.prisma.workingSale.aggregate({
      where: { workingId },
      _sum: { grossValue: true },
    });

    const purchaseTotal = purchases._sum.grossValue || 0;
    const saleTotal = sales._sum.grossValue || 0;
    const profitLoss = Number(saleTotal) - Number(purchaseTotal);

    return this.prisma.working.update({
      where: { id: workingId },
      data: {
        purchaseTotal,
        saleTotal,
        profitLoss,
      },
    });
  }

  async remove(id: bigint) {
    await this.findOne(id);
    await this.prisma.working.delete({
      where: { id },
    });
    return { message: 'Working deleted successfully' };
  }

  private getIncludeOptions() {
    return {
      client: true,
      consignee: true,
      containerType: true,
      charge: true,
      invoice: true,
      workingAdditionalData: true,
      createUser: {
        select: {
          id: true,
          name: true,
          lastName: true,
        },
      },
    };
  }
}
```

### 3. Working Purchases Service

```typescript
import { Injectable } from '@nestjs/common';
import { PrismaService } from '@/prisma/prisma.service';
import { WorkingsService } from '../workings.service';

@Injectable()
export class WorkingPurchasesService {
  constructor(
    private prisma: PrismaService,
    private workingsService: WorkingsService,
  ) {}

  async create(createDto: any) {
    const purchase = await this.prisma.workingPurchase.create({
      data: createDto,
    });

    // Update working totals
    if (purchase.workingId) {
      await this.workingsService.updateTotals(purchase.workingId);
    }

    return purchase;
  }

  async update(id: bigint, updateDto: any) {
    const purchase = await this.prisma.workingPurchase.update({
      where: { id },
      data: updateDto,
    });

    // Update working totals
    if (purchase.workingId) {
      await this.workingsService.updateTotals(purchase.workingId);
    }

    return purchase;
  }

  async remove(id: bigint) {
    const purchase = await this.prisma.workingPurchase.findUnique({
      where: { id },
    });

    await this.prisma.workingPurchase.delete({
      where: { id },
    });

    // Update working totals
    if (purchase.workingId) {
      await this.workingsService.updateTotals(purchase.workingId);
    }

    return { message: 'Purchase deleted successfully' };
  }
}
```

## Actualizar app.module.ts

```typescript
import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { PrismaModule } from './prisma/prisma.module';
import { AuthModule } from './auth/auth.module';
import { RolesModule } from './roles/roles.module';
import { UsersModule } from './users/users.module';
import { ClientsModule } from './clients/clients.module';
import { ProvidersModule } from './providers/providers.module';
import { ChargesModule } from './charges/charges.module';
import { ConsigneesModule } from './consignees/consignees.module';
import { ContainerTypesModule } from './container-types/container-types.module';
import { CategoriesModule } from './categories/categories.module';
import { WorkingsModule } from './workings/workings.module';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    PrismaModule,
    AuthModule,
    RolesModule,
    UsersModule,
    ClientsModule,
    ProvidersModule,
    ChargesModule,
    ConsigneesModule,
    ContainerTypesModule,
    CategoriesModule,
    WorkingsModule,
  ],
})
export class AppModule {}
```

## Testing

```bash
# Después de implementar, ejecuta:
npm run start:dev

# Probar endpoints:
curl -X POST http://localhost:3000/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@karmar.com","password":"admin123"}'

# Usar el token para probar otros endpoints
curl -X GET http://localhost:3000/workings \
  -H "Authorization: Bearer YOUR_TOKEN"
```
