import { EnumFieldOptional } from '../../../../common/decorators/field.decorators';
import { PageOptionsDto } from '../../../../common/dto/page-options.dto';
import { RoleEnum } from '../enums/role.enum';

export class UserPageOptionDto extends PageOptionsDto {
  @EnumFieldOptional(() => RoleEnum)
  role?: RoleEnum;
}
