# Backend Karmar - Guía de Implementación Completa

## ✅ Implementado

### Infraestructura Core
- ✅ Prisma schema con schemas `meta` y `public`
- ✅ Seed completo con 4 roles y datos
- ✅ Auth con UserAccount y roles
- ✅ Guards de permisos

### Módulos Implementados
- ✅ **Roles** - CRUD completo con permisos JSON
- ✅ **Auth** - Login/Register con UserAccount
- ✅ **Clients** - CRUD completo
- ✅ **Workings** - CRUD con purchases y sales integrados

### Working completo incluye:
- Crear working con datos adicionales
- Listar con filtros
- Ver detalle con todas las relaciones
- Agregar/editar/eliminar purchases
- Agregar/editar/eliminar sales
- **Cálculo automático** de totales (purchase_total, sale_total, profit_loss)

## ⏳ Pendiente de Implementar

Para módulos simples (Providers, Charges, Consignees, Container Types), usa este patrón:

### 1. Crear archivos base

```typescript
// src/providers/dto/provider.dto.ts
import { IsString, IsOptional } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreateProviderDto {
  @ApiProperty() @IsString() name: string;
  @ApiProperty({ required: false }) @IsOptional() @IsString() nit?: string;
  @ApiProperty({ required: false }) @IsOptional() @IsString() contact?: string;
  @ApiProperty({ required: false }) @IsOptional() @IsString() address?: string;
}

export class UpdateProviderDto {
  @ApiProperty({ required: false }) @IsOptional() @IsString() name?: string;
  @ApiProperty({ required: false }) @IsOptional() @IsString() nit?: string;
  @ApiProperty({ required: false }) @IsOptional() @IsString() contact?: string;
  @ApiProperty({ required: false }) @IsOptional() @IsString() address?: string;
}
```

### 2. Service (copiar patrón de clients.service.ts)

```typescript
// src/providers/providers.service.ts
import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '@/prisma/prisma.service';
import { CreateProviderDto, UpdateProviderDto } from './dto/provider.dto';

@Injectable()
export class ProvidersService {
  constructor(private prisma: PrismaService) {}
  
  create(dto: CreateProviderDto) {
    return this.prisma.provider.create({ data: dto });
  }
  
  findAll() {
    return this.prisma.provider.findMany({ orderBy: { name: 'asc' } });
  }
  
  async findOne(id: bigint) {
    const item = await this.prisma.provider.findUnique({ where: { id } });
    if (!item) throw new NotFoundException(\`Provider with ID \${id} not found\`);
    return item;
  }
  
  async update(id: bigint, dto: UpdateProviderDto) {
    await this.findOne(id);
    return this.prisma.provider.update({ where: { id }, data: dto });
  }
  
  async remove(id: bigint) {
    await this.findOne(id);
    await this.prisma.provider.delete({ where: { id } });
    return { message: 'Provider deleted successfully' };
  }
}
```

### 3. Controller (copiar patrón de clients.controller.ts)

### 4. Module

### 5. Agregar al app.module.ts

## Comandos de Prueba

```bash
# Después de borrar BD manualmente:
cd nestjs-simple-backend
npx prisma generate
npx prisma migrate dev --name init
npx prisma db seed

# Iniciar
npm run start:dev

# Probar
curl -X POST http://localhost:3000/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@karmar.com","password":"admin123"}'

# Obtener workings
curl -X GET http://localhost:3000/workings \
  -H "Authorization: Bearer YOUR_TOKEN"
```

## Credenciales

```
Administrador: admin@karmar.com / admin123
Contador: contador@karmar.com / contador123
Operador Maestro: maestro@karmar.com / maestro123
Operador: operador@karmar.com / operador123
```

## Endpoints Principales

### Auth
- POST `/auth/login`
- POST `/auth/register`
- GET `/auth/profile`

### Roles
- GET `/roles`
- GET `/roles/:id`
- POST `/roles` (Admin only)
- PATCH `/roles/:id` (Admin only)

### Clients
- GET `/clients`
- POST `/clients`
- GET `/clients/:id`
- PATCH `/clients/:id`
- DELETE `/clients/:id`

### Working
- GET `/workings`
- POST `/workings`
- GET `/workings/:id`
- PATCH `/workings/:id`
- DELETE `/workings/:id`

### Purchases & Sales
- POST `/workings/purchases`
- PATCH `/workings/purchases/:id`
- DELETE `/workings/purchases/:id`
- POST `/workings/sales`
- PATCH `/workings/sales/:id`
- DELETE `/workings/sales/:id`

## Próximos Pasos

1. Borrar BD manualmente
2. Ejecutar migraciones
3. Ejecutar seed4. Probar endpoints con Postman/curl
5. Implementar módulos restantes (providers, charges, etc.)
6. Frontend con Next.js
