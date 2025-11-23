import {
    Controller,
    Get,
    Post,
    Body,
    Patch,
    Param,
    Delete,
    UseGuards,
    ParseIntPipe,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { CatalogsService } from './catalogs.service';
import * as DTO from './dto/catalog.dto';
import { JwtAuthGuard } from '@/auth/guards/jwt-auth.guard';

@ApiTags('Catalogs')
@Controller('catalogs')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
export class CatalogsController {
    constructor(private readonly catalogsService: CatalogsService) { }



    // ========== SERVICES ==========
    @Get('services')
    @ApiOperation({ summary: 'Get all services' })
    findAllServices() {
        return this.catalogsService.findAllServices();
    }
}
