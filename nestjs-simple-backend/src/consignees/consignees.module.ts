import { Module } from '@nestjs/common';
import { ConsigneesService } from './consignees.service';
import { ConsigneesController } from './consignees.controller';
import { PrismaModule } from '@/prisma/prisma.module';

@Module({
    imports: [PrismaModule],
    controllers: [ConsigneesController],
    providers: [ConsigneesService],
    exports: [ConsigneesService],
})
export class ConsigneesModule { }
