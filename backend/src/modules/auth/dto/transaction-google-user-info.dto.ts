import { ApiProperty } from '@nestjs/swagger';
import { Expose } from 'class-transformer';

import { BooleanProperty } from '../../../../common/decorators/property.decorators';

export class TransactionGoogleUserInfoDto {
  @ApiProperty()
  id: string;

  @ApiProperty()
  email: string;

  @ApiProperty()
  picture: string;

  @ApiProperty()
  @Expose({ name: 'given_name' })
  lastName: string;

  @ApiProperty()
  @Expose({ name: 'family_name' })
  firstName: string;

  @BooleanProperty()
  @Expose({ name: 'verified_email' })
  verifiedEmail: boolean;
}
