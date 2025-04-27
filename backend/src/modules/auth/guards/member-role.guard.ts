import type { CanActivate, ExecutionContext } from '@nestjs/common';
import { Injectable } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { difference, isEmpty } from 'lodash';

import { UserDto } from '../../user/dto/user.dto';
import { RoleEnum } from '../../user/enums/role.enum';
import { User } from '../../user/user.entity';

@Injectable()
export class MemberRoleGuard implements CanActivate {
  constructor(private reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    const roles = this.reflector.getAllAndOverride<string[]>('roles', [
      context.getHandler(),
      context.getClass(),
    ]);

    if (isEmpty(roles)) {
      return true;
    }

    const request = context.switchToHttp().getRequest();
    const userDto: UserDto = (<User>request.user).toDto();

    if (userDto.role === RoleEnum.SUPER_ADMIN) {
      return true;
    }

    if (isEmpty(userDto.members)) {
      return false;
    }

    const memberRoles = userDto.members.map((mem) => mem.role);

    return difference(memberRoles, roles).length === 0;
  }
}
