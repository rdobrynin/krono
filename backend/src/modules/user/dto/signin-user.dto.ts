import { IsEmail } from 'class-validator';

import { StringField } from '../../../../common/decorators/field.decorators';
import { IsPassword } from '../../../../common/decorators/validators.decorators';

export class SignInUserDto {
  @StringField()
  @IsEmail()
  email: string;

  @StringField()
  @IsPassword()
  password: string;
}
