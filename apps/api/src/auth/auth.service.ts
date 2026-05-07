import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import axios from 'axios';
import * as qs from 'qs';
import * as jwt from 'jsonwebtoken';
import { GoogleOauthToken } from './interfaces/google-oauth-token.interface';
import { GoogleUserResult } from './interfaces/google-user-result.interface';
import { CookieOptions } from 'express';
import { JwtPayload } from './interfaces/jwt-payload.interface';

@Injectable()
export class AuthService {
  private readonly logger = new Logger(AuthService.name);

  constructor(private readonly configService: ConfigService) {}

  public async getGoogleOauthToken(code: string): Promise<GoogleOauthToken> {
    const url = 'https://oauth2.googleapis.com/token';

    const options: Record<string, string> = {
      code,
      client_id: this.configService.get<string>('GOOGLE_OAUTH_CLIENT_ID'),
      client_secret: this.configService.get<string>(
        'GOOGLE_OAUTH_CLIENT_SECRET',
      ),
      redirect_uri: this.configService.get<string>('GOOGLE_OAUTH_REDIRECT_URL'),
      grant_type: 'authorization_code',
    };

    try {
      const { data } = await axios.post<GoogleOauthToken>(
        url,
        qs.stringify(options),
        {
          headers: {
            'Content-Type': 'application/x-www-form-urlencoded',
          },
        },
      );

      return data;
    } catch (error: unknown) {
      this.logger.error('Failed to fetch google oauth token');

      let errorMessage: string;
      if (axios.isAxiosError(error)) {
        errorMessage = error.response?.data.error;
      } else {
        errorMessage = (error as Error)?.message;
      }

      throw new Error(errorMessage);
    }
  }

  public async getGoogleUser(
    idToken: string,
    accessToken: string,
  ): Promise<GoogleUserResult> {
    try {
      const url = 'https://www.googleapis.com/oauth2/v1/userinfo';
      const { data } = await axios.get<GoogleUserResult>(
        `${url}?alt=json&access_token=${accessToken}`,
        {
          headers: {
            Authorization: `Bearer ${idToken}`,
          },
        },
      );

      return data;
    } catch (error: unknown) {
      this.logger.error('Failed to fetch google user');

      let errorMessage: string;
      if (axios.isAxiosError(error)) {
        errorMessage = error.response?.data.error;
      } else {
        errorMessage = (error as Error)?.message;
      }

      throw new Error(errorMessage);
    }
  }

  public getAccessTokenCookieOptions(): CookieOptions {
    return {
      expires: new Date(
        Date.now() +
          this.configService.get<number>('ACCESS_TOKEN_EXPIRES_IN') * 60 * 1000,
      ),
      maxAge:
        this.configService.get<number>('ACCESS_TOKEN_EXPIRES_IN') * 60 * 1000,
      httpOnly: true,
      sameSite: 'lax',
      secure: this.configService.get<string>('NODE_ENV') === 'production',
      signed: true,
    };
  }

  public getRefreshTokenCookieOptions(): CookieOptions {
    return {
      expires: new Date(
        Date.now() +
          this.configService.get<number>('REFRESH_TOKEN_EXPIRES_IN') *
            60 *
            1000,
      ),
      maxAge:
        this.configService.get<number>('REFRESH_TOKEN_EXPIRES_IN') * 60 * 1000,
      httpOnly: true,
      sameSite: 'lax',
      secure: this.configService.get<string>('NODE_ENV') === 'production',
      signed: true,
    };
  }

  public async signToken(
    payload: JwtPayload,
  ): Promise<{ accessToken: string; refreshToken: string }> {
    // Sign the access token
    const accessToken = this.signJwt(payload, 'ACCESS_TOKEN_PRIVATE_KEY', {
      expiresIn: `${this.configService.get<number>(
        'ACCESS_TOKEN_EXPIRES_IN',
      )}m`,
    });

    // Sign the refresh token
    const refreshToken = this.signJwt(payload, 'REFRESH_TOKEN_PRIVATE_KEY', {
      expiresIn: `${this.configService.get<number>(
        'REFRESH_TOKEN_EXPIRES_IN',
      )}m`,
    });

    // Return access token
    return { accessToken, refreshToken };
  }

  public verifyJwt<T>(
    token: string,
    key: 'ACCESS_TOKEN_PUBLIC_KEY' | 'REFRESH_TOKEN_PUBLIC_KEY',
  ): T | null {
    try {
      const publicKey = Buffer.from(
        this.configService.get<string>(key),
        'base64',
      ).toString('ascii');
      return jwt.verify(token, publicKey) as T;
    } catch (error) {
      return null;
    }
  }

  private signJwt(
    payload: JwtPayload,
    key: 'ACCESS_TOKEN_PRIVATE_KEY' | 'REFRESH_TOKEN_PRIVATE_KEY',
    options: jwt.SignOptions = {},
  ): string {
    const privateKey = Buffer.from(
      this.configService.get<string>(key),
      'base64',
    ).toString('ascii');

    return jwt.sign(payload, privateKey, {
      ...(options && options),
      algorithm: 'RS256',
      allowInsecureKeySizes: true,
    });
  }
}
