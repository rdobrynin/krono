import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { CacheModule } from '@nestjs/cache-manager';
import * as redisStore from 'cache-manager-redis-store';
import { DataSource } from 'typeorm';
import { LoggerModule } from 'nestjs-pino';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AuthModule } from './modules/auth/auth.module';
import { UserModule } from './modules/user/user.module';
import { MemberModule } from './modules/member/member.module';
import { MailModule } from './modules/mail/mail.module';
import { UploadModule } from './modules/upload/upload.module';
import { addTransactionalDataSource } from 'typeorm-transactional';
import { SnakeNamingStrategy } from 'typeorm-naming-strategies';
@Module({
  imports: [
    CacheModule.registerAsync({
      useClass: undefined,
      useExisting: undefined,
      isGlobal: true,
      useFactory: (configService: ConfigService) => ({
        store: redisStore,
        port: configService.get<number>('REDIS_PORT'),
        host: configService.get<string>('REDIS_HOST'),
        ttl: configService.get<number>('REDIS_TTL'),
      }),
      inject: [ConfigService],
    }),
    TypeOrmModule.forRootAsync({
      useFactory() {
        return {
          type: 'postgres',
          host: 'postgres',
          port: 5432,
          username: 'postgres',
          password: 'postgres',
          database: 'postgres',
          entities: ['dist/**/*.entity{.ts,.js}'],
          migrations: ['dist/migrations/*{.ts,.js}'],
          synchronize: false,
          keepConnectionAlive: false,
          autoLoadEntities: false,
          migrationsRun: false,
          namingStrategy: new SnakeNamingStrategy(),
          logging: true,
        };
      },
      // async dataSourceFactory(options) {
      //   if (!options) {
      //     throw new Error('Invalid options passed');
      //   }
      //
      //   return addTransactionalDataSource(new DataSource(options));
      // },
    }),

    LoggerModule.forRoot({
      pinoHttp: {
        customProps: () => ({
          context: 'HTTP',
        }),
        transport: {
          target: 'pino-pretty',
          options: {
            singleLine: true,
          },
        },
      },
    }),
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: ['.env'],
      // load: [ormconfig],
    }),
    AuthModule,
    UserModule,
    MemberModule,
    MailModule,
    UploadModule,
  ],
  controllers: [],
  providers: [],
})
export class AppModule {}
