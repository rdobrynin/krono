import {
  EmailField,
  StringField,
} from '../../../../common/decorators/field.decorators';

export class VerifyTokenDto {
  @EmailField()
  email: string;

  @StringField()
  token: string;
}
