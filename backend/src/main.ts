import { ValidationPipe, Logger } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { ProblemDetailsFilter } from './common/filters/problem-details.filter';
import { LoggingInterceptor } from './common/interceptors/logging.interceptor';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import * as fs from 'fs';
import * as path from 'path';

async function bootstrap() {
  const logger = new Logger('Bootstrap');
  const app = await NestFactory.create(AppModule);

  // Enable CORS for frontend integration
  app.enableCors({
    origin: process.env.CORS_ORIGIN || '*',
    methods: 'GET,HEAD,PUT,PATCH,POST,DELETE,OPTIONS',
    credentials: true,
  });

  // Global validation pipe
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
      transformOptions: {
        enableImplicitConversion: true,
      },
    }),
  );

  // Global RFC 7807 problem details filter
  app.useGlobalFilters(new ProblemDetailsFilter());

  // Global logging interceptor
  app.useGlobalInterceptors(new LoggingInterceptor());

  // OpenAPI / Swagger Documentation
  const config = new DocumentBuilder()
    .setTitle('AssetFlow API')
    .setDescription('Employee Asset & Inventory Management System REST API')
    .setVersion('1.0')
    .addBearerAuth()
    .addTag('Health')
    .addTag('Auth')
    .addTag('Dashboard')
    .addTag('Assets')
    .addTag('Assignments')
    .addTag('Returns')
    .addTag('Categories')
    .addTag('Employees')
    .addTag('Asset History')
    .addTag('Users')
    .addTag('Roles')
    .build();

  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('api/docs', app, document);

  // Export OpenAPI spec file to docs/ directory
  try {
    const docsDir = path.resolve(__dirname, '..', 'docs');
    if (!fs.existsSync(docsDir)) {
      fs.mkdirSync(docsDir, { recursive: true });
    }
    fs.writeFileSync(
      path.join(docsDir, 'AssetFlow_OpenAPI_v1.0.json'),
      JSON.stringify(document, null, 2),
    );
  } catch (err: any) {
    logger.warn(`Could not export OpenAPI spec to docs: ${err?.message || err}`);
  }

  const port = process.env.PORT || 3000;
  await app.listen(port);
  logger.log(`AssetFlow Backend is running on: http://localhost:${port}`);
  logger.log(`API Documentation available at: http://localhost:${port}/api/docs`);
}

bootstrap().catch((err: any) => {
  new Logger('Bootstrap').error('Error starting server', err);
});