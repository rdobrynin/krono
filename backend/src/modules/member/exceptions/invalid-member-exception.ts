import { ForbiddenException } from '@nestjs/common';

export class InvalidMemberException extends ForbiddenException {
  constructor() {
    super('error.invalidMember');
  }
}
