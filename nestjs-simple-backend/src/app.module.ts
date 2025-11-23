import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { PrismaModule } from './prisma/prisma.module';
import { AuthModule } from './auth/auth.module';
import { UsersModule } from './users/users.module';
import { RolesModule } from './roles/roles.module';
import { ClientsModule } from './clients/clients.module';
import { WorkingsModule } from './workings/workings.module';
import { ProvidersModule } from './providers/providers.module';
import { CatalogsModule } from './catalogs/catalogs.module';
import { ServicesModule } from './services/services.module';
import { ConsigneesModule } from './consignees/consignees.module';
import { DashboardModule } from './dashboard/dashboard.module';
import { ProductsModule } from './products/products.module';
import { ContainerTypesModule } from './container-types/container-types.module';
import { ChargesModule } from './charges/charges.module';

@Module({
    imports: [
        ConfigModule.forRoot({ isGlobal: true }),
        PrismaModule,
        AuthModule,
        UsersModule,
        RolesModule,
        ClientsModule,
        WorkingsModule,
        ProvidersModule,
        CatalogsModule,
        ServicesModule,
        ConsigneesModule,
        DashboardModule,
        ProductsModule,
        ContainerTypesModule,
        ChargesModule,
    ],
})
export class AppModule { }
