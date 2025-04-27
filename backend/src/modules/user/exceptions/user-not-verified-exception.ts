import { BadRequestException } from '@nestjs/common';

export class UserNotVerifiedException extends BadRequestException {
  constructor() {
    super('error.userNotVerified');
  }
}
