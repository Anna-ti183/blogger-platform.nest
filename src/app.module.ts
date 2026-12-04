import { Module } from '@nestjs/common';
import { createObserveModule } from '@nestjs/observe';
import { AppController } from './app.controller.js';
import { AppService } from './app.service.js';
import { BloggersPlatformModule } from './modules/bloggers-platform/bloggers-platform.module.js';
import { UserAccountsModule } from './modules/user-accounts/user-accounts.module.js';
import { MongooseModule } from '@nestjs/mongoose';
import { CoreModule } from './core/core.module.js';
import { TestingModule } from './modules/testing/testing.module.js';
import { APP_FILTER } from '@nestjs/core';
import { AllHttpExceptionsFilter } from './core/exceptions/filters/all-exceptions.filter.js';
import { DomainHttpExceptionsFilter } from './core/exceptions/filters/domain-exceptions.filter.js';
import { ConfigModule } from '@nestjs/config';
import { ThrottlerModule } from '@nestjs/throttler'

export const { ObserveModule, ObserveInstrument } = createObserveModule();

@Module({
  imports: [
    MongooseModule.forRoot('mongodb://localhost:27017/blogger-platform'),
    ConfigModule.forRoot({
      isGlobal: true,
    }),
    ThrottlerModule.forRoot([ //rite-limit (не больше 5 запросов за 10 сек)
      {
        ttl: 10000,
        limit: 5,
      },
    ]),
    BloggersPlatformModule,
    UserAccountsModule,
    CoreModule,
    TestingModule,
  ],

  controllers: [AppController],
  providers: [
    AppService,
    {
      provide: APP_FILTER,
      useClass: AllHttpExceptionsFilter,
    },
    {
      provide: APP_FILTER,
      useClass: DomainHttpExceptionsFilter,
    },
  ],
})
export class AppModule { }
