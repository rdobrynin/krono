import {
  BooleanFieldOptional,
  EmailField,
  EnumField,
  EnumFieldOptional,
  StringFieldOptional,
} from '../../../../common/decorators/field.decorators';
import { RoleEnum } from '../../member/enums/role.enum';
import { MailTemplateEnum } from '../enums/mail-template.enum';

export class MailPayloadDto {
  @EmailField()
  email: string;

  @EnumField(() => MailTemplateEnum)
  template: MailTemplateEnum;

  @StringFieldOptional()
  name: string;

  @StringFieldOptional()
  url?: string;

  @StringFieldOptional()
  cta?: string;

  @StringFieldOptional()
  urlPrefix?: string;

  @StringFieldOptional()
  password?: string;

  @EnumFieldOptional(() => RoleEnum)
  memberRole?: RoleEnum;

  @BooleanFieldOptional()
  isVerified?: boolean;
}
