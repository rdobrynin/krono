import type { UserDto } from 'src/modules/user/dto/user.dto';
import { RoleEnum } from '../../src/modules/user/enums/role.enum';

export class UserPayloadDto {
  constructor(
    public id: string,
    public role: RoleEnum,
    public dto: UserDto,
    public email: string,
  ) {}

  is(...roles: RoleEnum[]) {
    return roles.includes(this.role);
  }
}
