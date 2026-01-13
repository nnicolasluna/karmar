import { Injectable, Logger } from '@nestjs/common';
import * as ExcelJS from 'exceljs';
// eslint-disable-next-line @typescript-eslint/no-var-requires
const PdfPrinter = require('pdfmake');

@Injectable()
export class WorkingsExportService {
    private readonly logger = new Logger(WorkingsExportService.name);

    async exportToExcel(workings: any[]): Promise<Buffer> {
        try {
            const workbook = new ExcelJS.Workbook();

            // Variables para el consolidated workbook
            const consolidatedData: any[] = [];
            const usedSheetNames = new Set<string>();

            // Create a sheet for each working
            for (const working of workings) {
                let baseSheetName = `WRK ${working.workingNumber || working.id}`.replace(/[*?\/\\\[\]:]/g, '');
                let sheetName = baseSheetName.substring(0, 31);

                // Ensure uniqueness
                let counter = 1;
                while (usedSheetNames.has(sheetName)) {
                    const suffix = ` (${counter})`;
                    sheetName = baseSheetName.substring(0, 31 - suffix.length) + suffix;
                    counter++;
                }
                usedSheetNames.add(sheetName);

                const worksheet = workbook.addWorksheet(sheetName);

                // Title
                worksheet.mergeCells('A1:E1');
                const titleCell = worksheet.getCell('A1');
                titleCell.value = `WORKING ${working.workingNumber || working.id}`;
                titleCell.font = { size: 16, bold: true };
                titleCell.alignment = { horizontal: 'center', vertical: 'middle' };
                titleCell.fill = {
                    type: 'pattern',
                    pattern: 'solid',
                    fgColor: { argb: 'FF4472C4' }
                };
                titleCell.font = { ...titleCell.font, color: { argb: 'FFFFFFFF' } };
                worksheet.getRow(1).height = 30;

                // Working Information Section
                let currentRow = 3;
                worksheet.getCell(`A${currentRow}`).value = 'INFORMACIÓN DEL WORKING';
                worksheet.getCell(`A${currentRow}`).font = { bold: true, size: 12 };
                worksheet.getCell(`A${currentRow}`).fill = {
                    type: 'pattern',
                    pattern: 'solid',
                    fgColor: { argb: 'FFD9E1F2' }
                };
                worksheet.mergeCells(`A${currentRow}:E${currentRow}`);
                currentRow++;

                const workingInfo = [
                    ['Número Working:', working.workingNumber || '-'],
                    ['Nave:', working.ship || '-'],
                    ['BL/Booking:', working.blBooking || '-'],
                    ['Destino:', working.destiny || '-'],
                    ['Cliente:', working.client?.name || '-'],
                    ['Consignatario:', working.consignee?.name || '-'],
                    ['Estado:', working.state || 'CREADO'],
                ];

                workingInfo.forEach(([label, value]) => {
                    worksheet.getCell(`A${currentRow}`).value = label;
                    worksheet.getCell(`A${currentRow}`).font = { bold: true };
                    worksheet.getCell(`B${currentRow}`).value = value;
                    currentRow++;
                });

                currentRow++; // Blank row

                // Sales/Services Section
                if (working.workingSales && working.workingSales.length > 0) {
                    worksheet.getCell(`A${currentRow}`).value = 'SERVICIOS / VENTAS';
                    worksheet.getCell(`A${currentRow}`).font = { bold: true, size: 12, color: { argb: 'FF006100' } };
                    worksheet.getCell(`A${currentRow}`).fill = {
                        type: 'pattern',
                        pattern: 'solid',
                        fgColor: { argb: 'FFC6EFCE' } // Light Green
                    };
                    worksheet.mergeCells(`A${currentRow}:O${currentRow}`);
                    currentRow++;

                    // Headers
                    const salesHeaders = [
                        'Servicio', 'Cliente', 'Tipo Contenedor', 'Carga', 
                        'Cantidad', 'Peso', 'Almacenamiento', 'Costo Almac./Día', 'Costo Total Almac.', 'Tarifa', 'Total', 
                        'Fecha Op.', 'Fecha Recep.', 'Factura', 'Estado'
                    ];
                    salesHeaders.forEach((header, index) => {
                        const cell = worksheet.getCell(currentRow, index + 1);
                        cell.value = header;
                        cell.font = { bold: true, color: { argb: 'FF006100' } };
                        cell.fill = {
                            type: 'pattern',
                            pattern: 'solid',
                            fgColor: { argb: 'FFC6EFCE' }
                        };
                        cell.border = { bottom: { style: 'thin' } };
                    });
                    currentRow++;

                    // Data
                    working.workingSales.forEach((sale: any) => {
                        worksheet.getCell(currentRow, 1).value = sale.service?.name || '-';
                        worksheet.getCell(currentRow, 2).value = sale.client?.name || '-';
                        worksheet.getCell(currentRow, 3).value = sale.containerType?.name || '-';
                        worksheet.getCell(currentRow, 4).value = sale.charge?.name || '-';
                        worksheet.getCell(currentRow, 5).value = sale.quantity || 0;
                        worksheet.getCell(currentRow, 6).value = Number(sale.weight || 0);
                        worksheet.getCell(currentRow, 7).value = sale.storage || '-';
                        worksheet.getCell(currentRow, 8).value = Number(sale.storageCostDay || 0);
                        worksheet.getCell(currentRow, 8).numFmt = '"$"#,##0.00';
                        worksheet.getCell(currentRow, 9).value = Number(sale.totalStorageCost || 0);
                        worksheet.getCell(currentRow, 9).numFmt = '"$"#,##0.00';
                        worksheet.getCell(currentRow, 10).value = Number(sale.rate || 0);
                        worksheet.getCell(currentRow, 11).value = Number(sale.netValue || 0);
                        worksheet.getCell(currentRow, 12).value = sale.operationDate ? new Date(sale.operationDate).toLocaleDateString() : '-';
                        worksheet.getCell(currentRow, 13).value = sale.receptionDate ? new Date(sale.receptionDate).toLocaleDateString() : '-';
                        worksheet.getCell(currentRow, 14).value = sale.invoiceNumber || '-';
                        worksheet.getCell(currentRow, 15).value = sale.state || sale.status || '-';
                        currentRow++;

                        // Add to consolidated data
                        consolidatedData.push({
                            workingNumber: working.workingNumber || working.id,
                            type: 'VENTA',
                            clientProvider: sale.client?.name || '-',
                            item: sale.service?.name || '-',
                            containerType: sale.containerType?.name || '-',
                            charge: sale.charge?.name || '-',
                            quantity: sale.quantity || 0,
                            weight: Number(sale.weight || 0),
                            storage: sale.storage || '-',
                            storageCostDay: Number(sale.storageCostDay || 0),
                            totalStorageCost: Number(sale.totalStorageCost || 0),
                            netValue: Number(sale.netValue || 0),
                            iva: Number(sale.iva || 0),
                            grossValue: Number(sale.grossValue || 0),
                            date: sale.operationDate ? new Date(sale.operationDate).toLocaleDateString() : '-',
                            receptionDate: sale.receptionDate ? new Date(sale.receptionDate).toLocaleDateString() : '-',
                            invoice: sale.invoiceNumber || '-',
                            state: sale.state || sale.status || '-'
                        });
                    });
                    currentRow++;
                }

                // Purchases Section
                if (working.workingPurchases && working.workingPurchases.length > 0) {
                    worksheet.getCell(`A${currentRow}`).value = 'COMPRAS';
                    worksheet.getCell(`A${currentRow}`).font = { bold: true, size: 12, color: { argb: 'FF9C0006' } };
                    worksheet.getCell(`A${currentRow}`).fill = {
                        type: 'pattern',
                        pattern: 'solid',
                        fgColor: { argb: 'FFFFC7CE' } // Light Red
                    };
                    worksheet.mergeCells(`A${currentRow}:F${currentRow}`);
                    currentRow++;

                    // Headers
                    const purchaseHeaders = ['Producto', 'Proveedor', 'Factura', 'Total', 'Fecha Orden', 'Estado'];
                    purchaseHeaders.forEach((header, index) => {
                        const cell = worksheet.getCell(currentRow, index + 1);
                        cell.value = header;
                        cell.font = { bold: true, color: { argb: 'FF9C0006' } };
                        cell.fill = {
                            type: 'pattern',
                            pattern: 'solid',
                            fgColor: { argb: 'FFFFC7CE' }
                        };
                        cell.border = { bottom: { style: 'thin' } };
                    });
                    currentRow++;

                    // Data
                    working.workingPurchases.forEach((purchase: any) => {
                        worksheet.getCell(currentRow, 1).value = purchase.product?.name || '-';
                        worksheet.getCell(currentRow, 2).value = purchase.product?.provider?.name || '-';
                        worksheet.getCell(currentRow, 3).value = purchase.invoiceNumber || '-';
                        worksheet.getCell(currentRow, 4).value = Number(purchase.netValue || 0);
                        worksheet.getCell(currentRow, 5).value = purchase.purchaseOrderDate ? new Date(purchase.purchaseOrderDate).toLocaleDateString() : '-';
                        worksheet.getCell(currentRow, 6).value = purchase.state || purchase.status || '-';
                        currentRow++;

                        // Add to consolidated data
                        consolidatedData.push({
                            workingNumber: working.workingNumber || working.id,
                            type: 'COMPRA',
                            clientProvider: purchase.product?.provider?.name || '-',
                            item: purchase.product?.name || '-',
                            containerType: '-',
                            charge: '-',
                            quantity: 0,
                            weight: 0,
                            storage: '-',
                            storageCostDay: 0,
                            totalStorageCost: 0,
                            netValue: Number(purchase.netValue || 0),
                            iva: Number(purchase.iva || 0),
                            grossValue: Number(purchase.grossValue || 0),
                            date: purchase.purchaseOrderDate ? new Date(purchase.purchaseOrderDate).toLocaleDateString() : '-',
                            receptionDate: '-',
                            invoice: purchase.invoiceNumber || '-',
                            state: purchase.state || purchase.status || '-'
                        });
                    });
                    currentRow++;
                }

                // Financial Summary Section for this Working
                worksheet.getCell(`A${currentRow}`).value = 'RESUMEN FINANCIERO';
                worksheet.getCell(`A${currentRow}`).font = { bold: true, size: 12 };
                worksheet.getCell(`A${currentRow}`).fill = {
                    type: 'pattern',
                    pattern: 'solid',
                    fgColor: { argb: 'FFD9E1F2' }
                };
                worksheet.mergeCells(`A${currentRow}:B${currentRow}`);
                currentRow++;

                const summaryData = [
                    ['Total Ventas:', Number(working.saleTotal || 0)],
                    ['Total Compras:', Number(working.purchaseTotal || 0)],
                    ['Margen / Utilidad:', Number(working.profitLoss || 0)],
                ];

                summaryData.forEach(([label, value]) => {
                    worksheet.getCell(`A${currentRow}`).value = label;
                    worksheet.getCell(`A${currentRow}`).font = { bold: true };
                    worksheet.getCell(`B${currentRow}`).value = value;
                    if (typeof value === 'number') {
                        worksheet.getCell(`B${currentRow}`).numFmt = '"$"#,##0.00';
                    }
                    currentRow++;
                });

                // Auto-fit columns
                worksheet.columns.forEach((column, index) => {
                    let maxLength = 0;
                    column.eachCell({ includeEmpty: false }, (cell) => {
                        if (cell.isMerged && cell.address !== cell.master.address) return;
                        // Skip checking width for the first few rows (title) and section headers
                        if (index === 0 && parseInt(cell.row) < 3) return;
                        if (cell.isMerged && (cell.value as string)?.toString().startsWith('SERVICIOS') ||
                            (cell.value as string)?.toString().startsWith('COMPRAS') ||
                            (cell.value as string)?.toString().startsWith('RESUMEN')) return;

                        const cellValue = cell.value ? cell.value.toString() : '';
                        const len = cellValue.length;
                        maxLength = Math.max(maxLength, len);
                    });
                    column.width = Math.min(Math.max(maxLength + 2, 10), 60);
                });
            }

            // Create Consolidated Data Sheet
            const summarySheet = workbook.addWorksheet('CONSOLIDADO DETALLADO');
            
            summarySheet.mergeCells('A1:R1');
            const summaryTitle = summarySheet.getCell('A1');
            summaryTitle.value = 'REPORTE CONSOLIDADO DETALLADO';
            summaryTitle.font = { size: 16, bold: true };
            summaryTitle.alignment = { horizontal: 'center', vertical: 'middle' };
            summaryTitle.fill = {
                type: 'pattern',
                pattern: 'solid',
                fgColor: { argb: 'FF4472C4' }
            };
            summaryTitle.font = { ...summaryTitle.font, color: { argb: 'FFFFFFFF' } };
            summarySheet.getRow(1).height = 30;

            // Headers
            const consolidatedHeaders = [
                'Working', 'Tipo', 'Cliente/Proveedor', 'Item', 'Tipo Cont.', 'Carga',
                'Cant.', 'Peso', 'Almac.', 'C.Alm/D', 'C.Alm Total', 
                'Neto', 'IVA', 'Bruto', 'F.Op.', 'F.Recep.', 'Factura', 'Estado'
            ];

            let sumRow = 2;
            consolidatedHeaders.forEach((header, index) => {
                const cell = summarySheet.getCell(sumRow, index + 1);
                cell.value = header;
                cell.font = { bold: true };
                cell.fill = {
                    type: 'pattern',
                    pattern: 'solid',
                    fgColor: { argb: 'FFD9E1F2' }
                };
                cell.border = { bottom: { style: 'thin' } };
            });
            sumRow++;

            // Data
            consolidatedData.forEach((data) => {
                summarySheet.getCell(sumRow, 1).value = data.workingNumber;
                summarySheet.getCell(sumRow, 2).value = data.type;
                summarySheet.getCell(sumRow, 3).value = data.clientProvider;
                summarySheet.getCell(sumRow, 4).value = data.item;
                summarySheet.getCell(sumRow, 5).value = data.containerType;
                summarySheet.getCell(sumRow, 6).value = data.charge;
                summarySheet.getCell(sumRow, 7).value = data.quantity;
                summarySheet.getCell(sumRow, 8).value = data.weight;
                summarySheet.getCell(sumRow, 9).value = data.storage;
                summarySheet.getCell(sumRow, 10).value = data.storageCostDay;
                summarySheet.getCell(sumRow, 10).numFmt = '"$"#,##0.00';
                summarySheet.getCell(sumRow, 11).value = data.totalStorageCost;
                summarySheet.getCell(sumRow, 11).numFmt = '"$"#,##0.00';
                summarySheet.getCell(sumRow, 12).value = data.netValue;
                summarySheet.getCell(sumRow, 12).numFmt = '"$"#,##0.00';
                summarySheet.getCell(sumRow, 13).value = data.iva;
                summarySheet.getCell(sumRow, 13).numFmt = '"$"#,##0.00';
                summarySheet.getCell(sumRow, 14).value = data.grossValue;
                summarySheet.getCell(sumRow, 14).numFmt = '"$"#,##0.00';
                summarySheet.getCell(sumRow, 15).value = data.date;
                summarySheet.getCell(sumRow, 16).value = data.receptionDate;
                summarySheet.getCell(sumRow, 17).value = data.invoice;
                summarySheet.getCell(sumRow, 18).value = data.state;
                
                // Color code rows based on type
                const rowColor = data.type === 'VENTA' ? 'FFC6EFCE' : 'FFFFC7CE';
                summarySheet.getCell(sumRow, 2).fill = {
                    type: 'pattern',
                    pattern: 'solid',
                    fgColor: { argb: rowColor }
                };

                sumRow++;
            });

            // Auto-fit consolidated columns
            summarySheet.columns.forEach((column) => {
                let maxLength = 0;
                column.eachCell({ includeEmpty: false }, (cell) => {
                    const cellValue = cell.value ? cell.value.toString() : '';
                    maxLength = Math.max(maxLength, cellValue.length);
                });
                column.width = Math.min(Math.max(maxLength + 2, 10), 50);
            });

            // Generate buffer
            const buffer = await workbook.xlsx.writeBuffer();
            return buffer as unknown as Buffer;

        } catch (error) {
            this.logger.error('Error generating Excel:', error);
            throw error;
        }
    }

    async exportToPdf(workings: any[]): Promise<Buffer> {
        try {
            const fonts = {
                Helvetica: {
                    normal: 'Helvetica',
                    bold: 'Helvetica-Bold',
                    italics: 'Helvetica-Oblique',
                    bolditalics: 'Helvetica-BoldOblique'
                }
            };
            const printer = new PdfPrinter(fonts);

            const docDefinition: any = {
                pageSize: 'A4',
                pageOrientation: 'landscape',
                pageMargins: [40, 60, 40, 60],
                content: [],
                defaultStyle: {
                    font: 'Helvetica',
                    fontSize: 9
                },
                styles: {
                    header: {
                        fontSize: 18,
                        bold: true,
                        margin: [0, 0, 0, 10],
                        alignment: 'center'
                    },
                    subheader: {
                        fontSize: 14,
                        bold: true,
                        margin: [0, 10, 0, 5]
                    },
                    tableHeader: {
                        bold: true,
                        fontSize: 10,
                        color: 'white'
                    },
                    salesHeader: {
                        fillColor: '#C6EFCE',
                        bold: true,
                        fontSize: 11,
                        color: '#006100'
                    },
                    purchasesHeader: {
                        fillColor: '#FFC7CE',
                        bold: true,
                        fontSize: 11,
                        color: '#9C0006'
                    }
                }
            };

            // Create a page for each working
            workings.forEach((working, index) => {
                if (index > 0) {
                    docDefinition.content.push({ text: '', pageBreak: 'before' });
                }

                // Header
                docDefinition.content.push({
                    text: `WORKING ${working.workingNumber || working.id}`,
                    style: 'header',
                    color: 'white',
                    fillColor: '#4472C4',
                    margin: [0, 0, 0, 15]
                });

                // Working Info
                docDefinition.content.push({
                    text: 'INFORMACIÓN DEL WORKING',
                    style: 'subheader',
                    fillColor: '#D9E1F2',
                    margin: [0, 0, 0, 5]
                });

                const workingInfoTable = {
                    table: {
                        widths: ['30%', '70%'],
                        body: [
                            ['Número Working:', working.workingNumber || '-'],
                            ['Nave:', working.ship || '-'],
                            ['BL/Booking:', working.blBooking || '-'],
                            ['Destino:', working.destiny || '-'],
                            ['Cliente:', working.client?.name || '-'],
                            ['Consignatario:', working.consignee?.name || '-'],
                            ['Estado:', working.state || 'CREADO']
                        ]
                    },
                    layout: 'lightHorizontalLines',
                    margin: [0, 0, 0, 10]
                };

                docDefinition.content.push(workingInfoTable);

                // Sales Section
                if (working.workingSales && working.workingSales.length > 0) {
                    docDefinition.content.push({
                        text: 'SERVICIOS / VENTAS',
                        style: 'salesHeader',
                        margin: [0, 10, 0, 5]
                    });

                    const salesTable = {
                        table: {
                            headerRows: 1,
                            widths: ['auto', 'auto', 'auto', 'auto', 'auto', 'auto', 'auto', 'auto', 'auto', 'auto', 'auto', 'auto', 'auto', 'auto', 'auto'],
                            body: [
                                [
                                    { text: 'Servicio', style: 'salesHeader' },
                                    { text: 'Cliente', style: 'salesHeader' },
                                    { text: 'Tipo Cont.', style: 'salesHeader' },
                                    { text: 'Carga', style: 'salesHeader' },
                                    { text: 'Cant.', style: 'salesHeader' },
                                    { text: 'Peso', style: 'salesHeader' },
                                    { text: 'Almac.', style: 'salesHeader' },
                                    { text: 'C.Alm/D', style: 'salesHeader' },
                                    { text: 'C.Alm Tot', style: 'salesHeader' },
                                    { text: 'Tarifa', style: 'salesHeader' },
                                    { text: 'Total', style: 'salesHeader' },
                                    { text: 'F. Op.', style: 'salesHeader' },
                                    { text: 'F. Recep.', style: 'salesHeader' },
                                    { text: 'Factura', style: 'salesHeader' },
                                    { text: 'Estado', style: 'salesHeader' }
                                ],
                                ...working.workingSales.map((sale: any) => [
                                    sale.service?.name || '-',
                                    sale.client?.name || '-',
                                    sale.containerType?.name || '-',
                                    sale.charge?.name || '-',
                                    sale.quantity || 0,
                                    Number(sale.weight || 0),
                                    sale.storage || '-',
                                    `$${Number(sale.storageCostDay || 0).toFixed(2)}`,
                                    `$${Number(sale.totalStorageCost || 0).toFixed(2)}`,
                                    `$${Number(sale.rate || 0).toFixed(2)}`,
                                    `$${Number(sale.netValue || 0).toFixed(2)}`,
                                    sale.operationDate ? new Date(sale.operationDate).toLocaleDateString() : '-',
                                    sale.receptionDate ? new Date(sale.receptionDate).toLocaleDateString() : '-',
                                    sale.invoiceNumber || '-',
                                    sale.state || '-'
                                ])
                            ]
                        },
                        layout: {
                            fillColor: function (rowIndex: number) {
                                return rowIndex === 0 ? '#C6EFCE' : null;
                            }
                        },
                        margin: [0, 0, 0, 10]
                    };

                    docDefinition.content.push(salesTable);
                }

                // Purchases Section
                if (working.workingPurchases && working.workingPurchases.length > 0) {
                    docDefinition.content.push({
                        text: 'COMPRAS',
                        style: 'purchasesHeader',
                        margin: [0, 10, 0, 5]
                    });

                    const purchasesTable = {
                        table: {
                            headerRows: 1,
                            widths: ['auto', 'auto', 'auto', 'auto', 'auto', 'auto'],
                            body: [
                                [
                                    { text: 'Producto', style: 'purchasesHeader' },
                                    { text: 'Proveedor', style: 'purchasesHeader' },
                                    { text: 'Factura', style: 'purchasesHeader' },
                                    { text: 'Total', style: 'purchasesHeader' },
                                    { text: 'Fecha Orden', style: 'purchasesHeader' },
                                    { text: 'Estado', style: 'purchasesHeader' }
                                ],
                                ...working.workingPurchases.map((purchase: any) => [
                                    purchase.product?.name || '-',
                                    purchase.product?.provider?.name || '-',
                                    purchase.invoiceNumber || '-',
                                    `$${Number(purchase.netValue || 0).toFixed(2)}`,
                                    purchase.purchaseOrderDate ? new Date(purchase.purchaseOrderDate).toLocaleDateString() : '-',
                                    purchase.state || '-'
                                ])
                            ]
                        },
                        layout: {
                            fillColor: function (rowIndex: number) {
                                return rowIndex === 0 ? '#FFC7CE' : null;
                            }
                        },
                        margin: [0, 0, 0, 10]
                    };

                    docDefinition.content.push(purchasesTable);
                }

                // Financial Summary
                docDefinition.content.push({
                    text: 'RESUMEN FINANCIERO',
                    style: 'subheader',
                    fillColor: '#D9E1F2',
                    margin: [0, 10, 0, 5]
                });

                const financialTable = {
                    table: {
                        widths: ['50%', '50%'],
                        body: [
                            ['Total Ventas:', `$${Number(working.saleTotal || 0).toFixed(2)}`],
                            ['Total Compras:', `$${Number(working.purchaseTotal || 0).toFixed(2)}`],
                            [{ text: 'Margen / Utilidad:', bold: true }, { text: `$${Number(working.profitLoss || 0).toFixed(2)}`, bold: true }]
                        ]
                    },
                    layout: 'lightHorizontalLines'
                };

                docDefinition.content.push(financialTable);
            });

            // Generate PDF
            return new Promise((resolve, reject) => {
                const pdfDoc = printer.createPdfKitDocument(docDefinition);
                const chunks: any[] = [];
                pdfDoc.on('data', (chunk) => chunks.push(chunk));
                pdfDoc.on('end', () => resolve(Buffer.concat(chunks)));
                pdfDoc.on('error', (err) => reject(err));
                pdfDoc.end();
            });

        } catch (error) {
            this.logger.error('Error generating PDF:', error);
            throw error;
        }
    }

    async generateWorkingPdf(working: any): Promise<Buffer> {
        try {
            const fonts = {
                Helvetica: {
                    normal: 'Helvetica',
                    bold: 'Helvetica-Bold',
                    italics: 'Helvetica-Oblique',
                    bolditalics: 'Helvetica-BoldOblique'
                }
            };
            const printer = new PdfPrinter(fonts);

            const docDefinition: any = {
                pageSize: 'A4',
                pageMargins: [40, 60, 40, 60],
                content: [],
                defaultStyle: {
                    font: 'Helvetica',
                    fontSize: 10
                },
                styles: {
                    header: {
                        fontSize: 18,
                        bold: true,
                        alignment: 'center',
                        margin: [0, 0, 0, 10]
                    },
                    subheader: {
                        fontSize: 14,
                        bold: true,
                        margin: [0, 15, 0, 5]
                    },
                    tableHeader: {
                        bold: true,
                        fontSize: 10,
                        color: 'white',
                        fillColor: '#4472C4',
                        alignment: 'center'
                    },
                    totalLabel: {
                        bold: true,
                        alignment: 'right'
                    },
                    totalValue: {
                        bold: true,
                        alignment: 'right'
                    }
                }
            };

            // 1. Encabezado
            docDefinition.content.push({
                text: 'COMPROBANTE',
                style: 'header'
            });

            docDefinition.content.push({
                columns: [
                    {
                        width: '*',
                        text: [
                            { text: 'BL/Booking: ', bold: true },
                            working.blBooking || working.booking || 'N/A',
                            '\n',
                            { text: 'Destino: ', bold: true },
                            working.destiny || 'N/A'
                        ]
                    },
                    {
                        width: '*',
                        text: [
                            { text: 'Cliente: ', bold: true },
                            working.client?.name || 'N/A',
                            '\n',
                            { text: 'Consignatario: ', bold: true },
                            working.consignee?.name || 'N/A'
                        ]
                    },
                    {
                        width: 'auto',
                        text: [
                            { text: 'Fecha: ', bold: true },
                            new Date().toLocaleDateString()
                        ]
                    }
                ],
                margin: [0, 0, 0, 20]
            });

            // 2. Sección: Working Sales
            docDefinition.content.push({
                text: 'Working Ventas',
                style: 'subheader'
            });

            // Preparar datos de sales
            let totalSales = 0;
            const salesBody: any[] = [
                [
                    { text: 'Fecha', style: 'tableHeader' },
                    { text: 'Descripción', style: 'tableHeader' },
                    { text: 'Monto', style: 'tableHeader' }
                ]
            ];

            if (working.workingSales && working.workingSales.length > 0) {
                working.workingSales.forEach((sale: any) => {
                    const amount = Number(sale.netValue || 0);
                    totalSales += amount;
                    salesBody.push([
                        sale.operationDate ? new Date(sale.operationDate).toLocaleDateString() : '-',
                        sale.service?.name || 'Servicio sin nombre',
                        { text: `$${amount.toFixed(2)}`, alignment: 'right' }
                    ]);
                });
            } else {
                salesBody.push([{ text: 'No hay ventas registradas', colSpan: 3, alignment: 'center' }, {}, {}]);
            }

            // Subtotal row
            salesBody.push([
                { text: 'Subtotal Sales:', colSpan: 2, style: 'totalLabel' },
                {},
                { text: `$${totalSales.toFixed(2)}`, style: 'totalValue' }
            ]);

            docDefinition.content.push({
                table: {
                    headerRows: 1,
                    widths: ['20%', '*', '20%'],
                    body: salesBody
                },
                layout: 'lightHorizontalLines'
            });

            // 3. Sección: Working Purchase (antes Usage)
            docDefinition.content.push({
                text: 'Working Compras',
                style: 'subheader'
            });

            // Preparar datos de purchases
            let totalPurchase = 0;
            const purchaseBody: any[] = [
                [
                    { text: 'Fecha', style: 'tableHeader' },
                    { text: 'Descripción', style: 'tableHeader' },
                    { text: 'Monto', style: 'tableHeader' }
                ]
            ];

            if (working.workingPurchases && working.workingPurchases.length > 0) {
                working.workingPurchases.forEach((purchase: any) => {
                    const amount = Number(purchase.netValue || 0);
                    totalPurchase += amount;
                    purchaseBody.push([
                        purchase.purchaseOrderDate ? new Date(purchase.purchaseOrderDate).toLocaleDateString() : '-',
                        purchase.product?.name || 'Producto sin nombre',
                        { text: `$${amount.toFixed(2)}`, alignment: 'right' }
                    ]);
                });
            } else {
                purchaseBody.push([{ text: 'No hay compras registradas', colSpan: 3, alignment: 'center' }, {}, {}]);
            }

            // Subtotal row
            purchaseBody.push([
                { text: 'Subtotal Purchase:', colSpan: 2, style: 'totalLabel' },
                {},
                { text: `$${totalPurchase.toFixed(2)}`, style: 'totalValue' }
            ]);

            docDefinition.content.push({
                table: {
                    headerRows: 1,
                    widths: ['20%', '*', '20%'],
                    body: purchaseBody
                },
                layout: 'lightHorizontalLines'
            });

            // 4. Resumen Final
            docDefinition.content.push({
                text: 'Resumen Final',
                style: 'subheader'
            });

            const netResult = totalSales - totalPurchase;
            const resultColor = netResult >= 0 ? 'black' : 'red';

            docDefinition.content.push({
                table: {
                    widths: ['*', '30%'],
                    body: [
                        [
                            { text: 'Total Sales', style: 'totalLabel' },
                            { text: `$${totalSales.toFixed(2)}`, alignment: 'right' }
                        ],
                        [
                            { text: 'Total Purchase', style: 'totalLabel' },
                            { text: `$${totalPurchase.toFixed(2)}`, alignment: 'right' }
                        ],
                        [
                            { text: 'Resultado Neto', style: { bold: true, fontSize: 12, alignment: 'right' } },
                            {
                                text: `$${netResult.toFixed(2)}`,
                                style: { bold: true, fontSize: 12, alignment: 'right', color: resultColor }
                            }
                        ]
                    ]
                },
                layout: 'noBorders',
                margin: [0, 10, 0, 0]
            });

            // Generate PDF
            return new Promise((resolve, reject) => {
                const pdfDoc = printer.createPdfKitDocument(docDefinition);
                const chunks: any[] = [];
                pdfDoc.on('data', (chunk) => chunks.push(chunk));
                pdfDoc.on('end', () => resolve(Buffer.concat(chunks)));
                pdfDoc.on('error', (err) => reject(err));
                pdfDoc.end();
            });

        } catch (error) {
            this.logger.error('Error generating Consolidated PDF:', error);
            throw error;
        }
    }
}
