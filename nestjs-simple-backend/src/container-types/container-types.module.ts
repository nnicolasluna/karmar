import { Module } from '@nestjs/common';
import { ContainerTypesService } from './container-types.service';
import { ContainerTypesController } from './container-types.controller';
import { PrismaModule } from '@/prisma/prisma.module';

@Module({
    imports: [PrismaModule],
    controllers: [ContainerTypesController],
    providers: [ContainerTypesService],
    exports: [ContainerTypesService],
})
export class ContainerTypesModule { }
