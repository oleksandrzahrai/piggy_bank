import {
  CanActivate,
  ExecutionContext,
  Injectable,
  Inject,
  UnauthorizedException,
  forwardRef
} from '@nestjs/common';
import { Request } from 'express';
import { JwtPayload } from './interfaces/jwt-payload.interface';
import { AuthService } from './auth.service';
import { UserService } from '../user/user.service';
import { User } from '../user/entities/user.entity';
import { AppRequest } from '../shared/interfaces/app-request.interface';

@Injectable()
export class AuthGuard implements CanActivate {
  constructor(
     @Inject(forwardRef(() => AuthService))
  private readonly authService: AuthService,

  @Inject(forwardRef(() => UserService))
  private readonly userService: UserService,
  ) {}
  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request: AppRequest = context.switchToHttp().getRequest();

    // Get access token
    const accessToken: string = this.extractTokenFromRequest(request);
    if (!accessToken) {
      throw new UnauthorizedException('You are not logged in');
    }

    // Validate access token
    const jwtPayload: JwtPayload = await this.authService.verifyJwt(
      accessToken,
      'ACCESS_TOKEN_PUBLIC_KEY',
    );

    if (!jwtPayload) {
      throw new UnauthorizedException(
        `Invalid access token or user doesn't exist`,
      );
    }

    // Check if user exist
    // const user: User = await this.userService.findOne(parseInt(jwtPayload.sub));
    const user: User = await this.userService.findOne(jwtPayload.sub); //TODO deleted parseInt

    if (!user) {
      console.log('requser ---!user-', request.user);
      throw new UnauthorizedException(`User with that token no longer exist`);
    }

    // Assign the payload to the request object to be able
    // to access it in our route handlers
    request.user = user;
    return true;
  }

  private extractTokenFromRequest(request: Request): string | undefined {
    let accessToken: string | undefined;

    const authHeader = request.headers.authorization;

    if (authHeader?.startsWith('Bearer ')) {
      accessToken = authHeader.split(' ')[1];
    } else {
      accessToken =
        request.signedCookies?.access_token || request.cookies?.access_token;
    }

    return accessToken;
  }
}
