import { Module } from '@nestjs/common';
import { AppConfigModule } from './app-config/app-config.module';
import { DatabaseModule } from './database/database.module';
import { DaysModule } from './days/days.module';
import { ConfigModule } from '@nestjs/config';
import { UserModule } from './user/user.module';

@Module({
  imports: [ConfigModule, AppConfigModule, DatabaseModule, DaysModule, UserModule],
})
export class AppModule {}
