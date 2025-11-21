import { Module } from '@nestjs/common';
import { WorkingsService } from './workings.service';
import { WorkingsController } from './workings.controller';

@Module({
    controllers: [WorkingsController],
    providers: [WorkingsService],
    exports: [WorkingsService],
})
export class WorkingsModule { }
