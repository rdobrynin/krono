import { ForbiddenException } from '@nestjs/common';

export class MaxLimitMemberException extends ForbiddenException {
  constructor() {
    super('error.maxLimitMember');
  }
}
