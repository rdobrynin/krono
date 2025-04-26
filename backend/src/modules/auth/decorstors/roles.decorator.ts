import { SetMetadata } from '@nestjs/common';

import type { RoleEnum } from '../../user/enums/role.enum';

// eslint-disable-next-line @typescript-eslint/naming-convention
export const Roles = (...args: RoleEnum[]) => SetMetadata('roles', args);
