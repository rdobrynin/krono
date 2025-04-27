import { HttpService } from '@nestjs/axios';
import { CACHE_MANAGER } from '@nestjs/cache-manager';
import { Inject, Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcryptjs';
import { Cache } from 'cache-manager';
import { plainToInstance } from 'class-transformer';
import { v4 as uuidv4 } from 'uuid';

import { MailPayloadDto } from '../mail/dto/mail.payload.dto';
import { MailTemplateEnum } from '../mail/enums/mail-template.enum';
import { MailService } from '../mail/mail.service';
import { CreateUserDto } from '../user/dto/create-user.dto';
import { SignInUserDto } from '../user/dto/signin-user.dto';
import { TokenUserDto } from '../user/dto/token-user.dto';
import { IncorrectEmailPasswordException } from '../user/exceptions/incorrect-email-password.exception';
import { UserNotFoundException } from '../user/exceptions/user-not-found-exception';
import { UserSuspendedException } from '../user/exceptions/user-suspended-exception';
import { User } from '../user/user.entity';
import { UserService } from '../user/user.service';
import { AuthTokensDto } from './dto/auth-tokens.dto';
import { ForgotPasswordDto } from './dto/forgot-password.dto';
import { GoogleAuthTokenDto } from './dto/google-auth-token.dto';
import { SetPasswordDto } from './dto/set-password.dto';
import { TransactionGoogleUserInfoDto } from './dto/transaction-google-user-info.dto';
import { VerifyTokenDto } from './dto/verify-token.dto';
import { GoogleAuthErrorException } from './exceptions/google-auth-error-exception';
import { InvalidTokenException } from './exceptions/invalid-token-exception';

@Injectable()
export class AuthService {
  constructor(
    private userService: UserService,
    private jwtService: JwtService,
    private mailService: MailService,
    private configService: ConfigService,
    private readonly httpService: HttpService,
    @Inject(CACHE_MANAGER) private cacheManager: Cache,
  ) {}

  async getTokens(id: string): Promise<AuthTokensDto> {
    const [accessToken, refreshToken] = await Promise.all([
      this.jwtService.sign(
        {
          id,
        },
        {
          secret: this.configService.get<string>('JWT_SECRET'),
          expiresIn: this.configService.get<string>('JWT_SESSION_TIME'),
        },
      ),
      this.jwtService.sign(
        {
          id,
        },
        {
          secret: this.configService.get<string>('JWT_REFRESH_SECRET'),
          expiresIn: this.configService.get<string>('JWT_REFRESH_SESSION_TIME'),
        },
      ),
    ]);

    return {
      accessToken,
      refreshToken,
    };
  }

  async signUp(createUser: CreateUserDto): Promise<TokenUserDto> {
    const user: User = await this.userService.create(createUser);
    const tokens: AuthTokensDto = await this.getTokens(user.id);
    const token = uuidv4();
    await this.cacheManager.set(createUser.email, token);

    const mailPayloadDto: MailPayloadDto = {
      email: user.email,
      template: MailTemplateEnum.WELCOME,
      name: user.firstName ? user.firstName : user.lastName,
      url: `${this.configService.get('FRONTEND_BASE_URL')}/verify_email?email=${
        user.email
      }&token=${token}`,
    };
    await this.mailService.sendToQueueEmail(mailPayloadDto);

    await this.updateRefreshToken(user.id, tokens.refreshToken);

    return plainToInstance(TokenUserDto, {
      ...user,
      accessToken: null,
      refreshToken: null,
    });
  }

  async signIn({ email, password }: SignInUserDto): Promise<TokenUserDto> {
    const user = await this.userService.findOne({ email });

    if (!user || !user.isVerified) {
      throw new UserNotFoundException();
    }

    if (user.isSuspended) {
      throw new UserSuspendedException();
    }

    const isPasswordValid = await bcrypt.compare(password, user.passwordHash);

    if (isPasswordValid) {
      const tokens: AuthTokensDto = await this.getTokens(user.id);
      await this.updateRefreshToken(user.id, tokens.refreshToken);

      return plainToInstance(TokenUserDto, {
        ...user,
        accessToken: tokens.accessToken,
        refreshToken: tokens.refreshToken,
      });
    }

    throw new IncorrectEmailPasswordException();
  }

  async logout(userId: string): Promise<void> {
    await this.userService.update(userId, { refreshToken: null });
  }

  async googleOAuth(
    googleAuthTokenDto: GoogleAuthTokenDto,
  ): Promise<TokenUserDto> {
    const transactionGoogleUserInfoDto: TransactionGoogleUserInfoDto =
      plainToInstance(
        TransactionGoogleUserInfoDto,
        await this.transactionGoogleUserInfo(googleAuthTokenDto.token),
      );

    if (
      !transactionGoogleUserInfoDto.id ||
      !transactionGoogleUserInfoDto.email
    ) {
      throw new GoogleAuthErrorException();
    }

    const user: User = await this.userService.findOne({
      email: transactionGoogleUserInfoDto.email,
    });

    if (!user) {
      const password = transactionGoogleUserInfoDto.id;

      const newUser: User = await this.userService.create({
        email: transactionGoogleUserInfoDto.email,
        password,
        lastName: transactionGoogleUserInfoDto.lastName,
        firstName: transactionGoogleUserInfoDto.firstName,
        avatarUrl: transactionGoogleUserInfoDto.picture,
        isVerified: true,
      });

      const mailPayloadDto: MailPayloadDto = {
        email: newUser.email,
        template: MailTemplateEnum.WELCOME,
        name: `${newUser.firstName} ${transactionGoogleUserInfoDto.lastName}`,
        isVerified: true,
      };
      await this.mailService.sendToQueueEmail(mailPayloadDto);

      const tokens: AuthTokensDto = await this.getTokens(newUser.id);

      await this.updateRefreshToken(newUser.id, tokens.refreshToken);

      return plainToInstance(TokenUserDto, {
        id: newUser.id,
        email: newUser.email,
        firstName: newUser.firstName,
        lastName: newUser.lastName,
        accessToken: tokens.accessToken,
        refreshToken: tokens.refreshToken,
      });
    }

    if (!user.firstName || !user.avatarUrl) {
      await this.userService.update(user.id, {
        firstName: transactionGoogleUserInfoDto.firstName,
        avatarUrl: transactionGoogleUserInfoDto.picture,
      });
    }

    const tokens: AuthTokensDto = await this.getTokens(user.id);

    await this.updateRefreshToken(user.id, tokens.refreshToken);

    return plainToInstance(TokenUserDto, {
      ...user,
      accessToken: tokens.accessToken,
      refreshToken: tokens.refreshToken,
    });
  }

  async forgotPassword(forgotPasswordDto: ForgotPasswordDto): Promise<void> {
    const user: User = await this.userService.findOne({
      email: forgotPasswordDto.email,
    });

    if (!user) {
      throw new UserNotFoundException();
    }

    const token = uuidv4();
    await this.cacheManager.set(forgotPasswordDto.email, token);

    const mailPayloadDto: MailPayloadDto = {
      email: user.email,
      template: MailTemplateEnum.FORGOT_PASSWORD,
      name: user.firstName ? user.firstName : user.lastName,
      url: `${this.configService.get(
        'FRONTEND_BASE_URL',
      )}/forgot_password?email=${user.email}&token=${token}`,
    };
    await this.mailService.sendToQueueEmail(mailPayloadDto);
  }

  async verifyToken(verifyTokenDto: VerifyTokenDto): Promise<boolean> {
    const token = await this.cacheManager.get(verifyTokenDto.email);

    return token === verifyTokenDto.token;
  }

  async setPassword(setPasswordDto: SetPasswordDto): Promise<void> {
    const user: User = await this.userService.findOne({
      email: setPasswordDto.email,
    });
    const token = await this.cacheManager.get(setPasswordDto.email);

    if (token !== setPasswordDto.token) {
      throw new InvalidTokenException();
    }

    if (!user.isVerified) {
      user.isVerified = !user.isVerified;
    }

    await this.userService.changePassword(user, setPasswordDto.password);

    await this.cacheManager.del(setPasswordDto.email);
  }

  async updateRefreshToken(
    userId: string,
    refreshToken: string,
  ): Promise<void> {
    const hashedRefreshToken = await this.userService.getHash(refreshToken);
    await this.userService.update(userId, {
      refreshToken: hashedRefreshToken,
    });
  }

  async refreshTokens(
    userId: string,
    refreshToken: string,
  ): Promise<AuthTokensDto> {
    const user: User = await this.userService.findOne({ id: userId });

    if (!user || !user.refreshToken) {
      throw new InvalidTokenException();
    }

    const isRefreshTokenMatch = await bcrypt.compare(
      refreshToken,
      user.refreshToken,
    );

    if (!isRefreshTokenMatch) {
      throw new InvalidTokenException();
    }

    const tokens = await this.getTokens(user.id);
    await this.updateRefreshToken(user.id, tokens.refreshToken);

    return tokens;
  }

  async verifyEmail(verifyTokenDto: VerifyTokenDto): Promise<TokenUserDto> {
    const user: User = await this.userService.findOne({
      email: verifyTokenDto.email,
    });

    if (!user) {
      throw new UserNotFoundException();
    }

    const token = await this.cacheManager.get(verifyTokenDto.email);

    if (token !== verifyTokenDto.token) {
      throw new InvalidTokenException();
    }

    await Promise.all([
      this.cacheManager.del(verifyTokenDto.email),
      this.userService.verifyUser(user),
    ]);

    const tokens: AuthTokensDto = await this.getTokens(user.id);
    await this.updateRefreshToken(user.id, tokens.refreshToken);

    return plainToInstance(TokenUserDto, {
      ...user,
      accessToken: tokens.accessToken,
      refreshToken: tokens.refreshToken,
    });
  }

  async transactionGoogleUserInfo(
    token: string,
  ): Promise<TransactionGoogleUserInfoDto> {
    return this.httpService.axiosRef
      .get(
        `${this.configService.get<string>('GOOGLE_AUTH_GATEWAY_URL')}?alt=json`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      )
      .then((res) => res.data)
      .catch((error) => {
        throw new Error(
          `${error?.message} : ${JSON.stringify(error?.response?.data)}`,
        );
      });
  }
}
