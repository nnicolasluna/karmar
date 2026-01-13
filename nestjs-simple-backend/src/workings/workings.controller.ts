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
    Query,
    Res,
} from '@nestjs/common';
import { Response } from 'express';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { WorkingsService } from './workings.service';
import { WorkingsExportService } from './workings-export.service';
import {
    CreateWorkingDto,
    UpdateWorkingDto,
    CreateWorkingPurchaseDto,
    UpdateWorkingPurchaseDto,
    CreateWorkingSaleDto,
    UpdateWorkingSaleDto,
} from './dto/working.dto';
import { JwtAuthGuard } from '@/auth/guards/jwt-auth.guard';
import { CurrentUser } from '@/common/decorators/current-user.decorator';

@ApiTags('Workings')
@ApiBearerAuth()
@Controller('workings')
@UseGuards(JwtAuthGuard)
export class WorkingsController {
    constructor(
        private readonly workingsService: WorkingsService,
        private readonly exportService: WorkingsExportService,
    ) { }

    @Post()
    @ApiOperation({ summary: 'Create a new working' })
    create(@Body() createWorkingDto: CreateWorkingDto, @CurrentUser() user: any) {
        const userId = user?.sub ? BigInt(user.sub) : undefined;
        return this.workingsService.create(createWorkingDto, userId);
    }

    @Get()
    @ApiOperation({ summary: 'Get all workings' })
    findAll(@Query() filters: any) {
        return this.workingsService.findAll(filters);
    }

    @Get(':id')
    @ApiOperation({ summary: 'Get working by ID with purchases and sales' })
    findOne(@Param('id', ParseIntPipe) id: number) {
        return this.workingsService.findOne(BigInt(id));
    }

    @Get(':id/pdf')
    @ApiOperation({ summary: 'Get working PDF report' })
    async getPdf(@Param('id', ParseIntPipe) id: number, @Res() res: Response) {
        try {
            const working = await this.workingsService.findOne(BigInt(id));
            const buffer = await this.exportService.generateWorkingPdf(working);

            const filename = `working_${working.workingNumber || working.id}.pdf`;

            res.setHeader('Content-Type', 'application/pdf');
            res.setHeader('Content-Disposition', `inline; filename="${filename}"`);
            res.send(buffer);
        } catch (error) {
            console.error('Error generating PDF:', error);
            res.status(500).send('Error generating PDF: ' + error.message);
        }
    }

    @Patch(':id')
    @ApiOperation({ summary: 'Update working' })
    update(
        @Param('id', ParseIntPipe) id: number,
        @Body() updateWorkingDto: UpdateWorkingDto,
    ) {
        return this.workingsService.update(BigInt(id), updateWorkingDto);
    }

    @Delete(':id')
    @ApiOperation({ summary: 'Delete working' })
    remove(@Param('id', ParseIntPipe) id: number) {
        return this.workingsService.remove(BigInt(id));
    }

    @Post(':id/duplicate')
    @ApiOperation({ summary: 'Duplicate a working' })
    duplicate(@Param('id', ParseIntPipe) id: number, @CurrentUser() user: any) {
        const userId = user?.sub ? BigInt(user.sub) : undefined;
        return this.workingsService.duplicate(BigInt(id), userId);
    }

    // Purchases endpoints
    @Get(':id/purchases')
    @ApiOperation({ summary: 'Get all purchases for a working' })
    getPurchases(@Param('id', ParseIntPipe) id: number) {
        return this.workingsService.getPurchasesByWorking(BigInt(id));
    }

    @Post('purchases')
    @ApiOperation({ summary: 'Create a purchase for a working' })
    createPurchase(@Body() createDto: CreateWorkingPurchaseDto) {
        return this.workingsService.createPurchase(createDto);
    }

    @Patch('purchases/:id')
    @ApiOperation({ summary: 'Update a purchase' })
    updatePurchase(
        @Param('id', ParseIntPipe) id: number,
        @Body() updateDto: UpdateWorkingPurchaseDto,
    ) {
        return this.workingsService.updatePurchase(BigInt(id), updateDto);
    }

    @Delete('purchases/:id')
    @ApiOperation({ summary: 'Delete a purchase' })
    removePurchase(@Param('id', ParseIntPipe) id: number) {
        return this.workingsService.removePurchase(BigInt(id));
    }

    // Sales endpoints
    @Get(':id/sales')
    @ApiOperation({ summary: 'Get all sales for a working' })
    getSales(@Param('id', ParseIntPipe) id: number) {
        return this.workingsService.getSalesByWorking(BigInt(id));
    }
    @Post('sales')
    @ApiOperation({ summary: 'Create a sale for a working' })
    createSale(@Body() createDto: CreateWorkingSaleDto) {
        return this.workingsService.createSale(createDto);
    }

    @Patch('sales/:id')
    @ApiOperation({ summary: 'Update a sale' })
    updateSale(
        @Param('id', ParseIntPipe) id: number,
        @Body() updateDto: UpdateWorkingSaleDto,
    ) {
        return this.workingsService.updateSale(BigInt(id), updateDto);
    }

    @Delete('sales/:id')
    @ApiOperation({ summary: 'Delete a sale' })
    removeSale(@Param('id', ParseIntPipe) id: number) {
        return this.workingsService.removeSale(BigInt(id));
    }

    @Get('export/excel')
    @ApiOperation({ summary: 'Export workings to Excel with detailed sheets' })
    async exportExcel(@Query() filters: any, @Res() res: Response) {
        console.log('Exporting Excel with filters:', filters);
        try {
            const workings = await this.workingsService.findAll(filters);
            const buffer = await this.exportService.exportToExcel(workings);
            console.log('Excel generated, size:', buffer.length);

            const filename = `workings_export_${new Date().toISOString().split('T')[0]}.xlsx`;

            res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
            res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
            res.send(buffer);
            console.log('Excel sent to client');
        } catch (error) {
            console.error('Error in exportExcel controller:', error);
            res.status(500).send('Error generating Excel: ' + error.message);
        }
    }

    @Get('export/pdf')
    @ApiOperation({ summary: 'Export workings to PDF with detailed pages' })
    async exportPdf(@Query() filters: any, @Res() res: Response) {
        console.log('Exporting PDF with filters:', filters);
        try {
            const workings = await this.workingsService.findAll(filters);
            const buffer = await this.exportService.exportToPdf(workings);
            console.log('PDF generated, size:', buffer.length);

            const filename = `workings_export_${new Date().toISOString().split('T')[0]}.pdf`;

            res.setHeader('Content-Type', 'application/pdf');
            res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
            res.send(buffer);
            console.log('PDF sent to client');
        } catch (error) {
            console.error('Error in exportPdf controller:', error);
            res.status(500).send('Error generating PDF: ' + error.message);
        }
    }
}
