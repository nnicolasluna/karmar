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
import { ConsigneesService } from './consignees.service';
import { CreateConsigneeDto, UpdateConsigneeDto } from './dto/consignee.dto';
import { JwtAuthGuard } from '@/auth/guards/jwt-auth.guard';

@ApiTags('Consignees')
@ApiBearerAuth()
@Controller('consignees')
@UseGuards(JwtAuthGuard)
export class ConsigneesController {
    constructor(private readonly consigneesService: ConsigneesService) { }

    @Post()
    @ApiOperation({ summary: 'Create a new consignee' })
    create(@Body() createConsigneeDto: CreateConsigneeDto) {
        return this.consigneesService.create(createConsigneeDto);
    }

    @Get()
    @ApiOperation({ summary: 'Get all consignees' })
    findAll() {
        return this.consigneesService.findAll();
    }

    @Get(':id')
    @ApiOperation({ summary: 'Get consignee by ID' })
    findOne(@Param('id', ParseIntPipe) id: number) {
        return this.consigneesService.findOne(BigInt(id));
    }

    @Patch(':id')
    @ApiOperation({ summary: 'Update consignee' })
    update(
        @Param('id', ParseIntPipe) id: number,
        @Body() updateConsigneeDto: UpdateConsigneeDto,
    ) {
        return this.consigneesService.update(BigInt(id), updateConsigneeDto);
    }

    @Delete(':id')
    @ApiOperation({ summary: 'Delete consignee' })
    remove(@Param('id', ParseIntPipe) id: number) {
        return this.consigneesService.remove(BigInt(id));
    }
}
