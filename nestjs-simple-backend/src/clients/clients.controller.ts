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
import { ClientsService } from './clients.service';
import { CreateClientDto, UpdateClientDto } from './dto/client.dto';
import { JwtAuthGuard } from '@/auth/guards/jwt-auth.guard';

@ApiTags('Clients')
@ApiBearerAuth()
@Controller('clients')
@UseGuards(JwtAuthGuard)
export class ClientsController {
    constructor(private readonly clientsService: ClientsService) { }

    @Post()
    @ApiOperation({ summary: 'Create a new client' })
    create(@Body() createClientDto: CreateClientDto) {
        return this.clientsService.create(createClientDto);
    }

    @Get()
    @ApiOperation({ summary: 'Get all clients' })
    findAll() {
        return this.clientsService.findAll();
    }

    @Get(':id')
    @ApiOperation({ summary: 'Get client by ID' })
    findOne(@Param('id', ParseIntPipe) id: number) {
        return this.clientsService.findOne(BigInt(id));
    }

    @Patch(':id')
    @ApiOperation({ summary: 'Update client' })
    update(
        @Param('id', ParseIntPipe) id: number,
        @Body() updateClientDto: UpdateClientDto,
    ) {
        return this.clientsService.update(BigInt(id), updateClientDto);
    }

    @Delete(':id')
    @ApiOperation({ summary: 'Delete client' })
    remove(@Param('id', ParseIntPipe) id: number) {
        return this.clientsService.remove(BigInt(id));
    }
}
