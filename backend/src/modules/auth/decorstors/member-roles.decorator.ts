import { SetMetadata } from '@nestjs/common';

import type { RoleEnum } from '../../member/enums/role.enum';

// eslint-disable-next-line @typescript-eslint/naming-convention
export const MemberRoles = (...args: RoleEnum[]) => SetMetadata('roles', args);
