import { Module } from '@nestjs/common';
import { WorkingsService } from './workings.service';
import { WorkingsController } from './workings.controller';
import { WorkingsExportService } from './workings-export.service';

@Module({
    controllers: [WorkingsController],
    providers: [WorkingsService, WorkingsExportService],
    exports: [WorkingsService],
})
export class WorkingsModule { }
