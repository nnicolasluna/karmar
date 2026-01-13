import {
    Controller,
    Get,
    Param,
    ParseIntPipe,
    UseGuards,
    NotFoundException,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { ComprobantesService } from './comprobantes.service';
import { JwtAuthGuard } from '@/auth/guards/jwt-auth.guard';

@ApiTags('Comprobantes')
@ApiBearerAuth()
@Controller('comprobantes')
@UseGuards(JwtAuthGuard)
export class ComprobantesController {
    constructor(private readonly comprobantesService: ComprobantesService) { }

    @Get()
    @ApiOperation({
        summary: 'Obtener todos los workings finalizados (comprobantes)',
        description: 'Este endpoint retorna únicamente los workings con estado FINALIZADO'
    })
    async getComprobantesFinalizados() {
        return this.comprobantesService.getComprobantesFinalizados();
    }

    @Get(':id')
    @ApiOperation({
        summary: 'Obtener un comprobante específico por ID',
        description: 'Retorna un working solo si está en estado FINALIZADO'
    })
    async getComprobanteById(@Param('id', ParseIntPipe) id: number) {
        const comprobante = await this.comprobantesService.getComprobanteById(
            BigInt(id),
        );

        if (!comprobante) {
            throw new NotFoundException(
                'Comprobante no encontrado o no está en estado FINALIZADO',
            );
        }

        return comprobante;
    }
}
