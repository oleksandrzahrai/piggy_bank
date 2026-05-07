import {
  Controller,
  Get,
  // UseGuards,
  Request,
  InternalServerErrorException,
  HttpStatus,
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { UserService } from './user.service';
import { User } from './entities/user.entity';
import { AuthGuard } from '../auth/auth.guard';
import type { AppRequest } from '../shared/interfaces/app-request.interface';
import { AppResponse } from '../shared/interfaces/app-response.interface';

@ApiTags('User')
@ApiBearerAuth()
@Controller('users')
export class UserController {
  constructor(private readonly userService: UserService) {}

  @UseGuards(AuthGuard)
  @Get('/me')
  async me(@Request() req: AppRequest): Promise<AppResponse<{ user: User }>> {
    if (!req.user) {
      throw new InternalServerErrorException(
        (<AppRequest>req).user,
        'is undefined. Please make sure your controller method has an AuthGuard decorator',
      );
    }
    const user: User = await this.userService.findOne(req.user.email);
    return {
      statusCode: HttpStatus.OK,
      data: {
        user,
      },
    };
  }
}
