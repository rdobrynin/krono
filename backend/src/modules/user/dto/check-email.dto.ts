import { EmailField } from '../../../../common/decorators/field.decorators';

export class CheckEmailDto {
  @EmailField({ description: 'Please enter a valid email.' })
  email: string;
}
