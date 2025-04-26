import {
  OnQueueActive,
  OnQueueCompleted,
  OnQueueFailed,
  Process,
  Processor,
} from '@nestjs/bull';
import { Logger } from '@nestjs/common';
import { Job } from 'bull';

import { MailQueueAction } from './actions/mail-queue-action';
import { MailService } from './mail.service';

@Processor(MailQueueAction.MAIL_SEND)
export class MailProcessor {
  private readonly logger = new Logger(this.constructor.name);

  constructor(private readonly mailService: MailService) {}

  @OnQueueActive()
  onActive(job: Job) {
    this.logger.log(
      `Processor:@OnQueueActive - Processing job ${job.id} of type ${
        job.name
      }. Data: ${JSON.stringify(job.data)}`,
    );
  }

  @OnQueueCompleted()
  onComplete(job: Job) {
    this.logger.log(
      `Processor:@OnQueueCompleted - Completed job ${job.id} of type ${job.name}.`,
    );
    job.queue.clean(
      0, // 1 minute
      'completed', // max number of jobs to clean
      1,
    );
    job.queue.getCompletedCount().then((r) => {
      console.info(r);
    });
  }

  @OnQueueFailed()
  onError(job: Job, error) {
    this.logger.error(
      `Processor:@OnQueueFailed - Failed job ${job.id} of type ${job.name}: ${error.message}`,
      error.stack,
    );
  }

  @Process('confirmation')
  async sendWelcomeEmail(job: Job): Promise<unknown> {
    this.logger.log(
      'Processor:@Process - Sending confirmation email.',
      job.data,
    );

    try {
      return this.mailService.sendMail({
        email: job.data.email,
        template: job.data.template,
        name: job.data.name,
        url: job.data.url,
        cta: job.data.cta,
        password: job.data.password,
        memberRole: job.data.memberRole,
        isVerified: job.data.isVerified,
      });
    } catch (error) {
      this.logger.error('Failed to send confirmation mail.', error.stack);

      throw error;
    }
  }
}
