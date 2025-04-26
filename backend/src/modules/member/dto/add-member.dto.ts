import { RoleEnum } from '../enums/role.enum';
import {
  UUIDField,
  EnumField,
} from '../../../../common/decorators/field.decorators';

export class AddMemberDto {
  @UUIDField()
  userId: string;

  @EnumField(() => RoleEnum, { description: 'Member role' })
  role: RoleEnum;
}
