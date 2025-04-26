import {
  EnumFieldOptional,
  UUIDField,
  UUIDFieldOptional,
} from '../../../../common/decorators/field.decorators';
import { RoleEnum } from '../enums/role.enum';
import { StatusEnum } from '../enums/status.enum';

export class UpdateMemberDto {
  @UUIDField({ description: 'Member ID' })
  id: string;

  @UUIDFieldOptional()
  workspaceReferenceId?: string;

  @EnumFieldOptional(() => RoleEnum, { description: 'Member role' })
  role?: RoleEnum;

  @EnumFieldOptional(() => StatusEnum)
  status?: StatusEnum;
}
