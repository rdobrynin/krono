import { NestFactory } from '@nestjs/core';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { AppModule } from './app.module';
import { ConfigService } from '@nestjs/config';
import { ValidationPipe } from '@nestjs/common';
import RateLimit from 'express-rate-limit';
import helmet from 'helmet';
import { Logger, LoggerErrorInterceptor } from 'nestjs-pino';
import * as process from 'process';
import { patchTypeORMRepositoryWithBaseRepository } from 'typeorm-transactional-cls-hooked';

import { initializeTransactionalContext } from 'typeorm-transactional';

async function bootstrap() {
  initializeTransactionalContext();
  patchTypeORMRepositoryWithBaseRepository();
  const app = await NestFactory.create(AppModule, {
    cors: true,
    bufferLogs: true,
    logger: ['error', 'warn', 'log'],
  });

  const configService = app.get(ConfigService);
  app.setGlobalPrefix(`/${configService.get('VERSION')}/api`);

  app.useGlobalPipes(new ValidationPipe({ transform: true }));

  app.useLogger(app.get(Logger));
  const logger = app.get(Logger);

  app.useGlobalInterceptors(new LoggerErrorInterceptor());

  app.use(
    helmet(),
    RateLimit({
      windowMs: Number(process.env.RATE_LIMIT_WAIT),
      limit: Number(process.env.RATE_LIMIT_MAX),
    }),
  );

  // app.useGlobalInterceptors(new LoggerErrorInterceptor());

  const config = new DocumentBuilder()
    .setTitle('Time Stack API')
    .setDescription('Time Stack Scraper API')
    .setVersion('1.0')
    .build();

  const document = SwaggerModule.createDocument(app, config);

  SwaggerModule.setup('swagger', app, document, {
    swaggerOptions: {
      persistAuthorization: true,
    },
  });

  SwaggerModule.setup('swagger', app, document);

  const port = configService.get<number>('PORT') || 3000;

  await app.listen(port);

  logger.log(
    `🚀 Application is running on: http://localhost:${port}/${configService.get(
      'VERSION',
    )}/api`,
  );
}
bootstrap();
