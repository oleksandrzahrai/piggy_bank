import {
  Controller,
  Get,
  Logger,
  Query,
  Res,
  UnauthorizedException,
  ForbiddenException,
} from '@nestjs/common';
import type { Response } from 'express';
import { AuthService } from './auth.service';
import { ApiTags } from '@nestjs/swagger';
import { ConfigService } from '@nestjs/config';
import { OauthGoogleDto } from './dto/oauth-google.dto';
import { UserService } from '../user/user.service';
import { LoginIdp } from '../user/enums/login-idp.enum';

@ApiTags('Auth')
@Controller('/')
export class AuthController {
  private readonly logger = new Logger(AuthController.name);

  constructor(
    private readonly configService: ConfigService,
    private readonly authService: AuthService,
    private readonly userService: UserService,
  ) {}

  @Get('/api/sessions/oauth/google')
  async oauthGoogle(
    @Query() query: OauthGoogleDto,
    @Res({ passthrough: true }) res: Response,
  ): Promise<void> {
    try {
      // Get the code from the query
      const code = query.code as string;
      const pathUrl = (query.state as string) || '/';

      if (!code) {
        throw new UnauthorizedException('Authorization code not provided!');
      }

      // Use the code to get the id and access tokens
      const { id_token, access_token } =
        await this.authService.getGoogleOauthToken(code);

      // Use the token to get the User
      const { given_name, family_name, verified_email, email } =
        await this.authService.getGoogleUser(id_token, access_token);

      // Check if user is verified
      if (!verified_email) {
        throw new ForbiddenException('Google account not verified');
      }

      // Update user if user already exist or create new user
      const user = await this.userService.createOrUpdate({
        email,
        givenName: given_name,
        familyName: family_name,
        verifiedEmail: verified_email,
        idp: LoginIdp.Google,
      });

      if (!user) {
        return res.redirect(
          `${this.configService.get<string>('UI_ORIGIN')}/oauth/error`,
        );
      }

      // Create access and refresh token
      const issuer = this.configService.get<string>('SERVER_ORIGIN');
      const audience = this.configService.get<string>('UI_ORIGIN');

      if (!issuer || !audience) {
        throw new Error('Missing SERVER_ORIGIN or UI_ORIGIN in env');
      }

      const { accessToken, refreshToken } = await this.authService.signToken({
        iss: issuer,
        sub: user.email,
        aud: audience,
      });

      // Send cookie
      res.cookie(
        'access_token',
        accessToken,
        this.authService.getAccessTokenCookieOptions(),
      );
      res.cookie(
        'refresh_token',
        refreshToken,
        this.authService.getRefreshTokenCookieOptions(),
      );
      res.cookie('logged_in', true, {
        ...this.authService.getAccessTokenCookieOptions(),
        httpOnly: false,
        signed: false,
      });
      return res.redirect(
        `${this.configService.get<string>('UI_ORIGIN')}${pathUrl}`,
      );
    } catch (error: unknown) {
      this.logger.error(
        `Failed to authorize google user. Exception: ${
          (error as Error)?.message
        }`,
      );
      return res.redirect(
        `${this.configService.get<string>('UI_ORIGIN')}/oauth/error`,
      );
    }
  }
  @Get('/api/logout')
  logout(@Res({ passthrough: true }) res: Response): void {
    try {
      // Send cookie
      res.clearCookie('access_token');
      res.clearCookie('refresh_token');
      res.clearCookie('logged_in');
      return res.redirect(`${this.configService.get<string>('UI_ORIGIN')}`);
    } catch (error) {
      this.logger.error(
        `Failed to logout. Exception: ${(error as Error)?.message}`,
      );
      return res.redirect(
        `${this.configService.get<string>('UI_ORIGIN')}/oauth/error`,
      );
    }
  }
}
