import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Post,
  Put,
  Query,
  UseGuards,
} from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { ApiBearerAuth, ApiOkResponse, ApiTags } from '@nestjs/swagger';

import { Roles } from '../auth/decorstors/roles.decorator';
import { RoleGuard } from '../auth/guards/role.guard';
import { GetSelf } from './decorators/get-self.decorator';
import { ChangePasswordDto } from './dto/change-password.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { UserDto } from './dto/user.dto';
import { UserEmailDto } from './dto/user-email.dto';
import { UserInviteDto } from './dto/user-invite.dto';
import { UserPageOptionDto } from './dto/user-page-option.dto';
import { RoleEnum } from './enums/role.enum';
import { User } from './user.entity';
import { UserService } from './user.service';
import { PageDto } from '../../../common/dto/page.dto';
import { UUIDParam } from '../../../common/decorators/http.decorators';
import { ApiPaginatedResponse } from '../../../common/decorators/api-paginated-response.decorator';

@ApiBearerAuth('access-token')
@ApiTags('Users')
@Controller('users')
export class UserController {
  constructor(private userService: UserService) {}

  @Get('/self')
  @UseGuards(AuthGuard('jwt'))
  @ApiOkResponse({
    type: UserDto,
    description: 'Get Auth User',
  })
  getSelf(@GetSelf() user: User): UserDto {
    return user.toDto();
  }

  @Put('/self')
  @UseGuards(AuthGuard('jwt'))
  @ApiOkResponse({
    type: UserDto,
    description: 'Update Auth User',
  })
  updateSelf(
    @Body() userUpdate: UpdateUserDto,
    @GetSelf() user: User,
  ): Promise<UserDto> {
    return this.userService.update(user.id, userUpdate);
  }

  @Roles(RoleEnum.SUPER_ADMIN)
  @UseGuards(AuthGuard('jwt'), RoleGuard)
  @Get('/all')
  @ApiPaginatedResponse(UserDto)
  @HttpCode(HttpStatus.OK)
  getAll(
    @Query() userPageOptionDto: UserPageOptionDto,
  ): Promise<PageDto<UserDto>> {
    return this.userService.getAll(userPageOptionDto);
  }

  @Roles(RoleEnum.SUPER_ADMIN)
  @UseGuards(AuthGuard('jwt'), RoleGuard)
  @ApiOkResponse({
    type: UserDto,
    description: 'get user by ID',
  })
  @Get('/:id')
  getOne(@UUIDParam('id') id: string): Promise<UserDto> {
    return this.userService.getOne(id);
  }

  @Put('/change_password')
  @UseGuards(AuthGuard('jwt'))
  @HttpCode(HttpStatus.OK)
  changePassword(
    @Body() changePasswordUserDto: ChangePasswordDto,
    @GetSelf() user: User,
  ): Promise<void> {
    return this.userService.changePassword(
      user,
      changePasswordUserDto.password,
    );
  }

  @Roles(RoleEnum.SUPER_ADMIN)
  @UseGuards(AuthGuard('jwt'), RoleGuard)
  @HttpCode(HttpStatus.OK)
  @Post('/invite')
  invite(@Body() userInviteDto: UserInviteDto): Promise<void> {
    return this.userService.invite(userInviteDto);
  }

  @Roles(RoleEnum.SUPER_ADMIN)
  @UseGuards(AuthGuard('jwt'), RoleGuard)
  @HttpCode(HttpStatus.OK)
  @Put('/toggle_suspend')
  toggleSuspend(@Body() userEmailDto: UserEmailDto): Promise<void> {
    return this.userService.toggleSuspend(userEmailDto);
  }

  @Roles(RoleEnum.SUPER_ADMIN)
  @HttpCode(HttpStatus.OK)
  @Delete(':id')
  remove(@UUIDParam('id') userId: string) {
    return this.userService.remove(userId);
  }
}
