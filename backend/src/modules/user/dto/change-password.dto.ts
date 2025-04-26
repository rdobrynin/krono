import { IsPassword } from '../../../../common/decorators/validators.decorators';

export class ChangePasswordDto {
  @IsPassword()
  password: string;
}
