import { InjectQueue } from '@nestjs/bull';
import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { MailerService } from '@nestjs-modules/mailer';
import { Queue } from 'bull';
import { Logger } from 'nestjs-pino';

import { MailQueueAction } from './actions/mail-queue-action';
import type { MailPayloadDto } from './dto/mail.payload.dto';
import { MailSubjectEnum } from './enums/mail-subject.enum';
import { MailTemplateEnum } from './enums/mail-template.enum';
import { InvalidMailTemplateException } from './exceptions/invalid-mail-template-exception';

@Injectable()
export class MailService {
  constructor(
    @InjectQueue(MailQueueAction.MAIL_SEND)
    private mailQueue: Queue,
    private readonly mailerService: MailerService,
    private logger: Logger,
    private configService: ConfigService,
  ) {}

  async sendToQueueEmail(mailDto: MailPayloadDto): Promise<boolean> {
    try {
      await this.mailQueue.add('confirmation', mailDto);

      return true;
    } catch (error) {
      this.logger.error(
        `Error queueing confirmation mail (${mailDto.email}) to user.`,
        error,
      );

      return false;
    }
  }

  async sendMail(mailDto: MailPayloadDto) {
    let template = '';

    if (!mailDto.url) {
      mailDto.url = this.configService.get('FRONTEND_BASE_URL');
    }

    switch (mailDto.template) {
      case MailTemplateEnum.WELCOME:
        template = './welcome';
        mailDto.urlPrefix = 'welcome';
        break;
      case MailTemplateEnum.RESET_PASSWORD:
        template = './resetPassword';
        mailDto.urlPrefix = 'resetPassword';
        break;
      case MailTemplateEnum.INVITE:
        template = './invite';
        mailDto.urlPrefix = 'invite';
        break;
      case MailTemplateEnum.FORGOT_PASSWORD:
        template = './forgotPassword';
        mailDto.urlPrefix = 'forgotPassword';
        break;
      default:
        this.logger.error('Invalid email template');

        throw new InvalidMailTemplateException();
    }

    let subject: MailSubjectEnum = MailSubjectEnum.SIGN_UP;

    if (mailDto.template === MailTemplateEnum.WELCOME) {
      subject = MailSubjectEnum.WELCOME;
    }

    if (mailDto.template === MailTemplateEnum.FORGOT_PASSWORD) {
      subject = MailSubjectEnum.FORGOT_PASSWORD;
    }

    if (mailDto.template === MailTemplateEnum.INVITE) {
      subject = MailSubjectEnum.INVITE;
    }

    return this.mailerService
      .sendMail({
        to: mailDto.email,
        from: this.configService.get('MAIL_FROM'),
        subject,
        text: subject,
        template,
        context: {
          data: mailDto,
          frontEndBaseUrl: this.configService.get<string>('FRONTEND_BASE_URL'),
        },
      })
      .then((success) => {
        this.logger.log(success, 'Mail sent successfully.');

        return success;
      })
      .catch((error) => {
        this.logger.error('Error sending email to user.', error);
      });
  }
}
