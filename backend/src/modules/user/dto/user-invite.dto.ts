import {
  EmailField,
  EnumField,
  StringField,
  StringFieldOptional,
} from '../../../../common/decorators/field.decorators';
import { RoleEnum } from '../../member/enums/role.enum';

export class UserInviteDto {
  @EmailField()
  email: string;

  @StringField()
  lastName: string;

  @StringFieldOptional()
  firstName?: string;

  @EnumField(() => RoleEnum)
  memberRole: RoleEnum;
}
