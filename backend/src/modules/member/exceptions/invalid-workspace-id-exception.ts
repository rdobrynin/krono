import { ForbiddenException } from '@nestjs/common';

export class InvalidWorkspaceIdException extends ForbiddenException {
  constructor() {
    super('error.invalidWorkspaceId');
  }
}
