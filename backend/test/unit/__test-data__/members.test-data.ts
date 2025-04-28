import { plainToClass } from 'class-transformer';

import { PageDto } from '../../../src/common/dto/page.dto';
import type { AddMemberDto } from '../../../src/modules/member/dto/add-member.dto';
import type { MemberDto } from '../../../src/modules/member/dto/member.dto';
import type { MemberProfileDto } from '../../../src/modules/member/dto/member-profile.dto';
import type { UpdateMemberDto } from '../../../src/modules/member/dto/update-member.dto';
import { RoleEnum } from '../../../src/modules/member/enums/role.enum';
import { StatusEnum } from '../../../src/modules/member/enums/status.enum';
import { Member } from '../../../src/modules/member/member.entity';
import { pageMetaDtoMock } from './common.test-data';
import { userDto } from './users.test-data';

export const member: Member = plainToClass(Member, {
  id: 'userId',
  createdAt: new Date(),
  updatedAt: new Date(),
  userReferenceId: 'uuidToken',
  role: RoleEnum.CO_WORKER,
  status: StatusEnum.ACTIVE,
});

export const memberDto: MemberDto = member.toDto();

export const pageMemberDtos: PageDto<MemberDto> = new PageDto(
  [memberDto],
  pageMetaDtoMock,
);

export const addMemberDto: AddMemberDto = {
  userId: 'uuidToken',
  role: RoleEnum.CO_WORKER,
};

export const updateMemberDto: UpdateMemberDto = {
  id: 'uuidToken',
  workspaceReferenceId: 'uuidToken',
  role: RoleEnum.CO_WORKER,
  status: StatusEnum.INACTIVE,
};

export const memberProfileDto: MemberProfileDto = {
  id: 'userId',
  userId: 'userId',
  firstName: userDto.firstName,
  lastName: userDto.lastName,
  fullName: userDto.fullName,
  shortName: userDto.shortName,
  avatarUrl: userDto.avatarUrl,
  role: member.role,
};
