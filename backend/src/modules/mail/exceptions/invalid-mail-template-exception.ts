import { BadRequestException } from '@nestjs/common';

export class InvalidMailTemplateException extends BadRequestException {
  constructor() {
    super('error.invalidMailTemplate');
  }
}
