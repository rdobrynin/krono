import { IsEmail } from 'class-validator';

import {
  StringField,
  StringFieldOptional,
} from '../../../../common/decorators/field.decorators';
import { IsPassword } from '../../../../common/decorators/validators.decorators';

export class CreateUserDto {
  @StringField()
  lastName: string;

  @StringField()
  @IsEmail()
  email: string;

  @IsPassword()
  @StringField()
  password: string;

  @StringFieldOptional()
  firstName?: string;

  @StringFieldOptional()
  avatarUrl?: string;
}
