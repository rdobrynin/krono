import { forwardRef, Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Logger } from 'nestjs-pino';

import { MailModule } from '../mail/mail.module';
import { MailService } from '../mail/mail.service';
import { UserController } from './user.controller';
import { User } from './user.entity';
import { UserService } from './user.service';

@Module({
  imports: [forwardRef(() => MailModule), TypeOrmModule.forFeature([User])],
  controllers: [UserController],
  providers: [UserService, Logger, MailService],
  exports: [UserService],
})
export class UserModule {}
