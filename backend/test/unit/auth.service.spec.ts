import { JwtModule, JwtService } from '@nestjs/jwt';
import { Test, TestingModule } from '@nestjs/testing';
import * as bcrypt from 'bcryptjs';
import * as uuid from 'uuid';
import {
  createUserDto,
  hash,
  token,
  user,
} from './__test-data__/users.test-data';

import { AuthService } from '../../src/modules/auth/auth.service';
import { UserService } from '../../src/modules/user/user.service';
import { MailService } from '../../src/modules/mail/mail.service';
import { ConfigService } from '@nestjs/config';
import * as process from 'process';
import { plainToInstance } from 'class-transformer';
import { TokenUserDto } from '../../src/modules/user/dto/token-user.dto';
import { IncorrectEmailPasswordException } from '../../src/modules/user/exceptions/incorrect-email-password.exception';
import {
  forgotPasswordDto,
  googleTokenUserSignUpDto,
  googleTokenUseSignInDto,
  setPasswordDto,
  transactionGoogleUserInfoDto,
  verifyTokenDto,
} from './__test-data__/auth.test-data';
import { SetPasswordDto } from '../../src/modules/auth/dto/set-password.dto';
import { InvalidTokenException } from '../../src/modules/auth/exceptions/invalid-token-exception';
import { HttpService } from '@nestjs/axios';
import { UserNotFoundException } from '../../src/modules/user/exceptions/user-not-found-exception';
import { UserSuspendedException } from '../../src/modules/user/exceptions/user-suspended-exception';
import { GoogleAuthErrorException } from '../../src/modules/auth/exceptions/google-auth-error-exception';
import { mailPayloadDto } from './__test-data__/auth.test-data';
import * as dotenv from 'dotenv';
import { MailTemplateEnum } from '../../src/modules/mail/enums/mail-template.enum';

dotenv.config({ path: '.env' });

jest.mock('bcrypt');
jest.mock('uuid');

describe('AuthService', () => {
  let authService: AuthService;

  const mockUserService: Partial<UserService> = {
    create: jest.fn().mockReturnValue(createUserDto),
    findOne: jest.fn().mockResolvedValue(user),
    update: jest.fn().mockResolvedValue(null),
    changePassword: jest.fn().mockResolvedValue(user),
    getHash: jest.fn().mockResolvedValue(hash),
    verifyUser: jest.fn().mockReturnThis(),
  };

  const mockMailService: Partial<MailService> = {
    sendToQueueEmail: jest.fn(),
  };

  const mockHttpService: Partial<HttpService> = {
    get: jest.fn(),
  };

  const mockCacheManager = {
    set: jest.fn(),
    del: jest.fn(),
    get: jest.fn().mockResolvedValue(setPasswordDto.token),
  };

  const mockJwtService: Partial<JwtService> = {
    sign: jest.fn().mockReturnValue(token),
    decode: jest.fn().mockReturnValue({
      payload: { id: user.id, exp: Date.now() / 1000 + 300 },
    }),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      imports: [
        JwtModule.register({
          secret: process.env.JWT_SECRET,
          signOptions: { expiresIn: process.env.JWT_SESSION_TIME },
        }),
      ],
      providers: [
        AuthService,
        UserService,
        ConfigService,
        HttpService,
        { provide: 'CACHE_MANAGER', useValue: mockCacheManager },
        { provide: 'BullQueue_MAIL_SEND', useValue: {} },
        { provide: UserService, useValue: mockUserService },
        { provide: JwtService, useValue: mockJwtService },
        { provide: MailService, useValue: mockMailService },
        { provide: HttpService, useValue: mockHttpService },
      ],
    }).compile();

    authService = module.get<AuthService>(AuthService);
  });

  describe('forgotPassword', () => {
    it('forgotPassword for specific user', async () => {
      jest.spyOn(mockUserService, 'findOne').mockResolvedValue(user);
      user.isVerified = true;
      // @ts-expect-error ignore
      jest.spyOn(uuid, 'v4').mockReturnValue(token);
      await authService.forgotPassword({ email: user.email });
      expect(mockUserService.findOne).toHaveBeenCalledWith({
        email: forgotPasswordDto.email,
      });
      mailPayloadDto.url = `${process.env.FRONTEND_BASE_URL}/forgot_password?email=${user.email}&token=${token}`;
      mailPayloadDto.template = MailTemplateEnum.FORGOT_PASSWORD;
      expect(mockMailService.sendToQueueEmail).toHaveBeenCalledWith(
        mailPayloadDto,
      );
    });
    it('should throw UserNotFoundException if user not exists', async () => {
      jest.spyOn(mockUserService, 'findOne').mockResolvedValue(undefined);
      await expect(
        authService.forgotPassword({ email: user.email }),
      ).rejects.toThrow(UserNotFoundException);
    });
  });

  describe('getTokens', () => {
    it('should return a access token and refresh token', () => {
      const result = authService.getTokens(user.id);
      expect(mockJwtService.sign).toHaveBeenCalledWith(
        { id: 'userId' },
        {
          expiresIn: process.env.JWT_SESSION_TIME,
          secret: process.env.JWT_SECRET,
        },
      );
      expect(result).toEqual(Promise.resolve({}));
    });
  });

  describe('signUp', () => {
    it('should create a new user and return the user object with access and refresh tokens', async () => {
      const result = await authService.signUp(createUserDto);

      expect(mockUserService.create).toHaveBeenCalledWith(createUserDto);
      await authService.updateRefreshToken('uuid', token);
      const user: TokenUserDto = plainToInstance(TokenUserDto, {
        ...createUserDto,
        accessToken: null,
        refreshToken: null,
      });
      expect(result).toEqual(user);
    });
  });

  describe('Get refresh tokens', () => {
    it('should throw InvalidTokenException if request token not valid', async () => {
      user.refreshToken = token;
      jest.spyOn(mockUserService, 'findOne').mockResolvedValue(user);
      await expect(authService.refreshTokens('uuid', token)).rejects.toThrow(
        InvalidTokenException,
      );
    });
    it('should get tokens', async () => {
      user.refreshToken = token;
      jest.spyOn(mockUserService, 'findOne').mockResolvedValue(user);
      jest.spyOn(bcrypt, 'compare').mockReturnThis();
      const result = await authService.refreshTokens('uuid', token);

      expect(result).toEqual({
        accessToken: token,
        refreshToken: token,
      });
    });

    it('should throw InvalidTokenException if user not valid', async () => {
      user.refreshToken = token;
      jest.spyOn(mockUserService, 'findOne').mockResolvedValue(undefined);
      await expect(authService.refreshTokens('uuid', token)).rejects.toThrow(
        InvalidTokenException,
      );
    });
  });

  describe('verifyEmail', () => {
    it('Should verify email for specific user', async () => {
      jest.spyOn(mockUserService, 'findOne').mockResolvedValue(user);
      const result = await authService.verifyEmail({
        email: verifyTokenDto.email,
        token: verifyTokenDto.token,
      });
      const tokenUserDto: TokenUserDto = plainToInstance(TokenUserDto, {
        ...user,
        accessToken: token,
        refreshToken: token,
      });
      expect(result).toEqual(tokenUserDto);
    });

    it('Should throw UserNotFoundException if user not found', async () => {
      jest.spyOn(mockUserService, 'findOne').mockResolvedValue(undefined);
      await expect(
        authService.verifyEmail({
          email: verifyTokenDto.email,
          token: verifyTokenDto.token,
        }),
      ).rejects.toThrow(UserNotFoundException);
    });
  });

  describe('verifyToken', () => {
    it('Should verify token for specific user', async () => {
      jest.spyOn(mockUserService, 'findOne').mockResolvedValue(user);
      // @ts-expect-error ignore
      jest.spyOn(uuid, 'v4').mockReturnValue(token);
      const result = await authService.verifyToken({
        email: user.email,
        token: setPasswordDto.token,
      });
      expect(result).toBeTruthy();
    });

    it('Should NOT verify token for specific user', async () => {
      jest.spyOn(mockUserService, 'findOne').mockResolvedValue(user);
      // @ts-expect-error ignore
      jest.spyOn(uuid, 'v4').mockReturnValue(token);
      const result = await authService.verifyToken({
        email: user.email,
        token: token,
      });
      expect(result).toBeFalsy();
    });
  });

  describe('googleOAuth SignIn', () => {
    it('googleOAuth authorize', async () => {
      AuthService.prototype.transactionGoogleUserInfo = jest
        .fn()
        .mockResolvedValue(transactionGoogleUserInfoDto);
      user.firstName = transactionGoogleUserInfoDto.firstName;
      jest.spyOn(mockUserService, 'findOne').mockResolvedValue(user);
      const result = await authService.googleOAuth({ token: token });

      expect(result).toEqual(googleTokenUseSignInDto);
    });

    it('googleOAuth SignUp', async () => {
      AuthService.prototype.transactionGoogleUserInfo = jest
        .fn()
        .mockResolvedValue(transactionGoogleUserInfoDto);
      user.refreshToken = token;
      jest.spyOn(mockUserService, 'findOne').mockResolvedValue(undefined);
      jest.spyOn(mockUserService, 'create').mockResolvedValue(user);
      const result = await authService.googleOAuth({ token: token });

      expect(result).toEqual(googleTokenUserSignUpDto);
    });

    it('should throw GoogleAuthErrorException if user not exists in google OAuth', async () => {
      transactionGoogleUserInfoDto.email = undefined;
      AuthService.prototype.transactionGoogleUserInfo = jest
        .fn()
        .mockResolvedValue(transactionGoogleUserInfoDto);
      user.refreshToken = token;
      jest.spyOn(mockUserService, 'findOne').mockResolvedValue(undefined);
      await expect(authService.googleOAuth({ token: token })).rejects.toThrow(
        GoogleAuthErrorException,
      );
    });
  });

  describe('updateRefreshToken', () => {
    it('should hash refresh token', async () => {
      jest.spyOn(mockUserService, 'getHash').mockResolvedValue(hash);
      await authService.updateRefreshToken('uuid', token);
      expect(mockUserService.getHash).toHaveBeenCalledWith(token);
      expect(mockUserService.update).toHaveBeenCalledWith('uuid', {
        refreshToken: hash,
      });
    });
  });

  describe('signIn', () => {
    it('should return the user object with access token if credentials are valid', async () => {
      jest.spyOn(mockUserService, 'findOne').mockResolvedValue(user);
      const compareMock = jest
        .spyOn(bcrypt, 'compare')
        .mockImplementation(() => Promise.resolve(true));

      const result = await authService.signIn(createUserDto);

      expect(mockUserService.findOne).toHaveBeenCalledWith({
        email: createUserDto.email,
      });
      expect(compareMock).toHaveBeenCalledWith(
        createUserDto.password,
        user.passwordHash,
      );
      expect(mockJwtService.sign).toHaveBeenCalledWith(
        { id: 'userId' },
        {
          expiresIn: process.env.JWT_SESSION_TIME,
          secret: process.env.JWT_SECRET,
        },
      );
      expect(result).toEqual({
        ...user,
        accessToken: token,
        refreshToken: token,
      });
    });

    it('should throw UserNotFoundException if user not exists', async () => {
      user.refreshToken = token;
      jest.spyOn(mockUserService, 'findOne').mockResolvedValue(undefined);
      await expect(authService.signIn(createUserDto)).rejects.toThrow(
        UserNotFoundException,
      );
    });

    it('should throw UserNotFoundException if user not verified', async () => {
      user.isVerified = false;
      jest.spyOn(mockUserService, 'findOne').mockResolvedValue(user);
      await expect(authService.signIn(createUserDto)).rejects.toThrow(
        UserNotFoundException,
      );
    });

    it('should throw IncorrectEmailPasswordException when credentials are invalid', async () => {
      user.isVerified = true;
      jest.spyOn(mockUserService, 'findOne').mockResolvedValue(user);
      const compareMock = jest
        .spyOn(bcrypt, 'compare')
        .mockImplementation(() => Promise.resolve(false));

      await expect(authService.signIn(createUserDto)).rejects.toThrow(
        IncorrectEmailPasswordException,
      );

      expect(mockUserService.findOne).toHaveBeenCalledWith({
        email: createUserDto.email,
      });
      expect(compareMock).toHaveBeenCalledWith(
        createUserDto.password,
        user.passwordHash,
      );
    });

    it('should throw UserSuspendedException if user suspended', async () => {
      jest.spyOn(mockUserService, 'findOne').mockResolvedValue(user);
      user.isSuspended = true;
      await expect(authService.signIn(createUserDto)).rejects.toThrow(
        UserSuspendedException,
      );
    });
  });

  describe('logout', () => {
    it('should logout with remove refreshToken', async () => {
      jest.spyOn(mockUserService, 'update').mockResolvedValue(null);
      await authService.logout(user.id);
      expect(mockUserService.update).toHaveBeenCalledWith(user.id, {
        refreshToken: null,
      });
    });
  });

  describe('setPassword', () => {
    it('set password with void', async () => {
      jest.spyOn(mockUserService, 'findOne').mockResolvedValue(user);
      await authService.setPassword(setPasswordDto);
      expect(mockUserService.findOne).toHaveBeenCalledWith({
        email: forgotPasswordDto.email,
      });
      user.isVerified = true;
      expect(mockUserService.changePassword).toHaveBeenCalledWith(
        user,
        setPasswordDto.password,
      );
    });

    it('should throw InvalidWorkspaceIdException when token is invalid', async () => {
      const anotherToken: SetPasswordDto = {
        ...setPasswordDto,
        token: 'anotherToken',
      };
      await expect(authService.setPassword(anotherToken)).rejects.toThrow(
        InvalidTokenException,
      );
    });
  });
});
