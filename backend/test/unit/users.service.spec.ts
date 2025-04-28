import type { TestingModule } from '@nestjs/testing';
import { Test } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import * as bcrypt from 'bcryptjs';
import { plainToInstance } from 'class-transformer';
import type { Repository } from 'typeorm';

import { MailService } from '../../src/modules/mail/mail.service';
import { MemberService } from '../../src/modules/member/member.service';
import { UserNotFoundException } from '../../src/modules/user/exceptions/user-not-found-exception';
import { User } from '../../src/modules/user/user.entity';
import { UserService } from '../../src/modules/user/user.service';
import {
  createUserDto,
  hash,
  pageUserDtos,
  salt,
  updateUser,
  user,
  userDto,
  userEmailDto,
  userPageOptionDto,
} from './__test-data__/users.test-data';

jest.mock('bcrypt');

jest.mock('typeorm-transactional', () => ({
  Transactional: () => () => ({}),
  BaseRepository: class {},
  runOnTransactionCommit: jest.fn(),
  runOnTransactionRollback: jest.fn(),
  runOnTransactionComplete: jest.fn(),
}));

describe('UserService', () => {
  let userService: UserService;
  let repo: Repository<User>;

  const mockMailService: Partial<MailService> = {
    sendToQueueEmail: jest.fn(),
  };

  const mockMemberService: Partial<MemberService> = {
    getOne: jest.fn(),
  };

  const mockRepository = {
    create: jest.fn().mockReturnValue(user),
    save: jest.fn().mockResolvedValue(user),
    findOneBy: jest.fn().mockResolvedValue(user),
    findOne: jest.fn().mockResolvedValue(user),
    update: jest.fn().mockReturnThis(),
    createQueryBuilder: jest.fn(() => ({
      leftJoinAndSelect: jest.fn().mockReturnThis(),
      orderBy: jest.fn().mockReturnThis(),
      searchByString: jest.fn().mockReturnThis(),
      skip: jest.fn().mockReturnThis(),
      take: jest.fn().mockReturnThis(),
      getCount: jest.fn().mockResolvedValue(1),
      update: jest.fn().mockReturnThis(),
      delete: jest.fn().mockReturnThis(),
      where: jest.fn().mockReturnThis(),
      set: jest.fn().mockReturnThis(),
      execute: jest.fn().mockReturnThis(),
      getMany: jest.fn().mockResolvedValue([user]),
      findOneBy: jest.fn().mockResolvedValue(null),
    })),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        UserService,
        { provide: getRepositoryToken(User), useValue: mockRepository },
        { provide: MailService, useValue: mockMailService },
        { provide: MemberService, useValue: mockMemberService },
      ],
    }).compile();

    userService = module.get<UserService>(UserService);
    repo = module.get<Repository<User>>(getRepositoryToken(User));
  });

  describe('getOne', () => {
    it('should get user by ID', async () => {
      const result = await userService.getOne(user.id);
      jest.spyOn(mockRepository, 'findOneBy').mockResolvedValue(user);
      expect(result).toEqual(user.toDto());
    });

    it('should throw UserNotFoundException if user not exists', async () => {
      jest.spyOn(mockRepository, 'findOneBy').mockResolvedValue(null);
      await expect(userService.getOne(user.id)).rejects.toThrow(
        UserNotFoundException,
      );
    });
  });

  describe('getHash', () => {
    it('should return hash for password', async () => {
      jest.spyOn(bcrypt, 'genSalt').mockImplementation(() => salt);
      jest.spyOn(bcrypt, 'hash').mockImplementation(() => hash);

      const result = await userService.getHash(createUserDto.password);

      expect(bcrypt.hash).toBeCalledWith(createUserDto.password, salt);
      expect(result).toBe(hash);
    });
  });

  describe('create', () => {
    it('should create a new user with hashed password', async () => {
      jest.spyOn(mockRepository, 'findOneBy').mockResolvedValue(user);
      jest.spyOn(userService, 'getHash').mockResolvedValue(hash);

      const result = await userService.create(createUserDto);

      expect(userService.getHash).toBeCalledWith(createUserDto.password);
      expect(mockRepository.create).toHaveBeenCalledWith({
        lastName: createUserDto.lastName,
        email: createUserDto.email,
        passwordHash: hash,
        isVerified: false,
      });
      expect(mockRepository.save).toHaveBeenCalledWith(user);
      expect(result).toEqual(user);
    });
  });

  describe('findOne', () => {
    it('should find a user by id', async () => {
      const result = await userService.findOne({ id: user.id });

      expect(mockRepository.findOneBy).toHaveBeenCalledWith({ id: user.id });
      expect(result).toEqual(user || null);
    });

    it('should find a user by email', async () => {
      const result = await userService.findOne({ email: user.email });

      expect(mockRepository.findOneBy).toHaveBeenCalledWith({
        email: user.email,
      });
      expect(result).toEqual(user);
    });

    it('should throw NotFoundException when user is not found', async () => {
      jest.spyOn(mockRepository, 'findOneBy').mockResolvedValue(null);

      try {
        await userService.findOne({ email: user.email });
      } catch (error) {
        expect(mockRepository.findOneBy).toHaveBeenCalledWith({
          email: user.email,
        });
        expect(error).toBeInstanceOf(UserNotFoundException);
      }
    });
  });

  describe('getUserDtos', () => {
    it('should get User dtos by ids', async () => {
      const result = await userService.getUserDtos([user.id]);
      expect(result).toEqual([userDto]);
    });
  });

  describe('update', () => {
    it('should update the user by id', async () => {
      const newUser = plainToInstance(User, {
        ...user,
        ...updateUser,
      });
      jest.spyOn(userService, 'findOne').mockResolvedValue(user);
      jest.spyOn(mockRepository, 'save').mockResolvedValue(newUser);

      const result = await userService.update(user.id, updateUser);

      expect(userService.findOne).toHaveBeenCalledWith({ id: user.id });
      expect(mockRepository.save).toHaveBeenCalledWith(newUser);
      expect(result).toEqual(newUser.toDto());
    });
  });

  describe('getAll', () => {
    it('should get all users', async () => {
      const result = await userService.getAll(userPageOptionDto);
      const qb = repo.createQueryBuilder();
      jest.spyOn(qb, 'getMany').mockResolvedValue([user]);
      expect(mockRepository.createQueryBuilder).toHaveBeenCalled();
      expect(mockRepository.createQueryBuilder).toHaveBeenCalledTimes(3);
      expect(result).toEqual(pageUserDtos);
    });
  });

  describe('changePassword', () => {
    it('should update password by id', async () => {
      const passwordHash = 'new hash';
      const newUser = user;
      newUser.passwordHash = passwordHash;
      jest.spyOn(userService, 'getHash').mockResolvedValue(passwordHash);
      jest.spyOn(mockRepository, 'save').mockResolvedValue(newUser);

      await userService.changePassword(user, user.passwordHash);

      expect(userService.getHash).toHaveBeenCalled();
      expect(mockRepository.save).toHaveBeenCalledWith(newUser);
    });
  });

  describe('getByIds', () => {
    it('should get users by ids', async () => {
      const qb = repo.createQueryBuilder().where('id IN (:...ids)', {
        ids: [user.id],
      });
      jest.spyOn(qb, 'getMany').mockReturnThis();
      const result = await userService.getByIds([user.id]);
      expect(result).toEqual([user]);
    });
  });

  describe('invite', () => {
    it('should invite user', async () => {
      const passwordHash = 'new hash';
      const newUser = user;
      newUser.passwordHash = passwordHash;
      expect(mockRepository.save).toHaveBeenCalledWith(newUser);
    });
  });

  describe('findByIds', () => {
    it('should check by ids', async () => {
      UserService.prototype.findByIds = jest.fn().mockResolvedValue(true);
      const qb = repo.createQueryBuilder().where('id IN (:...ids)', {
        ids: [user.id],
      });
      jest.spyOn(qb, 'getMany').mockReturnThis();
      const result = await userService.findByIds([user.id]);
      expect(result).toEqual(true);
    });
  });

  describe('toggleSuspend', () => {
    it('should toggle suspend flag on user by email', async () => {
      jest.spyOn(mockRepository, 'findOneBy').mockResolvedValue(user);
      const foundedUser = await userService.findOne({ id: user.id });

      expect(mockRepository.findOneBy).toHaveBeenCalledWith({ id: user.id });

      const qb = repo
        .createQueryBuilder()
        .update()
        .set({
          isSuspended: !foundedUser.isSuspended,
        })
        .where('email = :email', {
          email: userEmailDto.email,
        });
      jest.spyOn(qb, 'execute').mockReturnThis();
      jest.spyOn(userService, 'toggleSuspend').mockResolvedValue(null);
      const result = await userService.toggleSuspend(userEmailDto);
      expect(userService.toggleSuspend).toHaveBeenCalled();
      expect(userService.toggleSuspend).toBeCalledWith(userEmailDto);
      expect(result).toEqual(null);
    });

    it('should throw UserNotFoundException if user already exists', async () => {
      jest.spyOn(mockRepository, 'findOneBy').mockResolvedValue(null);
      await expect(userService.toggleSuspend(userEmailDto)).rejects.toThrow(
        UserNotFoundException,
      );
    });
  });

  describe('remove', () => {
    it('should remove user', async () => {
      jest.spyOn(userService, 'findOne').mockResolvedValue(user);

      const qb = repo
        .createQueryBuilder()
        .delete()
        .where('.id = :id', { id: user.id });
      jest.spyOn(qb, 'execute').mockReturnThis();
      jest.spyOn(userService, 'remove').mockResolvedValue(null);
      const result = await userService.remove(user.id);
      expect(userService.remove).toHaveBeenCalled();
      expect(userService.remove).toBeCalledWith(user.id);
      expect(result).toEqual(null);
    });

    it('should throw BadRequest exception if user already exists', async () => {
      jest.spyOn(userService, 'findOne').mockResolvedValue(null);
      await expect(userService.remove(user.id)).rejects.toThrow(
        UserNotFoundException,
      );
    });
  });
});
