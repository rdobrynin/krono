import { EmailField } from '../../../../common/decorators/field.decorators';

export class UserEmailDto {
  @EmailField()
  email: string;
}
