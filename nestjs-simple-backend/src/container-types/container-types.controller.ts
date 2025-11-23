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
import { ContainerTypesService } from './container-types.service';
import { CreateContainerTypeDto, UpdateContainerTypeDto } from './dto/container-type.dto';
import { JwtAuthGuard } from '@/auth/guards/jwt-auth.guard';

@ApiTags('Container Types')
@Controller('container-types')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
export class ContainerTypesController {
    constructor(private readonly containerTypesService: ContainerTypesService) { }

    @Post()
    @ApiOperation({ summary: 'Create container type' })
    create(@Body() dto: CreateContainerTypeDto) {
        return this.containerTypesService.create(dto);
    }

    @Get()
    @ApiOperation({ summary: 'Get all container types' })
    findAll() {
        return this.containerTypesService.findAll();
    }

    @Get(':id')
    @ApiOperation({ summary: 'Get container type by ID' })
    findOne(@Param('id', ParseIntPipe) id: number) {
        return this.containerTypesService.findOne(BigInt(id));
    }

    @Patch(':id')
    @ApiOperation({ summary: 'Update container type' })
    update(@Param('id', ParseIntPipe) id: number, @Body() dto: UpdateContainerTypeDto) {
        return this.containerTypesService.update(BigInt(id), dto);
    }

    @Delete(':id')
    @ApiOperation({ summary: 'Delete container type' })
    remove(@Param('id', ParseIntPipe) id: number) {
        return this.containerTypesService.remove(BigInt(id));
    }
}
