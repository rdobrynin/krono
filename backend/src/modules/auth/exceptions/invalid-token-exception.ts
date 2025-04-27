import { ForbiddenException } from '@nestjs/common';

export class InvalidTokenException extends ForbiddenException {
  constructor() {
    super('error.invalidToken');
  }
}
