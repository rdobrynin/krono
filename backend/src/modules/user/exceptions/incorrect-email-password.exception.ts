import { UnauthorizedException } from '@nestjs/common';

export class IncorrectEmailPasswordException extends UnauthorizedException {
  constructor() {
    super('error.incorrectEmailPassword');
  }
}
