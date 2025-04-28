import type { CanActivate } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import type { TestingModule } from '@nestjs/testing';
import { Test } from '@nestjs/testing';

import { RoleGuard } from '../../src/modules/auth/guards/role.guard';
import { MemberController } from '../../src/modules/member/member.controller';
import { MemberService } from '../../src/modules/member/member.service';
import { pageOptionsMock } from './__test-data__/common.test-data';
import {
  addMemberDto,
  member,
  pageMemberDtos,
  updateMemberDto,
} from './__test-data__/members.test-data';
import { user } from './__test-data__/users.test-data';

describe('MemberController', () => {
  let memberController: MemberController;
  let memberService: MemberService;

  const mockMemberService: Partial<MemberService> = {
    add: jest.fn().mockResolvedValue(null),
    remove: jest.fn().mockResolvedValue(null),
    getAll: jest.fn().mockResolvedValue(pageMemberDtos),
    update: jest.fn().mockResolvedValue(null),
  };

  beforeEach(async () => {
    const mock_AuthGuard: CanActivate = { canActivate: jest.fn(() => true) };
    const mock_RoleGuard: CanActivate = { canActivate: jest.fn(() => true) };
    const module: TestingModule = await Test.createTestingModule({
      controllers: [MemberController],
      providers: [{ provide: MemberService, useValue: mockMemberService }],
    })
      .overrideGuard(AuthGuard)
      .useValue(mock_AuthGuard)
      .overrideGuard(RoleGuard)
      .useValue(mock_RoleGuard)
      .compile();

    memberController = module.get<MemberController>(MemberController);
    memberService = module.get<MemberService>(MemberService);
  });

  describe('add', () => {
    it('should add member', async () => {
      const result = await memberController.add(user, addMemberDto);
      expect(memberService.add).toHaveBeenCalledWith(user, addMemberDto);
      expect(result).toEqual(null);
    });
  });

  describe('remove', () => {
    it('should remove member', async () => {
      const result = await memberController.remove(user, member.id);
      expect(memberService.remove).toHaveBeenCalledWith(user, member.id);
      expect(result).toEqual(null);
    });
  });

  describe('update', () => {
    it('should update member', async () => {
      const result = await memberController.update(user, updateMemberDto);
      expect(memberService.update).toHaveBeenCalledWith(user, updateMemberDto);
      expect(result).toEqual(null);
    });
  });

  describe('all', () => {
    it('should return all members', async () => {
      const result = await memberController.getAll(user, pageOptionsMock);
      expect(memberService.getAll).toHaveBeenCalledWith(user, pageOptionsMock);
      expect(result).toEqual(pageMemberDtos);
    });
  });
});
