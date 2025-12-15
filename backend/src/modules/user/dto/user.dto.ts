import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { AbstractDto } from '../../../common/dto/abstract.dto';
import { RoleEnum } from '../enums/role.enum';
import { IUserEntity } from '../interfaces/IUserEntity';
import {
  BooleanProperty,
  EnumProperty,
} from '../../../common/decorators/property.decorators';
import { BooleanFieldOptional } from '../../../common/decorators/field.decorators';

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

  @EnumProperty(() => RoleEnum)
  role: RoleEnum;

  @BooleanProperty()
  isVerified: boolean;

  @BooleanFieldOptional()
  isActive?: boolean;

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
        ? `${userEntity.firstName.charAt(0).toUpperCase()}${userEntity.lastName.charAt(0).toUpperCase()}`
        : `${userEntity.lastName!.charAt(0).toUpperCase()}`;
    this.role = userEntity.role;
    this.avatarUrl = userEntity.avatarUrl;
    this.isVerified = userEntity.isVerified;
    this.isActive = userEntity.isActive;
  }
}
