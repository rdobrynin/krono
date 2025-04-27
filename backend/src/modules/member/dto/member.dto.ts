import {
  ApiEnumProperty,
  ObjectProperty,
} from '../../../../common/decorators/property.decorators';
import { AbstractDto } from '../../../../common/dto/abstract.dto';
import { UserDto } from '../../user/dto/user.dto';
import { RoleEnum } from '../enums/role.enum';
import { StatusEnum } from '../enums/status.enum';
import { IMemberEntity } from '../interfaces/IMemberEntity';

export class MemberDto extends AbstractDto {
  @ApiEnumProperty(() => RoleEnum)
  role: RoleEnum;

  @ApiEnumProperty(() => StatusEnum)
  status: StatusEnum;

  @ObjectProperty(() => UserDto)
  user: UserDto;

  constructor(memberEntity: IMemberEntity) {
    super(memberEntity);

    this.role = memberEntity.role;
    this.status = memberEntity.status;
    this.user = memberEntity.user;
  }
}
