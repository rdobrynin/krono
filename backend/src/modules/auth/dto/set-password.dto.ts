import {
  EmailField,
  StringField,
} from '../../../../common/decorators/field.decorators';
import { IsPassword } from '../../../../common/decorators/validators.decorators';

export class SetPasswordDto {
  @EmailField()
  email: string;

  @StringField()
  token: string;

  @IsPassword()
  password: string;
}
