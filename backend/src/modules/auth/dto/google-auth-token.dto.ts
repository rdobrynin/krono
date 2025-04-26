import { StringField } from '../../../../common/decorators/field.decorators';

export class GoogleAuthTokenDto {
  @StringField()
  token: string;
}
