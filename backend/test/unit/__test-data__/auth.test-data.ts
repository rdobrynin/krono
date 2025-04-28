import type { AuthTokensDto } from '../../../src/modules/auth/dto/auth-tokens.dto';
import type { ForgotPasswordDto } from '../../../src/modules/auth/dto/forgot-password.dto';
import type { SetPasswordDto } from '../../../src/modules/auth/dto/set-password.dto';
import type { TransactionGoogleUserInfoDto } from '../../../src/modules/auth/dto/transaction-google-user-info.dto';
import type { VerifyTokenDto } from '../../../src/modules/auth/dto/verify-token.dto';
import type { MailPayloadDto } from '../../../src/modules/mail/dto/mail.payload.dto';
import { MailTemplateEnum } from '../../../src/modules/mail/enums/mail-template.enum';
import type { TokenUserDto } from '../../../src/modules/user/dto/token-user.dto';
import { user } from './users.test-data';

export const hash = 'mockedHash';
export const token = 'mockedToken';
export const setPasswordDto: SetPasswordDto = {
  email: 'test@mail.com',
  password: 'password123',
  token: '229dd1dc-b9c4-46bd-9fed-8d604f4577c6',
};

export const forgotPasswordDto: ForgotPasswordDto = {
  email: 'test@mail.com',
};

export const verifyTokenDto: VerifyTokenDto = {
  email: 'test@mail.com',
  token: '229dd1dc-b9c4-46bd-9fed-8d604f4577c6',
};

export const authTokensDto: AuthTokensDto = {
  accessToken: 'mockedAccessToken',
  refreshToken: 'mockedRefreshToken',
};

export const tokenUserDto: TokenUserDto = {
  id: 'userId',
  email: 'test@mail.com',
  firstName: 'Tony',
  lastName: 'Stark',
  accessToken: 'mockedAccessToken',
  refreshToken: 'mockedRefreshToken',
};

export const mailPayloadDto: MailPayloadDto = {
  email: user.email,
  template: MailTemplateEnum.WELCOME,
  name: user.lastName,
};

export const transactionGoogleUserInfoDto: TransactionGoogleUserInfoDto = {
  id: user.id,
  email: 'test@mail.com',
  picture: 'url',
  lastName: user.lastName,
  firstName: 'firstName',
  verifiedEmail: true,
};

export const googleTokenUseSignInDto = {
  ...user,
  email: transactionGoogleUserInfoDto.email,
  firstName: transactionGoogleUserInfoDto.firstName,
  lastName: transactionGoogleUserInfoDto.lastName,
  accessToken: token,
  refreshToken: token,
  isVerified: true,
};

export const googleTokenUserSignUpDto: TokenUserDto = {
  email: transactionGoogleUserInfoDto.email,
  firstName: transactionGoogleUserInfoDto.firstName,
  lastName: transactionGoogleUserInfoDto.lastName,
  accessToken: token,
  refreshToken: token,
  id: user.id,
};
