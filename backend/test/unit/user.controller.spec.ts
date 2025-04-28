import type { CanActivate } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import type { TestingModule } from '@nestjs/testing';
import { Test } from '@nestjs/testing';

import { RoleGuard } from '../../src/modules/auth/guards/role.guard';
import { UserController } from '../../src/modules/user/user.controller';
import { UserService } from '../../src/modules/user/user.service';
import { setPasswordDto } from './__test-data__/auth.test-data';
import { pageOptionsMock } from './__test-data__/common.test-data';
import {
  changePasswordUserDto,
  pageUserDtos,
  user,
  userDto,
  userEmailDto,
  userIdsDto,
  userInviteDto,
  userUpdateDto,
} from './__test-data__/users.test-data';

describe('UserController', () => {
  let userController: UserController;
  let userService: UserService;

  const mockUserService: Partial<UserService> = {
    changePassword: jest.fn().mockResolvedValue(null),
    update: jest.fn().mockResolvedValue(userDto),
    getOne: jest.fn().mockResolvedValue(user.toDto()),
    getAll: jest.fn().mockResolvedValue(pageUserDtos),
    toggleSuspend: jest.fn().mockResolvedValue(null),
    remove: jest.fn().mockResolvedValue(null),
    invite: jest.fn().mockResolvedValue(null),
  };

  const mockCacheManager = {
    set: jest.fn(),
    del: jest.fn(),
    get: jest.fn().mockResolvedValue(setPasswordDto.token),
  };

  beforeEach(async () => {
    const mock_AuthGuard: CanActivate = { canActivate: jest.fn(() => true) };
    const mock_RoleGuard: CanActivate = { canActivate: jest.fn(() => true) };
    const module: TestingModule = await Test.createTestingModule({
      controllers: [UserController],
      providers: [
        { provide: UserService, useValue: mockUserService },
        { provide: 'CACHE_MANAGER', useValue: mockCacheManager },
      ],
    })
      .overrideGuard(AuthGuard)
      .useValue(mock_AuthGuard)
      .overrideGuard(RoleGuard)
      .useValue(mock_RoleGuard)
      .compile();

    userController = module.get<UserController>(UserController);
    userService = module.get<UserService>(UserService);
  });

  describe('getSelf', () => {
    it('should return current user', async () => {
      const result = await userController.getSelf(user);

      expect(result).toEqual(userDto);
    });
  });

  describe('updateSelf', () => {
    it('should return current user', async () => {
      const result = await userController.updateSelf(userUpdateDto, user);
      expect(userService.update(user.id, userUpdateDto));

      expect(result).toEqual(userDto);
    });
  });

  describe('all', () => {
    it('should return all users', async () => {
      const result = await userController.getAll(pageOptionsMock);

      expect(result).toEqual(pageUserDtos);
    });
  });

  describe('getOne', () => {
    it('should return user by ID', async () => {
      const result = await userController.getOne(user.id);

      expect(result).toEqual(userDto);
    });
  });

  describe('changePassword', () => {
    it('should change password', async () => {
      const result = await userController.changePassword(
        changePasswordUserDto,
        user,
      );

      expect(userService.changePassword(user, changePasswordUserDto.password));

      expect(result).toEqual(null);
    });
  });

  describe('invite', () => {
    it('should invite user', async () => {
      const result = await userController.invite(userInviteDto);
      expect(userService.invite(userInviteDto));
      expect(result).toEqual(null);
    });
  });

  describe('toggleSuspend', () => {
    it('should toggleSuspend user', async () => {
      const result = await userController.toggleSuspend(userEmailDto);
      expect(userService.toggleSuspend).toHaveBeenCalledWith(userEmailDto);
      expect(result).toEqual(null);
    });
  });

  describe('remove', () => {
    it('should remove user', async () => {
      const result = await userController.remove(userIdsDto[0]);
      expect(userService.remove).toHaveBeenCalledWith(userIdsDto[0]);
      expect(result).toEqual(null);
    });
  });
});
