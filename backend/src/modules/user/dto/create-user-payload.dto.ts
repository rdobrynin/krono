import { BooleanFieldOptional } from '../../../../common/decorators/field.decorators';
import { CreateUserDto } from './create-user.dto';

export class CreateUserPayloadDto extends CreateUserDto {
  @BooleanFieldOptional()
  isVerified?: boolean;
}
