import { Controller, Get, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { GetSelf } from '../user/decorators/get-self.decorator';
import { AuthGuard } from '@nestjs/passport';
import { ApiBearerAuth, ApiOkResponse, ApiTags } from '@nestjs/swagger';

@ApiBearerAuth('access-token')
@ApiTags('Users')
@Controller('users')
export class UserController {
  @UseGuards(AuthGuard('jwt'))
  @ApiOkResponse({
    description: 'Get Auth User',
  })
  @Get('self')
  getSelf() {
    return 'Protected route';
  }
}
