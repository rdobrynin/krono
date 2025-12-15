import { NestFactory, Reflector } from '@nestjs/core';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { Transport } from '@nestjs/microservices';
import { AppModule } from './app.module';
import { ClassSerializerInterceptor, ValidationPipe } from '@nestjs/common';
import RateLimit from 'express-rate-limit';
import helmet from 'helmet';
import { Logger, LoggerErrorInterceptor } from 'nestjs-pino';
import { initializeTransactionalContext } from 'typeorm-transactional';
// import { patchTypeORMRepositoryWithBaseRepository } from 'typeorm-transactional-cls-hooked';
//
// import { initializeTransactionalContext } from 'typeorm-transactional';
import process from 'process';
import { QueryFailedFilter } from './common/filters/query-failed.filter';
import { constraintErrors } from './common/filters/constraint-errors';
import { UnprocessableEntityFilter } from './common/filters/unprocessable-entity.filter';
import {SharedModule} from "./modules/shared/shared.module";
import {ApiConfigService} from "./modules/shared/services/api-config.service";

async function bootstrap() {
  initializeTransactionalContext();
  // patchTypeORMRepositoryWithBaseRepository();
  const app = await NestFactory.create(AppModule, {
    cors: true,
    bufferLogs: true,
    logger: ['error', 'warn', 'log'],
  });

  app.useGlobalPipes(new ValidationPipe());

  const configService = app.select(SharedModule).get(ApiConfigService);

  if (configService.natsEnabled) {
    const natsConfig = configService.natsConfig;
    app.connectMicroservice({
      transport: Transport.NATS,
      options: {
        url: `nats://${natsConfig.host}:${natsConfig.port}`,
        queue: 'main_service',
      },
    });

    await app.startAllMicroservices();
  }

  app.useLogger(app.get(Logger));

  app.useGlobalFilters(
    new UnprocessableEntityFilter(),
    new QueryFailedFilter(constraintErrors),
  );

  app.useGlobalInterceptors(new LoggerErrorInterceptor());

  const reflector = app.get(Reflector);

  app.useGlobalInterceptors(new ClassSerializerInterceptor(reflector));

  app.use(
    helmet(),
    RateLimit({
      windowMs: 15 * 60 * 1000,
      limit: Number(process.env.RATE_LIMIT_MAX),
    }),
  );

  // added via prefix , due to no versionity, otherwise it should be added to swagger config
  app.setGlobalPrefix('api');

  const config = new DocumentBuilder()
    .setTitle('Krono')
    .setDescription('Krono API')
    .addBearerAuth(
      { type: 'http', scheme: 'bearer', bearerFormat: 'JWT', in: 'header' },
      'access-token',
    )
    .build();

  const document = SwaggerModule.createDocument(app, config);

  SwaggerModule.setup('swagger', app, document, {
    swaggerOptions: {
      persistAuthorization: true,
    },
  });

  await app.listen(process.env.PORT ?? 9000);
}

bootstrap();
