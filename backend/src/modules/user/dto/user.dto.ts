import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

import { RoleEnum } from '../enums/role.enum';
import { IUserEntity } from '../interfaces/IUserEntity';
import { AbstractDto } from '../../../../common/dto/abstract.dto';
import {
  ApiEnumProperty,
  BooleanProperty,
  ObjectPropertyOptional,
} from '../../../../common/decorators/property.decorators';
import { MemberDto } from '../../member/dto/member.dto';

export class UserDto extends AbstractDto {
  @ApiProperty({ type: String })
  email: string;

  @ApiPropertyOptional({ type: String })
  refreshToken?: string;

  @ApiPropertyOptional({ type: String })
  firstName?: string;

  @ApiPropertyOptional({ type: String })
  lastName?: string;

  @ApiProperty({ type: String, nullable: true })
  fullName: string | null;

  @ApiProperty({ type: String })
  shortName: string;

  @ApiProperty({ nullable: true })
  avatarUrl: null | string;

  @ApiEnumProperty(() => RoleEnum)
  role: RoleEnum;

  @BooleanProperty()
  isVerified: boolean;

  @BooleanProperty()
  isSuspended: boolean;

  @ObjectPropertyOptional(() => MemberDto)
  members?: MemberDto[];

  constructor(userEntity: IUserEntity) {
    super(userEntity);

    this.email = userEntity.email;
    this.firstName = userEntity.firstName;
    this.lastName = userEntity.lastName;
    this.fullName =
      userEntity.firstName && userEntity.lastName
        ? `${userEntity.firstName} ${userEntity.lastName}`
        : null;
    this.shortName =
      userEntity.firstName && userEntity.lastName
        ? `${userEntity.firstName.charAt(0).toUpperCase()}${userEntity.lastName
            .charAt(0)
            .toUpperCase()}`
        : `${userEntity.lastName.charAt(0).toUpperCase()}`;
    this.role = userEntity.role;
    this.avatarUrl = userEntity.avatarUrl;
    this.isVerified = userEntity.isVerified;
    this.isSuspended = userEntity.isSuspended;
    this.members = userEntity.members;
  }
}
