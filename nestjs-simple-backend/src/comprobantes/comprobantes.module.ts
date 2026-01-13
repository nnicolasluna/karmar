import { Module } from '@nestjs/common';
import { ComprobantesController } from './comprobantes.controller';
import { ComprobantesService } from './comprobantes.service';
import { PrismaModule } from '@/prisma/prisma.module';

@Module({
    imports: [PrismaModule],
    controllers: [ComprobantesController],
    providers: [ComprobantesService],
    exports: [ComprobantesService],
})
export class ComprobantesModule { }
