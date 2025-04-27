import { BadRequestException } from '@nestjs/common';

export class UserIdMissedException extends BadRequestException {
  constructor() {
    super('error.userIdMissed');
  }
}
