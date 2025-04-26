import { EmailField } from '../../../../common/decorators/field.decorators';

export class ForgotPasswordDto {
  @EmailField()
  email: string;
}
