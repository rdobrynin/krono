import type { TestingModule } from '@nestjs/testing';
import { Test } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import type { Repository } from 'typeorm';

import { InvalidMemberException } from '../../src/modules/member/exceptions/invalid-member-exception';
import { MaxLimitMemberException } from '../../src/modules/member/exceptions/max-limit-member-exception';
import { MemberNotFoundException } from '../../src/modules/member/exceptions/member-not-found-exception';
import { Member } from '../../src/modules/member/member.entity';
import { MemberService } from '../../src/modules/member/member.service';
import { UserNotFoundException } from '../../src/modules/user/exceptions/user-not-found-exception';
import { UserService } from '../../src/modules/user/user.service';
import { pageOptionsMock } from './__test-data__/common.test-data';
import {
  addMemberDto,
  member,
  pageMemberDtos,
  updateMemberDto,
} from './__test-data__/members.test-data';
import { user } from './__test-data__/users.test-data';

jest.mock('bcrypt');

jest.mock('typeorm-transactional', () => ({
  Transactional: () => () => ({}),
  BaseRepository: class {},
  runOnTransactionCommit: jest.fn(),
  runOnTransactionRollback: jest.fn(),
  runOnTransactionComplete: jest.fn(),
}));

describe('MemberService', () => {
  let memberService: MemberService;
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  let repo: Repository<Member>;

  const mockUserService: Partial<UserService> = {
    findOne: jest.fn(),
    getByIds: jest.fn(),
  };

  // eslint-disable-next-line @typescript-eslint/no-require-imports
  const lodash = require('lodash');

  const mockRepository = {
    save: jest.fn().mockResolvedValue(member),
    findOneBy: jest.fn().mockResolvedValue(member),
    existsBy: jest.fn().mockReturnThis(),
    remove: jest.fn().mockReturnThis(),
    update: jest.fn().mockReturnThis(),
    delete: jest.fn().mockReturnThis(),
    countBy: jest.fn().mockReturnThis(),
    getMany: jest.fn().mockResolvedValue([member]),
    createQueryBuilder: jest.fn(() => ({
      leftJoinAndSelect: jest.fn().mockReturnThis(),
      orderBy: jest.fn().mockReturnThis(),
      select: jest.fn().mockReturnThis(),
      skip: jest.fn().mockReturnThis(),
      take: jest.fn().mockReturnThis(),
      getCount: jest.fn().mockResolvedValue(1),
      update: jest.fn().mockReturnThis(),
      delete: jest.fn().mockReturnThis(),
      where: jest.fn().mockReturnThis(),
      map: jest.fn().mockReturnThis(),
      includes: jest.fn().mockReturnThis(),
      set: jest.fn().mockReturnThis(),
      execute: jest.fn().mockReturnThis(),
      getRawMany: jest.fn().mockReturnThis(),
      getMany: jest.fn().mockResolvedValue([member]),
      findOneBy: jest.fn().mockResolvedValue(null),
    })),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        MemberService,
        { provide: getRepositoryToken(Member), useValue: mockRepository },
        { provide: UserService, useValue: mockUserService },
      ],
    }).compile();

    memberService = module.get<MemberService>(MemberService);
    repo = module.get<Repository<Member>>(getRepositoryToken(Member));
  });

  describe('add', () => {
    it('should add a new member', async () => {
      jest.spyOn(mockUserService, 'findOne').mockResolvedValue(user);
      lodash.map = jest.fn(() => ['uuidToken']);
      const result = await memberService.add(user, addMemberDto);

      expect(mockRepository.save).toHaveBeenCalled();
      expect(result).toBeUndefined();
    });

    it('should throw MaxLimitMemberException if max members limit exceeded', async () => {
      jest.spyOn(mockUserService, 'findOne').mockResolvedValue(user);
      jest.spyOn(mockRepository, 'countBy').mockResolvedValue(10);
      await expect(memberService.add(user, addMemberDto)).rejects.toThrow(
        MaxLimitMemberException,
      );
    });

    it('should throw UserNotFoundException if user not exist', async () => {
      jest.spyOn(mockUserService, 'findOne').mockResolvedValue(null);
      await expect(memberService.add(user, addMemberDto)).rejects.toThrow(
        UserNotFoundException,
      );
    });
  });

  describe('remove', () => {
    it('should remove member', async () => {
      jest.spyOn(mockRepository, 'findOneBy').mockResolvedValue(member);
      jest.spyOn(mockRepository, 'remove').mockReturnThis();
      lodash.find = jest.fn(() => member);

      const result = await memberService.remove(user, member.id);

      expect(result).toBeUndefined();
    });

    it('should throw InvalidMemberException if member not belongs to permission role', async () => {
      jest.spyOn(mockRepository, 'findOneBy').mockResolvedValue(member);
      jest.spyOn(mockRepository, 'remove').mockReturnThis();
      lodash.find = jest.fn(() => {});
      await expect(memberService.remove(user, member.id)).rejects.toThrow(
        InvalidMemberException,
      );
    });

    it('should throw MemberNotFoundException if user not exist', async () => {
      jest.spyOn(mockRepository, 'findOneBy').mockResolvedValue(null);
      await expect(memberService.remove(user, member.id)).rejects.toThrow(
        MemberNotFoundException,
      );
    });
  });

  describe('getOne', () => {
    it('should get member by ID', async () => {
      jest.spyOn(mockRepository, 'findOneBy').mockResolvedValue(member);
      lodash.map = jest.fn(() => ['uuidToken']);
      lodash.includes = jest.fn(() => true);
      const result = await memberService.getOne(user, member.id);

      expect(result).toEqual(member.toDto());
    });

    it('should throw InvalidMemberException if member not belongs to permission role', async () => {
      jest.spyOn(mockRepository, 'findOneBy').mockResolvedValue(member);
      lodash.map = jest.fn(() => ['uuidToken']);
      lodash.includes = jest.fn(() => false);
      await expect(memberService.getOne(user, member.id)).rejects.toThrow(
        InvalidMemberException,
      );
    });

    it('should throw MemberNotFoundException if member not exist', async () => {
      jest.spyOn(mockRepository, 'findOneBy').mockResolvedValue(null);
      await expect(memberService.getOne(user, member.id)).rejects.toThrow(
        MemberNotFoundException,
      );
    });
  });

  describe('getAll', () => {
    it('should get members with pagination', async () => {
      jest.spyOn(mockRepository, 'getMany').mockResolvedValue([member]);
      jest.spyOn(mockUserService, 'getByIds').mockResolvedValue([user]);

      const result = await memberService.getAll(user, pageOptionsMock);

      expect(result).toEqual(pageMemberDtos);
    });
  });

  describe('update', () => {
    it('should update member', async () => {
      jest.spyOn(mockRepository, 'existsBy').mockResolvedValue(true);
      jest.spyOn(mockRepository, 'save').mockResolvedValue(member);

      const result = await memberService.update(user, updateMemberDto);

      expect(result).toBeUndefined();
    });

    it('should throw MemberNotFoundException if member not exist', async () => {
      jest.spyOn(mockRepository, 'existsBy').mockResolvedValue(false);
      await expect(memberService.update(user, updateMemberDto)).rejects.toThrow(
        MemberNotFoundException,
      );
    });
  });
});
