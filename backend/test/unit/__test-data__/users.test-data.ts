import { plainToClass } from 'class-transformer';

import { PageDto } from '../../../src/common/dto/page.dto';
import type { GoogleAuthTokenDto } from '../../../src/modules/auth/dto/google-auth-token.dto';
import { RoleEnum } from '../../../src/modules/member/enums/role.enum';
import type { ChangePasswordDto } from '../../../src/modules/user/dto/change-password.dto';
import type { CreateUserDto } from '../../../src/modules/user/dto/create-user.dto';
import type { SelfUserDto } from '../../../src/modules/user/dto/self-user.dto';
import type { UpdateUserDto } from '../../../src/modules/user/dto/update-user.dto';
import type { UserDto } from '../../../src/modules/user/dto/user.dto';
import type { UserEmailDto } from '../../../src/modules/user/dto/user-email.dto';
import type { UserIdsDto } from '../../../src/modules/user/dto/user-ids.dto';
import type { UserInviteDto } from '../../../src/modules/user/dto/user-invite.dto';
import type { UserPageOptionDto } from '../../../src/modules/user/dto/user-page-option.dto';
import { RoleEnum as UserRoleEnum } from '../../../src/modules/user/enums/role.enum';
import { User } from '../../../src/modules/user/user.entity';
import { pageMetaDtoMock } from './common.test-data';

export const salt = 'mockedSalt';

export const hash = 'mockedHash';
export const token = 'mockedToken';

export const user: User = plainToClass(User, {
  id: 'userId',
  createdAt: new Date(),
  updatedAt: new Date(),
  email: 'test@mail.com',
  firstName: null,
  lastName: 'Elon Musk',
  hash: 'mockedHash',
  workspaces: [],
});

export const userPageOptionDto: UserPageOptionDto = {
  get skip(): number {
    return 0;
  },
  q: 'Elon',
  page: 1,
  take: 10,
  role: UserRoleEnum.SUPER_ADMIN,
};

export const userDto: UserDto = user.toDto();

export const pageUserDto: UserDto = {
  ...userDto,
  firstName: 'Tony',
  lastName: 'Stark',
  fullName: 'Tony Stark',
  shortName: 'TS',
};
export const pageUserDtos: PageDto<UserDto> = new PageDto(
  [pageUserDto],
  pageMetaDtoMock,
);

export const createUserDto: CreateUserDto = {
  lastName: 'Elon Musk',
  email: 'test@example.com',
  password: 'password123',
};

export const googleAuthTokenDto: GoogleAuthTokenDto = {
  token: 'Elon mockedToken',
};

export const selfUserDto: SelfUserDto = {
  id: 'userId',
  email: 'test@mail.com',
  firstName: 'Tony',
  lastName: 'Stark',
};

export const userUpdateDto: UpdateUserDto = {
  firstName: 'Elon',
  lastName: 'Musk',
};

export const updateUser: UpdateUserDto = {
  firstName: 'Tony',
  lastName: 'Stark',
};

export const changePasswordUserDto: ChangePasswordDto = {
  password: '12345678',
};

export const userIdsDto: UserIdsDto = {
  ids: [
    '559a3af3-f2ad-476c-a381-542f3e62a89c',
    '7f686600-8345-4d15-b45c-969bb007a500',
  ],
};

export const userInviteDto: UserInviteDto = {
  email: user.email,
  lastName: user.lastName,
  memberRole: RoleEnum.CO_WORKER,
};

export const userEmailDto: UserEmailDto = {
  email: 'test@example.com',
};
