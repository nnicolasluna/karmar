import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import { SwaggerModule, DocumentBuilder } from '@nestjs/swagger';
import { AppModule } from './app.module';
import { AllExceptionsFilter } from './common/filters/all-exceptions.filter';

async function bootstrap() {
    const app = await NestFactory.create(AppModule);

    // Enable CORS
    // Enable CORS
    app.enableCors({
        origin: true, // Permitir cualquier origen en desarrollo
        methods: 'GET,HEAD,PUT,PATCH,POST,DELETE,OPTIONS',
        credentials: true,
    });

    // Global validation pipe
    app.useGlobalPipes(
        new ValidationPipe({
            whitelist: true,
            forbidNonWhitelisted: true,
            transform: true,
        }),
    );

    // Global exception filter
    app.useGlobalFilters(new AllExceptionsFilter());

    // Swagger configuration
    const config = new DocumentBuilder()
        .setTitle('NestJS Simple Backend')
        .setDescription('API REST moderna con NestJS, Prisma y PostgreSQL')
        .setVersion('1.0')
        .addBearerAuth()
        .addTag('Authentication', 'Endpoints de autenticación')
        .addTag('Users', 'Gestión de usuarios')
        .addTag('Products', 'Gestión de productos')
        .build();

    const document = SwaggerModule.createDocument(app, config);
    SwaggerModule.setup('api', app, document);

    const port = process.env.PORT || 3000;
    await app.listen(port);

    console.log(`🚀 Application is running on: http://localhost:${port}`);
    console.log(`📚 Swagger documentation: http://localhost:${port}/api`);
}
bootstrap();
