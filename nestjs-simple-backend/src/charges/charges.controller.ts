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
import { ChargesService } from './charges.service';
import { CreateChargeDto, UpdateChargeDto } from './dto/charge.dto';
import { JwtAuthGuard } from '@/auth/guards/jwt-auth.guard';

@ApiTags('Charges')
@Controller('charges')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
export class ChargesController {
    constructor(private readonly chargesService: ChargesService) { }

    @Post()
    @ApiOperation({ summary: 'Create charge' })
    create(@Body() dto: CreateChargeDto) {
        return this.chargesService.create(dto);
    }

    @Get()
    @ApiOperation({ summary: 'Get all charges' })
    findAll() {
        return this.chargesService.findAll();
    }

    @Get(':id')
    @ApiOperation({ summary: 'Get charge by ID' })
    findOne(@Param('id', ParseIntPipe) id: number) {
        return this.chargesService.findOne(BigInt(id));
    }

    @Patch(':id')
    @ApiOperation({ summary: 'Update charge' })
    update(@Param('id', ParseIntPipe) id: number, @Body() dto: UpdateChargeDto) {
        return this.chargesService.update(BigInt(id), dto);
    }

    @Delete(':id')
    @ApiOperation({ summary: 'Delete charge' })
    remove(@Param('id', ParseIntPipe) id: number) {
        return this.chargesService.remove(BigInt(id));
    }
}
