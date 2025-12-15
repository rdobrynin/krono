import type { IAbstractEntity } from '../../../common/entites/abstract.entity';
import type { UserDto } from '../dto/user.dto';
import type { RoleEnum } from '../enums/role.enum';

export interface IUserEntity extends IAbstractEntity<UserDto> {
  email: string;

  firstName?: string;

  lastName?: string;

  avatarUrl: null | string;

  fullName: null | string;

  role: RoleEnum;

  isVerified: boolean;

  isActive?: boolean;
}
