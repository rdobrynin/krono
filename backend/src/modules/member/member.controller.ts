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
import {
  ApiBearerAuth,
  ApiNoContentResponse,
  ApiOkResponse,
  ApiTags,
} from '@nestjs/swagger';

import { ApiPaginatedResponse } from '../../../common/decorators/api-paginated-response.decorator';
import { UUIDParam } from '../../../common/decorators/http.decorators';
import { PageDto } from '../../../common/dto/page.dto';
import { MemberRoles } from '../auth/decorstors/member-roles.decorator';
import { MemberRoleGuard } from '../auth/guards/member-role.guard';
import { GetSelf } from '../user/decorators/get-self.decorator';
import { User } from '../user/user.entity';
import { AddMemberDto } from './dto/add-member.dto';
import { MemberDto } from './dto/member.dto';
import { MemberPageOptionDto } from './dto/member-page-option.dto';
import { UpdateMemberDto } from './dto/update-member.dto';
import { RoleEnum } from './enums/role.enum';
import { MemberService } from './member.service';

@ApiTags('Members')
@Controller('members')
@UseGuards(AuthGuard('jwt'))
@ApiBearerAuth('access-token')
export class MemberController {
  constructor(private readonly memberService: MemberService) {}

  @MemberRoles(RoleEnum.ADMIN, RoleEnum.CO_WORKER)
  @ApiNoContentResponse({
    description: 'Add member',
  })
  @Post('/add')
  @UseGuards(AuthGuard('jwt'), MemberRoleGuard)
  add(
    @GetSelf() user: User,
    @Body() addMemberDto: AddMemberDto,
  ): Promise<void> {
    return this.memberService.add(user, addMemberDto);
  }

  @MemberRoles(RoleEnum.ADMIN)
  @HttpCode(HttpStatus.OK)
  @Delete('/:id')
  @UseGuards(AuthGuard('jwt'), MemberRoleGuard)
  remove(@GetSelf() user: User, @UUIDParam('id') id: string): Promise<void> {
    return this.memberService.remove(user, id);
  }

  @MemberRoles(RoleEnum.ADMIN, RoleEnum.CO_WORKER, RoleEnum.ACCOUNTANT)
  @UseGuards(AuthGuard('jwt'), MemberRoleGuard)
  @Get('/all')
  @ApiPaginatedResponse(MemberDto)
  @HttpCode(HttpStatus.OK)
  getAll(
    @GetSelf() user: User,
    @Query() memberPageOptionDto: MemberPageOptionDto,
  ): Promise<PageDto<MemberDto>> {
    return this.memberService.getAll(user, memberPageOptionDto);
  }

  @MemberRoles(RoleEnum.ADMIN, RoleEnum.CO_WORKER, RoleEnum.ACCOUNTANT)
  @UseGuards(AuthGuard('jwt'), MemberRoleGuard)
  @ApiOkResponse({
    type: MemberDto,
    description: 'member get by ID',
  })
  @Get(':id')
  getOne(
    @GetSelf() user: User,
    @UUIDParam('id') id: string,
  ): Promise<MemberDto> {
    return this.memberService.getOne(user, id);
  }

  @MemberRoles(RoleEnum.ADMIN, RoleEnum.CO_WORKER)
  @ApiNoContentResponse({
    description: 'member update',
  })
  @Put('/update')
  @UseGuards(AuthGuard('jwt'), MemberRoleGuard)
  update(
    @GetSelf() user: User,
    @Body() updateMemberDto: UpdateMemberDto,
  ): Promise<void> {
    return this.memberService.update(user, updateMemberDto);
  }
}
