import { StringField } from '../../../../common/decorators/field.decorators';

export class AuthTokensDto {
  @StringField()
  accessToken: string;

  @StringField()
  refreshToken: string;
}
