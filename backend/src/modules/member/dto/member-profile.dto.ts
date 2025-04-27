import { ApiProperty } from '@nestjs/swagger';

import { Nullable } from '../../../../common/boilerplate.polyfill';
import {
  ApiEnumProperty,
  UUIDProperty,
} from '../../../../common/decorators/property.decorators';
import { RoleEnum } from '../enums/role.enum';

export class MemberProfileDto {
  @UUIDProperty()
  id: string;

  @UUIDProperty()
  userId: string;

  @ApiProperty({ nullable: true })
  firstName: Nullable<string>;

  @ApiProperty()
  lastName: string;

  @ApiProperty()
  fullName: string;

  @ApiProperty()
  shortName: string;

  @ApiProperty({ nullable: true })
  avatarUrl: Nullable<string>;

  @ApiEnumProperty(() => RoleEnum)
  role: RoleEnum;
}
