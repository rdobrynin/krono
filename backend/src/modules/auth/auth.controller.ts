import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Post,
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiOkResponse, ApiTags } from '@nestjs/swagger';

import { GetSelf } from '../user/decorators/get-self.decorator';
import { CreateUserDto } from '../user/dto/create-user.dto';
import { SignInUserDto } from '../user/dto/signin-user.dto';
import { TokenUserDto } from '../user/dto/token-user.dto';
import { UserDto } from '../user/dto/user.dto';
import { User } from '../user/user.entity';
import { AuthService } from './auth.service';
import { AuthTokensDto } from './dto/auth-tokens.dto';
import { ForgotPasswordDto } from './dto/forgot-password.dto';
import { GoogleAuthTokenDto } from './dto/google-auth-token.dto';
import { SetPasswordDto } from './dto/set-password.dto';
import { VerifyTokenDto } from './dto/verify-token.dto';
import { AccessTokenGuard } from './guards/accessToken.guard';
import { RefreshTokenGuard } from './guards/refreshToken.guard';
import { Serialize } from '../../../common/interseptors/serialize.interceptor';

@ApiTags('Auth')
@Controller('auth')
export class AuthController {
  constructor(private authService: AuthService) {}

  @Post('/signup')
  @Serialize(TokenUserDto)
  @HttpCode(HttpStatus.CREATED)
  @Serialize(TokenUserDto)
  signUp(@Body() createUserDto: CreateUserDto): Promise<TokenUserDto> {
    return this.authService.signUp(createUserDto);
  }

  @Post('/signin')
  @HttpCode(HttpStatus.OK)
  @Serialize(TokenUserDto)
  signIn(@Body() signInUserDto: SignInUserDto): Promise<TokenUserDto> {
    return this.authService.signIn(signInUserDto);
  }

  @Post('google')
  @HttpCode(HttpStatus.OK)
  @Serialize(TokenUserDto)
  @ApiOkResponse({
    type: UserDto,
    description: 'Google OAuth',
  })
  async googleOAuth(
    @Body() googleAuthTokenDto: GoogleAuthTokenDto,
  ): Promise<TokenUserDto> {
    return this.authService.googleOAuth(googleAuthTokenDto);
  }

  @Post('/forgot_password')
  @HttpCode(HttpStatus.OK)
  forgotPassword(@Body() forgotPasswordDto: ForgotPasswordDto): Promise<void> {
    return this.authService.forgotPassword(forgotPasswordDto);
  }

  @Post('/verify_token')
  @ApiOkResponse({
    type: Boolean,
    description: 'verify email token',
  })
  @HttpCode(HttpStatus.OK)
  verifyToken(@Body() verifyTokenDto: VerifyTokenDto): Promise<boolean> {
    return this.authService.verifyToken(verifyTokenDto);
  }

  @Post('/set_password')
  @HttpCode(HttpStatus.CREATED)
  setPassword(@Body() setPasswordDto: SetPasswordDto): Promise<void> {
    return this.authService.setPassword(setPasswordDto);
  }

  @UseGuards(RefreshTokenGuard)
  @Get('refresh')
  @ApiOkResponse({
    type: AuthTokensDto,
    description: 'getting Access and Refresh JWT tokens',
  })
  refreshTokens(@GetSelf() user: User): Promise<AuthTokensDto> {
    const userId = user.id;
    const refreshToken = user.refreshToken;

    return this.authService.refreshTokens(userId, refreshToken);
  }

  @HttpCode(HttpStatus.OK)
  @Post('/verify_email')
  @Serialize(TokenUserDto)
  verifyEmail(@Body() verifyTokenDto: VerifyTokenDto): Promise<TokenUserDto> {
    return this.authService.verifyEmail(verifyTokenDto);
  }

  @ApiBearerAuth('access-token')
  @UseGuards(AccessTokenGuard)
  @HttpCode(HttpStatus.OK)
  @Get('logout')
  logout(@GetSelf() user: User): Promise<void> {
    return this.authService.logout(user.id);
  }
}
