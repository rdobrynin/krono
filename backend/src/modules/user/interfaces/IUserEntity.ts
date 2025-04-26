import type { UserDto } from '../dto/user.dto';
import type { RoleEnum } from '../enums/role.enum';
import { IAbstractEntity } from '../../../../common/entites/abstract.entity';
import { MemberDto } from '../../member/dto/member.dto';

export interface IUserEntity extends IAbstractEntity<UserDto> {
  email: string;

  firstName?: string;

  lastName?: string;

  avatarUrl: null | string;

  fullName: null | string;

  role: RoleEnum;

  isVerified: boolean;

  isSuspended: boolean;

  members?: MemberDto[];
}
