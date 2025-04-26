import { UUIDField } from '../../../../common/decorators/field.decorators';

export class UserIdsDto {
  @UUIDField({ each: true })
  ids: string[];
}
