import type { CanActivate } from '@nestjs/common';
import type { TestingModule } from '@nestjs/testing';
import { Test } from '@nestjs/testing';

import { AuthController } from '../../src/modules/auth/auth.controller';
import { AuthService } from '../../src/modules/auth/auth.service';
import { AccessTokenGuard } from '../../src/modules/auth/guards/accessToken.guard';
import { RefreshTokenGuard } from '../../src/modules/auth/guards/refreshToken.guard';
import {
  authTokensDto,
  forgotPasswordDto,
  setPasswordDto,
  tokenUserDto,
  verifyTokenDto,
} from './__test-data__/auth.test-data';
import {
  createUserDto,
  googleAuthTokenDto,
  user,
} from './__test-data__/users.test-data';

describe('AuthController', () => {
  let authController: AuthController;
  let authService: AuthService;

  const mockAuthService: Partial<AuthService> = {
    signUp: jest.fn().mockResolvedValue(tokenUserDto),
    signIn: jest.fn().mockResolvedValue(tokenUserDto),
    googleOAuth: jest.fn().mockResolvedValue(tokenUserDto),
    setPassword: jest.fn().mockResolvedValue(null),
    forgotPassword: jest.fn().mockResolvedValue(null),
    verifyEmail: jest.fn().mockResolvedValue(null),
    verifyToken: jest.fn().mockResolvedValue(Boolean),
    refreshTokens: jest.fn().mockResolvedValue(authTokensDto),
    logout: jest.fn().mockResolvedValue(null),
  };

  beforeEach(async () => {
    const mock_RefreshTokenGuard: CanActivate = {
      canActivate: jest.fn(() => true),
    };
    const mock_AccessTokenGuard: CanActivate = {
      canActivate: jest.fn(() => true),
    };
    const module: TestingModule = await Test.createTestingModule({
      controllers: [AuthController],
      providers: [{ provide: AuthService, useValue: mockAuthService }],
    })
      .overrideGuard(RefreshTokenGuard)
      .useValue(mock_RefreshTokenGuard)
      .overrideGuard(AccessTokenGuard)
      .useValue(mock_AccessTokenGuard)
      .compile();

    authController = module.get<AuthController>(AuthController);
    authService = module.get<AuthService>(AuthService);
  });

  describe('signUp', () => {
    it('should call authService.signUp and return the result', async () => {
      const result = await authController.signUp(createUserDto);

      expect(authService.signUp).toHaveBeenCalledWith(createUserDto);
      expect(result).toEqual(tokenUserDto);
    });
  });

  describe('googleOAuth', () => {
    it('should call authService.googleOAuth and return the result', async () => {
      const result = await authController.googleOAuth(googleAuthTokenDto);

      expect(authService.googleOAuth).toHaveBeenCalledWith(googleAuthTokenDto);
      expect(result).toEqual(tokenUserDto);
    });
  });

  describe('signIn', () => {
    it('should call authService.signIn and return the result', async () => {
      const result = await authController.signIn(createUserDto);

      expect(authService.signIn).toHaveBeenCalledWith(createUserDto);
      expect(result).toEqual(tokenUserDto);
    });
  });

  describe('logout', () => {
    it('should call authService.logout and return the result', async () => {
      const result = await authController.logout(user);
      expect(result).toEqual(null);
    });
  });

  describe('forgotPassword', () => {
    it('should call authService.forgotPassword and return the result', async () => {
      const result = await authController.forgotPassword(forgotPasswordDto);

      expect(authService.forgotPassword).toHaveBeenCalledWith(
        forgotPasswordDto,
      );
      expect(result).toEqual(null);
    });
  });

  describe('verifyEmail', () => {
    it('should call authService.verifyEmail and update user verify flag', async () => {
      const result = await authController.verifyEmail(verifyTokenDto);

      expect(authService.verifyEmail).toHaveBeenCalledWith(verifyTokenDto);
      expect(result).toEqual(null);
    });
  });

  describe('verifyToken', () => {
    it('should call authService.verifyToken and return the result', async () => {
      const result = await authController.verifyToken(verifyTokenDto);

      expect(authService.verifyToken).toHaveBeenCalledWith(verifyTokenDto);
      expect(result).toEqual(Boolean);
    });
  });

  describe('setPassword', () => {
    it('should call authService.setPassword and return the result', async () => {
      const result = await authController.setPassword(setPasswordDto);

      expect(authService.setPassword).toHaveBeenCalledWith(setPasswordDto);
      expect(result).toEqual(null);
    });
  });

  describe('refresh', () => {
    it('should call authService.refreshTokens and return the result', async () => {
      const result = await authController.refreshTokens(user);
      expect(authService.refreshTokens).toHaveBeenCalledWith(
        user.id,
        user.refreshToken,
      );
      expect(result).toEqual(authTokensDto);
    });
  });
});
