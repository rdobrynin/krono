import { Length } from 'class-validator';

import { StringFieldOptional } from '../../../../common/decorators/field.decorators';

export class UpdateUserDto {
  @Length(3)
  @StringFieldOptional()
  firstName?: string;

  @Length(3)
  @StringFieldOptional()
  lastName?: string;

  @StringFieldOptional()
  refreshToken?: string;

  @StringFieldOptional()
  avatarUrl?: string;
}
