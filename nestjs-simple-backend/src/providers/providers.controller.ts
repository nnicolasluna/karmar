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
import { ProvidersService } from './providers.service';
import { CreateProviderDto, UpdateProviderDto } from './dto/provider.dto';
import { JwtAuthGuard } from '@/auth/guards/jwt-auth.guard';

@ApiTags('Providers')
@ApiBearerAuth()
@Controller('providers')
@UseGuards(JwtAuthGuard)
export class ProvidersController {
    constructor(private readonly providersService: ProvidersService) { }

    @Post()
    @ApiOperation({ summary: 'Create a new provider' })
    create(@Body() createProviderDto: CreateProviderDto) {
        return this.providersService.create(createProviderDto);
    }

    @Get()
    @ApiOperation({ summary: 'Get all providers' })
    findAll() {
        return this.providersService.findAll();
    }

    @Get(':id')
    @ApiOperation({ summary: 'Get provider by ID' })
    findOne(@Param('id', ParseIntPipe) id: number) {
        return this.providersService.findOne(BigInt(id));
    }

    @Patch(':id')
    @ApiOperation({ summary: 'Update provider' })
    update(
        @Param('id', ParseIntPipe) id: number,
        @Body() updateProviderDto: UpdateProviderDto,
    ) {
        return this.providersService.update(BigInt(id), updateProviderDto);
    }

    @Delete(':id')
    @ApiOperation({ summary: 'Delete provider' })
    remove(@Param('id', ParseIntPipe) id: number) {
        return this.providersService.remove(BigInt(id));
    }
}
