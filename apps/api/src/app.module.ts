import { Module } from '@nestjs/common';
import { AppConfigModule } from './app-config/app-config.module';
import { DatabaseModule } from './database/database.module';
import { DaysModule } from './days/days.module';
import { ConfigModule } from '@nestjs/config';
import { UserModule } from './user/user.module';
import { AuthModule } from './auth/auth.module';

@Module({
  imports: [
    ConfigModule,
    AppConfigModule,
    DatabaseModule,
    DaysModule,
    AuthModule,
    UserModule,
  ],
})
export class AppModule {}
