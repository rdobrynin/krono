import type { IAbstractEntity } from '../../../../common/entites/abstract.entity';
import type { UserDto } from '../../user/dto/user.dto';
import type { MemberDto } from '../dto/member.dto';
import type { RoleEnum } from '../enums/role.enum';
import type { StatusEnum } from '../enums/status.enum';

export interface IMemberEntity extends IAbstractEntity<MemberDto> {
  role: RoleEnum;

  status: StatusEnum;

  user: UserDto;
}
