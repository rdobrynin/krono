import { BadRequestException } from '@nestjs/common';

export class GoogleAuthErrorException extends BadRequestException {
  constructor() {
    super('error.googleAuthError');
  }
}
