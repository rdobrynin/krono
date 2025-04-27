import { ForbiddenException } from '@nestjs/common';

export class UserSuspendedException extends ForbiddenException {
  constructor() {
    super('error.userSuspended');
  }
}
