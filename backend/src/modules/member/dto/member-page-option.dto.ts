import { UUIDFieldOptional } from '../../../../common/decorators/field.decorators';
import { PageOptionsDto } from '../../../../common/dto/page-options.dto';

export class MemberPageOptionDto extends PageOptionsDto {
  @UUIDFieldOptional()
  workspaceReferenceId?: string;
}
